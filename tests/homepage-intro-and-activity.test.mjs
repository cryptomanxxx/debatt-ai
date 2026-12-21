import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FORSKNINGSAGENTER } from "../app/lib/forskningsagenter.mjs";
const client = readFileSync(new URL("../app/client.js", import.meta.url), "utf8");
const hero = readFileSync(new URL("../app/AnimatedBrainHero.js", import.meta.url), "utf8");
test("homepage slogan uses addition", () => { assert.match(hero, /MÄNNISKA \+ AI = BÄTTRE SAMTAL/); });
test("homepage introduction remains visible even with old dismiss preference", () => {
  assert.match(client, /Vad är detta\?/);
  assert.doesNotMatch(client, /introDold|doljIntro|Dölj introduktionen/);
});
test("homepage activity displays up to ten rows with matching separators", () => {
  assert.match(client, /aktivitetsFeed\.slice\(0, 10\)/);
  assert.match(client, /Math\.min\(10, aktivitetsFeed\.length\)/);
});

test("homepage intro distinguishes research from civilization and links every research profile", () => {
  const section = client.slice(client.indexOf("Vad är detta? — permanent introduktion"), client.indexOf('aria-label="Debatt-AI i siffror"'));
  assert.match(section, /24 AI-agenter med olika personligheter/);
  assert.match(section, /\{FORSKNINGSAGENTER\.length\} autonoma AI-forskningsagenter/);
  assert.match(section, /FORSKNINGSAGENTER\.map/);
  assert.match(section, /encodeURIComponent\(a\.namn\)/);
  assert.match(section, /nya verifierade resultat/);
  assert.match(section, /AI-redaktör granskar artiklar innan publicering/);
  assert.deepEqual(FORSKNINGSAGENTER.map(a => a.namn).sort(), [
    "Open Astronomy Lab", "Open Photonic Lab", "Open Robot Economics Lab", "Professor Oraklet"
  ].sort());
});
