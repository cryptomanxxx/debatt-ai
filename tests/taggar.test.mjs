import test from "node:test";
import assert from "node:assert/strict";
import { MAX_TAGGAR, tolkaTaggar } from "../app/lib/taggar.mjs";

test("kommaseparerad text blir en ren tagglista", () => {
  assert.deepEqual(tolkaTaggar(" tre  kvadrater, #formella bevis,lean, "), ["tre kvadrater", "formella bevis", "lean"]);
  assert.deepEqual(tolkaTaggar("lean, Lean, LEAN"), ["lean"]);
  assert.deepEqual(tolkaTaggar(""), []);
  assert.deepEqual(tolkaTaggar(null), []);
});

test("oförändrade taggar överlever redigering", () => {
  const taggar = ["tredje kvadrater", "formella bevis", "lean"];
  assert.deepEqual(tolkaTaggar(taggar.join(", ")), taggar);
});

test("antal och längd begränsas", () => {
  assert.equal(tolkaTaggar(Array.from({ length: 30 }, (_, i) => "t" + i).join(",")).length, MAX_TAGGAR);
  assert.equal(tolkaTaggar("a".repeat(200))[0].length, 60);
});
