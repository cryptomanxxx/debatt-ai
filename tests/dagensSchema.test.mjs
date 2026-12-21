import test from "node:test";
import assert from "node:assert/strict";
import { beraknaDagensSchema } from "../app/lib/dagensSchema.mjs";
const get = (iso) => beraknaDagensSchema(new Date(iso));
const cycle = (s) => s.entries.find(k => k.id === "forskningscykel");

test("one coordinator run covers exactly the four distinct research identities", () => {
  const s = get("2026-12-21T09:29:00Z");
  assert.equal(s.entries.filter(k => k.gemensam).length, 1);
  assert.deepEqual(cycle(s).agenter.map(a => a.namn), ["Open Astronomy Lab", "Open Robot Economics Lab", "Professor Oraklet", "Open Photonic Lab"]);
  assert.equal(cycle(s).tid, "10:30");
  assert.equal(s.next.id, "forskningscykel");
  assert.equal(s.samtidiga, 2); // Intern börs has the same local time in winter.
  assert.equal(s.timeLeft, "00:01:00");
  assert.equal(s.entries.filter(k => k.id.startsWith("ordinarie-")).length, 19);
  assert.equal(s.entries.length, 24); // Monday includes the weekly math experiment.
  assert.deepEqual(s.entries.map(k => k.start), s.entries.map(k => k.start).sort((a,b) => a-b));
});

test("Oraklet's own UTC workflows and the weekday occurrence are represented", () => {
  const monday = get("2026-12-21T00:00:00Z");
  const tuesday = get("2026-12-22T00:00:00Z");
  assert.deepEqual(monday.entries.filter(k => k.id.startsWith("oraklet-")).map(k => k.tid), ["06:17","06:23","09:17","10:41"]);
  assert.deepEqual(tuesday.entries.filter(k => k.id.startsWith("oraklet-")).map(k => k.tid), ["06:17","09:17","10:41"]);
  assert.equal(tuesday.entries.length, 23);
});

test("research times follow fixed UTC in both Swedish winter and summer", () => {
  const s = get("2026-07-06T09:29:00Z");
  assert.equal(cycle(s).tid, "11:30");
  assert.equal(s.next.id, "forskningscykel");
  assert.equal(s.samtidiga, 2); // secondhand market at 11:30 local
  assert.equal(s.timeLeft, "00:01:00");
  assert.equal(s.entries.find(k => k.id === "oraklet-experiment").tid, "07:17");
  assert.equal(s.entries.find(k => k.id === "oraklet-litteratur").tid, "11:41");
});

test("the next event uses real elapsed time across Swedish DST transitions and midnight", () => {
  const spring = get("2026-03-28T22:00:00Z"); // 23:00 CET before summer-time change.
  assert.equal(spring.nextToday, false);
  assert.equal(spring.next.tid, "04:17");
  assert.equal(spring.timeLeft, "04:17:00"); // one hour skipped
  const autumn = get("2026-10-24T21:00:00Z"); // 23:00 CEST before winter-time change.
  assert.equal(autumn.nextToday, false);
  assert.equal(autumn.timeLeft, "06:17:00"); // one hour repeated
  const utcPreviousDate = get("2026-12-20T23:20:00Z");
  assert.ok(utcPreviousDate.entries.some(k => k.id === "oraklet-matematik")); // locally Monday
});

test("countdown moves beyond a scheduled slot without inferring completion", () => {
  const atStart = get("2026-12-21T09:30:00Z");
  assert.equal(atStart.next.id, "oraklet-litteratur");
  assert.equal(atStart.timeLeft, "00:11:00");
  assert.equal(cycle(atStart).start, Date.parse("2026-12-21T09:30:00Z"));
});
