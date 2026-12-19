import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
const { PGlite } = await import(process.env.PGLITE_MODULE ? pathToFileURL(process.env.PGLITE_MODULE).href : '@electric-sql/pglite');
const sql=await readFile(new URL('../supabase_mcp_auth_phase2b1_MANUELL.sql',import.meta.url),'utf8');

async function fixture(){
  const db=new PGlite();
  await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
    CREATE SCHEMA auth; CREATE TABLE auth.users(id int); CREATE TABLE auth.sessions(id int); CREATE TABLE auth.oauth_clients(id int);
    CREATE TABLE public.artiklar(id bigint,lasningar int); INSERT INTO public.artiklar VALUES (1,0);
    CREATE TABLE public.besokare(id int,antal int); INSERT INTO public.besokare VALUES (1,0);
    GRANT SELECT,UPDATE ON public.besokare TO anon;
    CREATE TABLE public.agent_planbocker(id int); CREATE TABLE public.bors_shorts(id int); CREATE TABLE public.koalitioner(id int);
    CREATE FUNCTION public.close_short_rpc(bigint,text,numeric,numeric) RETURNS int LANGUAGE sql SECURITY DEFINER AS 'SELECT 1';
    CREATE FUNCTION public.open_short_rpc(text,text,numeric,numeric,numeric,numeric,numeric) RETURNS int LANGUAGE sql SECURITY DEFINER AS 'SELECT 1';
    CREATE FUNCTION public.justera_agent_planbok(text,numeric,numeric,integer,integer,integer,boolean) RETURNS int LANGUAGE sql SECURITY DEFINER SET search_path=public AS 'SELECT 1';
    CREATE FUNCTION public.koalition_ga_med(text,text) RETURNS int LANGUAGE sql SECURITY DEFINER SET search_path=public AS 'SELECT 1';
    CREATE FUNCTION public.koalition_lamna(text) RETURNS int LANGUAGE sql SECURITY DEFINER SET search_path=public AS 'SELECT 1';
    CREATE FUNCTION public.rls_auto_enable() RETURNS event_trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS 'BEGIN END';
    CREATE FUNCTION public.increment_lasningar(bigint) RETURNS void LANGUAGE plpgsql SECURITY DEFINER AS 'BEGIN UPDATE artiklar SET lasningar=lasningar+1 WHERE id=$1; END';
    CREATE FUNCTION public.increment_visitors() RETURNS void LANGUAGE sql AS 'UPDATE besokare SET antal=antal+1 WHERE id=1';
    CREATE FUNCTION public.unrelated() RETURNS int LANGUAGE sql AS 'SELECT 1';
    REVOKE EXECUTE ON ALL ROUTINES IN SCHEMA public FROM PUBLIC;
    GRANT EXECUTE ON ALL ROUTINES IN SCHEMA public TO anon,service_role;
    REVOKE EXECUTE ON FUNCTION public.unrelated() FROM anon;`);
  return db;
}
async function rights(db){
  return (await db.query(`SELECT p.proname, p.proconfig,
    has_function_privilege('authenticated',p.oid,'EXECUTE') auth,
    has_function_privilege('anon',p.oid,'EXECUTE') anon,
    has_function_privilege('service_role',p.oid,'EXECUTE') service
    FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' ORDER BY p.proname`)).rows;
}
test('isolates six server routines, preserves counters and server rights, pins paths, prevents temp shadowing, idempotent',async()=>{
  const db=await fixture();try{
    await db.exec(sql); await db.exec(sql);
    const after=await rights(db);
    for(const row of after){
      assert.equal(row.auth,false);
      assert.equal(row.service,true);
      assert.equal(row.anon,['increment_lasningar','increment_visitors'].includes(row.proname));
      if(!['rls_auto_enable','unrelated'].includes(row.proname)) assert.deepEqual(row.proconfig,['search_path=pg_catalog, public, pg_temp']);
    }
    await db.exec(`SET ROLE anon; CREATE TEMP TABLE artiklar(id bigint,lasningar int); INSERT INTO artiklar VALUES (1,100);
      SELECT public.increment_lasningar(1); SELECT public.increment_visitors();`);
    assert.deepEqual((await db.query('SELECT lasningar FROM pg_temp.artiklar')).rows,[{lasningar:100}]);
    await assert.rejects(db.exec("SELECT public.koalition_lamna('test')"),/permission denied/);
    await db.exec('RESET ROLE');
    assert.deepEqual((await db.query('SELECT lasningar FROM public.artiklar')).rows,[{lasningar:1}]);
    assert.deepEqual((await db.query('SELECT antal FROM public.besokare')).rows,[{antal:1}]);
    await db.exec('SET ROLE service_role');
    assert.deepEqual((await db.query("SELECT public.koalition_lamna('test') result")).rows,[{result:1}]);
    await db.exec('RESET ROLE');
  }finally{await db.close();}
});
for(const [name,setup,error] of [
 ['unexpected schema owner','CREATE ROLE extra_owner; ALTER SCHEMA public OWNER TO extra_owner',/Unexpected public schema owner/],
 ['unexpected schema creator','GRANT CREATE ON SCHEMA public TO anon',/Unexpected public schema creator/],
 ['missing expected relation','DROP TABLE public.koalitioner',/Expected trusted public table missing/],
 ['unexpected target search path','ALTER FUNCTION public.koalition_lamna(text) RESET search_path',/Unexpected target routine/],
 ['phase 2A regression','GRANT EXECUTE ON FUNCTION public.koalition_lamna(text) TO authenticated',/Phase 2A routine invariant/],
 ['overload',"CREATE FUNCTION public.koalition_lamna(integer) RETURNS int LANGUAGE sql AS 'SELECT 1'; REVOKE EXECUTE ON FUNCTION public.koalition_lamna(integer) FROM PUBLIC",/Unexpected target overload/],
 ['inherited anon grant',"CREATE ROLE extra; GRANT extra TO anon; GRANT EXECUTE ON FUNCTION public.koalition_lamna(text) TO extra",/Residual restricted routine access/],
 ['auth enrollment','INSERT INTO auth.users VALUES (1)',/Auth enrollment exists/]
])test('rollback: '+name,async()=>{
  const db=await fixture();try{
    await db.exec(setup);
    const before=await rights(db);
    await assert.rejects(db.exec(sql),error);
    await db.exec('ROLLBACK');
    assert.deepEqual(await rights(db),before);
  }finally{await db.close();}
});
