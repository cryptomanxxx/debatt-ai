import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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
  assert.equal(s.entries.length, 25); // Monday includes the weekly math experiment.
  assert.deepEqual(s.entries.map(k => k.start), s.entries.map(k => k.start).sort((a,b) => a-b));
});

test("Oraklet's own UTC workflows and the weekday occurrence are represented", () => {
  const monday = get("2026-12-21T00:00:00Z");
  const tuesday = get("2026-12-22T00:00:00Z");
  assert.deepEqual(monday.entries.filter(k => k.id.startsWith("oraklet-")).map(k => k.tid), ["06:17","06:23","09:17","10:41"]);
  assert.deepEqual(tuesday.entries.filter(k => k.id.startsWith("oraklet-")).map(k => k.tid), ["06:17","09:17","10:41"]);
  assert.equal(tuesday.entries.length, 24);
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

test("research detail section sits outside the schedule rows and fits its container", () => {
  const client = readFileSync(new URL("../app/client.js", import.meta.url), "utf8");
  const section = client.slice(client.indexOf("function DagensSchema"), client.indexOf("// ── Main", client.indexOf("function DagensSchema")));
  const rowsEnd = section.indexOf("})}\n      </div>");
  const details = section.indexOf('<section className="dagens-schema-forskning"');
  assert.ok(rowsEnd >= 0 && details > rowsEnd, "details must occupy the full panel, not one schedule column");
  assert.doesNotMatch(section.slice(0, rowsEnd), /\.agenter\.map/);
  assert.match(section.slice(details), /forskning\.agenter\.map/);
  assert.match(section.slice(details), /Högst en artikelinlämning per labb var sjunde dag/);
  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /\.dagens-schema-forskning\s*\{[^}]*grid-template-columns:\s*repeat\(auto-fit,\s*minmax\(min\(100%,\s*260px\),\s*1fr\)\)/);
});

test("the Claude Code labs take turns, one per evening at 22:40 Swedish time all year", () => {
  const pass = iso => get(iso).entries.find(k => k.id === "claude-forskning");
  const labs = ["26", "27", "28", "29", "30"].map(d => pass(`2026-12-${d}T12:00:00Z`).kvallens.namn);
  assert.deepEqual(labs, ["Open Quantum Lab", "Open Energy System Lab", "Open Model Lab", "Open Mathematics Lab", "Open Quantum Lab"]);
  assert.equal(pass("2026-12-25T12:00:00Z").kvallens.namn, "Open Mathematics Lab");
  assert.equal(pass("2026-12-26T12:00:00Z").start, Date.parse("2026-12-26T21:40:00Z"));
  assert.equal(pass("2027-07-01T12:00:00Z").start, Date.parse("2027-07-01T20:40:00Z"));
  // Local calendar day decides the lab, also just after midnight.
  assert.equal(pass("2026-12-26T23:30:00Z").kvallens.namn, "Open Energy System Lab");
  const evening = get("2026-12-26T21:00:00Z");
  assert.equal(evening.next.id, "claude-forskning");
  assert.equal(evening.timeLeft, "00:40:00");
  assert.equal(evening.next.agenter.length, 4);
});
