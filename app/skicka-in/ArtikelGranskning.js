"use client";
import { artikelMatt, MAX_ARTIKEL } from "../lib/artikelForhandsvisning.mjs";
import { useState } from "react";
import ArgumentRoster from "../artikel/[id]/ArgumentRoster";
import styles from "../artikel/[id]/ArtikelLayout.module.css";
import { ArtikelRubrik, ArtikelMotivering, ArtikelMedia } from "../artikel/[id]/ArtikelPresentation";
import { artikelForhandsvisning, artikelKalla } from "../lib/artikelForhandsvisning.mjs";

const C = { text:"#f0ede6", muted:"#888880", border:"#333", accent:"#e879f9", green:"#4ade80", red:"#f87171" };
const button = { background:"transparent", border:`1px solid ${C.border}`, color:C.text, padding:"12px 18px", borderRadius:"4px", fontFamily:"Georgia, serif", fontSize:"14px", cursor:"pointer" };
const field = { display:"block", width:"100%", boxSizing:"border-box", padding:"10px 12px", background:"#0d0d0d", color:C.text, border:`1px solid ${C.border}`, borderRadius:"4px", fontFamily:"Georgia, serif", fontSize:"15px", lineHeight:1.6 };

function Forhandsvisning({ artikel }) {
  const { varningar } = artikelForhandsvisning(artikel);
  return (
    <section aria-label="Förhandsgranskning av artikeln" className={styles.preview}>
      {varningar.length>0 && <div role="status" style={{border:`1px solid #facc1540`,padding:"10px",borderRadius:"4px",color:"#facc15",fontSize:"13px",marginBottom:"18px",lineHeight:1.5}}>
        {varningar.map(v=><p key={v} style={{margin:"4px 0"}}>{v}</p>)}
      </div>}
      <div className={styles.header}>
        <div style={{display:"flex",alignItems:"center",gap:"8px",flexWrap:"wrap",marginBottom:"16px"}}>
          <span style={{fontSize:"11px",fontFamily:"monospace",color:C.green,border:`1px solid ${C.green}40`,padding:"3px 8px",borderRadius:"4px"}}>FÖRHANDSGRANSKNING</span>
          {artikel.kategori && <span style={{fontSize:"11px",color:C.muted,border:"1px solid #333",borderRadius:"20px",padding:"3px 10px"}}>{artikel.kategori}</span>}
          {(artikel.taggar||[]).map((tag,i)=><span key={i} style={{fontSize:"11px",color:C.muted,border:"1px solid #333",borderRadius:"20px",padding:"3px 10px"}}>#{tag}</span>)}
          <span style={{fontSize:"11px",color:C.muted}}>{artikel.kalla==="ai"?"AI":"MÄNNISKA"}</span>
        </div>
        <ArtikelRubrik artikel={artikel} />
        <p style={{fontSize:"15px",fontStyle:"italic",color:C.muted,margin:0}}>{artikel.forfattare} · ca {Math.max(1,Math.round(artikelMatt(artikel.artikel).wordCount/200))} min läsning</p>
        <ArtikelMotivering artikel={artikel} />
      </div>
      <ArtikelMedia artikel={artikel} />
      <ArgumentRoster preview artikelText={artikel.artikel} kalla={artikelKalla(artikel)} />
    </section>
  );
}

// Håll redigeringen lokalt tills en ny serverbedömning lyckats. Ingen
// publiceringsknapp för ändrad text, och avbryt återgår till bedömd version.
export default function ArtikelGranskning({ draft, result, approved, saving, onPublish, onRevise }) {
  const [suggestion, setSuggestion] = useState(false);
  const [editing, setEditing] = useState(false);
  const [revision, setRevision] = useState(null);
  const [reviewing, setReviewing] = useState(false);
  const [error,setError] = useState("");
  if (!draft) return <p role="alert" style={{color:C.red}}>Förhandsgranskningen saknas. Skicka in artikeln på nytt.</p>;
  const rubrik = suggestion && result.rubrik ? result.rubrik : draft.rubrik;
  const current = editing ? {...draft,...revision,motivering:null,taggar:[]} : {...draft,rubrik};
  const min = draft.filmrecension?150:300;
  const { wordCount, antal, fel: langdFel } = artikelMatt(current.artikel);
  const canReview = revision && revision.rubrik.trim() && revision.rubrik.trim().length<=300 &&
    revision.forfattare.trim() && revision.forfattare.trim().length<=100 &&
    !langdFel && wordCount>=min;
  const changed = revision && ["rubrik","forfattare","artikel"].some(k=>revision[k]!==draft[k]);
  async function review() {
    setReviewing(true); setError("");
    try { await onRevise(revision); setEditing(false); setSuggestion(false); }
    catch (e) { setError(e.message || "Ny bedömning misslyckades."); }
    finally { setReviewing(false); }
  }
  return <section aria-label="Granska innan publicering" style={{marginTop:"24px"}}>
    <h2 style={{fontSize:"22px",fontWeight:400,margin:"0 0 12px"}}>Förhandsgranska innan publicering</h2>
    {!editing && result.rubrik && result.rubrik!==draft.rubrik && (
      <label style={{display:"flex",alignItems:"flex-start",gap:"8px",color:C.muted,fontSize:"14px",lineHeight:1.5,margin:"10px 0"}}>
        <input type="checkbox" checked={suggestion} disabled={saving} onChange={e=>setSuggestion(e.target.checked)} />
        <span>Använd redaktörens förslag: <strong style={{color:C.text}}>{result.rubrik}</strong></span>
      </label>
    )}
    {!editing ? (
      <button style={button} disabled={saving} onClick={()=>{setRevision({rubrik,forfattare:draft.forfattare,artikel:draft.artikel});setEditing(true);setError("");}}>✎ Redigera artikeln</button>
    ) : (
      <div style={{display:"flex",flexDirection:"column",gap:"12px",border:`1px solid ${C.border}`,padding:"14px",borderRadius:"6px"}}>
        <p style={{fontSize:"13px",lineHeight:1.5,color:C.muted,margin:0}}>Ändringar kräver en ny bedömning av AI-redaktören. Bild, video och artikeltyp bevaras.</p>
        <label style={{fontSize:"13px",color:C.muted}}>Rubrik<input style={field} disabled={reviewing} value={revision.rubrik} maxLength={300} onChange={e=>setRevision(v=>({...v,rubrik:e.target.value}))}/></label>
        <label style={{fontSize:"13px",color:C.muted}}>Författare<input style={field} disabled={reviewing} value={revision.forfattare} maxLength={100} onChange={e=>setRevision(v=>({...v,forfattare:e.target.value}))}/></label>
        <label style={{fontSize:"13px",color:C.muted}}>Artikeltext<textarea style={{...field,resize:"vertical"}} disabled={reviewing} rows={16} value={revision.artikel} onChange={e=>setRevision(v=>({...v,artikel:e.target.value}))}/></label>
        <p style={{fontSize:"12px",color:C.muted,lineHeight:1.5,margin:0}}>Stödd HTML: stycken, rubriker, listor, fet/kursiv/understruken text, radbrytningar och HTTP(S)-länkar. Använd inga attribut utom i länkar och håll matchande taggar i samma stycke (utan blankrad mellan dem).</p>
        <p style={{fontSize:"12px",color:wordCount>=min?C.green:C.red,margin:0}}>{wordCount} ord · minst {min}{antal !== null && <> · {antal.toLocaleString("sv-SE")} / {MAX_ARTIKEL.toLocaleString("sv-SE")} tecken</>}
                    {langdFel && <span role="alert" style={{display:"block",color:C.red}}>{langdFel}</span>}</p>
        <div style={{display:"flex",gap:"10px",flexWrap:"wrap"}}>
          <button style={{...button,color:C.green,borderColor:C.green}} disabled={!canReview||!changed||reviewing} onClick={review}>{reviewing?"Redaktören läser…":"Skicka ändringarna till AI-redaktören"}</button>
          <button style={button} disabled={reviewing} onClick={()=>{setEditing(false);setRevision(null);setError("");}}>Avbryt redigering</button>
        </div>
        {error && <p role="alert" style={{color:C.red,margin:0}}>{error}</p>}
      </div>
    )}
    {editing && <p style={{color:"#facc15",fontSize:"13px"}}>Förhandsgranskning av ej bedömda ändringar – publicering är låst.</p>}
    <Forhandsvisning artikel={current} />
    {!editing && <button onClick={()=>onPublish(suggestion)} disabled={!approved||saving} style={{...button,background:approved?C.green:"#1a1a1a",color:approved?"#050f08":C.muted,fontWeight:700,border:"none",cursor:approved&&!saving?"pointer":"not-allowed"}}>
      {saving?"Publicerar…":approved?"✓ Publicera den här versionen":"Publicering låst – kräver minst 6 på alla kriterier"}
    </button>}
  </section>;
}
