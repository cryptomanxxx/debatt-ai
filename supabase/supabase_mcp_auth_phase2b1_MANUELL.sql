-- MANUAL security hardening, phase 2B-1. Never execute automatically.
-- Existing public routines only. No data, routine body, default ACL or RLS changes.
BEGIN;
SET LOCAL lock_timeout = '3s';
SET LOCAL statement_timeout = '30s';

CREATE TEMP TABLE mcp_phase2b_target (
  sig text PRIMARY KEY, server_only boolean NOT NULL, definer boolean NOT NULL,
  old_path text[], pin_path boolean NOT NULL
) ON COMMIT DROP;
INSERT INTO mcp_phase2b_target VALUES
 ('public.close_short_rpc(bigint,text,numeric,numeric)',true,true,NULL,true),
 ('public.open_short_rpc(text,text,numeric,numeric,numeric,numeric,numeric)',true,true,NULL,true),
 ('public.justera_agent_planbok(text,numeric,numeric,integer,integer,integer,boolean)',true,true,ARRAY['search_path=public'],true),
 ('public.koalition_ga_med(text,text)',true,true,ARRAY['search_path=public'],true),
 ('public.koalition_lamna(text)',true,true,ARRAY['search_path=public'],true),
 ('public.rls_auto_enable()',true,true,ARRAY['search_path=pg_catalog'],false),
 ('public.increment_lasningar(bigint)',false,true,NULL,true),
 ('public.increment_visitors()',false,false,NULL,true);

DO $guard$
BEGIN
 IF current_user <> 'postgres'
   OR (SELECT pg_get_userbyid(datdba) FROM pg_database WHERE datname=current_database()) <> 'postgres' THEN
   RAISE EXCEPTION 'Unexpected operator or database owner';
 END IF;
 IF EXISTS (SELECT 1 FROM auth.users) OR EXISTS (SELECT 1 FROM auth.sessions)
   OR EXISTS (SELECT 1 FROM auth.oauth_clients) THEN
   RAISE EXCEPTION 'Auth enrollment exists';
 END IF;
 -- public must be trusted for a fixed path containing public.
 IF (SELECT pg_get_userbyid(nspowner) FROM pg_namespace WHERE nspname='public') NOT IN ('postgres','pg_database_owner') THEN
   RAISE EXCEPTION 'Unexpected public schema owner';
 END IF;
 IF EXISTS (SELECT 1 FROM pg_roles WHERE NOT rolsuper
   AND rolname NOT IN ('postgres','pg_database_owner')
   AND has_schema_privilege(oid,'public','CREATE')) THEN
   RAISE EXCEPTION 'Unexpected public schema creator';
 END IF;
 IF EXISTS (SELECT 1 FROM unnest(ARRAY['artiklar','besokare','agent_planbocker','bors_shorts','koalitioner']) t(name)
   WHERE NOT EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
     WHERE n.nspname='public' AND c.relname=t.name AND c.relkind IN ('r','p')
     AND c.relowner=(SELECT oid FROM pg_roles WHERE rolname='postgres'))) THEN
   RAISE EXCEPTION 'Expected trusted public table missing';
 END IF;
 IF EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
   WHERE n.nspname='public' AND has_function_privilege('authenticated',p.oid,'EXECUTE')) THEN
   RAISE EXCEPTION 'Phase 2A routine invariant failed';
 END IF;
 IF EXISTS (SELECT 1 FROM mcp_phase2b_target t LEFT JOIN pg_proc p ON p.oid=to_regprocedure(t.sig)
   WHERE p.oid IS NULL OR p.prokind<>'f' OR p.prosecdef<>t.definer
   OR p.proowner<>(SELECT oid FROM pg_roles WHERE rolname='postgres')
   OR EXISTS (SELECT 1 FROM pg_depend d WHERE d.classid='pg_proc'::regclass AND d.objid=p.oid AND d.deptype='e')
   OR NOT (p.proconfig IS NOT DISTINCT FROM t.old_path
           OR (t.pin_path AND p.proconfig IS NOT DISTINCT FROM ARRAY['search_path=pg_catalog, public, pg_temp']))
   OR NOT has_function_privilege('service_role',p.oid,'EXECUTE')
   OR (NOT t.server_only AND NOT has_function_privilege('anon',p.oid,'EXECUTE'))) THEN
   RAISE EXCEPTION 'Unexpected target routine ownership, configuration or grants';
 END IF;
 -- Stop on unreviewed same-name overloads; otherwise revoking only one signature
 -- could leave an equivalent public entry point.
 IF EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
   WHERE n.nspname='public' AND p.proname IN (SELECT split_part(split_part(sig,'(',1),'.',2) FROM mcp_phase2b_target)
   AND NOT EXISTS (SELECT 1 FROM mcp_phase2b_target t WHERE to_regprocedure(t.sig)=p.oid)) THEN
   RAISE EXCEPTION 'Unexpected target overload';
 END IF;
