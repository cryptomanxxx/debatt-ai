import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPair, SignJWT } from "jose";
import { RESOURCE, METADATA, readMcpConfig, protectedResource } from "../app/lib/forskningsMcpAuth.mjs";
import { handleResearchMcp } from "../app/lib/forskningsMcp.mjs";

const ROBOT = "debatt-ai-open-robot-economics-lab";
const ASTRO = "debatt-ai-open-astronomy-lab";
const ROBOT_KEY = "r".repeat(64), ASTRO_KEY = "a".repeat(64);
const issuer = "https://issuer.example.invalid";
const grants = [
  { subject: "owner", clientId: "robot-client", repos: [ROBOT], writeRepos: [ROBOT], scopes: ["research:submit","research:publish"] },
  { subject: "owner", clientId: "astronomy-client", repos: [ASTRO], writeRepos: [ASTRO], scopes: ["research:submit"] },
];
const env = { RESEARCH_MCP_ENABLED: "true", RESEARCH_MCP_TOKEN_PROFILE: "rfc9068", RESEARCH_MCP_WRITES_ENABLED: "true", RESEARCH_MCP_PUBLISH_ENABLED: "true", ATOMIC_PUBLICATION_ENABLED: "true", RESEARCH_MCP_STATUS_ENABLED: "true", RESEARCH_MCP_OAUTH_ISSUER: issuer,
  RESEARCH_MCP_OAUTH_JWKS: issuer + "/jwks", RESEARCH_MCP_GRANTS: JSON.stringify(grants),
  RESEARCH_AGENT_API_KEYS: JSON.stringify({ [ROBOT_KEY]: ROBOT, [ASTRO_KEY]: ASTRO }) };
const { publicKey, privateKey } = await generateKeyPair("RS256");
const otherKey = (await generateKeyPair("RS256")).privateKey;
async function token(overrides = {}, signingKey = privateKey, header = { alg: "RS256", typ: "at+jwt" }) {
  const now = Math.floor(Date.now()/1000);
  return new SignJWT({ iss: issuer, aud: RESOURCE, sub: "owner", client_id: "robot-client",
    scope: "research:submit research:publish", jti: "test-token-id", iat: now, exp: now + 600, ...overrides })
    .setProtectedHeader(header).sign(signingKey);
}
const previewArgs = { repo: ROBOT, rubrik: "Kapitalbildningsparadoxen", artikel: "Forskningsutkast", kategori: "Ekonomi", bild_url: "https://raw.githubusercontent.com/cryptomanxxx/" + ROBOT + "/" + "a".repeat(40) + "/research/article-images/cover.webp", bild_fotograf: "AI-genererad illustration" };
let n = 0;
const auth = await token();
function req(method, params, bearer = auth, headers = {}) {
  const h = { "Content-Type": "application/json", Accept: "application/json, text/event-stream",
    "MCP-Protocol-Version": "2025-11-25", ...headers };
  if (bearer) h.Authorization = "Bearer " + bearer;
  return new Request(RESOURCE, { method: "POST", headers: h, body: JSON.stringify({
    jsonrpc: "2.0", id: ++n, method, params }) });
}
function fixture() {
  const calls = [];
  let used = false;
  const receipt = { id: 21, artikel: { forfattare: "Open Robot Economics Lab", artikel: previewArgs.artikel }, extra: "fixed" };
  const signed = { receipt, token: "test-signature" };
  const submit = async request => {
    const body = await request.json(); calls.push(body);
    if (body.mode === "confirm") {
      if (used) return Response.json({ fel: "already handled" }, { status: 409 });
      if (JSON.stringify(body.godkannande) !== JSON.stringify(signed)) return Response.json({ fel: "invalid signature" }, { status: 403 });
      used = true;
      return Response.json({ agent: body.forfattare, id: 21, beslut: "publicera", publicerad: true, artikel_id: 99, artikel_url: "/artikel/99" });
    }
    const rejected = body.artikel === "reject";
    return Response.json({ agent: body.forfattare, id: 21, beslut: rejected ? "avvisa" : "publicera",
      publicerad: false, motivering: "test review", poang: { arg: 8, ori: 8, rel: 8, tro: 8 },
      godkannande: rejected ? null : signed, api_key: body.api_key, internalSecret: "should-not-leak" });
  };
  return { calls, submit };
}
async function rpc(method, params, opts = {}) {
  const f = opts.fixture ?? fixture();
  const response = await handleResearchMcp(req(method, params, opts.bearer === undefined ? auth : opts.bearer, opts.headers),
    { env: opts.env ?? env, submit: f.submit, keyResolver: publicKey, lookup: opts.lookup });
  const result = await response.json();
  return { response, result, calls: f.calls };
}
const content = r => JSON.parse(r.result.result.content[0].text);
const tool = (name, args, opts) => rpc("tools/call", { name, arguments: args }, opts);

