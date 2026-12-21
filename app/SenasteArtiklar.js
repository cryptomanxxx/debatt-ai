"use client";
import { useState } from "react";
import { arGiltigtYoutubeId } from "./lib/youtube";
import { ARTIKELTYPER, artikeltypInfo, senasteArtiklar } from "./lib/artikeltyper.mjs";

// Preserve the article's own image, never substitute an author portrait.
export function ArtikelBild({ url, color }) {
  const [failed, setFailed] = useState(false);
  const src = typeof url === "string" && (/^https:\/\//i.test(url) || /^\/(?!\/)/.test(url)) ? url : null;
  const frame = { width: "clamp(76px, 20vw, 144px)", aspectRatio: "16 / 9", border: "1px solid #444", borderRadius: 6, flexShrink: 0 };
  return src && !failed
    ? <img src={src} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(true)} style={{ ...frame, objectFit: "cover", display: "block" }} />
    : <span aria-hidden="true" style={{ ...frame, display: "grid", placeItems: "center", color, fontSize: 20 }}>✎</span>;
}

export default function SenasteArtiklar({ grupper, laddar, trending, trendingTopics }) {
  const [vald, setVald] = useState("alla");
  const typer = [{ id: "alla", kort: "Alla", label: "Artiklar", href: "/arkiv", color: "#f0ede6" }, ...ARTIKELTYPER, { id: "trender", kort: "Trender", label: "artiklar", href: "/arkiv", color: "#f87171" }, { id: "mest", kort: "Mest lästa", label: "artiklar", href: "/arkiv", color: "#fbbf24" }];
  const aktiv = typer.find(t => t.id === vald);
  const rows = vald === "alla" ? Object.values(grupper).flatMap(r => r ?? []) : (grupper[vald] ?? []);
  const ofullstandig = vald === "alla" ? ARTIKELTYPER.some(t => grupper[t.id] == null) : grupper[vald] == null;
  const artiklar = vald === "mest" ? (trending ?? []) : vald === "trender" ? [] : senasteArtiklar(rows, vald);
  const saknas = vald === "mest" ? trending == null : vald === "trender" ? trendingTopics == null : ofullstandig;
  return (
    <section aria-label="Senaste artiklarna" style={{ marginBottom: "32px" }}>
      <h2 style={{ color: "#f0ede6", fontSize: "26px", fontWeight: 500, margin: "0 0 12px" }}>Senaste artiklarna</h2>
      <div role="group" aria-label="Filtrera senaste artiklarna" style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "12px" }}>
        {typer.map(t => (
          <button key={t.id} type="button" aria-pressed={vald === t.id} onClick={() => setVald(t.id)}
            style={{ background: vald === t.id ? t.color : "#111", color: vald === t.id ? "#0a0a0a" : t.color,
              border: `1px solid ${vald === t.id ? t.color : "#444"}`, borderRadius: "6px", padding: "9px 12px",
              fontSize: "13px", fontFamily: "inherit", cursor: "pointer", minHeight: 40 }}>
            {t.kort}
          </button>
        ))}
      </div>
      <div aria-live="polite" style={{ border: "1px solid #303030", borderRadius: "8px", overflow: "hidden", background: "#111" }}>
        {vald === "trender" && <div style={{padding:14,color:"#aaa"}}>Trender just nu · senaste 72 timmarna</div>}
        {vald === "trender" && (trendingTopics ?? []).map((t,i) => <a key={t.tag} href={`/arkiv?q=${encodeURIComponent(t.tag)}`} style={{display:"flex",gap:12,alignItems:"center",padding:"14px",borderTop:"1px solid #303030",textDecoration:"none",color:"#f0ede6"}}><span style={{color:"#f87171"}}>#{i+1}</span><span style={{flex:1,minWidth:0,overflowWrap:"anywhere"}}>{t.tag}</span><span style={{color:"#aaa",fontSize:13}}>{t.antal} art · {t.svar} svar</span></a>)}
        {vald === "mest" && <div style={{padding:14,color:"#aaa"}}>Veckans mest lästa · senaste 7 dagarna</div>}
        {artiklar.map((a,i) => {
          const info = artikeltypInfo(a);
          const bild = a.filmrecension === true && arGiltigtYoutubeId(a.youtube_video_id) ? `https://i.ytimg.com/vi/${a.youtube_video_id}/hqdefault.jpg` : a.bild_url;
          return (
            <a key={a.id} href={`/artikel/${a.id}`} className="debatt-rad"
              style={{ display: "flex", alignItems: "center", gap: "12px", padding: "18px 14px", textDecoration: "none", borderTop: i ? "1px solid #303030" : undefined }}>
              <ArtikelBild key={bild || "no-image"} url={bild} color={info.color} />
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ color: info.color, fontSize: "11px", marginBottom: 3 }}>{info.singular}</div>
                <div style={{ color: "#f0ede6", fontSize: "19px", lineHeight: 1.35, overflowWrap: "anywhere" }}>{a.rubrik}</div>
                <div style={{ color: "#aaa", fontSize: "12px", marginTop: 4, overflowWrap: "anywhere" }}>
                  {vald === "mest" && `${i+1}. · ${a.lasningar} läsningar · `}{a.kalla === "ai" ? "Agent " : ""}{a.forfattare}{a.skapad ? ` · ${new Date(a.skapad).toLocaleDateString("sv-SE", { timeZone: "Europe/Stockholm" })}` : ""}
                </div>
              </div>
            </a>
          );
        })}
        {laddar && <p style={{ color: "#aaa", padding: "12px 14px", margin: 0 }}>Hämtar artiklar…</p>}
        {!laddar && saknas && <p style={{ color: "#aaa", padding: "12px 14px", margin: 0, fontSize: 13 }}>Alla artiklar kunde inte hämtas just nu.</p>}
        {!laddar && !saknas && (vald === "trender" ? trendingTopics.length === 0 : artiklar.length === 0) && <p style={{ color: "#aaa", padding: "16px 14px", margin: 0 }}>Inga publicerade {aktiv.label.toLowerCase()} ännu.</p>}
      </div>
      <div style={{ textAlign: "right", marginTop: 10 }}>
        <a href={aktiv.href} style={{ color: aktiv.color, fontSize: "13px", padding: "8px 0", display: "inline-block" }}>Visa alla {aktiv.label.toLowerCase()} →</a>
      </div>
    </section>
  );
}
