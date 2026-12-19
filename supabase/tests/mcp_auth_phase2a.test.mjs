import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
const { PGlite } = await import(process.env.PGLITE_MODULE ? pathToFileURL(process.env.PGLITE_MODULE).href : '@electric-sql/pglite');
const sql=await readFile(new URL('../supabase_mcp_auth_phase2a_MANUELL.sql',import.meta.url),'utf8');
async function fixture(){
  const db=new PGlite();
  await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
    CREATE SCHEMA auth; CREATE TABLE auth.users(id int); CREATE TABLE auth.sessions(id int); CREATE TABLE auth.oauth_clients(id int);
    CREATE SCHEMA other_schema;
    CREATE TABLE public.articles(id serial PRIMARY KEY);
    GRANT SELECT ON public.articles TO anon,service_role;
    CREATE FUNCTION public.example() RETURNS int LANGUAGE sql AS 'SELECT 1';
    CREATE FUNCTION public.private_example() RETURNS int LANGUAGE sql AS 'SELECT 1';
    REVOKE EXECUTE ON FUNCTION public.private_example() FROM PUBLIC;
    GRANT EXECUTE ON FUNCTION public.example() TO anon,authenticated,service_role;
    GRANT EXECUTE ON FUNCTION public.private_example() TO service_role;
    CREATE FUNCTION other_schema.other_example() RETURNS int LANGUAGE sql AS 'SELECT 1';
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon,authenticated,service_role;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon,authenticated,service_role;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT EXECUTE ON ROUTINES TO anon,authenticated,service_role;`);
  return db;
}
async function rights(db){
  return (await db.query(`SELECT has_function_privilege('authenticated','public.example()','EXECUTE') auth,
    has_function_privilege('anon','public.example()','EXECUTE') anon,
    has_function_privilege('service_role','public.example()','EXECUTE') service,
    has_function_privilege('anon','public.private_example()','EXECUTE') private_anon,
    has_function_privilege('authenticated','other_schema.other_example()','EXECUTE') other_auth`)).rows[0];
}
test('isolates current RPC and future postgres defaults, preserves runtime access, idempotent',async()=>{
  const db=await fixture();try {
    await db.exec(sql);
    assert.deepEqual(await rights(db),{auth:false,anon:true,service:true,private_anon:false,other_auth:true});
    await db.exec(sql);
    await db.exec(`CREATE TABLE public.future_table(id serial); CREATE FUNCTION public.future_fn() RETURNS int LANGUAGE sql AS 'SELECT 1'; CREATE FUNCTION other_schema.future_fn() RETURNS int LANGUAGE sql AS 'SELECT 1';`);
    const result=(await db.query(`SELECT has_table_privilege('authenticated','public.future_table','SELECT') auth_table,
    has_sequence_privilege('authenticated','public.future_table_id_seq','USAGE') auth_seq,
    has_function_privilege('authenticated','public.future_fn()','EXECUTE') auth_fn,
    has_function_privilege('authenticated','other_schema.future_fn()','EXECUTE') auth_other_future,
    has_table_privilege('anon','public.future_table','TRUNCATE') anon_truncate,
    has_table_privilege('anon','public.future_table','SELECT') anon_read,
    has_function_privilege('anon','public.future_fn()','EXECUTE') anon_fn,
    has_function_privilege('service_role','public.future_fn()','EXECUTE') service_fn`)).rows[0];
    assert.deepEqual(result,{auth_table:false,auth_seq:false,auth_fn:false,auth_other_future:false,anon_truncate:false,anon_read:true,anon_fn:true,service_fn:true});
  }finally{await db.close();}
});
for(const [name,setup,error] of [
  ['existing user','INSERT INTO auth.users VALUES (1)',/Auth enrollment exists/],
  ['unfinished phase 1','GRANT SELECT ON public.articles TO authenticated',/Phase 1 invariant/],
  ['PUBLIC-only anon access','REVOKE EXECUTE ON FUNCTION public.example() FROM anon',/Unexpected runtime routine access/],
  ['inherited function grant','CREATE ROLE extra; GRANT extra TO authenticated; GRANT EXECUTE ON FUNCTION public.example() TO extra',/Residual authenticated routine access/],
  ['global table default','ALTER DEFAULT PRIVILEGES GRANT SELECT ON TABLES TO authenticated',/Residual postgres public default access/],
  ['runtime default depends on PUBLIC','ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE EXECUTE ON ROUTINES FROM anon',/Unexpected public runtime default change/]
])test('rollback: '+name,async()=>{
  const db=await fixture();try{
    await db.exec(setup);
    const before=await rights(db);
    await assert.rejects(db.exec(sql),error);
    await db.exec('ROLLBACK');
    assert.deepEqual(await rights(db),before);
  }finally{await db.close();}
});

test('PUBLIC and explicit grant-option defaults combine into one effective runtime privilege',async()=>{
  const db=await fixture();try {
    await db.exec(`ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT EXECUTE ON ROUTINES TO anon,service_role WITH GRANT OPTION;
      CREATE FUNCTION public.before_fn() RETURNS int LANGUAGE sql AS 'SELECT 1';`);
    const check=async(name)=>(await db.query(`SELECT has_function_privilege('anon',$1,'EXECUTE WITH GRANT OPTION') anon,
      has_function_privilege('service_role',$1,'EXECUTE WITH GRANT OPTION') service,
      has_function_privilege('authenticated',$1,'EXECUTE') auth`,[name])).rows[0];
    assert.deepEqual(await check('public.before_fn()'),{anon:true,service:true,auth:true});
    await db.exec(sql);
    await db.exec(`CREATE FUNCTION public.after_fn() RETURNS int LANGUAGE sql AS 'SELECT 1';`);
    assert.deepEqual(await check('public.before_fn()'),{anon:true,service:true,auth:false});
    assert.deepEqual(await check('public.after_fn()'),{anon:true,service:true,auth:false});
    await db.exec(sql);
  }finally{await db.close();}
});