test("fail closed before config; protected resource metadata is explicit", async () => {
  const r = await rpc("tools/list", {}, { env: {} });
  assert.equal(r.response.status, 503);
  assert.equal(r.calls.length, 0);
  assert.equal(readMcpConfig({...env,RESEARCH_MCP_GRANTS:"[]"}),null);
  assert.equal(readMcpConfig({...env,RESEARCH_MCP_OAUTH_JWKS:"http://issuer.invalid/jwks"}),null);
  assert.equal(readMcpConfig({...env,RESEARCH_MCP_GRANTS:JSON.stringify([...grants,grants[0]])}),null);
  assert.deepEqual(protectedResource(readMcpConfig(env)).authorization_servers,[issuer]);
  assert.equal(protectedResource(readMcpConfig(env)).resource,RESOURCE);
});
test("reject unauthenticated, forged, expired, wrong issuer and wrong audience tokens", async () => {
  for (const bearer of [null, "fake", await token({}, otherKey), await token({ exp: 1 }),
    await token({ iss: "https://evil.invalid" }), await token({ aud: "authenticated" }),
    await token({ aud: [RESOURCE, "another-service"] }), await token({ client_id: undefined })]) {
    const r = await rpc("tools/list", {}, { bearer });
    assert.equal(r.response.status, 401);
    assert.ok(r.response.headers.get("WWW-Authenticate").includes(METADATA));
    assert.equal(r.calls.length, 0);
  }
  for(const override of [{ sub:"other" }, {client_id:"other"}, {scope:"openid"}]) {
    const r = await rpc("tools/list", {}, { bearer:await token(override) });
    assert.equal(r.response.status,403);
  }
  assert.equal((await rpc("tools/list", {}, {headers:{origin:"https://evil.invalid"}})).response.status,403);
});
test("real MCP initialize and authenticated tool discovery", async () => {
  const init = await rpc("initialize", { protocolVersion:"2025-11-25", capabilities:{}, clientInfo:{name:"test",version:"1"} });
  assert.equal(init.response.status,200);
  assert.equal(init.result.result.serverInfo.name,"Debatt-AI Research");
  const list = await rpc("tools/list",{});
  assert.deepEqual(list.result.result.tools.map(t=>t.name),["list_research_agents","preview_article","publish_article"]);
  const astro = await rpc("tools/list",{}, {bearer:await token({client_id:"astronomy-client"})});
  assert.deepEqual(astro.result.result.tools.map(t=>t.name),["list_research_agents","preview_article"]);
  const robot = await tool("list_research_agents",{});
  assert.deepEqual(content(robot).agents.map(a=>a.repo),[ROBOT]);
});
test("MCP preview uses only internal key and exact identity, never exposes secret", async () => {
  const r = await tool("preview_article", previewArgs);
  assert.equal(r.response.status,200);
  assert.equal(r.calls[0].api_key,ROBOT_KEY);
  assert.equal(r.calls[0].forfattare,"Open Robot Economics Lab");
  assert.equal(r.calls[0].mode,"preview");
  assert.equal(r.calls[0].bild_url,previewArgs.bild_url);
  assert.equal(r.calls[0].bild_fotograf,previewArgs.bild_fotograf);
  assert.equal(content(r).publicerad,false);
  assert.ok(content(r).godkannande);
  assert.ok(!JSON.stringify(r.result).includes(ROBOT_KEY));
  assert.ok(!JSON.stringify(r.result).includes("should-not-leak"));
});
test("cross-repo, key override and author spoof are rejected before editor", async () => {
  for (const args of [{...previewArgs,repo:ASTRO},{...previewArgs,repo:"debatt-ai-orchestrator"},{...previewArgs,repo:"debatt-ai-open-photonic-lab"},{...previewArgs,api_key:ASTRO_KEY},{...previewArgs,forfattare:"Nationalekonom"},{...previewArgs,mode:"confirm"}]) {
    const r = await tool("preview_article",args);
    assert.equal(r.calls.length,0);
    assert.ok(r.result.error || r.result.result.isError);
  }
  const r = await tool("preview_article", previewArgs, {env:{...env,RESEARCH_AGENT_API_KEYS:"{}"}});
  assert.equal(content(r).status,503);
  assert.equal(r.calls.length,0);
});
test("signed approval is opaque in transport, exact on confirm and cannot be replayed", async () => {
  const f = fixture();
  const draft = await tool("preview_article",previewArgs,{fixture:f});
  const approval = content(draft).godkannande;
  const malformed = await tool("publish_article",{repo:ROBOT,godkannande:"bad"},{fixture:f});
  assert.equal(content(malformed).status,403);
  assert.equal(f.calls.length,1);
  const tampered = JSON.parse(Buffer.from(approval,"base64url").toString("utf8"));
  tampered.receipt.artikel.artikel = "changed";
  const changed = await tool("publish_article",{repo:ROBOT,godkannande:Buffer.from(JSON.stringify(tampered)).toString("base64url")},{fixture:f});
  assert.equal(content(changed).status,403);
  const good = await tool("publish_article",{repo:ROBOT,godkannande:approval},{fixture:f});
  assert.equal(content(good).publicerad,true);
  assert.equal(content(good).artikel_id,99);
  const repeat = await tool("publish_article",{repo:ROBOT,godkannande:approval},{fixture:f});
  assert.equal(content(repeat).status,409);
});
test("nonapproved draft cannot produce receipt; preview-only identity cannot publish",async()=>{
  const rejected = await tool("preview_article",{...previewArgs,artikel:"reject"});
  assert.equal(content(rejected).godkannande,null);
  const limited = await tool("publish_article",{repo:ROBOT,godkannande:"bad"},{bearer:await token({scope:"research:submit"})});
  assert.equal(limited.calls.length,0);
  assert.ok(limited.result.error || limited.result.result.isError);
});

