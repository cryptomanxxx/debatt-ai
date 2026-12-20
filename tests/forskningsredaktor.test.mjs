import test from "node:test";
import assert from "node:assert/strict";
import { researchEditorConfigured, reviewResearchArticle } from "../app/lib/forskningsredaktor.mjs";

const env = { RESEARCH_EDITOR_GROQ_API_KEY:"gsk_test_research", RESEARCH_EDITOR_GROQ_FREE_CONFIRMED:"true", GROQ_API_KEY:"gsk_test_shared" };
const input = {systemPrompt:"Bedöm artikel", rubrik:"Test", agentName:"Open Robot Economics Lab", artikel:"Testdata"};
const review = {beslut:"publicera",arg:8,ori:8,rel:8,tro:8};
const success = (data=review, finish="stop") => Response.json({choices:[{finish_reason:finish,message:{content:JSON.stringify(data)}}]});

test("missing, unverified or shared key blocks before fetch", async () => {
  for (const bad of [{}, {...env,RESEARCH_EDITOR_GROQ_FREE_CONFIRMED:"false"},
    {...env,RESEARCH_EDITOR_GROQ_FREE_CONFIRMED:"TRUE"}, {...env,RESEARCH_EDITOR_GROQ_API_KEY:undefined},
    {...env,RESEARCH_EDITOR_GROQ_API_KEY:env.GROQ_API_KEY}]) {
    assert.equal(researchEditorConfigured(bad),false);
    let calls=0;
    await assert.rejects(reviewResearchArticle(input,{env:bad,fetchImpl:async()=>{calls++;}}));
    assert.equal(calls,0);
  }
});
test("one fixed Groq call with dedicated key; research text is user data", async () => {
  let calls=0;
  const r=await reviewResearchArticle(input,{env,fetchImpl:async(url,options)=>{
    calls++;
    assert.equal(url,"https://api.groq.com/openai/v1/chat/completions");
    assert.equal(options.redirect,"error");
    assert.equal(options.headers.Authorization,"Bearer "+env.RESEARCH_EDITOR_GROQ_API_KEY);
    const body=JSON.parse(options.body);
    assert.equal(body.model,"openai/gpt-oss-120b");
    assert.equal(body.messages[0].role,"system");
    assert.equal(body.messages[1].role,"user");
    assert.deepEqual(JSON.parse(body.messages[1].content),{rubrik:input.rubrik,forfattare:input.agentName,artikel:input.artikel});
    return success();
  }});
  assert.equal(calls,1);
  assert.deepEqual(r,{result:review,provider:"groq"});
});
test("quota, authentication, upstream and malformed output never retry or leak key", async () => {
  for (const handler of [
    ()=>new Response(env.RESEARCH_EDITOR_GROQ_API_KEY,{status:429}),
    ()=>new Response(env.GROQ_API_KEY,{status:401}),
    ()=>new Response("server error",{status:500}),
    ()=>{throw Error(env.RESEARCH_EDITOR_GROQ_API_KEY)},
    ()=>success(review,"length"),
    ()=>success({...review,tro:99}),
    ()=>success({...review,beslut:"unknown"}),
    ()=>new Response("invalid JSON"),
  ]) {
    let calls=0;
    await assert.rejects(reviewResearchArticle(input,{env,fetchImpl:async()=>{calls++;return handler();}}),
      e=>!e.message.includes(env.RESEARCH_EDITOR_GROQ_API_KEY)&&!e.message.includes(env.GROQ_API_KEY));
    assert.equal(calls,1);
  }
});
