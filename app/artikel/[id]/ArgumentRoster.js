"use client";
import { useState, useEffect, useMemo, useRef, useId, Fragment, createElement } from "react";
import dynamic from "next/dynamic";
import { artikelStycken } from "../../lib/artikelForhandsvisning.mjs";
import { LASLAGEN, LASLAGE_KEY, giltigtLaslage, artikelRubriker, referensStycken, lasProgress } from "../../lib/artikelLaslayout.mjs";
import styles from "./ArtikelLayout.module.css";

const RobotSimulering = dynamic(() => import("./RobotSimulering"), {loading: () => <p role="status">Laddar simulering…</p>});

const LANK_STIL = { color: "#38bdf8", textDecoration: "underline", textDecorationColor: "#38bdf850" };

// Bara uttryckligen tillåtna React-element och validerade HTTP(S)-länkar.
// Varken användarens attribut eller råa HTML-strängar skickas till DOM:en.
const cell = {padding:"0.55em 0.7em",border:"1px solid #ffffff36",textAlign:"left",verticalAlign:"top",minWidth:"6em",overflowWrap:"anywhere"};
const ELEMENT_STIL = {
  table:{borderCollapse:"collapse",width:"100%",fontSize:"0.92em",lineHeight:1.45},
  caption:{textAlign:"left",fontWeight:700,paddingBottom:"0.5em"},
  thead:{}, tbody:{}, tfoot:{}, tr:{},
  th:{...cell,background:"#ffffff12",fontWeight:700}, td:cell,
  p:{margin:"0 0 0.75em"},
  h1:{fontSize:"1.5em",lineHeight:1.3,margin:"0 0 0.5em"},
  h2:{fontSize:"1.4em",lineHeight:1.3,margin:"0 0 0.5em"},
  h3:{fontSize:"1.25em",lineHeight:1.4,margin:"0 0 0.5em"},
  h4:{fontSize:"1.15em",lineHeight:1.4,margin:"0 0 0.4em"},
  h5:{fontSize:"1.05em",lineHeight:1.5,margin:"0 0 0.4em"},
  h6:{fontSize:"1em",lineHeight:1.5,margin:"0 0 0.4em"},
  ul:{listStyleType:"disc",paddingLeft:"1.5em",margin:"0 0 0.75em"},
  ol:{listStyleType:"decimal",paddingLeft:"1.5em",margin:"0 0 0.75em"},
  li:{margin:"0.2em 0"},
  strong:{fontWeight:"bold"}, b:{fontWeight:"bold"},
  em:{fontStyle:"italic"}, i:{fontStyle:"italic"},
  u:{textDecoration:"underline"}, br:{},
};

function renderTokens(tokens, keyPrefix, headingIds) {
  return tokens.map((t, i) => {
    if (t.type === "text") return t.value;
    if (t.type === "link") {
      return (
        <a key={`${keyPrefix}-${i}`} href={t.href} target="_blank" rel="noopener noreferrer" style={LANK_STIL}>
          {t.text}
        </a>
      );
    }
    if (t.type === "element" && Object.hasOwn(ELEMENT_STIL, t.tag)) {
      const path = `${keyPrefix}-${i}`;
      const alignment = (t.tag === "th" || t.tag === "td") && ["left","center","right"].includes(t.align) ? t.align : null;
      const props = {key:path,style:alignment ? {...ELEMENT_STIL[t.tag],textAlign:alignment} : ELEMENT_STIL[t.tag],id:headingIds.get(path)};
      if (t.tag === "th" && alignment) props.scope = "col";
      if (t.tag === "table") return (
        <div key={path} tabIndex={0} role="region" aria-label="Tabell" style={{overflowX:"auto",maxWidth:"100%",marginBottom:"0.75em"}}>
          <table style={ELEMENT_STIL.table}>{renderTokens(t.children,path,headingIds)}</table>
        </div>
      );
      return t.tag === "br" ? createElement("br",props) :
        createElement(t.tag,props,renderTokens(t.children,path,headingIds));
    }
    return t.raw;
  });
}