test("read-only pilot independently blocks every write tool even with signed write scopes and grants", async () => {
  const pilotGrants = [
    { ...grants[0], scopes: ["research:read","research:submit","research:publish"] },
    { ...grants[1], scopes: ["research:read"] },
  ];
  const pilotEnv = { ...env, RESEARCH_MCP_WRITES_ENABLED: undefined, RESEARCH_MCP_GRANTS: JSON.stringify(pilotGrants) };
  delete pilotEnv.RESEARCH_AGENT_API_KEYS;
  assert.deepEqual(protectedResource(readMcpConfig(pilotEnv)).scopes_supported,["research:read"]);
  for (const [clientId, expected] of [["robot-client",ROBOT],["astronomy-client",ASTRO]]) {
    const bearer = await token({client_id:clientId,scope:"research:read research:submit research:publish"});
    const f = fixture();
    const opts = {env:pilotEnv,bearer,fixture:f};
    const init = await rpc("initialize",{protocolVersion:"2025-11-25",capabilities:{},clientInfo:{name:"pilot",version:"1"}},opts);
    assert.equal(init.response.status,200);
    const list = await rpc("tools/list",{},opts);
    assert.deepEqual(list.result.result.tools.map(t=>t.name),["list_research_agents"]);
    const agents = await tool("list_research_agents",{},opts);
    assert.deepEqual(content(agents),{agents:content(agents).agents.filter(a=>a.repo===expected),scopes:["research:read"]});
    assert.equal(content(agents).agents.length,1);
    for (const [name,args] of [["preview_article",previewArgs],["publish_article",{repo:expected,godkannande:"bad"}]]) {
      const result = await tool(name,args,opts);
      assert.ok(result.result.error || result.result.result.isError);
    }
    assert.equal(f.calls.length,0);
  }
  assert.equal((await rpc("tools/list",{}, {env:pilotEnv,bearer:await token({scope:"research:submit research:publish"})})).response.status,403);
  const readonlyGrant = await rpc("tools/list",{}, {env:{...pilotEnv,RESEARCH_MCP_WRITES_ENABLED:"true"},bearer:await token({client_id:"astronomy-client",scope:"research:read research:submit research:publish"})});
  assert.deepEqual(readonlyGrant.result.result.tools.map(t=>t.name),["list_research_agents"]);
  assert.deepEqual(protectedResource(readMcpConfig(env)).scopes_supported,["research:read","research:submit","research:publish"]);
});

