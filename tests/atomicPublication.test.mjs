import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { atomicPublicationEnabled, researchPublicationEnabled, publishAtomically } from "../app/lib/atomicPublication.mjs";
const opts={url:"https://example.invalid",key:"test",snapshot:{id:5,status:"inkorg",rubrik:"fixture"},article:{rubrik:"fixture"},fromStatus:"inkorg"};
const reply=(result,id=9,exists=true)=>Response.json({result,artikel_id:id,article_exists:exists});
test("all publication switches must be exact opt-ins",()=>{
  const flags={ATOMIC_PUBLICATION_ENABLED:"true",RESEARCH_MCP_ENABLED:"true",RESEARCH_MCP_STATUS_ENABLED:"true",RESEARCH_MCP_WRITES_ENABLED:"true",RESEARCH_MCP_PUBLISH_ENABLED:"true"};
  assert.equal(atomicPublicationEnabled({}),false);
  assert.equal(researchPublicationEnabled(flags),true);
  for (const k of Object.keys(flags)) for(const value of [undefined,"false","TRUE","1"])
    assert.equal(researchPublicationEnabled({...flags,[k]:value}),false);
});
test("RPC success only, no legacy write",async()=>{
  const requests=[];
  const result=await publishAtomically({...opts,fetchImpl:async(url,request)=>{requests.push([url,request]);return reply("committed")}});
  assert.deepEqual(result,{artikelId:9,replayed:false});
  assert.equal(requests.length,1);assert.equal(requests[0][0],opts.url+"/rest/v1/rpc/publicera_inlamning_atomiskt");
  assert.deepEqual(JSON.parse(requests[0][1].body),{p_id:5,p_expected:opts.snapshot,p_article:opts.article});
});
test("ambiguous response retries identical body and distinguishes replay",async()=>{
  for (const fail of [()=>{throw new Error("network")},()=>new Response(null,{status:502}),()=>new Response("bad json",{status:200})]){
    const requests=[];
    const result=await publishAtomically({...opts,fetchImpl:async(url,request)=>{
      requests.push([url,request.body]);return requests.length===1?fail():reply("replayed");
    }});
    assert.deepEqual(result,{artikelId:9,replayed:true});
    assert.deepEqual(requests[0],requests[1]);
  }
});
test("fail closed for missing RPC, unknown outcome, conflicts and deleted article",async()=>{
  let n=0;
  await assert.rejects(publishAtomically({...opts,fetchImpl:async()=>{n++;return new Response(null,{status:404})}}));
  assert.equal(n,1);
  n=0;
  await assert.rejects(publishAtomically({...opts,fetchImpl:async()=>{n++;return reply("committed",null)}}));
  assert.equal(n,2);
  for(const response of [reply("conflict"),reply("replayed",9,false)])
    assert.deepEqual(await publishAtomically({...opts,fetchImpl:async()=>response}),{konflikt:true});
  assert.deepEqual(await publishAtomically({...opts,fromStatus:"publicerad",fetchImpl:async()=>{throw Error("unexpected call")}}),{konflikt:true});
});
test("shared helper gates RPC; agent side effects and webhook are blocked for research",()=>{
  const source=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
  const db=source("app/lib/inlamningDb.js"), agent=source("app/api/agent/submit/route.js");
  const webhook=source("app/api/reaktiv-kommentar/route.js"), auth=source("app/lib/forskningsMcpAuth.mjs");
  assert.match(db,/if \(atomicPublicationEnabled\(\)\) \{\s+const result = await publishAtomically/);
  assert.match(db,/status=neq\.publicerad/);
  assert.match(agent,/if \(artikelId && !utfall\.replayed && !forskningsagent\(agentName\)\)/);
  assert.match(agent,/if \(forskning && !researchPublicationEnabled\(\)\)/);
  assert.match(auth,/if \(researchPublicationEnabled\(env\)\) allowedScopes\.push\("research:publish"\)/);
  assert.ok(webhook.indexOf("if (forskningsagent(record.forfattare))") < webhook.indexOf("const resultat = await Promise.allSettled"));
});
