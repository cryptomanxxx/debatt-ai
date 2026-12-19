-- MANUAL staged change, not an automatically applied migration.
-- Review, capture exact pre-change rollback grants and obtain operator approval
-- before execution on the production project. Never run on a different project.
-- Phase 1 only: public application tables and sequences. No auth, storage,
-- functions, RLS policy, data, or default-privilege changes in this transaction.
BEGIN;
SET LOCAL lock_timeout = '3s';
SET LOCAL statement_timeout = '30s';

DO $guard$
BEGIN
  IF EXISTS (SELECT 1 FROM auth.users)
     OR EXISTS (SELECT 1 FROM auth.sessions)
     OR EXISTS (SELECT 1 FROM auth.oauth_clients) THEN
    RAISE EXCEPTION 'Existing Auth users, sessions or OAuth clients: stop and review';
  END IF;
  IF pg_has_role('anon', 'authenticated', 'USAGE')
     OR pg_has_role('service_role', 'authenticated', 'USAGE') THEN
    RAISE EXCEPTION 'Existing runtime roles inherit authenticated: stop and review';
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_attribute a
    JOIN pg_class c ON c.oid = a.attrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    CROSS JOIN LATERAL aclexplode(a.attacl) acl
    WHERE n.nspname = 'public' AND a.attnum > 0 AND NOT a.attisdropped
      AND acl.grantee IN (0, (SELECT oid FROM pg_roles WHERE rolname = 'authenticated'))
  ) THEN
    RAISE EXCEPTION 'Unexpected PUBLIC/authenticated column grant: stop and review';
  END IF;
END
$guard$;

-- Record effective rights for both existing runtime roles and authenticated.
-- Table and sequence grants are separate. MAINTAIN is supported on PG17.
CREATE TEMP VIEW mcp_acl_phase1_current AS
SELECT c.oid AS object_id, c.relkind AS kind, n.nspname AS schema_name, c.relname AS object_name,
       r.role_name, p.privilege,
       CASE WHEN c.relkind = 'S'
            THEN has_sequence_privilege(r.role_name, c.oid, p.privilege)
            ELSE has_table_privilege(r.role_name, c.oid, p.privilege)
       END AS allowed
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
CROSS JOIN (VALUES ('anon'), ('service_role'), ('authenticated')) r(role_name)
CROSS JOIN LATERAL unnest(CASE WHEN c.relkind = 'S'
   THEN ARRAY['USAGE','SELECT','UPDATE']
   ELSE ARRAY['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER','MAINTAIN']
   END) p(privilege)
WHERE n.nspname = 'public' AND c.relkind IN ('r','p','v','m','f','S');

CREATE TEMP TABLE mcp_acl_phase1_before ON COMMIT DROP AS
SELECT * FROM mcp_acl_phase1_current;

-- No CASCADE: unexpected dependent grants must stop the transaction.
REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM authenticated;
REVOKE ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public FROM authenticated;
-- TRUNCATE is not subject to RLS and is unnecessary for normal REST access.
REVOKE TRUNCATE ON ALL TABLES IN SCHEMA public FROM anon;

DO $verify$
BEGIN
  IF EXISTS (
    SELECT 1 FROM mcp_acl_phase1_current
    WHERE (role_name = 'authenticated' AND allowed)
       OR (role_name = 'anon' AND privilege = 'TRUNCATE' AND allowed)
  ) THEN
    RAISE EXCEPTION 'Residual effective privileges: rollback entire phase';
  END IF;
  -- Table privilege checks miss column-only grants inherited through another
  -- role. Check effective privileges after the revocations, not just ACL entries.
  IF EXISTS (
    SELECT 1 FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relkind IN ('r','p','v','m','f')
      AND has_any_column_privilege('authenticated', c.oid, 'SELECT,INSERT,UPDATE,REFERENCES')
  ) THEN
    RAISE EXCEPTION 'Residual effective column privileges: rollback entire phase';
  END IF;
  -- Every existing runtime entitlement must be identical except anon TRUNCATE.
  IF EXISTS (
    (SELECT object_id,kind,schema_name,object_name,role_name,privilege,allowed
     FROM mcp_acl_phase1_before WHERE role_name <> 'authenticated'
       AND NOT (role_name = 'anon' AND privilege = 'TRUNCATE')
     EXCEPT
     SELECT object_id,kind,schema_name,object_name,role_name,privilege,allowed
     FROM mcp_acl_phase1_current WHERE role_name <> 'authenticated'
       AND NOT (role_name = 'anon' AND privilege = 'TRUNCATE'))
    UNION ALL
    (SELECT object_id,kind,schema_name,object_name,role_name,privilege,allowed
     FROM mcp_acl_phase1_current WHERE role_name <> 'authenticated'
       AND NOT (role_name = 'anon' AND privilege = 'TRUNCATE')
     EXCEPT
     SELECT object_id,kind,schema_name,object_name,role_name,privilege,allowed
     FROM mcp_acl_phase1_before WHERE role_name <> 'authenticated'
       AND NOT (role_name = 'anon' AND privilege = 'TRUNCATE'))
  ) THEN
    RAISE EXCEPTION 'Unexpected anon/service_role privilege change: rollback entire phase';
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users)
     OR EXISTS (SELECT 1 FROM auth.sessions)
     OR EXISTS (SELECT 1 FROM auth.oauth_clients) THEN
    RAISE EXCEPTION 'Auth enrollment changed during execution: rollback entire phase';
  END IF;
END
$verify$;

SELECT role_name, kind, count(DISTINCT object_id) FILTER (WHERE allowed) AS objects_with_any_privilege
FROM mcp_acl_phase1_current GROUP BY role_name,kind ORDER BY role_name,kind;
DROP VIEW mcp_acl_phase1_current;
COMMIT;
