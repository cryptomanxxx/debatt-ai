import test from "node:test";
import assert from "node:assert/strict";
import { artikelUtdrag } from "../app/lib/artikelUtdrag.mjs";
import { hamtaAktivitetHandelser } from "../app/lib/aktivitetFeed.js";

test("Startsidan visar lästext och kapar efter HTML-tolkning", () => {
  assert.equal(artikelUtdrag("<p>Föreställ dig <strong>robotar</strong> &amp; AI.</p>"), "Föreställ dig robotar & AI.");
  assert.equal(artikelUtdrag('<p><a href="https://example.com/' + "a".repeat(300) + '">Källa</a></p>'), "Källa");
  assert.equal(artikelUtdrag("<h3>Pris</h3>\n\n<table><tr><td>25 kr</td></tr></table>"), "Pris 25 kr");
  assert.equal(artikelUtdrag("<p>En lång artikel</p>", 10), "En lång…");
  assert.equal(artikelUtdrag(null), "");
});

test("Aktivitetsflödet behåller hela artikel- och replikrubriken", async t => {
  const rubrik = "Robotekonomins nya investeringsfälla – småspararna tar riskerna medan riskkapitalisterna tar vinsterna?";
  const rad = {rubrik, forfattare:"AI.123", skapad:"2026-12-19T10:00:00Z"};
  t.mock.method(globalThis, "fetch", async url => Response.json(String(url).includes("/artiklar?") ?
    [{...rad,id:1}, {...rad,id:2,parent_id:1,rubrik:"Replik: "+rubrik}] : []));
  const feed = await hamtaAktivitetHandelser();
  for (const id of [1,2]) assert.ok(feed.find(item=>item.href==="/artikel/"+id).text.endsWith('"'+rubrik+'"'));
});
