-- EMERGENCY ROLLBACK ONLY: deliberately restores previously public writes.
-- Requires explicit operator approval and unchanged expected post-phase state.
-- MANUAL ONLY. Do not run during deployment or CI against production.
-- Project fmwxftnistkoqazfwnuj; reviewed after PR #1612 production verification.
-- Operator must confirm the deployed revision, old-client grace period and
-- fresh catalog/traffic snapshot before executing this file.
BEGIN;
SET LOCAL lock_timeout = '3s';
SET LOCAL statement_timeout = '30s';
SET LOCAL search_path = pg_catalog, public, pg_temp;
LOCK TABLE public.besokare IN ACCESS EXCLUSIVE MODE;
DO $verify$
DECLARE
  target record;
  expected_acl text[];
  actual_acl text[];
BEGIN
  IF current_user <> 'postgres'
     OR (SELECT pg_get_userbyid(datdba) FROM pg_database WHERE datname=current_database()) <> 'postgres'
     OR EXISTS (SELECT 1 FROM auth.users)
     OR EXISTS (SELECT 1 FROM auth.sessions)
     OR EXISTS (SELECT 1 FROM auth.oauth_clients) THEN
    RAISE EXCEPTION 'Unexpected operator, database owner or Auth enrollment';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='service_role' AND rolbypassrls) THEN
    RAISE EXCEPTION 'Unexpected service role';
  END IF;
  FOR target IN SELECT * FROM (VALUES
    ('public.increment_lasningar(bigint)', true, '2d9bb75abe481870140838dc5d06765f'),
    ('public.increment_visitors()', false, '86ceeed97029e0a659052b592df0c8d6')
  ) t(sig,definer,source_hash) LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_proc p WHERE p.oid=to_regprocedure(target.sig)
        AND p.prokind='f' AND p.prorettype='void'::regtype
        AND p.prosecdef=target.definer AND md5(p.prosrc)=target.source_hash
        AND p.proowner=(SELECT oid FROM pg_roles WHERE rolname='postgres')
        AND p.proconfig=ARRAY['search_path=pg_catalog, public, pg_temp']
        AND NOT EXISTS (SELECT 1 FROM pg_depend d WHERE d.classid='pg_proc'::regclass
          AND d.objid=p.oid AND d.deptype='e')
        AND has_function_privilege('service_role',p.oid,'EXECUTE')
        AND NOT has_function_privilege('authenticated',p.oid,'EXECUTE')
        AND has_function_privilege('anon',p.oid,'EXECUTE')=false) THEN
      RAISE EXCEPTION 'Counter routine changed: %', target.sig;
    END IF;
    SELECT ARRAY(SELECT a::text FROM unnest(p.proacl) a ORDER BY a::text)
      INTO actual_acl FROM pg_proc p WHERE p.oid=to_regprocedure(target.sig);
    expected_acl := ARRAY['postgres=X/postgres','service_role=X/postgres'];
    IF actual_acl IS DISTINCT FROM expected_acl THEN
      RAISE EXCEPTION 'Counter routine ACL drift: %', target.sig;
    END IF;
  END LOOP;
  -- No overload or other public routine may leave an anonymous or Auth path.
  IF (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
      WHERE n.nspname='public' AND p.proname IN ('increment_lasningar','increment_visitors')) <> 2
     OR EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
      WHERE n.nspname='public' AND (
        has_function_privilege('authenticated',p.oid,'EXECUTE')
        OR (has_function_privilege('anon',p.oid,'EXECUTE')))) THEN
    RAISE EXCEPTION 'Unexpected callable public routine or overload';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_class c WHERE c.oid='public.besokare'::regclass
      AND c.relkind='r' AND c.relrowsecurity AND NOT c.relforcerowsecurity
      AND c.relowner=(SELECT oid FROM pg_roles WHERE rolname='postgres')) THEN
    RAISE EXCEPTION 'Visitor table ownership or RLS drift';
  END IF;
  SELECT ARRAY(SELECT a::text FROM unnest(c.relacl) a ORDER BY a::text)
    INTO actual_acl FROM pg_class c WHERE c.oid='public.besokare'::regclass;
  IF actual_acl IS DISTINCT FROM ARRAY['anon=r/postgres','postgres=arwdDxtm/postgres','service_role=arwdDxtm/postgres'] THEN
    RAISE EXCEPTION 'Visitor table ACL drift';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid='public.besokare'::regclass
     AND a.attnum>0 AND NOT a.attisdropped AND a.attacl IS NOT NULL) THEN
    RAISE EXCEPTION 'Unexpected column ACL';
  END IF;
  IF NOT has_table_privilege('anon','public.besokare','SELECT')
     OR NOT has_table_privilege('service_role','public.besokare','SELECT')
     OR NOT has_table_privilege('service_role','public.besokare','UPDATE')
     OR EXISTS (SELECT 1 FROM unnest(ARRAY['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER','MAINTAIN']) p
        WHERE has_table_privilege('authenticated','public.besokare',p))
     OR has_any_column_privilege('authenticated','public.besokare','SELECT,INSERT,UPDATE,REFERENCES')
     OR EXISTS (SELECT 1 FROM unnest(ARRAY['INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER','MAINTAIN']) p
        WHERE has_table_privilege('anon','public.besokare',p))
     OR has_any_column_privilege('anon','public.besokare','INSERT,UPDATE,REFERENCES') THEN
    RAISE EXCEPTION 'Unexpected effective visitor table privileges';
  END IF;
  IF (SELECT count(*) FROM pg_policies WHERE schemaname='public' AND tablename='besokare') <> 1
     OR NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='besokare'
       AND policyname='Alla kan lasa besokare' AND cmd='SELECT' AND permissive='PERMISSIVE'
       AND roles=ARRAY['public']::name[] AND qual='true' AND with_check IS NULL)
      THEN
    RAISE EXCEPTION 'Visitor RLS policy drift';
  END IF;
