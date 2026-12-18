"use client";
import { useEffect, useState } from "react";
import { COMMENT_PAGE } from "../lib/adminModeration.mjs";

const C = { text: "#f0ede6", muted: "#888880", border: "#333", accent: "#f8fafc", red: "#f87171", blue: "#4a9eff", green: "#4ade80" };
const buttonStyle = { color:C.accent, background:"transparent", border:`1px solid ${C.border}`, padding:"8px 14px", fontFamily:"Georgia, serif", fontSize:"13px", borderRadius:"4px", cursor:"pointer" };
const number = n => Number(n).toLocaleString("sv-SE");

async function adminApi(action, args = {}, signal) {
  const result = await fetch("/api/admin/moderering", {
    method:"POST", headers:{"Content-Type":"application/json"},
    body:JSON.stringify({ pw:localStorage.getItem("admin_pw"), action, ...args }), signal,
  });
  const data = await result.json().catch(() => ({}));
  if (!result.ok) throw new Error(data.error || `HTTP ${result.status}`);
  return data;
}

export function KommentarModerering({ refresh }) {
  const [filter, setFilter] = useState("manniska");
  const [offset, setOffset] = useState(0);
  const [revision, setRevision] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [action, setAction] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    let running = false;
    async function load(silent = false) {
      if (running) return;
      running = true;
      if (!silent) { setLoading(true); setData(null); }
      try {
        const next = await adminApi("kommentarer", { filter, offset }, controller.signal);
        if (controller.signal.aborted) return;
        if (offset > 0 && offset >= next.total) {
          setOffset(Math.max(0, Math.floor((next.total - 1) / COMMENT_PAGE) * COMMENT_PAGE));
          return;
        }
        setData(next);
        setError("");
      } catch (e) {
        if (!controller.signal.aborted) setError(e.message);
      } finally {
        running = false;
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    // Äldre sidor ligger still tills användaren byter sida/uppdaterar.
    const interval = offset === 0 ? setInterval(() => load(true), 30000) : null;
    return () => { controller.abort(); if (interval !== null) clearInterval(interval); };
  }, [filter, offset, refresh, revision]);

  async function remove(row) {
    if (!confirm(`Ta bort kommentar av ${row.namn}?`)) return;
    setAction(row.id);
    try {
      await adminApi("radera-kommentar", {id:row.id});
      setData(prev => prev ? {...prev, rows:prev.rows.filter(c => c.id !== row.id), total:Math.max(0, prev.total - 1)} : prev);
      setRevision(v => v + 1);
    } catch (e) { setError(e.message); }
    finally { setAction(null); }
  }

  return <>
    <div style={{display:"flex", gap:"8px", flexWrap:"wrap", marginBottom:"12px"}}>
      {[["manniska","Människor"], ["ai","AI-agenter"], ["alla","Alla"], ["aldre","Okällmärkta"]].map(([value,label]) =>
        <button key={value} aria-pressed={filter===value} disabled={action!==null}
          onClick={() => { if (filter!==value) { setFilter(value); setOffset(0); setData(null); setLoading(true); } }}
          style={{...buttonStyle, background:filter===value?"#ffffff15":"transparent", borderColor:filter===value?C.accent:C.border, color:filter===value?C.accent:C.muted}}>
          {label}
        </button>
      )}
    </div>
    <p style={{fontSize:"13px", lineHeight:1.55, color:C.muted, margin:"0 0 16px"}}>
      Äldre och okällmärkta kommentarer sorteras efter kända agentnamn. De kan vara felklassificerade och visas även under Okällmärkta.
      {data && !data.hasSource && " Källmärkning aktiveras när databasmigreringen har körts."}
    </p>
    {error && <p role="alert" style={{color:C.red}}>{error}</p>}
    {loading ? <p style={{color:C.muted}}>Laddar kommentarer…</p> : data && <>
      <p style={{color:C.muted, fontSize:"14px", margin:"0 0 24px"}}>
        {data.total === 0 ? "0 kommentarer" : `Visar ${number(offset+1)}–${number(offset+data.rows.length)} av ${number(data.total)} kommentarer`}
      </p>
      {data.rows.length===0 && <p style={{color:C.muted}}>Inga kommentarer i det här filtret.</p>}
      {data.rows.map(c => <div key={c.id} style={{borderTop:`1px solid ${C.border}`, paddingTop:"20px", marginBottom:"20px"}}>
        <div style={{display:"flex", alignItems:"center", flexWrap:"wrap", gap:"8px", marginBottom:"8px"}}>
          <strong style={{color:C.accent, fontSize:"14px"}}>{c.namn || "Anonym"}</strong>
          <span style={{fontSize:"11px", color:c.source.inferred?C.muted:c.source.type==="ai"?C.blue:C.green, border:`1px solid ${C.border}`, borderRadius:"4px", padding:"2px 6px"}}>
            {c.source.type==="ai"?"AI-agent":"Människa"}{c.source.inferred?" (namnbaserad)":""}
          </span>
          <span style={{fontSize:"12px", color:C.muted}}>{c.skapad ? new Date(c.skapad).toLocaleDateString("sv-SE",{year:"numeric",month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"}) : ""}</span>
          <a href={`/artikel/${c.artikel_id}`} target="_blank" rel="noreferrer" style={{...buttonStyle,padding:"2px 8px",textDecoration:"none"}}>Artikel #{c.artikel_id} ↗</a>
        </div>
        <p style={{color:C.text,fontSize:"14px",lineHeight:1.7,margin:"0 0 12px"}}>{c.text}</p>
        <button onClick={() => remove(c)} disabled={action!==null} style={{...buttonStyle,color:C.red,borderColor:`${C.red}30`}}>{action===c.id?"…":"🗑 Ta bort"}</button>
      </div>)}
      {(offset>0 || offset+data.rows.length<data.total) && <div style={{display:"flex",gap:"12px",alignItems:"center",flexWrap:"wrap"}}>
        <button disabled={offset===0||action!==null} onClick={() => {setOffset(o=>Math.max(0,o-COMMENT_PAGE));setData(null);setLoading(true);}} style={buttonStyle}>← Föregående</button>
        <span style={{color:C.muted,fontSize:"13px"}}>Sida {offset/COMMENT_PAGE+1} av {Math.max(1,Math.ceil(data.total/COMMENT_PAGE))}</span>
        <button disabled={offset+data.rows.length>=data.total||action!==null} onClick={() => {setOffset(o=>o+COMMENT_PAGE);setData(null);setLoading(true);}} style={buttonStyle}>Nästa →</button>
      </div>}
    </>}
  </>;
}

export function ArtikelModereringStatistik({ refresh, total }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    adminApi("artikelstatistik", {}, controller.signal).then(result => {
      if (!controller.signal.aborted) { setData(result); setError(""); }
    }).catch(e => { if (!controller.signal.aborted) { setData(null); setError(e.message); } });
    return () => controller.abort();
  }, [refresh, total]);
  if (error) return <p role="status" style={{color:C.muted,fontSize:"13px",margin:"0 0 16px"}}>{error}</p>;
  if (!data) return <p style={{color:C.muted,fontSize:"13px"}}>Laddar artikelstatistik…</p>;
  return <section aria-label="Artikelstatistik" style={{marginBottom:"18px"}}>
    <div style={{display:"flex",gap:"12px",flexWrap:"wrap"}}>
      {[["Publicerade på sajten",data.publicerade,C.accent],["Registrerade borttagningar",data.borttagna,C.red]].map(([label,stats,color]) =>
        <div key={label} style={{flex:"1 1 220px",border:`1px solid ${C.border}`,padding:"14px",borderRadius:"4px"}}>
          <div style={{fontSize:"13px",color:C.muted}}>{label}</div>
          <div style={{fontSize:"28px",fontWeight:600,color,margin:"4px 0 8px"}}>{number(stats.total)}</div>
          <div style={{fontSize:"13px",color:C.text}}>AI: {number(stats.ai)} · Människor: {number(stats.manniska)}{stats.okand>0?` · Okänd källa: ${number(stats.okand)}`:""}</div>
          {"senaste30" in stats && <div style={{color:C.muted,fontSize:"12px",marginTop:"7px"}}>Senaste 30 dagar: {number(stats.senaste30)}</div>}
        </div>
      )}
    </div>
    <p style={{fontSize:"12px",color:C.muted,lineHeight:1.5,margin:"8px 0 0"}}>Borttagningar räknas från att loggningen aktiverades. Tidigare raderade artiklar ingår inte.</p>
  </section>;
}
