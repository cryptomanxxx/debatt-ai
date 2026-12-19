import test from "node:test";
import assert from "node:assert/strict";
import {simulationId} from "../app/lib/artikelSimulering.mjs";
import {artikelStycken, artikelForhandsvisning, artikelUpplasning} from "../app/lib/artikelForhandsvisning.mjs";
import {artikelUtdrag} from "../app/lib/artikelUtdrag.mjs";
import {configs, modelFor, defaults} from "../app/lib/robot-simulering/configs.mjs";

test("only exact standalone allowlisted simulation IDs become tokens",()=>{
  for (let i=1;i<=15;i++) {
    const id="RE-"+String(i).padStart(3,"0");
    assert.equal(simulationId("[[simulation:"+id+"]]"),id);
    assert.ok(modelFor(id));
  }
  for(const raw of ["[[simulation:RE-016]]","[[simulation:RE-000]]","[[simulation:https://evil.example]]","<p>[[simulation:RE-001]]</p>","Text [[simulation:RE-001]]","[[simulation:RE-001]]<script>evil()</script>","[[simulation:RE-001]]\ntext","\x60[[simulation:RE-001]]\x60"]) {
    assert.equal(simulationId(raw),null);
    assert.ok(!artikelStycken(raw).tokensPerStycke.flat().some(t=>t.type==="simulation"));
  }
  assert.equal(modelFor("RE-016"),null);
});
test("shared preview retains exact paragraph indices and safe display labels",()=>{
  const text="Första argumentet.\n\n[[simulation:RE-011]]\n\nAndra argumentet.\n\n[[simulation:RE-015]]";
  const {paragraphs,tokensPerStycke}=artikelStycken(text);
  assert.equal(paragraphs.length,4);
  assert.equal(tokensPerStycke[1][0].id,"RE-011");
  assert.equal(tokensPerStycke[2][0].value,"Andra argumentet.");
  assert.equal(artikelForhandsvisning({artikel:text}).stycken[3][0].id,"RE-015");
  assert.equal(artikelForhandsvisning({artikel:text}).varningar.length,0);
  assert.ok(artikelForhandsvisning({artikel:"[[simulation:RE-999]]"}).varningar.length);
  assert.match(artikelUpplasning(text),/Interaktiv simulering RE-011/);
  assert.ok(!artikelUtdrag(text).includes("[[simulation:"));
});
test("all fifteen research models calculate defaults, presets, and control boundaries",()=>{
  assert.equal(configs.length,15);
  for (const c of configs) {
    const base=defaults(c);
    const cases=[base,...(c.presets||[]).map(([,patch])=>({...base,...patch}))];
    for(const f of c.fields)for(const v of f.values||[f.min,f.max])cases.push({...base,[f.key]:v});
    for(const p of cases){
      const data=c.run(p);
      assert.ok(data.metrics.length,c.title);
      for(const m of data.metrics)assert.ok(!/NaN|undefined|Infinity/.test(String(m.fmt(m.value))),c.title+" "+m.label);
      for(const [,pts] of data.line?.series||[]) for(const [x,y] of pts)assert.ok(Number.isFinite(x)&&Number.isFinite(y),c.title);
      for(const [,y] of data.bars?.data||[])assert.ok(Number.isFinite(y),c.title);
      assert.ok(JSON.stringify(data.r),c.title);
    }
  }
});
test("selected Python-verified scenarios retain their baseline results",()=>{
  const lease=modelFor("RE-011");const r=lease.run(defaults(lease));
  assert.equal(r.metrics[2].value,3899);
  assert.equal(lease.run({...defaults(lease),hours:3900}).metrics[3].fmt(lease.run({...defaults(lease),hours:3900}).metrics[3].value),"$8.35");
  const old=modelFor("RE-015");
  assert.equal(old.run(defaults(old)).metrics[0].value,18);
  const extended=old.presets.find(([label])=>label==="32-month contract")[1];
  assert.ok(old.run({...defaults(old),...extended}).metrics[1].value>0);
});