test("RFC 9068 profile is explicit; ID tokens and overlong lifetimes fail closed", async () => {
  for (const profile of [undefined, "jwt", "auth0"]) {
    const r = await rpc("tools/list", {}, { env: {...env, RESEARCH_MCP_TOKEN_PROFILE: profile} });
    assert.equal(r.response.status, 503);
    assert.equal(r.calls.length, 0);
  }
  const now = Math.floor(Date.now()/1000);
  for (const bearer of [
    await token({}, privateKey, {alg:"RS256",typ:"JWT"}),
    await token({}, privateKey, {alg:"RS256"}),
    await token({jti:undefined}), await token({jti:" "}), await token({jti:123}),
    await token({iat:now,exp:now+3601}), await token({iat:now,exp:now}),
    await token({iat:now-120,exp:now-60}),
  ]) {
    const r = await rpc("tools/list", {}, { bearer });
    assert.equal(r.response.status, 401);
    assert.equal(r.calls.length, 0);
  }
  const valid = await rpc("tools/list", {}, {
    bearer: await token({iat:now,exp:now+3600}, privateKey, {alg:"RS256",typ:"application/at+jwt"})
  });
  assert.equal(valid.response.status, 200);
});


test("submission pilot preserves both read identities but restricts writes to one lab; publication requires separate opt-in", async () => {
  const pilotGrant = { subject: "owner", clientId: "robot-client", repos: [ROBOT, ASTRO],
    writeRepos: [ROBOT], scopes: ["research:read","research:submit","research:publish"] };
  const pilotEnv = { ...env, RESEARCH_MCP_GRANTS: JSON.stringify([pilotGrant]), RESEARCH_MCP_PUBLISH_ENABLED: undefined };
  const bearer = await token({ scope: "research:read research:submit research:publish" });
  const f = fixture();
  const opts = {env:pilotEnv,bearer,fixture:f};
  assert.deepEqual(protectedResource(readMcpConfig(pilotEnv)).scopes_supported, ["research:read","research:submit"]);
  assert.deepEqual((await rpc("tools/list",{},opts)).result.result.tools.map(t=>t.name), ["list_research_agents","preview_article"]);
  const agents = content(await tool("list_research_agents",{},opts));
  assert.deepEqual(agents.agents.map(a=>a.repo), [ROBOT,ASTRO]);
  assert.deepEqual(agents.scopes, ["research:read","research:submit"]);
  const denied = await tool("preview_article",{...previewArgs,repo:ASTRO},opts);
  assert.equal(content(denied).status,403);
  const draft = content(await tool("preview_article", previewArgs, opts));
  assert.equal(draft.publicerad,false);
  assert.equal(f.calls.length,1);
  const publish = await tool("publish_article",{repo:ROBOT,godkannande:draft.godkannande},opts);
  assert.ok(publish.result.error || publish.result.result.isError);
  assert.equal(f.calls.length,1);
  for (const invalid of [undefined, [], ["unknown"], [ASTRO, "unknown"], ROBOT]) {
    const bad = {...pilotEnv, RESEARCH_MCP_GRANTS:JSON.stringify([{...pilotGrant,writeRepos:invalid}])};
    assert.equal(readMcpConfig(bad),null);
    assert.equal((await rpc("tools/list",{}, {...opts,env:bad})).response.status,503);
  }
  for (const flag of [undefined,"false","TRUE","1"]) {
    assert.deepEqual(protectedResource(readMcpConfig({...pilotEnv,RESEARCH_MCP_PUBLISH_ENABLED:flag})).scopes_supported, ["research:read","research:submit"]);
  }
  const masterOff = {...pilotEnv, RESEARCH_MCP_WRITES_ENABLED:undefined, RESEARCH_MCP_PUBLISH_ENABLED:"true"};
  assert.deepEqual(protectedResource(readMcpConfig(masterOff)).scopes_supported, ["research:read"]);
  assert.deepEqual((await rpc("tools/list",{}, {...opts,env:masterOff})).result.result.tools.map(t=>t.name), ["list_research_agents"]);
  assert.equal(f.calls.length,1);
});

