import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { COMMENT_PAGE, commentQuery, commentSource, exactCount, insertSourcedComment } from "../app/lib/adminModeration.mjs";
import { POST } from "../app/api/admin/moderering/route.js";

const agents = ["Jurist","Den sura","Filmrecensenten"];
const query = (filter, offset=0, hasSource=true) => new URLSearchParams(commentQuery(filter,offset,agents,hasSource));

test("Kommentarer filtreras på databassidan före sidindelning, med stabil ordning", () => {
  const human = query("manniska", 1000);
  assert.equal(human.get("limit"), String(COMMENT_PAGE));
  assert.equal(human.get("offset"), "1000");
  assert.equal(human.get("order"), "skapad.desc.nullslast,id.desc");
  assert.equal(human.get("or"), '(kalla.eq.manniska,and(kalla.is.null,or(namn.not.in.("Jurist","Den sura","Filmrecensenten"),namn.is.null)))');
  assert.equal(query("ai").get("or"), '(kalla.eq.ai,and(kalla.is.null,namn.in.("Jurist","Den sura","Filmrecensenten")))');
  assert.equal(query("aldre").get("kalla"), "is.null");
  assert.equal(query("alla").get("or"), null);
  assert.equal(query("manniska",0,false).get("or"), '(namn.not.in.("Jurist","Den sura","Filmrecensenten"),namn.is.null)');
  assert.equal(query("ai",0,false).get("namn"), 'in.("Jurist","Den sura","Filmrecensenten")');
  assert.throws(() => query("fel"));
  assert.throws(() => query("alla",-1));
});

test("Verifierad källa går före namnet, äldre namn är uttryckligen en uppskattning", () => {
  assert.deepEqual(commentSource({namn:"Jurist",kalla:"manniska"},agents),{type:"manniska",inferred:false});
  assert.deepEqual(commentSource({namn:"Marcus",kalla:"ai"},agents),{type:"ai",inferred:false});
  assert.deepEqual(commentSource({namn:"Jurist"},agents),{type:"ai",inferred:true});
  assert.deepEqual(commentSource({namn:"Marcus",kalla:null},agents),{type:"manniska",inferred:true});
  assert.deepEqual(commentSource({namn:null},agents),{type:"manniska",inferred:true});
});

test("Exakt antal oberoende av sidstorlek, fel blir inte noll", () => {
  assert.equal(exactCount("0-49/3257"),3257);
  assert.equal(exactCount("*/0"),0);
  assert.throws(() => exactCount("0-49/*"));
});

test("Skrivvägar märker ursprung och faller bara tillbaka när kolumnen saknas", async () => {
  const row = {artikel_id:7,namn:"Jurist",text:"En mänsklig kommentar"};
  const calls = [];
  const response = await insertSourcedComment("https://db.example",{},row,"manniska",async (_url,opts)=>{
    calls.push(JSON.parse(opts.body));
    return calls.length===1 ? Response.json({code:"PGRST204",message:"Could not find the 'kalla' column"},{status:400}) : new Response(null,{status:201});
  });
  assert.equal(response.status,201);
  assert.deepEqual(calls,[{...row,kalla:"manniska"},row]);
  let attempts=0;
  const failed = await insertSourcedComment("https://db.example",{},row,"ai",async (_url,opts)=>{
    attempts++;
    assert.equal(JSON.parse(opts.body).kalla,"ai");
    return Response.json({code:"23503",message:"FK error"},{status:409});
  });
  assert.equal(failed.status,409);
  assert.equal(attempts,1);
});

test("Admin-API kräver lösenord, frågar före limit, hanterar tomma och raderade rader", async t => {
  const pw=process.env.ADMIN_SECRET, key=process.env.SUPABASE_SERVICE_ROLE_KEY, original=globalThis.fetch;
  process.env.ADMIN_SECRET="test-admin";
  process.env.SUPABASE_SERVICE_ROLE_KEY="test-service-role";
  t.after(()=>{
    globalThis.fetch=original;
    if(pw===undefined) delete process.env.ADMIN_SECRET; else process.env.ADMIN_SECRET=pw;
    if(key===undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY; else process.env.SUPABASE_SERVICE_ROLE_KEY=key;
  });
  const call = (action,args={},password="test-admin") => POST(new Request("https://example.test/api/admin/moderering",{method:"POST",body:JSON.stringify({pw:password,action,...args})}));
  let calls=0;
  globalThis.fetch=async (url, opts)=>{
    calls++;
    assert.equal(opts.headers.Authorization,"Bearer test-service-role");
    const q=new URL(url).searchParams;
    if(opts.method==="DELETE") return Response.json([]);
    if(q.get("offset")==="3500") return Response.json({}, {status:416,headers:{"content-range":"*/3150"}});
    assert.equal(q.get("limit"),"50");
    assert.match(q.get("or"), /kalla\.eq\.manniska/);
    return Response.json([{id:1,namn:"Jurist",kalla:"manniska"}],{headers:{"content-range":"0-0/3150"}});
  };
  assert.equal((await call("kommentarer",{filter:"manniska",offset:0},"fel")).status,401);
  assert.equal(calls,0);
  const list=await (await call("kommentarer",{filter:"manniska",offset:0})).json();
  assert.equal(list.total,3150);
  assert.equal(list.rows[0].source.inferred,false);
  assert.deepEqual((await (await call("kommentarer",{filter:"manniska",offset:3500})).json()).rows,[]);
  assert.equal((await call("radera-kommentar",{id:12})).status,404);
  assert.equal((await call("radera-kommentar",{id:"0&foo=bar"})).status,400);
  globalThis.fetch=async (url)=>{
    const q=new URL(url).searchParams;
    if(q.get("select").endsWith(",kalla")) return Response.json({code:"42703",message:"column kommentarer.kalla does not exist"},{status:400});
    assert.match(q.get("or"),/namn.not.in/);
    return Response.json([{id:2,namn:"Marcus"}],{headers:{"content-range":"0-0/1"}});
  };
  const legacy=await (await call("kommentarer",{filter:"manniska",offset:0})).json();
  assert.equal(legacy.hasSource,false);
  assert.equal(legacy.rows[0].source.inferred,true);
});

test("Raderingslogg är en DB-trigger, ingen gissning via ID-luckor",()=>{
  const sql=readFileSync(new URL("../supabase/supabase_admin_moderering.sql",import.meta.url),"utf8");
  assert.match(sql,/after delete on public\.artiklar\s+for each row/i);
  assert.match(sql,/values \(old\.id, old\.kalla\)/i);
  assert.match(sql,/revoke all on public\.artikel_raderingslogg from public, anon, authenticated/i);
  const route=readFileSync(new URL("../app/api/admin/delete-artikel/route.js",import.meta.url),"utf8");
  assert.match(route,/Prefer: "return=representation"/);
  assert.match(route,/if \(!deleted\?\.length\).*status: 404/);
});
