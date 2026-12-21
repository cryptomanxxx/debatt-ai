import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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