test("existing read-only production grant needs no writeRepos and remains read-only with both switches on", async () => {
  const grant = {subject:"owner",clientId:"robot-client",repos:[ROBOT,ASTRO],scopes:["research:read"]};
  const bearer = await token({scope:"research:read research:submit research:publish"});
  const opts = {env:{...env,RESEARCH_MCP_GRANTS:JSON.stringify([grant])},bearer};
  assert.deepEqual((await rpc("tools/list",{},opts)).result.result.tools.map(t=>t.name),["list_research_agents"]);
  assert.deepEqual(content(await tool("list_research_agents",{},opts)).agents.map(a=>a.repo),[ROBOT,ASTRO]);
  assert.equal((await tool("preview_article",previewArgs,opts)).calls.length,0);
});

test("publication scope and tool remain unavailable without atomic opt-in", async () => {
  const grant={subject:"owner",clientId:"robot-client",repos:[ROBOT],writeRepos:[ROBOT],scopes:["research:read","research:submit","research:publish"]};
  const bearer=await token({scope:"research:read research:submit research:publish"});
  for(const flag of [undefined,"false","TRUE","1"]){
    const opts={env:{...env,ATOMIC_PUBLICATION_ENABLED:flag,RESEARCH_MCP_GRANTS:JSON.stringify([grant])},bearer};
    assert.deepEqual(protectedResource(readMcpConfig(opts.env)).scopes_supported,["research:read","research:submit"]);
    assert.deepEqual((await rpc("tools/list",{},opts)).result.result.tools.map(t=>t.name),["list_research_agents","preview_article"]);
    const blocked=await tool("publish_article",{repo:ROBOT,godkannande:"bad"},opts);
    assert.ok(blocked.result.error || blocked.result.result.isError);
    assert.equal(blocked.calls.length,0);
  }
});

test("status is separately opt-in, read-only even with write switches off, and repo-bound", async () => {
  const grant={subject:"owner",clientId:"robot-client",repos:[ROBOT],scopes:["research:read"]};
  const bearer=await token({scope:"research:read"});
  const calls=[];
  const opts={env:{...env,RESEARCH_MCP_GRANTS:JSON.stringify([grant]),RESEARCH_MCP_WRITES_ENABLED:undefined},
    bearer,lookup:async ({agent,id})=>{calls.push({repo:agent.repo,id});return {state:"published",artikel_id:88,secret:"not exposed"}}};
  assert.deepEqual((await rpc("tools/list",{},opts)).result.result.tools.map(t=>t.name),["list_research_agents","get_publication_status"]);
  const ok=await tool("get_publication_status",{repo:ROBOT,id:21},opts);
  assert.deepEqual(content(ok),{id:21,state:"published",artikel_id:88,artikel_url:"/artikel/88"});
  assert.equal(ok.calls.length,0);
  assert.equal(content(await tool("get_publication_status",{repo:ASTRO,id:21},opts)).status,403);
  const illegal=await tool("get_publication_status",{repo:ROBOT,id:0},opts);
  assert.ok(illegal.result.error || illegal.result.result.isError);
  const off={...opts,env:{...opts.env,RESEARCH_MCP_STATUS_ENABLED:undefined}};
  assert.deepEqual((await rpc("tools/list",{},off)).result.result.tools.map(t=>t.name),["list_research_agents"]);
  assert.deepEqual(calls,[{repo:ROBOT,id:21}]);
  const missing=await tool("get_publication_status",{repo:ROBOT,id:21},{...opts,lookup:async()=>null});
  assert.equal(content(missing).state,"not_found");
  const unavailable=await tool("get_publication_status",{repo:ROBOT,id:21},{...opts,lookup:async()=>{throw Error("private secret")}});
  assert.equal(content(unavailable).status,503);
  assert.equal(JSON.stringify(unavailable.result).includes("private secret"),false);
});
test("status requires read scope, and publication requires status opt-in",async()=>{
  const opts={lookup:async()=>{throw Error("must not be called")}};
  assert.deepEqual((await rpc("tools/list",{},opts)).result.result.tools.map(t=>t.name),["list_research_agents","preview_article","publish_article"]);
  for(const flag of [undefined,"false","TRUE","1"]){
    const noStatus={...env,RESEARCH_MCP_STATUS_ENABLED:flag};
    assert.equal(readMcpConfig(noStatus).allowedScopes.includes("research:publish"),false);
  }
});

