import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { artikelStycken, artikelForhandsvisning, artikelKalla, enkelFormatRevision } from "../app/lib/artikelForhandsvisning.mjs";
import { skapaAgentGodkannande, giltigtAgentGodkannande, matcharSparadAgentArtikel } from "../app/lib/agentArtikelGodkannande.mjs";
import { publiceringsToken, publiceringsTokenMatchar } from "../app/lib/inlamning.mjs";

const row = { rubrik:"En artikel", forfattare:"Jurist", artikel:'Inledning.\n\n<h3>Referenser</h3>\n\n<p><a target="_blank" href="https://example.com">Källa</a></p>', kategori:"Samhälle", motivering:"Godkänd", arg:8, ori:7, rel:8, tro:9, taggar:["politik"], kalla:"ai", nyhetskalla:{namn:"Källan",url:"https://example.com"}, parent_id:12, bild_url:null, bild_fotograf:null, youtube_video_id:"dQw4w9WgXcQ", filmrecension:false };
const secret = "service-role-test";

test("Förhandsgranskning använder exakt text- och länktokens från lässidan och samma styckeindex", () => {
  const preview=artikelForhandsvisning(row);
  const model=artikelStycken(row.artikel,artikelKalla(row));
  assert.deepEqual(preview.stycken,model.tokensPerStycke);
  assert.equal(model.paragraphs.length,3);
  assert.deepEqual(model.tokensPerStycke[2][1],{type:"link",href:"https://example.com",text:"Källa"});
  assert.match(preview.varningar[0],/h3, p/);
  assert.equal(preview.formateringsforslag,'Inledning.\n\nReferenser\n\n<a target="_blank" href="https://example.com">Källa</a>');
  assert.equal(enkelFormatRevision("Kod: `x`\n<p>Exempel</p>"),null);
  assert.equal(enkelFormatRevision("<p><script>foo</script></p>"),null);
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
