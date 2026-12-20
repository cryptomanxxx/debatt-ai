import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { notifyPublication } from "../app/lib/publicationNotification.mjs";

const article = {rubrik:"<img src=x>\nRubrik", forfattare:"Test & Lab", motivering:"<script>alert(1)</script>", arg:8, ori:7, rel:8, tro:8};
function fixture() {
  const calls=[], logs=[];
  return {calls,logs,options:{apiKey:"fake-key",logger:{error:(...a)=>logs.push(a), info:(...a)=>logs.push(a)},fetchImpl:async(...a)=>{calls.push(a);return {ok:true,status:200}}}};
}
test("a new human or agent publication sends one escaped owner email with the exact article URL and scores",async()=>{
  for(const kalla of ["manniska","ai"]) {
    const f=fixture();
    await notifyPublication({artikelId:3209,replayed:false},{...article,kalla},f.options);
    assert.equal(f.calls.length,1);
    const [url,req]=f.calls[0];
    assert.equal(url,"https://api.resend.com/emails");
    assert.equal(req.method,"POST");
    assert.ok(req.signal instanceof AbortSignal);
    const payload=JSON.parse(req.body);
    assert.match(payload.subject,/Ny artikel publicerad:/);
    assert.ok(!payload.subject.includes("\n"));
    assert.match(payload.html,/https:\/\/www\.debatt-ai\.se\/artikel\/3209/);
    assert.match(payload.html,/7\.75\/10/);
    assert.match(payload.html,/&lt;img/);
    assert.match(payload.html,/Test &amp; Lab/);
    assert.doesNotMatch(payload.html,/<script>|<img/);
    assert.equal(f.logs[0][0],"Publication notification accepted");
  }
});
test("no email for replay, conflict, missing or invalid article ID",async()=>{
  const f=fixture();
  for(const result of [{artikelId:1,replayed:true},{artikelId:2,konflikt:true},{konflikt:true},{artikelId:null},{artikelId:"5"},{artikelId:-1},undefined]) {
    await notifyPublication(result,article,f.options);
  }
  assert.equal(f.calls.length,0);
});
test("missing credentials, provider rejection and network failures never throw or retry",async()=>{
  const f=fixture();
  await notifyPublication({artikelId:9},article,{...f.options,apiKey:""});
  assert.equal(f.calls.length,0);
  assert.match(f.logs[0][0],/missing/);
  let attempts=0;
  for(const fetchImpl of [async()=>{attempts++;return {ok:false,status:429}},async()=>{attempts++;throw new Error("secret response")}]) {
    await notifyPublication({artikelId:9},article,{...f.options,fetchImpl});
  }
  assert.equal(attempts,2);
  assert.equal(f.logs.length,3);
  assert.doesNotMatch(JSON.stringify(f.logs),/secret response|fake-key/);
});
test("notification is awaited until the provider responds",async()=>{
  const f=fixture();
  let resolve, finished=false;
  const pending=notifyPublication({artikelId:9},article,{...f.options,fetchImpl:()=>new Promise(r=>resolve=r)}).then(()=>{finished=true});
  await Promise.resolve();
  assert.equal(finished,false);
  resolve({ok:true,status:200});
  await pending;
  assert.equal(finished,true);
});
test("all three routes use the shared publication function; old direct send paths are removed",()=>{
  const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
  const db=read("app/lib/inlamningDb.js");
  assert.equal((db.match(/await notifyPublication\(result, article\)/g)||[]).length,2);
  for(const path of ["app/api/skicka-in/publicera/route.js","app/api/admin/inlamningar/route.js","app/api/agent/submit/route.js"]) assert.match(read(path),/await publiceraInlamning\(/);
  assert.doesNotMatch(read("app/client.js"),/fetch\("\/api\/notify"/);
  assert.match(read("app/api/notify/route.js"),/status: 410/);
  assert.match(read("app/api/agent/submit/route.js"),/!utfall.replayed && !forskningsagent\(agentName\)/);
  assert.doesNotMatch(read("app/api/agent/submit/route.js"),/Ny artikel publicerad \(agent\):/);
});
