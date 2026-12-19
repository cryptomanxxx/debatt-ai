import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
const { PGlite } = await import(process.env.PGLITE_MODULE ? pathToFileURL(process.env.PGLITE_MODULE).href : '@electric-sql/pglite');
const forward=await readFile(new URL('../supabase_mcp_auth_phase2b3_MANUELL.sql',import.meta.url),'utf8');
const rollback=await readFile(new URL('../supabase_mcp_auth_phase2b3_ROLLBACK_MANUELL.sql',import.meta.url),'utf8');
async function fixture(){
  const db=new PGlite();
  await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
    CREATE SCHEMA auth; CREATE TABLE auth.users(id int); CREATE TABLE auth.sessions(id int); CREATE TABLE auth.oauth_clients(id int);
    CREATE TABLE public.artiklar(id bigint,lasningar int); INSERT INTO public.artiklar VALUES (3190,0);
    CREATE TABLE public.besokare(id integer,antal bigint); INSERT INTO public.besokare VALUES (1,0);
    ALTER TABLE public.besokare ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "Alla kan lasa besokare" ON public.besokare FOR SELECT TO PUBLIC USING (true);
    CREATE POLICY "Alla kan uppdatera besokare" ON public.besokare FOR UPDATE TO PUBLIC USING (true);
    GRANT SELECT,INSERT,UPDATE,DELETE,REFERENCES,TRIGGER,MAINTAIN ON public.besokare TO anon;
    GRANT ALL ON public.besokare TO service_role;
    CREATE FUNCTION public.increment_lasningar(p_artikel_id bigint) RETURNS void LANGUAGE plpgsql SECURITY DEFINER
      SET search_path=pg_catalog,public,pg_temp AS $body$
BEGIN
  UPDATE artiklar SET lasningar = COALESCE(lasningar, 0) + 1 WHERE id = p_artikel_id;
  END;
  $body$;
    CREATE FUNCTION public.increment_visitors() RETURNS void LANGUAGE sql
      SET search_path=pg_catalog,public,pg_temp AS $body$
  UPDATE besokare SET antal = antal + 1 WHERE id = 1;
  $body$;
    CREATE FUNCTION public.unrelated() RETURNS int LANGUAGE sql AS 'SELECT 1';
    REVOKE EXECUTE ON ALL ROUTINES IN SCHEMA public FROM PUBLIC;
    GRANT EXECUTE ON ALL ROUTINES IN SCHEMA public TO service_role;
    GRANT EXECUTE ON FUNCTION public.increment_lasningar(bigint), public.increment_visitors() TO anon;`);
  return db;
}
async function rights(db){
  return (await db.query(`SELECT
  (SELECT relacl::text FROM pg_class WHERE oid='public.besokare'::regclass) acl,
  (SELECT jsonb_agg(jsonb_build_object('name',proname,'acl',proacl::text,'source',prosrc) ORDER BY proname) FROM pg_proc WHERE pronamespace='public'::regnamespace) routines,
  (SELECT jsonb_agg(to_jsonb(p) ORDER BY policyname) FROM pg_policies p WHERE schemaname='public' AND tablename='besokare') policies`)).rows;
}
test('retire legacy grants, preserve anonymous reads and atomic service counters, then exact rollback',async()=>{
  const db=await fixture();try{
    const before=await rights(db);
    await db.exec(forward);
    await db.exec('SET ROLE anon');
    assert.equal((await db.query('SELECT antal FROM public.besokare')).rows[0].antal,0);
    for(const stmt of ['SELECT public.increment_lasningar(3190)','SELECT public.increment_visitors()','UPDATE public.besokare SET antal=99','INSERT INTO public.besokare VALUES (2,1)','DELETE FROM public.besokare']) await assert.rejects(db.exec(stmt),/permission denied/);
    await db.exec('RESET ROLE; SET ROLE service_role; SELECT public.increment_lasningar(3190); SELECT public.increment_visitors(); RESET ROLE');
    assert.equal((await db.query('SELECT lasningar FROM public.artiklar')).rows[0].lasningar,1);
    assert.equal((await db.query('SELECT antal FROM public.besokare')).rows[0].antal,1);
    await db.exec(rollback);
    // ACL ordering can change after regrant; compare ACL entries as sets.
    const normalize=rows=>JSON.parse(JSON.stringify(rows).replace(/\{[^{}]*\/postgres[^{}]*\}/g, x=>'{'+x.slice(1,-1).split(',').sort().join(',')+'}'));
    assert.deepEqual(normalize(await rights(db)),normalize(before));
    await db.exec('SET ROLE anon; SELECT public.increment_lasningar(3190); SELECT public.increment_visitors(); RESET ROLE');
    assert.equal((await db.query('SELECT antal FROM public.besokare')).rows[0].antal,2);
  }finally{await db.close();}
});
for(const [name,setup,error] of [
  ['auth enrollment','INSERT INTO auth.users VALUES (1)',/Unexpected operator/],
  ['unexpected source','CREATE OR REPLACE FUNCTION public.increment_visitors() RETURNS void LANGUAGE sql SET search_path=pg_catalog,public,pg_temp AS \'SELECT NULL\'',/Counter routine changed/],
  ['unexpected overload','CREATE FUNCTION public.increment_visitors(integer) RETURNS int LANGUAGE sql AS \'SELECT 1\'',/Unexpected callable/],
  ['unexpected ACL','GRANT EXECUTE ON FUNCTION public.increment_visitors() TO PUBLIC',/Counter routine changed|ACL drift/],
  ['column ACL','GRANT UPDATE(antal) ON public.besokare TO anon',/Unexpected column ACL/],
  ['inherited write','CREATE ROLE extra; GRANT extra TO anon; GRANT UPDATE ON public.besokare TO extra',/Visitor table ACL drift/],
  ['policy drift','CREATE POLICY unexpected ON public.besokare FOR INSERT TO PUBLIC WITH CHECK (true)',/Visitor RLS policy drift/],
])test('abort atomically: '+name,async()=>{
  const db=await fixture();try{
    await db.exec(setup);
    const before=await rights(db);
    await assert.rejects(db.exec(forward),error);
    await db.exec('ROLLBACK');
    assert.deepEqual(await rights(db),before);
  }finally{await db.close();}
});
test('guarded rollback rejects drift and is not usable before phase is applied',async()=>{
  const db=await fixture();try{
    await assert.rejects(db.exec(rollback),/Counter routine changed/);
    await db.exec('ROLLBACK');
    await db.exec(forward);
    await db.exec('GRANT INSERT ON public.besokare TO anon');
    const before=await rights(db);
    await assert.rejects(db.exec(rollback),/Visitor table ACL drift/);
    await db.exec('ROLLBACK');
    assert.deepEqual(await rights(db),before);
  }finally{await db.close();}
});
