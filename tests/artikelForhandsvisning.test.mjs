import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { artikelStycken, artikelForhandsvisning, artikelKalla, artikelUpplasning } from "../app/lib/artikelForhandsvisning.mjs";
import { skapaAgentGodkannande, giltigtAgentGodkannande, matcharSparadAgentArtikel } from "../app/lib/agentArtikelGodkannande.mjs";
import { publiceringsToken, publiceringsTokenMatchar } from "../app/lib/inlamning.mjs";

const row = { rubrik:"En artikel", forfattare:"Jurist", artikel:'Inledning.\n\n<h3>Referenser</h3>\n\n<p><a target="_blank" href="https://example.com">Källa</a></p>', kategori:"Samhälle", motivering:"Godkänd", arg:8, ori:7, rel:8, tro:9, taggar:["politik"], kalla:"ai", nyhetskalla:{namn:"Källan",url:"https://example.com"}, parent_id:12, bild_url:null, bild_fotograf:null, youtube_video_id:"dQw4w9WgXcQ", filmrecension:false };
const secret = "service-role-test";

test("Förhandsgranskning använder exakt text- och länktokens från lässidan och samma styckeindex", () => {
  const preview=artikelForhandsvisning(row);
  const model=artikelStycken(row.artikel,artikelKalla(row));
  assert.deepEqual(preview.stycken,model.tokensPerStycke);
  assert.equal(model.paragraphs.length,3);
  assert.deepEqual(model.tokensPerStycke[2][0],{type:"element",tag:"p",children:[{type:"link",href:"https://example.com",text:"Källa"}]});
  assert.deepEqual(preview.varningar,[]);
  assert.equal(preview.formateringsforslag,null);
  assert.deepEqual(model.tokensPerStycke[1],[{type:"element",tag:"h3",children:[{type:"text",value:"Referenser"}]}]);
  assert.equal(preview.artikel.youtube_video_id,"dQw4w9WgXcQ");
  assert.deepEqual(preview.kallank,artikelKalla(row));
});

test("Skript och osäkra länkar förblir inert text, käll-URL måste vara HTTP(S)", () => {
  const preview=artikelForhandsvisning({...row,artikel:'<script>alert(1)</script>\n\n<a href="javascript:alert(1)">Källa</a>',nyhetskalla:{namn:"Källa",url:"javascript:alert(1)"}});
  assert.equal(preview.stycken[0][0].type,"text");
  assert.equal(preview.stycken[1][0].type,"unsafe-anchor");
  assert.equal(preview.kallank,null);
  assert.equal(preview.varningar.length,2);
});

test("Agentbekräftelse är bunden till exakt text, metadata, agent, poäng och id", () => {
  const receipt={id:123,artikel:row,provider:"test",forbattringar:[],styrkor:[]};
  const approval=skapaAgentGodkannande(receipt,secret);
  assert.ok(giltigtAgentGodkannande(approval,"Jurist",secret));
  assert.ok(!giltigtAgentGodkannande(approval,"Historiker",secret));
  assert.ok(!giltigtAgentGodkannande(approval,"Jurist",""));
  for (const [k,v] of Object.entries({artikel:"Ny text",rubrik:"Ny rubrik",parent_id:13,arg:10,nyhetskalla:{url:"https://other.example"},youtube_video_id:"other"})) {
    assert.ok(!giltigtAgentGodkannande({...approval,receipt:{...receipt,artikel:{...row,[k]:v}}},"Jurist",secret),k);
  }
  assert.ok(!giltigtAgentGodkannande({...approval,receipt:{...receipt,id:124}},"Jurist",secret));
  const rejected=skapaAgentGodkannande({...receipt,artikel:{...row,tro:5}},secret);
  assert.ok(!giltigtAgentGodkannande(rejected,"Jurist",secret));
});