test("research preview requires approved cover source and passes validated gallery", async () => {
  for (const args of [
    {...previewArgs, bild_url: undefined},
    {...previewArgs, bild_url: "https://image.example.invalid/cover.png"},
    {...previewArgs, bild_fotograf: ""},
    {...previewArgs, galleri: [{url: previewArgs.bild_url}]},
  ]) assert.equal((await tool("preview_article",args)).calls.length,0);
  const gallery = [{url: previewArgs.bild_url.replace("cover.webp","figure.webp"), alt:"Illustration", kredit:"Lab"}];
  const r = await tool("preview_article",{...previewArgs,galleri:gallery});
  assert.deepEqual(r.calls[0].galleri,gallery);
});

test("additional repo key still requires the separate OAuth grant and exact author", async () => {
  const repo = "debatt-ai-orchestrator";
  const key = "c".repeat(64);
  const extra = JSON.stringify({ [key]: repo });
  const args = { ...previewArgs, repo, bild_url: previewArgs.bild_url.replace(ROBOT, repo) };
  const withoutGrant = await tool("preview_article",args,{env:{...env,RESEARCH_AGENT_API_KEYS_ADDITIONAL:extra}});
  assert.equal(withoutGrant.calls.length,0);
  const grant = { ...grants[0], repos: [ROBOT,repo], writeRepos:[ROBOT,repo] };
  const granted = { ...env, RESEARCH_MCP_GRANTS: JSON.stringify([grant,grants[1]]), RESEARCH_AGENT_API_KEYS_ADDITIONAL:extra };
  const r = await tool("preview_article",args,{env:granted});
  assert.equal(r.calls.length,1);
  assert.equal(r.calls[0].api_key,key);
  assert.equal(r.calls[0].forfattare,"Professor Oraklet");
  assert.ok(!JSON.stringify(r.result).includes(key));
  const missing = await tool("preview_article",args,{env:{...granted,RESEARCH_AGENT_API_KEYS_ADDITIONAL:undefined}});
  assert.equal(missing.calls.length,0);
  assert.equal(content(missing).status,503);
});

test("Claude Code publication bridge requires explicit repo grant and independent keys; signed approval stays repo-bound", async () => {
  const labs = [
    ["debatt-ai-open-quantum-lab", "Open Quantum Lab"],
    ["debatt-ai-open-energy-system-lab", "Open Energy System Lab"],
    ["debatt-ai-open-model-lab", "Open Model Lab"],
    ["debatt-ai-open-mathematics-lab", "Open Mathematics Lab"],
  ];
  const repos = labs.map(([repo])=>repo);
  const keys = ["1","2","3","4"].map(v=>v.repeat(64));
  const provisioned = {...env, RESEARCH_AGENT_API_KEYS_CLAUDE_CODE: JSON.stringify(Object.fromEntries(repos.map((repo,i)=>[keys[i],repo])))};
  const granted = {...provisioned, RESEARCH_MCP_GRANTS: JSON.stringify([
    {...grants[0],repos:[ROBOT,...repos],writeRepos:[ROBOT,...repos]}, grants[1],
  ])};
  assert.deepEqual(content(await tool("list_research_agents",{}, {env:granted})).agents.map(a=>a.repo),[ROBOT,...repos]);
  for (const [i,[repo,namn]] of labs.entries()) {
    const args = {...previewArgs,repo,bild_url:previewArgs.bild_url.replace(ROBOT,repo)};
    const ungranted = await tool("preview_article",args,{env:provisioned});
    assert.equal(content(ungranted).status,403);
    assert.equal(ungranted.calls.length,0);
    const unconfigured = await tool("preview_article",args,{env:{...granted,RESEARCH_AGENT_API_KEYS_CLAUDE_CODE:undefined}});
    assert.equal(content(unconfigured).status,503);
    assert.equal(unconfigured.calls.length,0);
    const otherClient = await tool("preview_article",args,{env:granted,bearer:await token({client_id:"astronomy-client"})});
    assert.equal(content(otherClient).status,403);
    const calls = [];
    const signed = {token:"mock-signature",receipt:{id:31,artikel:{forfattare:namn,artikel:args.artikel}}};
    const fixture = {calls,submit:async request=>{
      const body = await request.json(); calls.push(body);
      if (body.mode === "confirm") {
        assert.deepEqual(body.godkannande,signed);
        return Response.json({agent:namn,id:31,beslut:"publicera",publicerad:true,artikel_id:100});
      }
      return Response.json({agent:namn,id:31,beslut:"publicera",publicerad:false,godkannande:signed});
    }};
    const opts = {env:granted,fixture};
    const draft = await tool("preview_article",args,opts);
    assert.equal(calls[0].forfattare,namn);
    assert.equal(calls[0].api_key,keys[i]);
    assert.ok(!JSON.stringify(draft.result).includes(keys[i]));
    const approval = content(draft).godkannande;
    assert.ok(approval);
    const swap = await tool("publish_article",{repo:repos[(i+1)%repos.length],godkannande:approval},opts);
    assert.equal(content(swap).status,403);
    assert.equal(calls.length,1);
    const published = await tool("publish_article",{repo,godkannande:approval},opts);
    assert.equal(content(published).publicerad,true);
    assert.equal(calls[1].api_key,keys[i]);
    assert.equal(calls[1].forfattare,namn);
  }
});


