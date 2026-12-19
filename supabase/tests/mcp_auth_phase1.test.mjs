import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
const { PGlite } = await import(process.env.PGLITE_MODULE ? pathToFileURL(process.env.PGLITE_MODULE).href : '@electric-sql/pglite');
const sql = await readFile(new URL('../supabase_mcp_auth_phase1_MANUELL.sql', import.meta.url), 'utf8');
async function fixture() {
  const db=new PGlite();
  await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
    CREATE SCHEMA auth; CREATE TABLE auth.users(id int); CREATE TABLE auth.sessions(id int); CREATE TABLE auth.oauth_clients(id int);
    CREATE TABLE public.articles(id serial PRIMARY KEY, title text); INSERT INTO public.articles(title) VALUES ('preserve');
    ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
    CREATE POLICY article_read ON public.articles FOR SELECT TO anon USING (true);
    GRANT SELECT, TRUNCATE ON public.articles TO anon;
    GRANT ALL ON public.articles TO authenticated, service_role;
    GRANT ALL ON SEQUENCE public.articles_id_seq TO authenticated, service_role;
    CREATE TABLE public.private_drafts(id int);
    GRANT ALL ON public.private_drafts TO service_role;
    CREATE SCHEMA storage; CREATE TABLE storage.objects(id int); GRANT SELECT ON storage.objects TO authenticated;
    CREATE FUNCTION public.example() RETURNS int LANGUAGE sql AS 'SELECT 1'; GRANT EXECUTE ON FUNCTION public.example() TO authenticated;`);
  return db;
}
async function rights(db){
  return (await db.query(`select
    has_table_privilege('authenticated','public.articles','SELECT') auth_read,
    has_sequence_privilege('authenticated','public.articles_id_seq','USAGE') auth_seq,
    has_any_column_privilege('authenticated','public.articles','SELECT,INSERT,UPDATE,REFERENCES') auth_columns,
    has_table_privilege('anon','public.articles','SELECT') anon_read,
    has_table_privilege('anon','public.articles','TRUNCATE') anon_truncate,
    has_table_privilege('service_role','public.articles','INSERT') service_insert,
    has_table_privilege('service_role','public.private_drafts','SELECT') service_private,
    has_table_privilege('authenticated','storage.objects','SELECT') storage_unchanged,
    has_function_privilege('authenticated','public.example()','EXECUTE') function_unchanged
  `)).rows[0];
}
test('phase removes public table and sequence privileges while preserving runtime roles and data; rerun safe',async()=>{
  const db=await fixture();try {
    await db.exec(sql);
    const expected={auth_read:false,auth_seq:false,auth_columns:false,anon_read:true,anon_truncate:false,service_insert:true,service_private:true,storage_unchanged:true,function_unchanged:true};
    assert.deepEqual(await rights(db),expected);
    assert.deepEqual((await db.query('select title from public.articles')).rows,[{title:'preserve'}]);
    await db.exec(sql);assert.deepEqual(await rights(db),expected);
  } finally {await db.close();}
});
for (const [label,setup,error] of [
  ['existing Auth user','insert into auth.users values (1)',/Existing Auth users/],
  ['existing OAuth client','insert into auth.oauth_clients values (1)',/Existing Auth users/],
  ['role inheritance','grant authenticated to anon',/inherit authenticated/],
  ['column grant','grant update(title) on public.articles to authenticated',/column grant/],
  ['inherited column SELECT grant','create role column_reader; grant column_reader to authenticated; grant select(title) on public.articles to column_reader',/Residual effective column privileges/],
  ['inherited column UPDATE grant','create role column_writer; grant column_writer to authenticated; grant update(title) on public.articles to column_writer',/Residual effective column privileges/],
  ['residual PUBLIC grant','grant select on public.articles to public',/Residual effective privileges/]
]) test('rollback on '+label,async()=>{
  const db=await fixture();try {
    await db.exec(setup);
    const before=await rights(db);
    await assert.rejects(db.exec(sql),error);
    await db.exec('rollback');
    assert.deepEqual(await rights(db),before);
  } finally {await db.close();}
});

