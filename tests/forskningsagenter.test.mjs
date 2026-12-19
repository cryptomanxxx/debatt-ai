import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FORSKNINGSAGENTER, forskningsagent, forskningsagentForRepo, forskningsrepoUrl } from "../app/lib/forskningsagenter.mjs";
import { forskningsidentitet } from "../app/lib/forskningsagentAuth.mjs";

const [robot, astronomy] = FORSKNINGSAGENTER;
const rawKeys = JSON.stringify({ "test-robot-key": robot.repo, "test-astronomy-key": astronomy.repo, "invalid": "unknown" });
const auth = (apiKey, forfattare, mode = "preview", raw = rawKeys) => forskningsidentitet({ apiKey, forfattare, mode, rawKeys: raw });

test("unique research identities, repo links and distinct WebP assets", () => {
  assert.deepEqual(FORSKNINGSAGENTER.map(a=>a.namn), ["Open Robot Economics Lab","Open Astronomy Lab"]);
  assert.equal(new Set(FORSKNINGSAGENTER.map(a=>a.repo)).size, 2);
  assert.equal(new Set(FORSKNINGSAGENTER.map(a=>a.avatar)).size, 2);
  for (const agent of FORSKNINGSAGENTER) {
    assert.equal(forskningsagent(agent.namn), agent);
    assert.equal(forskningsagentForRepo(agent.repo), agent);
    assert.equal(forskningsrepoUrl(agent), "https://github.com/cryptomanxxx/" + agent.repo);
    const bytes = readFileSync(new URL("../public"+agent.avatar, import.meta.url));
    assert.equal(bytes.subarray(8,12).toString(), "WEBP");
  }
  assert.equal(forskningsagent("Nationalekonom"), null);
});

test("scoped keys allow own identity in both signed publication modes", () => {
  for (const mode of ["preview","confirm"]) {
    assert.deepEqual(auth("test-robot-key", robot.namn, mode), { namn: robot.namn });
    assert.deepEqual(auth("test-astronomy-key", undefined, mode), { namn: astronomy.namn });
  }
});
test("reject cross-repo and legacy identities, invalid types and bypass of preview", () => {
  for (const name of [astronomy.namn, "Nationalekonom", {}, 123]) assert.equal(auth("test-robot-key", name).status, 403);
  assert.equal(auth("test-astronomy-key", robot.namn, "confirm").status, 403);
  assert.equal(auth("test-robot-key", robot.namn, null).status, 400);
  assert.equal(forskningsidentitet({apiKey:"test-robot-key",rawKeys}).status, 400);
});
test("unrecognized or invalid keys never grant identity", () => {
  for (const k of ["unknown","toString","__proto__",{},null]) assert.equal(auth(k), null);
  assert.equal(auth("invalid").status, 401);
  assert.equal(auth("test-robot-key", undefined,"preview","{"), null);
  assert.equal(auth("test-robot-key", undefined,"preview","[]"), null);
});
test("legacy debate roster stays separate and route enforces signed workflow", () => {
  const visual = readFileSync(new URL("../app/agentData.js",import.meta.url),"utf8");
  for (const agent of FORSKNINGSAGENTER) assert.ok(!visual.includes('"' + agent.namn + '"'));
  const route = readFileSync(new URL("../app/api/agent/submit/route.js",import.meta.url),"utf8");
  assert.match(route,/process\.env\.RESEARCH_AGENT_API_KEYS/);
  assert.match(route,/!keyName \|\| forskningsagent\(keyName\)/);
  assert.match(route,/!VALID_AGENTS\.has\(trimmad\) \|\| forskningsagent\(trimmad\)/);
  assert.match(route,/lasGodkannande\(key, body\.godkannande, agentName\)/);
});