test("Bara den öppna, sparade versionen får publiceras; reviderade versioner behöver nytt id och godkännande", () => {
  const receipt={id:123,artikel:row};
  const saved={...row,id:123,status:"inkorg",beslut:"publicera"};
  assert.ok(matcharSparadAgentArtikel(receipt,saved));
  assert.ok(!matcharSparadAgentArtikel(receipt,{...saved,status:"publicerad"}));
  assert.ok(!matcharSparadAgentArtikel(receipt,{...saved,status:"avvisad"}));
  assert.ok(!matcharSparadAgentArtikel(receipt,{...saved,artikel:"ändrad"}));
  const old=publiceringsToken(123,null,secret);
  assert.ok(!publiceringsTokenMatchar(124,null,old,secret));
});

test("Webbens preview använder publicerade komponenter och röstar inte; båda publiceringsflöden låser sparat id", () => {
  const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
  const browser=read("app/skicka-in/ArtikelGranskning.js");
  const roster=read("app/artikel/[id]/ArgumentRoster.js");
  const page=read("app/artikel/[id]/page.js");
  const revision=read("app/api/skicka-in/route.js");
  const agent=read("app/api/agent/submit/route.js");
  const publish=read("app/lib/inlamningDb.js");
  assert.match(browser,/<ArgumentRoster preview/);
  assert.match(browser,/<ArtikelMedia artikel=/);
  assert.match(page,/<ArtikelMedia artikel=/);
  assert.match(roster,/if \(preview \|\| !artikelId\) return/);
  assert.match(revision,/publiceringsTokenMatchar/);
  assert.match(revision,/sattStatus\(key, tidigare.id, "avvisad", "inkorg"\)/);
  assert.ok(revision.indexOf("callWithFallback(chain") < revision.indexOf('sattStatus(key, tidigare.id, "avvisad", "inkorg")'));
  assert.match(agent,/if \(body.mode === "confirm"\)/);
  assert.match(agent,/publiceraInlamning\(key, inl, \{ franStatus:"inkorg", artikelrad:receipt.artikel \}\)/);
  assert.match(publish,/if \(\(\(await lasRes.json\(\)\) \|\| \[\]\).length === 0\) return \{ konflikt: true \}/);
});

test("Stycken, rubriker, listor och textformatering utan attribut renderas likadant i preview och artikel", () => {
  const artikel='<p>Inledning <strong>viktig</strong> och <em>kursiv</em>.</p>\n\n<h3>Rubrik</h3>\n\n<ul>\n<li>Första.</li>\n<li><a href="https://example.org/?a=1&amp;b=2">Källa &amp; text</a>.</li>\n</ul>\n\n<ol><li>Nummer <u>ett</u><br/>Rad två</li></ol>';
  const preview=artikelForhandsvisning({...row,artikel,nyhetskalla:null});
  const m=artikelStycken(artikel);
  assert.equal(m.paragraphs.length,4);
  assert.deepEqual(preview.stycken,m.tokensPerStycke);
  assert.deepEqual(preview.varningar,[]);
  assert.equal(m.tokensPerStycke[0][0].children[1].tag,"strong");
  assert.equal(m.tokensPerStycke[1][0].tag,"h3");
  const list=m.tokensPerStycke[2][0];
  assert.equal(list.tag,"ul");
  assert.equal(list.children.length,2);
  assert.equal(list.children[1].tag,"li");
  assert.deepEqual(list.children[1].children[0],{type:"link",href:"https://example.org/?a=1&b=2",text:"Källa & text"});
  assert.equal(m.tokensPerStycke[3][0].tag,"ol");
  assert.match(artikelUpplasning(artikel),/Rubrik/);
  assert.match(artikelUpplasning(artikel),/Källa & text/);
  assert.doesNotMatch(artikelUpplasning(artikel),/<\/?(?:p|h3|li|ul|a)\b/i);
});