END
$guard$;

CREATE TEMP VIEW mcp_phase2b_current AS
SELECT p.oid object_id,r.role_name,has_function_privilege(r.role_name,p.oid,'EXECUTE') allowed,
 has_function_privilege(r.role_name,p.oid,'EXECUTE WITH GRANT OPTION') grantable,
 EXISTS(SELECT 1 FROM mcp_phase2b_target t WHERE t.server_only AND to_regprocedure(t.sig)=p.oid) restricted
FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
CROSS JOIN (VALUES ('anon'),('authenticated'),('service_role')) r(role_name)
WHERE n.nspname='public';
CREATE TEMP TABLE mcp_phase2b_before ON COMMIT DROP AS SELECT * FROM mcp_phase2b_current;

-- Fixed trusted path: explicitly place pg_temp last so temp relations cannot
-- shadow existing public relations. Do not change function implementation.
DO $apply$
DECLARE t record;
BEGIN
 FOR t IN SELECT * FROM mcp_phase2b_target LOOP
   -- sig is a constant allowlist of fully qualified signatures above.
   IF t.pin_path THEN
     EXECUTE 'ALTER FUNCTION ' || t.sig || ' SET search_path = pg_catalog, public, pg_temp';
   END IF;
   IF t.server_only THEN
     EXECUTE 'REVOKE EXECUTE ON FUNCTION ' || t.sig || ' FROM anon';
   END IF;
 END LOOP;
END
$apply$;

DO $verify$
BEGIN
 IF EXISTS (SELECT 1 FROM mcp_phase2b_current WHERE allowed
   AND (role_name='authenticated' OR (role_name='anon' AND restricted))) THEN
   RAISE EXCEPTION 'Residual restricted routine access';
 END IF;
 IF EXISTS (
   (SELECT * FROM mcp_phase2b_before WHERE NOT(role_name='anon' AND restricted)
    EXCEPT SELECT * FROM mcp_phase2b_current WHERE NOT(role_name='anon' AND restricted))
   UNION ALL
   (SELECT * FROM mcp_phase2b_current WHERE NOT(role_name='anon' AND restricted)
    EXCEPT SELECT * FROM mcp_phase2b_before WHERE NOT(role_name='anon' AND restricted))
 ) THEN RAISE EXCEPTION 'Unexpected runtime grant change'; END IF;
 IF EXISTS (SELECT 1 FROM mcp_phase2b_target t LEFT JOIN pg_proc p ON p.oid=to_regprocedure(t.sig)
   WHERE p.oid IS NULL OR (t.pin_path AND p.proconfig IS DISTINCT FROM ARRAY['search_path=pg_catalog, public, pg_temp'])) THEN
   RAISE EXCEPTION 'Unexpected routine search path';
 END IF;
 IF EXISTS (SELECT 1 FROM auth.users) OR EXISTS (SELECT 1 FROM auth.sessions)
   OR EXISTS (SELECT 1 FROM auth.oauth_clients) THEN
   RAISE EXCEPTION 'Auth enrollment changed';
 END IF;
END
$verify$;
SELECT role_name,count(*) FILTER(WHERE allowed) callable_routines
FROM mcp_phase2b_current GROUP BY role_name ORDER BY role_name;
DROP VIEW mcp_phase2b_current;
COMMIT;