test("separate Claude read-only client is isolated while existing ChatGPT retains all eight repos and write scopes", async () => {
  const claudeRepos = ["debatt-ai-open-quantum-lab", "debatt-ai-open-energy-system-lab",
    "debatt-ai-open-model-lab", "debatt-ai-open-mathematics-lab"];
  const allRepos = [ROBOT, ASTRO, "debatt-ai-orchestrator", "debatt-ai-open-photonic-lab", ...claudeRepos];
  const allScopes = ["research:read", "research:submit", "research:publish"];
  const dualGrants = [
    { subject: "owner", clientId: "chatgpt-test", repos: allRepos, writeRepos: allRepos, scopes: allScopes },
    { subject: "owner", clientId: "claude-test", repos: claudeRepos, writeRepos: claudeRepos, scopes: ["research:read"] },
  ];
  const dualEnv = { ...env, RESEARCH_MCP_GRANTS: JSON.stringify(dualGrants) };
  assert.ok(readMcpConfig(dualEnv));
  const f = fixture();
  for (const scope of ["research:read", allScopes.join(" ")]) {
    const bearer = await token({ client_id: "claude-test", scope });
    const opts = { env: dualEnv, bearer, fixture: f };
    const list = await rpc("tools/list", {}, opts);
    assert.deepEqual(list.result.result.tools.map(t => t.name), ["list_research_agents"]);
    const agents = content(await tool("list_research_agents", {}, opts));
    assert.deepEqual(agents.agents.map(a => a.repo), claudeRepos);
    assert.deepEqual(agents.scopes, ["research:read"]);
    for (const repo of [claudeRepos[0], ROBOT]) {
      const preview = await tool("preview_article", { ...previewArgs, repo }, opts);
      const publish = await tool("publish_article", { repo, godkannande: "bad" }, opts);
      assert.ok(preview.result.error || preview.result.result.isError);
      assert.ok(publish.result.error || publish.result.result.isError);
    }
  }
  assert.equal(f.calls.length, 0);
  const chatgpt = { env: dualEnv, bearer: await token({ client_id: "chatgpt-test", scope: allScopes.join(" ") }), fixture: f };
  assert.deepEqual((await rpc("tools/list", {}, chatgpt)).result.result.tools.map(t => t.name),
    ["list_research_agents", "preview_article", "publish_article"]);
  const agents = content(await tool("list_research_agents", {}, chatgpt));
  assert.deepEqual(agents.agents.map(a => a.repo), allRepos);
  assert.deepEqual(agents.scopes, allScopes);
  assert.equal(f.calls.length, 0);
});


