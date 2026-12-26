import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FORSKNINGSAGENTER, forskningsagent, forskningsagentForRepo, forskningsrepoUrl } from "../app/lib/forskningsagenter.mjs";
import { forskningsidentitet, researchAgentKeys } from "../app/lib/forskningsagentAuth.mjs";

const [robot, astronomy, oraklet, photonic, quantum, energy, model, mathematics] = FORSKNINGSAGENTER;
const rawKeys = JSON.stringify({ "test-robot-key": robot.repo, "test-astronomy-key": astronomy.repo, "invalid": "unknown" });
const auth = (apiKey, forfattare, mode = "preview", raw = rawKeys) => forskningsidentitet({ apiKey, forfattare, mode, rawKeys: raw });

test("unique research identities, repo links and distinct local profile assets", () => {
  assert.deepEqual(FORSKNINGSAGENTER.map(a=>a.namn), ["Open Robot Economics Lab","Open Astronomy Lab","Professor Oraklet","Open Photonic Lab","Open Quantum Lab","Open Energy System Lab","Open Model Lab","Open Mathematics Lab"]);
  assert.equal(new Set(FORSKNINGSAGENTER.map(a=>a.repo)).size, 8);
  assert.equal(new Set(FORSKNINGSAGENTER.map(a=>a.avatar)).size, 8);
  for (const agent of FORSKNINGSAGENTER) {
    assert.equal(forskningsagent(agent.namn), agent);
    assert.equal(forskningsagentForRepo(agent.repo), agent);
    assert.equal(forskningsrepoUrl(agent), "https://github.com/cryptomanxxx/" + agent.repo);
    const bytes = readFileSync(new URL("../public"+agent.avatar, import.meta.url));
    if (agent === oraklet) {
      assert.equal(agent.avatar, "/ai-universitet-3d/v13/assets/oraklet/oraklet.png");
      assert.equal(bytes.subarray(0,8).toString("hex"), "89504e470d0a1a0a");
    } else assert.equal(bytes.subarray(8,12).toString(), "WEBP");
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
  for (const name of [astronomy.namn, oraklet.namn, photonic.namn, "Nationalekonom", {}, 123]) assert.equal(auth("test-robot-key", name).status, 403);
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
  assert.match(route,/rawKeys: researchAgentKeys\(\)/);
  assert.match(route,/!keyName \|\| forskningsagent\(keyName\)/);
  assert.match(route,/!VALID_AGENTS\.has\(trimmad\) \|\| forskningsagent\(trimmad\)/);
  assert.match(route,/lasGodkannande\(key, body\.godkannande, agentName\)/);
});

test("new identities require their own explicit scoped keys", () => {
  const keys = JSON.stringify({ "test-oraklet-key": oraklet.repo, "test-photonic-key": photonic.repo });
  for (const mode of ["preview", "confirm"]) {
    assert.deepEqual(auth("test-oraklet-key", oraklet.namn, mode, keys), { namn: oraklet.namn });
    assert.deepEqual(auth("test-photonic-key", photonic.namn, mode, keys), { namn: photonic.namn });
    assert.equal(auth("test-oraklet-key", photonic.namn, mode, keys).status, 403);
    assert.equal(auth("test-photonic-key", oraklet.namn, mode, keys).status, 403);
  }
  assert.equal(auth("test-oraklet-key", oraklet.namn), null);
  assert.equal(auth("test-photonic-key", photonic.namn), null);
});

test("additive write-only secret preserves existing keys and cannot override identity", () => {
  const k1 = "a".repeat(64), k2 = "b".repeat(64);
  const primary = JSON.stringify({ "original-robot": robot.repo, "original-astro": astronomy.repo });
  const env = { RESEARCH_AGENT_API_KEYS: primary };
  assert.equal(researchAgentKeys(env), primary);
  const withAdded = extra => researchAgentKeys({ ...env, RESEARCH_AGENT_API_KEYS_ADDITIONAL: extra });
  const keys = withAdded(JSON.stringify({ [k1]: oraklet.repo, [k2]: photonic.repo }));
  assert.deepEqual(auth("original-robot", robot.namn, "preview", keys), { namn: robot.namn });
  assert.deepEqual(auth(k1, oraklet.namn, "confirm", keys), { namn: oraklet.namn });
  assert.deepEqual(auth(k2, photonic.namn, "preview", keys), { namn: photonic.namn });
  assert.equal(auth(k2, oraklet.namn, "confirm", keys).status, 403);
  const existingKey = "c".repeat(64);
  const collisionPrimary = JSON.stringify({ [existingKey]: robot.repo });
  assert.equal(researchAgentKeys({ RESEARCH_AGENT_API_KEYS: collisionPrimary, RESEARCH_AGENT_API_KEYS_ADDITIONAL: JSON.stringify({ [existingKey]: oraklet.repo }) }), collisionPrimary);
  for (const invalid of ["{", "[]", JSON.stringify({ [k1]: robot.repo }), JSON.stringify({ [k1]: oraklet.repo, [k2]: oraklet.repo }), JSON.stringify({ short: photonic.repo })]) {
    assert.equal(withAdded(invalid), primary);
  }
  assert.equal(researchAgentKeys({ RESEARCH_AGENT_API_KEYS: "{", RESEARCH_AGENT_API_KEYS_ADDITIONAL: JSON.stringify({ [k1]: oraklet.repo }) }), "{");
});

test("the four existing ChatGPT research profiles have consistent attribution", () => {
  for (const agent of [robot, astronomy, oraklet, photonic]) {
    assert.ok(agent.bio.startsWith("AI-forskningsagent baserad på ChatGPT. "), agent.namn);
  }
});

test("the four Claude Code research profiles have consistent attribution", () => {
  for (const agent of [quantum, energy, model, mathematics]) {
    assert.ok(agent.bio.startsWith("AI-forskningsagent baserad på Claude Code. "), agent.namn);
  }
});

test("a profile alone grants no publication identity", () => {
  const primary = JSON.stringify({ "original-robot": robot.repo });
  for (const agent of [quantum, energy, model, mathematics]) {
    assert.equal(auth("test-robot-key", agent.namn).status, 403);
    assert.equal(researchAgentKeys({ RESEARCH_AGENT_API_KEYS: primary, RESEARCH_AGENT_API_KEYS_ADDITIONAL: JSON.stringify({ ["d".repeat(64)]: agent.repo }) }), primary);
  }
});
