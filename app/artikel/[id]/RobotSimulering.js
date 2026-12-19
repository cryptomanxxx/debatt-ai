"use client";
import {useId, useMemo, useState} from "react";
import {modelFor, defaults} from "../../lib/robot-simulering/configs.mjs";
import {ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend, ReferenceDot} from "recharts";
import styles from "./RobotSimulering.module.css";

const colors = ["#7ce6ce","#ffc174","#79adff","#e3a8ff","#b3c9d6"];
const sourceBase = "https://github.com/cryptomanxxx/debatt-ai-open-robot-economics-lab/blob/3c71b5983fd8f42dfa81a7b37e8381c403ff70aa/";
const site = "https://debatt-ai-open-robot-economics-lab.mr-marcus-sweden.chatgpt.site/";
function Diagram({line}) {
  const values = new Map();
  line.series.forEach(([, points], i) => points.forEach(([x,y]) => {
    const row = values.get(x) || {x};
    row["s"+i] = y; values.set(x,row);
  }));
  const rows = [...values.values()].sort((a,b)=>a.x-b.x);
  return <div className={styles.diagram}>
    <p>{line.title}</p>
    <div style={{width:"100%",height:280,minWidth:0}}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={rows} margin={{top:12,right:16,left:4,bottom:22}}>
          <CartesianGrid stroke="#294557" strokeDasharray="3 3"/>
          <XAxis type="number" dataKey="x" domain={["dataMin","dataMax"]} tick={{fill:"#c9d6e0",fontSize:12}} label={{value:line.xlabel,position:"insideBottom",offset:-12,fill:"#c9d6e0",fontSize:12}}/>
          <YAxis width={72} tickFormatter={line.yfmt} tick={{fill:"#c9d6e0",fontSize:12}} />
          <Tooltip formatter={v=>line.yfmt(v)} contentStyle={{background:"#102335",borderColor:"#486478",color:"#f2f7fa"}} />
          <Legend verticalAlign="top" wrapperStyle={{fontSize:12}}/>
          {line.series.map(([label],i)=><Line key={i} dataKey={"s"+i} name={label} stroke={colors[i%colors.length]} strokeWidth={2} dot={false} connectNulls isAnimationActive={false}/>)}
          {line.marker && <ReferenceDot x={line.marker[0]} y={line.marker[1]} r={5} fill="#fff" stroke="#102335"/>}
        </LineChart>
      </ResponsiveContainer>
    </div>
  </div>;
}
function Model({id, config}) {
  const uid=useId();
  const [params,setParams]=useState(()=>defaults(config));
  const result=useMemo(()=>config.run(params),[config,params]);
  const max=Math.max(1e-10,...(result.bars?.data||[]).map(([,v])=>Math.abs(v)));
  return <section className={styles.sim} aria-label={"Interaktiv simulering "+id}>
    <header>
      <small>{id} · Open Robot Economics Lab</small>
      <h3>{config.title}</h3>
      <p>{config.desc}</p>
    </header>
    <p className={styles.note}>Ändra antagandena för att utforska resultatet. Modellen är illustrativ och utgör ingen prognos. Belopp och enheter följer forskningsmodellen.</p>
    <details open className={styles.controls}>
      <summary>Antaganden</summary>
      <div className={styles.buttons}>
        <button type="button" onClick={()=>setParams(defaults(config))}>Återställ</button>
        {config.presets?.map(([label,patch])=><button type="button" key={label} onClick={()=>setParams({...defaults(config),...patch})}>{label}</button>)}
      </div>
      <div className={styles.fields}>{config.fields.map(f=>{
        const fieldId=uid+"-"+f.key;
        return <div key={f.key} className={styles.field}>
          <label htmlFor={fieldId}>{f.label} <output htmlFor={fieldId}>{f.fmt(params[f.key])}</output></label>
          {f.values ? <select id={fieldId} value={String(params[f.key])} onChange={e=>setParams(p=>({...p,[f.key]:f.values[e.target.selectedIndex]}))}>{f.values.map(v=><option key={v} value={String(v)}>{f.fmt(v)}</option>)}</select> :
          <input id={fieldId} type="range" min={f.min} max={f.max} step={f.step} value={params[f.key]} onChange={e=>setParams(p=>({...p,[f.key]:Number(e.target.value)}))}/>}
        </div>;
      })}</div>
    </details>
    <h4>Simuleringsresultat</h4>
    <div className={styles.metrics}>{result.metrics.map((m,i)=><div key={i}><small>{m.label}</small><strong className={typeof m.value==="number"&&m.value<0?styles.negative:undefined}>{m.fmt(m.value)}</strong></div>)}</div>
    {result.insight&&<p className={styles.insight}>{result.insight}</p>}
    {result.line&&<Diagram line={result.line}/>}
    {result.bars&&<div className={styles.diagram}><p>{result.bars.title}</p>{result.bars.data.map(([label,value],i)=><div key={i} className={styles.bar}><span>{label}</span><div aria-hidden="true" className={styles.track}><div style={{width:100*Math.abs(value)/max+"%",background:value<0?"#ffad92":"#7ce6ce"}}/></div><span>{result.bars.fmt(value)}</span></div>)}</div>}
    {result.table&&<div className={styles.table} tabIndex={0} role="region" aria-label="Detaljerade resultat"><table><thead><tr>{result.table.heads.map((h,i)=><th key={i} scope="col">{h}</th>)}</tr></thead><tbody>{result.table.rows.map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{String(v)}</td>)}</tr>)}</tbody></table></div>}
    <details className={styles.method}><summary>Metod och begränsningar</summary><p>{config.method}</p></details>
    <div className={styles.links}><a href={sourceBase+config.file} target="_blank" rel="noopener noreferrer">Python-källkod</a><a href={site+"#"+id.toLowerCase()} target="_blank" rel="noopener noreferrer">Forskningslabbet</a><button type="button" onClick={()=>{
      const url=URL.createObjectURL(new Blob([JSON.stringify({module:id,inputs:params,outputs:result.r},null,2)],{type:"application/json"}));
      const a=document.createElement("a");a.href=url;a.download=id+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
    }}>Exportera scenario (JSON)</button></div>
  </section>;
}
export default function RobotSimulering({id}) {
  const config=modelFor(id);
  return config?<Model key={id} id={id} config={config}/>:null;
}