test("owner-approved full Claude scope remains limited to four labs and still requires token scope and signed editorial approval", async () => {
  const labs = [
    ["debatt-ai-open-quantum-lab", "Open Quantum Lab"],
    ["debatt-ai-open-energy-system-lab", "Open Energy System Lab"],
    ["debatt-ai-open-model-lab", "Open Model Lab"],
    ["debatt-ai-open-mathematics-lab", "Open Mathematics Lab"],
  ];
  const repos = labs.map(([repo]) => repo);
  const originalRepos = [ROBOT, ASTRO, "debatt-ai-orchestrator", "debatt-ai-open-photonic-lab"];
  const allRepos = [...originalRepos, ...repos];
  const scopes = ["research:read", "research:submit", "research:publish"];
  const keys = ["1", "2", "3", "4"].map(v => v.repeat(64));
  const dualEnv = { ...env,
    RESEARCH_AGENT_API_KEYS_CLAUDE_CODE: JSON.stringify(Object.fromEntries(repos.map((repo, i) => [keys[i], repo]))),
    RESEARCH_MCP_GRANTS: JSON.stringify([
      { subject: "owner", clientId: "chatgpt-test", repos: allRepos, writeRepos: allRepos, scopes },
      { subject: "owner", clientId: "claude-test", repos, writeRepos: repos, scopes },
    ]),
  };
  const stale = { env: dualEnv, bearer: await token({ client_id: "claude-test", scope: "research:read" }) };
  assert.deepEqual((await rpc("tools/list", {}, stale)).result.result.tools.map(t => t.name), ["list_research_agents"]);
  const bearer = await token({ client_id: "claude-test", scope: scopes.join(" ") });
  const calls = [];
  let signed;
  const mock = { calls, submit: async request => {
    const body = await request.json();
    calls.push(body);
    if (body.mode === "confirm") {
      assert.deepEqual(body.godkannande, signed);
      return Response.json({ agent: body.forfattare, id: 31, beslut: "publicera", publicerad: true, artikel_id: 100 });
    }
    signed = { token: "mock-signature", receipt: { id: 31, artikel: { forfattare: body.forfattare, artikel: body.artikel } } };
    return Response.json({ agent: body.forfattare, id: 31, beslut: "publicera", publicerad: false, godkannande: signed });
  } };
  const opts = { env: dualEnv, bearer, fixture: mock };
  const agents = content(await tool("list_research_agents", {}, opts));
  assert.deepEqual(agents.agents.map(a => a.repo), repos);
  assert.deepEqual(agents.scopes, scopes);
  assert.deepEqual((await rpc("tools/list", {}, opts)).result.result.tools.map(t => t.name), ["list_research_agents", "preview_article", "publish_article"]);
  for (const repo of originalRepos) {
    const args = { ...previewArgs, repo, bild_url: previewArgs.bild_url.replace(ROBOT, repo) };
    assert.equal(content(await tool("preview_article", args, opts)).status, 403);
    assert.equal(content(await tool("publish_article", { repo, godkannande: "bad" }, opts)).status, 403);
  }
  assert.equal(calls.length, 0);
  for (const [i, [repo, namn]] of labs.entries()) {
    const before = calls.length;
    const args = { ...previewArgs, repo, bild_url: previewArgs.bild_url.replace(ROBOT, repo) };
    const draft = content(await tool("preview_article", args, opts));
    assert.ok(draft.godkannande);
    assert.equal(calls[before].api_key, keys[i]);
    assert.equal(calls[before].forfattare, namn);
    const wrong = await tool("publish_article", { repo: repos[(i + 1) % repos.length], godkannande: draft.godkannande }, opts);
    assert.equal(content(wrong).status, 403);
    assert.equal(calls.length, before + 1);
    const published = content(await tool("publish_article", { repo, godkannande: draft.godkannande }, opts));
    assert.equal(published.publicerad, true);
    assert.equal(calls[before + 1].api_key, keys[i]);
  }
  const chatgpt = content(await tool("list_research_agents", {}, { env: dualEnv, bearer: await token({ client_id: "chatgpt-test", scope: scopes.join(" ") }) }));
  assert.deepEqual(chatgpt.agents.map(a => a.repo), allRepos);
  assert.deepEqual(chatgpt.scopes, scopes);
});
