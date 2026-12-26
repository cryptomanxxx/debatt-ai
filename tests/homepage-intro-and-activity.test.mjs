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
    "Open Astronomy Lab", "Open Photonic Lab", "Open Robot Economics Lab", "Professor Oraklet",
    "Open Quantum Lab", "Open Energy System Lab", "Open Model Lab", "Open Mathematics Lab"
  ].sort());
});

test("homepage intro uses compact readable prose without mobile text inflation", () => {
  const section = client.slice(client.indexOf("Vad är detta? — permanent introduktion"), client.indexOf('aria-label="Debatt-AI i siffror"'));
  const prose = [...section.matchAll(/<p style=\{\{ ([^}]+) \}\}>/g)].slice(1);
  assert.equal(prose.length, 3);
  for (const [, style] of prose) {
    assert.match(style, /fontSize: "14px"/);
    assert.match(style, /lineHeight: 1\.45/);
    assert.match(style, /WebkitTextSizeAdjust: "100%"/);
    assert.match(style, /textSizeAdjust: "100%"/);
  }
  assert.match(section, /padding: "18px 24px 16px"/);
  assert.doesNotMatch(section, /fontSize: "15px"/);
});