// Samma tokens och layout används i publicerade artiklar och i förhandsgranskningen.
export default function ArgumentRoster({ artikelId, artikelText, kalla, preview = false }) {
  const { paragraphs, tokensPerStycke, matchIndex } = useMemo(
    () => artikelStycken(artikelText, kalla),
    [artikelText, kalla?.namn, kalla?.url]
  );
  const reactId = useId();
  const prefix = preview ? "preview-"+reactId.replace(/[^a-zA-Z0-9_-]/g,"") : "artikel-"+artikelId;
  const headings = useMemo(()=>artikelRubriker(tokensPerStycke,prefix),[tokensPerStycke,prefix]);
  const headingIds = useMemo(()=>new Map(headings.map(h=>[h.path,h.id])),[headings]);
  const headingRows = useMemo(()=>new Set(headings.map(h=>h.stycke)),[headings]);
  const referenceRows = useMemo(()=>referensStycken(tokensPerStycke,headings),[tokensPerStycke,headings]);
  const finalParagraphs = useMemo(() => tokensPerStycke.map((tokens, j) => <Fragment key={`p-${j}`}>{renderTokens(tokens, `p-${j}`, headingIds)}</Fragment>), [tokensPerStycke,headingIds]);
  const [mode,setMode] = useState("kompakt");
  const [progress,setProgress] = useState(0);
  const textRef = useRef(null);
  useEffect(()=>{
    try {
      const value=localStorage.getItem(LASLAGE_KEY);
      if (giltigtLaslage(value)) setMode(value);
    } catch {}
    function sync(event) {
      if (event.key===LASLAGE_KEY) setMode(giltigtLaslage(event.newValue)?event.newValue:"kompakt");
    }
    window.addEventListener("storage",sync);
    return ()=>window.removeEventListener("storage",sync);
  },[]);
  function changeMode(value) {
    if (!giltigtLaslage(value)) return;
    setMode(value);
    try { localStorage.setItem(LASLAGE_KEY,value); } catch {}
  }
  useEffect(()=>{
    if (preview || !textRef.current) return;
    let frame=0;
    function update() {
      frame=0;
      const rect=textRef.current?.getBoundingClientRect();
      if (rect) setProgress(lasProgress(rect.top,rect.height,window.innerHeight));
    }
    function schedule() { if (!frame) frame=window.requestAnimationFrame(update); }
    window.addEventListener("scroll",schedule,{passive:true});
    window.addEventListener("resize",schedule);
    const observer=typeof ResizeObserver==="function"?new ResizeObserver(schedule):null;
    observer?.observe(textRef.current);
    observer?.observe(document.documentElement);
    schedule();
    return ()=>{
      window.removeEventListener("scroll",schedule);
      window.removeEventListener("resize",schedule);
      observer?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  },[preview,artikelId,artikelText,mode]);
  const [votes, setVotes] = useState({});
  const [voted, setVoted] = useState({});

  useEffect(() => {
    if (preview || !artikelId) return;

    const v = {};
    paragraphs.forEach((_, i) => {
      try { if (localStorage.getItem(`arg_${artikelId}_${i}`) === "1") v[i] = true; } catch {}
    });
    setVoted(v);

    fetch(`/api/argument-roster?artikel_ids=${artikelId}`)
      .then(r => r.json())
      .then(data => {
        const m = {};
        for (const row of Array.isArray(data) ? data : []) {
          if (String(row.artikel_id) === String(artikelId)) m[row.stycke_index] = row.roster;
        }
        setVotes(m);
      })
      .catch(() => {});
  }, [artikelId, preview]);

  async function vote(index) {
    if (preview || !artikelId || voted[index]) return;
    setVoted(prev => ({ ...prev, [index]: true }));
    setVotes(prev => ({ ...prev, [index]: (prev[index] || 0) + 1 }));
    try { localStorage.setItem(`arg_${artikelId}_${index}`, "1"); } catch {}
    try {
      const res = await fetch("/api/argument-roster", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ artikel_id: artikelId, stycke_index: index, stycke_text: paragraphs[index] }),
      });
      const d = await res.json();
      if (d.roster !== undefined) setVotes(prev => ({ ...prev, [index]: d.roster }));
    } catch {}
  }

  return (
    <div className={styles.reader} data-mode={mode}>
      {!preview && <div aria-hidden="true" className={styles.progress} style={{transform:`scaleX(${progress})`}} />}
      <div className={styles.toolbar}>
        <div className={styles.modes} role="group" aria-label="Läsinställningar">
          <span>Läsläge:</span>
          {Object.entries(LASLAGEN).map(([value,label])=><button type="button" className={styles.mode} key={value} aria-pressed={mode===value} onClick={()=>changeMode(value)}>{label}</button>)}
        </div>
        {!preview && <p className={styles.instruction}>▲ Rösta på bästa argumentet</p>}
      </div>
      {headings.length>=3 && <details className={styles.toc}>
        <summary>Innehållsförteckning ({headings.length})</summary>
        <nav aria-label="Innehållsförteckning">
          <ol>{headings.map(h=><li key={h.id}><a href={"#"+h.id}>{h.label}</a></li>)}</ol>
        </nav>
      </details>}
      <div ref={textRef}>
      {paragraphs.map((p, i) => {
        const simulation = tokensPerStycke[i].find(t => t.type === "simulation");
        if (simulation) return <div key={i} style={{margin:"1.2em 0",minWidth:0}}><RobotSimulering id={simulation.id} /></div>;
        const hasVotes = (votes[i] || 0) > 0;
        const isVoted = !!voted[i];
        // Block-element får inte nästlas inuti ett p-element.
        const Body = tokensPerStycke[i].some(t => t.type === "element" && /^(?:p|h[1-6]|ul|ol|table)$/.test(t.tag)) ? "div" : "p";
        const rowClass=[styles.row,headingRows.has(i)?styles.headingRow:"",referenceRows.has(i)?styles.referenceRow:""].filter(Boolean).join(" ");
        return (
          <div key={i} className={rowClass}>
            <Body className={styles.body}>{finalParagraphs[i]}</Body>
            {!preview && <button type="button"
              onClick={() => vote(i)}
              title={`${isVoted ? "Röstad" : "Lyft fram detta argument"}${hasVotes ? ` · ${votes[i]} röster` : ""}`}
              aria-label={`Rösta på argument ${i+1}${hasVotes?`, ${votes[i]} röster`:""}`}
              aria-pressed={isVoted}
              aria-disabled={isVoted}
              className={styles.vote}
            >
              <span aria-hidden="true">▲</span>
              {hasVotes && <span className={styles.voteCount}>{votes[i]}</span>}
            </button>}
          </div>
        );
      })}
      </div>

      {/* Fallback när källnamnet inte nämns ordagrant i brödtexten — garanterar
          att en klickbar källänk alltid finns direkt i artikelflödet, inte bara
          i den separata metadata-boxen under artikeln. */}
      {matchIndex === -1 && /^https?:\/\//i.test(kalla?.url || "") && (
        <p style={{ fontSize: "15px", lineHeight: 1.5, color: "#8a8a8a", fontStyle: "italic", margin: "-4px 0 0 0" }}>
          Läs källan: <a href={kalla.url} target="_blank" rel="noopener noreferrer" style={{ color: "#38bdf8", textDecoration: "underline", textDecorationColor: "#38bdf850" }}>{kalla.namn}</a>
        </p>
      )}
    </div>
  );
}
