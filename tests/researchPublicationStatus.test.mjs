import test from "node:test";
import assert from "node:assert/strict";
import {statusResult, lookupResearchPublication} from "../app/lib/researchPublicationStatus.mjs";
test("status projection never leaks fields and only links existing verified articles",()=>{
  assert.deepEqual(statusResult({state:"published",artikel_id:8,secret:"not exposed"},5),{id:5,state:"published",artikel_id:8,artikel_url:"/artikel/8"});
  assert.deepEqual(statusResult({state:"deleted",artikel_id:8},5),{id:5,state:"deleted",artikel_id:8,artikel_url:null});
  for(const state of ["pending","not_approved","published_unverified","unknown"])
    assert.deepEqual(statusResult({state,artikel_id:null},5),{id:5,state,artikel_id:null,artikel_url:null});
  assert.deepEqual(statusResult(null,5),{id:5,state:"not_found",artikel_id:null,artikel_url:null});
  for(const bad of [{state:"published",artikel_id:null},{state:"pending",artikel_id:8},{state:"bogus"},undefined])
    assert.throws(()=>statusResult(bad,5));
});
test("status uses one fixed read RPC with a server-resolved author",async()=>{
  const requests=[];
  const result=await lookupResearchPublication({agent:{namn:"Test Lab"},id:5,key:"fake",
    fetchImpl:async(url,request)=>{requests.push([url,request]);return Response.json({state:"pending",artikel_id:null})}});
  assert.deepEqual(result,{state:"pending",artikel_id:null});
  assert.equal(requests.length,1);
  assert.ok(requests[0][0].endsWith("/rpc/forsknings_publiceringsstatus"));
  assert.deepEqual(JSON.parse(requests[0][1].body),{p_id:5,p_agent:"Test Lab"});
  await assert.rejects(lookupResearchPublication({agent:{namn:"Test Lab"},id:5,key:"fake",fetchImpl:async()=>new Response(null,{status:404})}));
});
