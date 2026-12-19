-- MANUAL staged change; never execute from CI or without operator approval.
-- Phase 2A: existing public routines, postgres-owned future defaults only.
-- Global PUBLIC EXECUTE default for postgres is changed deliberately: future
-- routines in every schema created by postgres require explicit grants.
BEGIN;
SET LOCAL lock_timeout = '3s';
SET LOCAL statement_timeout = '30s';

DO $guard$
BEGIN
  IF current_user <> 'postgres' THEN RAISE EXCEPTION 'Run as postgres'; END IF;
  IF EXISTS (SELECT 1 FROM auth.users) OR EXISTS (SELECT 1 FROM auth.sessions)
     OR EXISTS (SELECT 1 FROM auth.oauth_clients) THEN
    RAISE EXCEPTION 'Auth enrollment exists: stop and review';
  END IF;
  IF pg_has_role('authenticated','anon','USAGE') OR pg_has_role('authenticated','service_role','USAGE')
     OR pg_has_role('anon','authenticated','USAGE') OR pg_has_role('service_role','authenticated','USAGE') THEN
    RAISE EXCEPTION 'Unexpected role inheritance';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
    WHERE n.nspname='public' AND
    CASE WHEN c.relkind='S' THEN has_sequence_privilege('authenticated',c.oid,'USAGE,SELECT,UPDATE')
         WHEN c.relkind IN ('r','p','v','m','f') THEN
           has_table_privilege('authenticated',c.oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER,MAINTAIN')
           OR has_any_column_privilege('authenticated',c.oid,'SELECT,INSERT,UPDATE,REFERENCES')
           OR has_table_privilege('anon',c.oid,'TRUNCATE')
         ELSE false END) THEN
    RAISE EXCEPTION 'Phase 1 invariant failed';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
    WHERE n.nspname='public' AND (p.proowner <> (SELECT oid FROM pg_roles WHERE rolname=current_user)
      OR EXISTS (SELECT 1 FROM pg_depend d WHERE d.classid='pg_proc'::regclass
      AND d.objid=p.oid AND d.deptype='e'))) THEN
    RAISE EXCEPTION 'Unexpected routine owner or extension: stop and review';
  END IF;
END
$guard$;

CREATE TEMP VIEW mcp_phase2_effective AS
SELECT p.oid object_id, r.role_name, has_function_privilege(r.role_name,p.oid,'EXECUTE') allowed,
  has_function_privilege(r.role_name,p.oid,'EXECUTE WITH GRANT OPTION') grantable
FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
CROSS JOIN (VALUES ('anon'),('service_role'),('authenticated')) r(role_name)
WHERE n.nspname='public';
CREATE TEMP TABLE mcp_phase2_before ON COMMIT DROP AS SELECT * FROM mcp_phase2_effective;

-- Compute combined global and public defaults, including built-in global defaults.
-- Check effective membership of grant recipients, not merely named ACL entries.
CREATE TEMP VIEW mcp_phase2_defaults AS
WITH kinds AS (SELECT unnest(ARRAY['r','S','f']::"char"[]) kind),
owner_role AS (SELECT oid FROM pg_roles WHERE rolname=current_user),
acl_entries AS (
 SELECT k.kind, a.grantee,a.privilege_type,a.is_grantable
 FROM kinds k CROSS JOIN owner_role o
 LEFT JOIN pg_default_acl d ON d.defaclrole=o.oid AND d.defaclnamespace=0 AND d.defaclobjtype=k.kind
 CROSS JOIN LATERAL aclexplode(coalesce(d.defaclacl,acldefault(k.kind,o.oid))) a
 UNION ALL
 SELECT d.defaclobjtype,a.grantee,a.privilege_type,a.is_grantable
 FROM pg_default_acl d JOIN owner_role o ON o.oid=d.defaclrole
 JOIN pg_namespace n ON n.oid=d.defaclnamespace
 CROSS JOIN LATERAL aclexplode(d.defaclacl) a
 WHERE n.nspname='public' AND d.defaclobjtype IN ('r','S','f')
)
-- Multiple ACL entries can convey the same effective privilege. Grant option
-- is effective if at least one of the contributing entries grants it.
SELECT a.kind,r.role_name,a.privilege_type,bool_or(a.is_grantable) AS is_grantable
FROM acl_entries a CROSS JOIN (VALUES ('anon'),('service_role'),('authenticated')) r(role_name)
WHERE CASE WHEN a.grantee=0 THEN true ELSE pg_has_role(r.role_name,a.grantee,'USAGE') END
GROUP BY a.kind,r.role_name,a.privilege_type;
CREATE TEMP TABLE mcp_phase2_defaults_before ON COMMIT DROP AS SELECT * FROM mcp_phase2_defaults;