END
$verify$;

GRANT EXECUTE ON FUNCTION public.increment_lasningar(bigint), public.increment_visitors() TO anon;
GRANT INSERT, UPDATE, DELETE, REFERENCES, TRIGGER, MAINTAIN ON TABLE public.besokare TO anon;
CREATE POLICY "Alla kan uppdatera besokare" ON public.besokare FOR UPDATE TO PUBLIC USING (true);
DO $verify$
DECLARE
  target record;
  expected_acl text[];
  actual_acl text[];
BEGIN
  IF current_user <> 'postgres'
     OR (SELECT pg_get_userbyid(datdba) FROM pg_database WHERE datname=current_database()) <> 'postgres'
     OR EXISTS (SELECT 1 FROM auth.users)
     OR EXISTS (SELECT 1 FROM auth.sessions)
     OR EXISTS (SELECT 1 FROM auth.oauth_clients) THEN
    RAISE EXCEPTION 'Unexpected operator, database owner or Auth enrollment';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='service_role' AND rolbypassrls) THEN
    RAISE EXCEPTION 'Unexpected service role';
  END IF;
  FOR target IN SELECT * FROM (VALUES
    ('public.increment_lasningar(bigint)', true, '2d9bb75abe481870140838dc5d06765f'),
    ('public.increment_visitors()', false, '86ceeed97029e0a659052b592df0c8d6')
  ) t(sig,definer,source_hash) LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_proc p WHERE p.oid=to_regprocedure(target.sig)
        AND p.prokind='f' AND p.prorettype='void'::regtype
        AND p.prosecdef=target.definer AND md5(p.prosrc)=target.source_hash
        AND p.proowner=(SELECT oid FROM pg_roles WHERE rolname='postgres')
        AND p.proconfig=ARRAY['search_path=pg_catalog, public, pg_temp']
        AND NOT EXISTS (SELECT 1 FROM pg_depend d WHERE d.classid='pg_proc'::regclass
          AND d.objid=p.oid AND d.deptype='e')
        AND has_function_privilege('service_role',p.oid,'EXECUTE')
        AND NOT has_function_privilege('authenticated',p.oid,'EXECUTE')
        AND has_function_privilege('anon',p.oid,'EXECUTE')=true) THEN
      RAISE EXCEPTION 'Counter routine changed: %', target.sig;
    END IF;
    SELECT ARRAY(SELECT a::text FROM unnest(p.proacl) a ORDER BY a::text)
      INTO actual_acl FROM pg_proc p WHERE p.oid=to_regprocedure(target.sig);
    expected_acl := ARRAY['anon=X/postgres','postgres=X/postgres','service_role=X/postgres'];
    IF actual_acl IS DISTINCT FROM expected_acl THEN
      RAISE EXCEPTION 'Counter routine ACL drift: %', target.sig;
    END IF;
  END LOOP;
  -- No overload or other public routine may leave an anonymous or Auth path.
  IF (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
      WHERE n.nspname='public' AND p.proname IN ('increment_lasningar','increment_visitors')) <> 2
     OR EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
      WHERE n.nspname='public' AND (
        has_function_privilege('authenticated',p.oid,'EXECUTE')
        OR (has_function_privilege('anon',p.oid,'EXECUTE') AND p.oid NOT IN ('public.increment_lasningar(bigint)'::regprocedure,'public.increment_visitors()'::regprocedure)))) THEN
    RAISE EXCEPTION 'Unexpected callable public routine or overload';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_class c WHERE c.oid='public.besokare'::regclass
      AND c.relkind='r' AND c.relrowsecurity AND NOT c.relforcerowsecurity
      AND c.relowner=(SELECT oid FROM pg_roles WHERE rolname='postgres')) THEN
    RAISE EXCEPTION 'Visitor table ownership or RLS drift';
  END IF;
  SELECT ARRAY(SELECT a::text FROM unnest(c.relacl) a ORDER BY a::text)
    INTO actual_acl FROM pg_class c WHERE c.oid='public.besokare'::regclass;
  IF actual_acl IS DISTINCT FROM ARRAY['anon=arwdxtm/postgres','postgres=arwdDxtm/postgres','service_role=arwdDxtm/postgres'] THEN
    RAISE EXCEPTION 'Visitor table ACL drift';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid='public.besokare'::regclass
     AND a.attnum>0 AND NOT a.attisdropped AND a.attacl IS NOT NULL) THEN
    RAISE EXCEPTION 'Unexpected column ACL';
  END IF;
  IF NOT has_table_privilege('anon','public.besokare','SELECT')
     OR NOT has_table_privilege('service_role','public.besokare','SELECT')
     OR NOT has_table_privilege('service_role','public.besokare','UPDATE')
     OR EXISTS (SELECT 1 FROM unnest(ARRAY['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER','MAINTAIN']) p
        WHERE has_table_privilege('authenticated','public.besokare',p))
     OR has_any_column_privilege('authenticated','public.besokare','SELECT,INSERT,UPDATE,REFERENCES')
     OR has_table_privilege('anon','public.besokare','TRUNCATE') THEN
    RAISE EXCEPTION 'Unexpected effective visitor table privileges';
  END IF;
  IF (SELECT count(*) FROM pg_policies WHERE schemaname='public' AND tablename='besokare') <> 2
     OR NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='besokare'
       AND policyname='Alla kan lasa besokare' AND cmd='SELECT' AND permissive='PERMISSIVE'
       AND roles=ARRAY['public']::name[] AND qual='true' AND with_check IS NULL)
     OR NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='besokare'
       AND policyname='Alla kan uppdatera besokare' AND cmd='UPDATE' AND permissive='PERMISSIVE'
       AND roles=ARRAY['public']::name[] AND qual='true' AND with_check IS NULL) THEN
    RAISE EXCEPTION 'Visitor RLS policy drift';
  END IF;
END
$verify$;
SELECT r.role_name, count(*) FILTER (WHERE has_function_privilege(r.role_name,p.oid,'EXECUTE')) AS callable_public_routines
FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
CROSS JOIN (VALUES ('anon'),('authenticated'),('service_role')) r(role_name)
WHERE n.nspname='public' GROUP BY r.role_name ORDER BY r.role_name;
COMMIT;
