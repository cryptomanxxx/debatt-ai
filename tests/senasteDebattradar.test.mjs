import test from "node:test";
import assert from "node:assert/strict";
import { senasteDebattradar } from "../app/lib/senasteDebattradar.mjs";

const row = (id, parent_id = null, skapad = null) => ({ id, parent_id, skapad, rubrik: `Artikel ${id}`, bild_url: `/${id}.png` });
const fetcher = (replies, parents) => [
  async (offset, limit) => replies.slice(offset, offset + limit),
  async ids => parents.filter(r => ids.includes(String(r.id))),
];

test("nested replies collapse to their real root in newest activity order", async () => {
  const replies = [row(12, 11, "2026-12-20"), row(10, 2, "2026-12-19"), row(11, 1, "2026-12-18"), row(9, 3, "2026-12-17")];
  const result = await senasteDebattradar(...fetcher(replies, [row(1), row(2), row(3)]));
  assert.deepEqual(result.map(r => [r.id, r.senasteSvar, r.bild_url]), [[1, "2026-12-20", "/1.png"], [2, "2026-12-19", "/2.png"], [3, "2026-12-17", "/3.png"]]);
});

test("more than one page dominated by a single thread still finds five distinct roots", async () => {
  const replies = Array.from({ length: 50 }, (_, i) => row(200 - i, 1));
  replies.push(...[2,3,4,5,6].map(id => row(100 + id, id)));
  const result = await senasteDebattradar(...fetcher(replies, [1,2,3,4,5,6].map(id=>row(id))));
  assert.deepEqual(result.map(r=>r.id), [1,2,3,4,5]);
});

test("missing and cyclic ancestors are skipped rather than shown as roots", async () => {
  const result = await senasteDebattradar(...fetcher([row(10, 99), row(11, 12), row(12, 11), row(13, 1)], [row(1)]));
  assert.deepEqual(result.map(r=>r.id), [1]);
});

test("fetch errors propagate to the homepage partial-response handling", async () => {
  await assert.rejects(() => senasteDebattradar(async () => [row(10, 1)], async () => { throw new Error("network"); }), /network/);
});