-- Remove the implicit PUBLIC route as well as direct authenticated grants.
-- Do not automatically grant anon/service_role access where there was none.
-- If an existing runtime role relies on PUBLIC, the verification below aborts
-- and a separately reviewed explicit runtime grant is required first.
REVOKE EXECUTE ON ALL ROUTINES IN SCHEMA public FROM PUBLIC, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE TRUNCATE ON TABLES FROM anon;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE EXECUTE ON ROUTINES FROM authenticated, PUBLIC;
-- PostgreSQL's implicit global function default cannot be revoked per schema.
ALTER DEFAULT PRIVILEGES REVOKE EXECUTE ON ROUTINES FROM PUBLIC;

DO $verify$
BEGIN
  IF EXISTS (SELECT 1 FROM mcp_phase2_effective WHERE role_name='authenticated' AND allowed) THEN
    RAISE EXCEPTION 'Residual authenticated routine access';
  END IF;
  IF EXISTS ((SELECT * FROM mcp_phase2_before WHERE role_name<>'authenticated'
      EXCEPT SELECT * FROM mcp_phase2_effective WHERE role_name<>'authenticated')
    UNION ALL (SELECT * FROM mcp_phase2_effective WHERE role_name<>'authenticated'
      EXCEPT SELECT * FROM mcp_phase2_before WHERE role_name<>'authenticated')) THEN
    RAISE EXCEPTION 'Unexpected runtime routine access change';
  END IF;
  IF EXISTS (SELECT 1 FROM mcp_phase2_defaults WHERE role_name='authenticated'
       OR (role_name='anon' AND privilege_type='TRUNCATE')) THEN
    RAISE EXCEPTION 'Residual postgres public default access';
  END IF;
  IF EXISTS ((SELECT * FROM mcp_phase2_defaults_before WHERE role_name<>'authenticated'
       AND NOT(role_name='anon' AND privilege_type='TRUNCATE')
      EXCEPT SELECT * FROM mcp_phase2_defaults WHERE role_name<>'authenticated'
       AND NOT(role_name='anon' AND privilege_type='TRUNCATE'))
    UNION ALL (SELECT * FROM mcp_phase2_defaults WHERE role_name<>'authenticated'
       AND NOT(role_name='anon' AND privilege_type='TRUNCATE')
      EXCEPT SELECT * FROM mcp_phase2_defaults_before WHERE role_name<>'authenticated'
       AND NOT(role_name='anon' AND privilege_type='TRUNCATE'))) THEN
    RAISE EXCEPTION 'Unexpected public runtime default change';
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users) OR EXISTS (SELECT 1 FROM auth.sessions)
     OR EXISTS (SELECT 1 FROM auth.oauth_clients) THEN
    RAISE EXCEPTION 'Auth enrollment changed during execution';
  END IF;
END
$verify$;
SELECT role_name,count(*) FILTER (WHERE allowed) AS callable_routines
FROM mcp_phase2_effective GROUP BY role_name ORDER BY role_name;
DROP VIEW mcp_phase2_effective;
DROP VIEW mcp_phase2_defaults;
COMMIT;
