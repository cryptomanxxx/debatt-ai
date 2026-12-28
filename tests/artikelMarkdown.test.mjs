import test from "node:test";
import assert from "node:assert/strict";
import { artikelStycken, artikelForhandsvisning, artikelUpplasning } from "../app/lib/artikelForhandsvisning.mjs";
import { artikelRubriker, referensStycken } from "../app/lib/artikelLaslayout.mjs";
import { artikelUtdrag } from "../app/lib/artikelUtdrag.mjs";

const snn="Inledning.\n\n## Forskningsfråga och hypotes\n\nText.\n\n## Uppmätta resultat\n\n| Modell | Träffsäkerhet | Effektiva synaptiska operationer per bild |\n| --- | ---: | ---: |\n| MLP | 97,9 % | 4 403 |\n| GRU | 97,0 % | 119 797 |\n| SNN, 8 tidssteg | 89,9 % | 22 867 |\n| SNN, 16 tidssteg | 90,1 % | 44 897 |\n| SNN, 32 tidssteg | 73,5 % | 101 791 |\n| Logistisk regression | 96,3 % | 327 |\n\n## Referenser\n\n<a href=\"https://example.org\" target=\"_blank\" rel=\"noopener noreferrer\">Källa</a>";

test("SNN-001: rubriker och sex resultatrader renderas utan ändring av rådata eller röstindex",()=>{
  const model=artikelStycken(snn);
  assert.deepEqual(model.paragraphs,snn.split("\n\n"));
  assert.deepEqual(artikelForhandsvisning({artikel:snn}).stycken,model.tokensPerStycke);
  const headings=artikelRubriker(model.tokensPerStycke,"artikel-3336");
  assert.deepEqual(headings.map(h=>h.label),["Forskningsfråga och hypotes","Uppmätta resultat","Referenser"]);
  assert.deepEqual(headings.map(h=>h.stycke),[1,3,5]);
  assert.deepEqual([...referensStycken(model.tokensPerStycke,headings)],[6]);
  const table=model.tokensPerStycke[4][0];
  assert.equal(table.tag,"table");
  assert.deepEqual(table.children.map(t=>t.tag),["thead","tbody"]);
  assert.deepEqual(table.children[0].children[0].children.map(t=>t.align),["left","right","right"]);
  assert.equal(table.children[1].children.length,6);
  assert.deepEqual(table.children[1].children[5].children.map(t=>t.children[0].value),["Logistisk regression","96,3 %","327"]);
  assert.doesNotMatch(artikelUpplasning(snn),/##|\| ---/);
  assert.match(artikelUpplasning(snn),/MLP\s+97,9 %\s+4 403/);
  assert.equal(artikelUtdrag("## Rubrik\n\nProsa"),"Rubrik Prosa");
  assert.equal(model.tokensPerStycke[6][0].type,"link");
});

test("avgränsade rubriker och tabeller stödjer HTML-ankare, escapade pipes och justering",()=>{
  const article="  ### Rubrik ###\n\nNamn | Data | Källa\n--- | :---: | ---:\nA \\| B | <strong>2</strong> | <a href=\"https://example.org\">Källa</a>";
  const model=artikelStycken(article);
  assert.equal(model.tokensPerStycke[0][0].children[0].value,"Rubrik");
  const row=model.tokensPerStycke[1][0].children[1].children[0];
  assert.equal(row.children[0].children[0].value,"A | B");
  assert.equal(row.children[1].align,"center");
  assert.equal(row.children[1].children[0].tag,"strong");
  assert.equal(row.children[2].children[0].type,"link");
});

test("ofullständiga tabeller, vanlig prosa, kod och kompatibel HTML förändras inte",()=>{
  for(const raw of ["#hashtag","text # rubrik","    ## indenterad kod","## två\nrader","A | B\n| --- | --- |\n| 1 |", "A | B\n--- | ---\n1 | 2\nprosa", "A | B\n- | -\n1 | 2"]) {
    assert.equal(artikelStycken(raw).tokensPerStycke[0][0].type,"text",raw);
    assert.equal(artikelStycken(raw).tokensPerStycke[0][0].value,raw);
  }
  const fence=["\x60\x60\x60md","## Kodexempel","| A | B |\n| --- | --- |\n| 1 | 2 |","\x60\x60\x60","## Riktig rubrik"].join("\n\n");
  const m=artikelStycken(fence);
  assert.equal(m.tokensPerStycke[1][0].type,"text");
  assert.equal(m.tokensPerStycke[2][0].type,"text");
  assert.equal(m.tokensPerStycke[4][0].tag,"h2");
  assert.equal(artikelStycken("<h3>HTML</h3>").tokensPerStycke[0][0].tag,"h3");
  assert.equal(artikelStycken("<table><tr><td>5</td></tr></table>").tokensPerStycke[0][0].tag,"table");
  assert.equal(artikelStycken("[[simulation:RE-001]]").tokensPerStycke[0][0].type,"simulation");
});

test("Markdown injicerar inte attribut, otillåtna taggar eller osäkra länkar",()=>{
  const raw="## <img src=x onerror=alert(1)>\n\n| A | B |\n| --- | --- |\n| <a href=\"javascript:alert(1)\">X</a> | <script>alert(2)</script> |";
  const preview=artikelForhandsvisning({artikel:raw});
  assert.equal(preview.stycken[0][0].children[0].type,"text");
  const cells=preview.stycken[1][0].children[1].children[0].children;
  assert.equal(cells[0].children[0].type,"unsafe-anchor");
  assert.ok(cells[1].children.every(t=>t.type==="text"));
  assert.ok(preview.varningar.length>=2);
  assert.equal(artikelStycken("## <h1>Felaktig nästling</h1>").tokensPerStycke[0][0].type,"text");
});
