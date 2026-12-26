import test from "node:test";
import assert from "node:assert/strict";
import { artikeltyp, artikeltypInfo, ARTIKELTYPER, senasteArtiklar, senasteArtikelQuery } from "../app/lib/artikeltyper.mjs";

test("five mutually exclusive types, research requires a canonical AI identity", () => {
  const rows = [
    [{ kalla: "ai", forfattare: "Open Robot Economics Lab" }, "forskning"],
    [{ kalla: "ai", forfattare: "Open Astronomy Lab" }, "forskning"],
    [{ kalla: "ai", forfattare: "Professor Oraklet" }, "forskning"],
    [{ kalla: "ai", forfattare: "Open Photonic Lab" }, "forskning"],
    [{ kalla: "ai", forfattare: "Professor Oraklet", nyhetskalla: {} }, "nyhet"],
    [{ kalla: "manniska", forfattare: "Professor Oraklet" }, "debatt"],
    [{ kalla: "manniska", forfattare: "Open Astronomy Lab" }, "debatt"],
    [{ kalla: "ai", forfattare: "Open Astronomy Lab", parent_id: 1 }, "replik"],
    [{ kalla: "ai", forfattare: "Open Astronomy Lab", nyhetskalla: {} }, "nyhet"],
    [{ kalla: "ai", forfattare: "Open Astronomy Lab", filmrecension: true }, "film"],
    [{ parent_id: 2, nyhetskalla: { typ: "other" } }, "replik"],
    [{ nyhetskalla: { typ: "replik" } }, "replik"],
    [{ nyhetskalla: { typ: "manuell" } }, "nyhet"],
    [{ filmrecension: true, parent_id: 2 }, "film"],
    [{}, "debatt"],
  ];
  for (const [row, typ] of rows) {
    assert.equal(artikeltyp(row), typ);
    assert.equal(artikeltypInfo(row).id, typ);
  }
  assert.equal(ARTIKELTYPER.length, 5);
  assert.equal(ARTIKELTYPER.find(t=>t.id==="forskning").href, "/arkiv?forskning=1");
});

test("bounded queries partition before limiting, return no article text, use deterministic order", () => {
  for (const { id } of ARTIKELTYPER) {
    const q = new URLSearchParams(senasteArtikelQuery(id));
    assert.equal(q.get("limit"), id === "replik" ? "5" : "4");
    assert.equal(q.get("order"), "skapad.desc.nullslast,id.desc");
    assert.ok(!q.get("select").split(",").includes("artikel"));
    assert.ok(q.get("select").split(",").includes("bild_url"));
    assert.ok(q.get("and").startsWith("("));
  }
  const filters = id => new URLSearchParams(senasteArtikelQuery(id)).get("and");
  assert.match(filters("forskning"), /kalla.eq.ai,forfattare.in.\("Open Robot Economics Lab","Open Astronomy Lab","Professor Oraklet","Open Photonic Lab","Open Quantum Lab","Open Energy System Lab","Open Model Lab","Open Mathematics Lab"\)/);
  assert.match(filters("debatt"), /parent_id.is.null,nyhetskalla.is.null/);
  assert.match(filters("debatt"), /forfattare.not.in/);
  assert.match(filters("replik"), /parent_id.not.is.null/);
  assert.match(filters("nyhet"), /nyhetskalla.not.is.null/);
  assert.throws(() => senasteArtikelQuery("constructor"));
});

test("global latest four sort by date then ID, deduplicate and keep category filter", () => {
  const research = { id: 8, kalla: "ai", forfattare: "Open Astronomy Lab", skapad: "2026-12-20T12:00:00Z" };
  const rows = [{ id: 1, skapad: "2026-12-18T12:00:00Z" }, { id: 5, skapad: "2026-12-19T12:00:00Z" }, research, {...research}, { id: 9, skapad: research.skapad, filmrecension: true }, { id: 10, skapad: "2026-12-21T12:00:00Z" }];
  assert.deepEqual(senasteArtiklar(rows).map(a=>a.id), [10,9,8,5]);
  assert.deepEqual(senasteArtiklar(rows,"forskning").map(a=>a.id), [8]);
  assert.deepEqual(senasteArtiklar(rows,"nyhet"), []);
});
