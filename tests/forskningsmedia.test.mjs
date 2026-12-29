import test from "node:test";
import assert from "node:assert/strict";
import { forskningsmedia, giltigForskningsbild } from "../app/lib/forskningsmedia.mjs";
import { bildkreditText } from "../app/lib/artikelBilder.mjs";
import { matcharSparadAgentArtikel } from "../app/lib/agentArtikelGodkannande.mjs";
const agent = "Open Robot Economics Lab";
const base = "https://raw.githubusercontent.com/cryptomanxxx/debatt-ai-open-robot-economics-lab/"+"a".repeat(40)+"/research/article-images/";
const cover = base + "cover.webp";
const fig = base + "figure.png";
test("only own pinned raster media or existing upload format",()=>{
  assert.equal(giltigForskningsbild(cover,agent),true);
  assert.equal(giltigForskningsbild(cover,"Open Astronomy Lab"),false);
  assert.equal(giltigForskningsbild("https://fmwxftnistkoqazfwnuj.supabase.co/storage/v1/object/public/lasarbilder/12345678-1234-1234-1234-123456789abc.webp",agent),true);
  for(const u of [null, "", base+"x.svg", base+"../cover.webp", cover+"?x=1", cover.replace("a".repeat(40),"main"), cover.replace("https:","http:"), "https://example.com/image.jpg"])
    assert.equal(giltigForskningsbild(u,agent),false,u);
});
test("cover, credit and distinct bounded gallery are required/validated",()=>{
  const article={bild_url:cover,bild_fotograf:"Illustration"};
  assert.ok(forskningsmedia({},agent).fel);
  assert.ok(forskningsmedia({...article,bild_fotograf:" "},agent).fel);
  assert.ok(forskningsmedia({...article,galleri:[{url:cover}]},agent).fel);
  assert.ok(forskningsmedia({...article,galleri:Array.from({length:5},(_,i)=>({url:base+"figure"+i+".png"}))},agent).fel);
  assert.deepEqual(forskningsmedia({...article,galleri:[{url:fig,alt:"Data",kredit:"Lab"}]},agent).data.galleri,[{url:fig,alt:"Data",kredit:"Lab"}]);
});
test("gallery comparison protects saved review, including JSONB key reordering",()=>{
  const artikel={kalla:"ai",forfattare:agent,bild_url:cover,bild_fotograf:"Lab",galleri:[{url:fig,kredit:"Lab",alt:"Diagram"}]};
  const saved={...artikel,id:1,status:"inkorg",beslut:"publicera",galleri:[{alt:"Diagram",kredit:"Lab",url:fig}]};
  assert.ok(matcharSparadAgentArtikel({id:1,artikel},saved));
  assert.ok(!matcharSparadAgentArtikel({id:1,artikel},{...saved,galleri:[{url:fig,alt:"Changed",kredit:"Lab"}]}));
});

test("bildkrediten kallar forskningsbilder för bild och andra för foto",()=>{
  assert.equal(bildkreditText("Lab, diagram med data från SCB",{forskning:true}),"Bild: Lab, diagram med data från SCB");
  assert.equal(bildkreditText("Anna",{url:"https://images.pexels.com/x.jpg"}),"Foto: Anna / Pexels");
  assert.equal(bildkreditText("Anna",{url:null}),"Foto: Anna");
  assert.equal(bildkreditText(null,{forskning:true}),"");
});
