import test from "node:test";
import assert from "node:assert/strict";
import { researchAgentKeys, forskningsidentitet } from "../app/lib/forskningsagentAuth.mjs";
import { FORSKNINGSAGENTER } from "../app/lib/forskningsagenter.mjs";

const [robot, astronomy, oraklet, photonic, ...claude] = FORSKNINGSAGENTER;
const primary = JSON.stringify({ ["a".repeat(64)]: robot.repo, ["b".repeat(64)]: astronomy.repo });
const additional = JSON.stringify({ ["c".repeat(64)]: oraklet.repo, ["d".repeat(64)]: photonic.repo });
const keys = ["1", "2", "3", "4"].map(v => v.repeat(64));
const map = Object.fromEntries(claude.map((agent, i) => [keys[i], agent.repo]));
const env = { RESEARCH_AGENT_API_KEYS: primary, RESEARCH_AGENT_API_KEYS_ADDITIONAL: additional };
const existing = researchAgentKeys(env);
const merge = extra => researchAgentKeys({ ...env, RESEARCH_AGENT_API_KEYS_CLAUDE_CODE: extra });

test("four Claude Code identities require a separate explicit key and preserve all existing keys", () => {
  const combined = merge(JSON.stringify(map));
  assert.deepEqual(JSON.parse(combined), {...JSON.parse(existing), ...map});
  for (const [i, agent] of claude.entries()) {
    for (const mode of ["preview", "confirm"]) {
      assert.equal(forskningsidentitet({apiKey:keys[i],forfattare:agent.namn,mode,rawKeys:existing}), null);
      assert.deepEqual(forskningsidentitet({apiKey:keys[i],forfattare:agent.namn,mode,rawKeys:combined}), {namn:agent.namn});
      for (const other of FORSKNINGSAGENTER.filter(a=>a !== agent)) {
        assert.equal(forskningsidentitet({apiKey:keys[i],forfattare:other.namn,mode,rawKeys:combined}).status,403);
      }
    }
    assert.equal(forskningsidentitet({apiKey:keys[i],forfattare:agent.namn,mode:"direct",rawKeys:combined}).status,400);
  }
});

test("bad new secret cannot disturb existing keys or partially grant Claude identities", () => {
  for (const invalid of ["{", "[]", "{}", JSON.stringify({short:claude[0].repo}),
    JSON.stringify({...map,["a".repeat(64)]:claude[0].repo}),
    JSON.stringify({[keys[0]]:robot.repo}), JSON.stringify({[keys[0]]:oraklet.repo}),
    JSON.stringify({[keys[0]]:claude[0].repo,[keys[1]]:claude[0].repo}),
    JSON.stringify({[keys[0]]:claude[0].repo,[keys[1]]:"unknown"}),
    JSON.stringify({["c".repeat(64)]:claude[0].repo})]) {
    assert.equal(merge(invalid),existing);
  }
  assert.equal(merge(undefined),existing);
  assert.equal(researchAgentKeys({...env,RESEARCH_AGENT_API_KEYS:"{",RESEARCH_AGENT_API_KEYS_CLAUDE_CODE:JSON.stringify(map)}),"{");
});

test("Claude keys cannot be provisioned via the original supplemental container", () => {
  assert.equal(researchAgentKeys({...env,RESEARCH_AGENT_API_KEYS_ADDITIONAL:JSON.stringify(map)}),primary);
});