test("Ogiltiga och obalanserade taggar, kodexempel och XSS-attribut blir aldrig element", () => {
  for (const artikel of [
    '<p onclick="alert(1)">Text</p>',
    '<p>Text</h3>',
    '<img src=x onerror=alert(1)>',
    '<iframe src="https://example.com"></iframe>',
    '<script>alert(1)</script>',
    '<ul>otillåten text</ul>',
    '<p><h3>Felaktig nästling</h3></p>',
    '<li>Utanför lista</li>',
    'Kod: `<strong>inte fet</strong>`',
    '<p>Öppet stycke',
    '<code><p>Kod</p></code>',
  ]) {
    const preview=artikelForhandsvisning({...row,artikel,nyhetskalla:null});
    assert.equal(preview.stycken[0][0].type,"text",artikel);
    assert.ok(preview.varningar.length,artikel);
    assert.equal(preview.formateringsforslag,null,artikel);
  }
  const p=artikelForhandsvisning({...row,artikel:'<p><a href="javascript:alert(1)">Källa</a> <a onclick="alert(2)" href="https://example.org">OK</a></p>',nyhetskalla:null});
  assert.equal(p.stycken[0][0].children[0].type,"unsafe-anchor");
  assert.deepEqual(p.stycken[0][0].children[2],{type:"link",href:"https://example.org",text:"OK"});
  assert.equal(p.varningar.length,1);
});

test("Autolänkar källnamn inuti formaterad text och bevarar äldre styckeindex", () => {
  const artikel='Före.\n\n<h3>Rubrik</h3>\n\n<p><strong>Källan</strong> nämns. <a href="https://example.org">Källan</a></p>\n\nEfter.';
  const m=artikelStycken(artikel,{namn:"Källan",url:"https://example.com"});
  assert.equal(m.matchIndex,2);
  assert.deepEqual(m.paragraphs,artikel.split("\n\n"));
  assert.deepEqual(m.tokensPerStycke[2][0].children[0].children[0],{type:"link",href:"https://example.com",text:"Källan"});
  assert.deepEqual(m.tokensPerStycke[2][0].children[2],{type:"link",href:"https://example.org",text:"Källan"});
  assert.equal(m.tokensPerStycke[3][0].value,"Efter.");
});

test("Tabeller visas med rubriker, belopp och inline-format", () => {
  const html = "<table>\n<thead><tr><th>Scenario A</th></tr></thead>\n<tbody><tr><td><strong>25 kr</strong></td></tr></tbody></table>";
  const preview = artikelForhandsvisning({...row,artikel:html});
  assert.equal(preview.stycken[0][0].tag,"table");
  assert.deepEqual(preview.varningar,[]);
  assert.equal(artikelUpplasning(html).trim().replace(/\s+/g," "),"Scenario A 25 kr");
  assert.equal(artikelStycken("<table><tr><td>5</td></tr></table>").tokensPerStycke[0][0].children[0].tag,"tbody");
  for (const bad of ["<table><td>5</td></table>", "<table onclick='x'></table>", "<table><tr>text</tr></table>"]) {
    assert.equal(artikelStycken(bad).tokensPerStycke[0][0].type,"text");
  }
});

test("Tabellrubrik och sektioner bevaras runt direkta rader", () => {
  const caption = "<caption>Kostnader</caption>";
  const rows = "<tr><td>25 kr</td></tr>";
  for (const extended of [false, true]) {
    const head = extended ? "<thead><tr><th>Pris</th></tr></thead>" : "";
    const foot = extended ? "<tfoot><tr><td>Summa</td></tr></tfoot>" : "";
    const artikel = "<table>" + caption + head + rows.repeat(2) + foot + "</table>";
    const preview = artikelForhandsvisning({...row, artikel});
    const parts = preview.stycken[0][0].children;
    assert.deepEqual(parts.map(t=>t.tag), extended ? ["caption","thead","tbody","tfoot"] : ["caption","tbody"]);
    assert.equal(parts.find(t=>t.tag==="tbody").children.length, 2);
    assert.ok(artikelUpplasning(artikel).startsWith("Kostnader"));
    assert.deepEqual(preview.varningar, []);
  }
});
