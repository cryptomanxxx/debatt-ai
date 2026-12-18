import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { artikelStycken } from "../app/lib/artikelForhandsvisning.mjs";
import { LASLAGEN, giltigtLaslage, artikelRubriker, referensStycken, lasProgress } from "../app/lib/artikelLaslayout.mjs";

test("Läslägen är avgränsade och Kompakt är ett giltigt standardval",()=>{
  assert.deepEqual(Object.keys(LASLAGEN),["kompakt","standard","stor"]);
  for(const key of Object.keys(LASLAGEN)) assert.ok(giltigtLaslage(key));
  for(const key of [null,undefined,"","constructor","__proto__","annan",{}]) assert.equal(giltigtLaslage(key),false);
});

test("Innehållsförteckning använder stabila unika token-ID:n och bevarar stycken",()=>{
  const text='Inledning.\n\n<h3>Rubrik <strong>A</strong></h3>\n\n<p>Text</p><h3>Rubrik A</h3>\n\n<h4>Referenser</h4>\n\n<p><a href="https://example.org">Källa</a></p>\n\n<h3>Efterord</h3>\n\nAvslutning.';
  const model=artikelStycken(text);
  const headings=artikelRubriker(model.tokensPerStycke,"artikel-3175");
  assert.deepEqual(headings.map(h=>h.label),["Rubrik A","Rubrik A","Referenser","Efterord"]);
  assert.deepEqual(headings.map(h=>h.stycke),[1,2,3,5]);
  assert.deepEqual(headings.map(h=>h.id),["artikel-3175-p-1-0","artikel-3175-p-2-1","artikel-3175-p-3-0","artikel-3175-p-5-0"]);
  assert.deepEqual([...referensStycken(model.tokensPerStycke,headings)],[4]);
  assert.deepEqual(model.paragraphs,text.split("\n\n"));
  assert.deepEqual(artikelRubriker(model.tokensPerStycke,"artikel-3175"),headings);
  assert.notEqual(artikelRubriker(model.tokensPerStycke,"preview-1")[0].id,headings[0].id);
});

test("Läsindikatorn gäller brödtextens synliga del och begränsas till intervallet 0–1",()=>{
  assert.equal(lasProgress(1000,1600,800),0);
  assert.equal(lasProgress(800,1600,800),0);
  assert.equal(lasProgress(0,1600,800),0.5);
  assert.equal(lasProgress(-800,1600,800),1);
  assert.equal(lasProgress(-1500,1600,800),1);
  assert.equal(lasProgress(100,300,800),1);
  assert.equal(lasProgress(0,0,800),0);
  assert.equal(lasProgress(NaN,100,800),0);
});

test("Publik artikel och preview delar typografi, förhandsvisning röstar inte och progress är lokal",()=>{
  const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
  const css=read("app/artikel/[id]/ArtikelLayout.module.css");
  assert.match(css,/\.title\s*\{[^}]*margin: 16px 0 12px;/);
  assert.match(css,/--article-size: 16px/);
  assert.match(css,/--article-width: 880px/);
  assert.match(css,/line-height: 1\.5/);
  assert.match(css,/--article-gap: 16px/);
  assert.match(css,/min-height:44px/);
  const roster=read("app/artikel/[id]/ArgumentRoster.js");
  assert.match(roster,/localStorage\.getItem\(LASLAGE_KEY\)/);
  assert.match(roster,/localStorage\.setItem\(LASLAGE_KEY,value\)/);
  assert.match(roster,/if \(preview \|\| !textRef\.current\) return/);
  assert.match(roster,/!preview && <button type="button"/);
  assert.match(roster,/stycke_index: index, stycke_text: paragraphs\[index\]/);
  assert.match(roster,/id:headingIds\.get\(path\)/);
  assert.match(roster,/cancelAnimationFrame\(frame\)/);
  const preview=read("app/skicka-in/ArtikelGranskning.js");
  const page=read("app/artikel/[id]/page.js");
  assert.match(preview,/ArtikelLayout\.module\.css/);
  assert.match(page,/ArtikelLayout\.module\.css/);
  assert.match(preview,/<ArgumentRoster preview/);
  assert.match(page,/<ArgumentRoster\s/);
  assert.match(read("app/artikel/[id]/ArtikelPresentation.js"),/<details className=\{styles\.editor\}>/);
});


test("Röstknappens tryckyta ingår i styckeavståndet utan att förlänga texten eller överlappa nästa knapp",()=>{
  const css=readFileSync(new URL("../app/artikel/[id]/ArtikelLayout.module.css",import.meta.url),"utf8");
  const row=css.match(/\.row\s*\{([^}]+)\}/)[1];
  const vote=css.match(/\.vote\s*\{([^}]+)\}/)[1];
  assert.match(row,/position: relative/);
  assert.match(row,/box-sizing: border-box/);
  assert.match(row,/margin: 0;/);
  assert.match(row,/padding-bottom: var\(--row-gap\)/);
  assert.match(row,/min-height: var\(--vote-target\)/);
  assert.match(vote,/position:absolute/);
  assert.match(vote,/top:0; right:0/);
  assert.match(vote,/box-sizing:border-box/);
  assert.match(vote,/height:var\(--vote-target\)/);
  assert.match(vote,/width:var\(--vote-column\)/);
  assert.match(css,/--vote-target: 32px/);
  assert.match(css,/--vote-column:44px; --vote-target:44px/);
  assert.match(css,/\.headingRow\s*\{[^}]*--row-gap: 8px/);
  assert.match(css,/\.referenceRow\s*\{[^}]*--row-gap: 8px/);
});
