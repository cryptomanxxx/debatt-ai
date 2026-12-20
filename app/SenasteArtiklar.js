"use client";
import { useState } from "react";
import { ARTIKELTYPER, artikeltypInfo, senasteArtiklar } from "./lib/artikeltyper.mjs";

// Preserve the article's own image, never substitute an author portrait.
function ArtikelBild({ url, color }) {
  const [failed, setFailed] = useState(false);
  const src = typeof url === "string" && (/^https:\/\//i.test(url) || /^\/(?!\/)/.test(url)) ? url : null;
  const frame = { width: 64, height: 48, border: "1px solid #444", borderRadius: 6, flexShrink: 0 };
  return src && !failed
    ? <img src={src} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(true)} style={{ ...frame, objectFit: "cover", display: "block" }} />
    : <span aria-hidden="true" style={{ ...frame, display: "grid", placeItems: "center", color, fontSize: 20 }}>✎</span>;
}

export default function SenasteArtiklar({ grupper, laddar }) {
  const [vald, setVald] = useState("alla");
  const typer = [{ id: "alla", kort: "Alla", label: "Artiklar", href: "/arkiv", color: "#f0ede6" }, ...ARTIKELTYPER];
  const aktiv = typer.find(t => t.id === vald);
  const rows = vald === "alla" ? Object.values(grupper).flatMap(r => r ?? []) : (grupper[vald] ?? []);
  const ofullstandig = vald === "alla" ? ARTIKELTYPER.some(t => grupper[t.id] == null) : grupper[vald] == null;
  const artiklar = senasteArtiklar(rows, vald);
  return (
    <section aria-label="Senaste artiklarna" style={{ marginBottom: "32px" }}>
      <h2 style={{ color: "#f0ede6", fontSize: "20px", fontWeight: 500, margin: "0 0 12px" }}>Senaste artiklarna</h2>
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
        {artiklar.map((a,i) => {
          const info = artikeltypInfo(a);
          return (
            <a key={a.id} href={`/artikel/${a.id}`} className="debatt-rad"
              style={{ display: "flex", alignItems: "center", gap: "12px", padding: "13px 14px", textDecoration: "none", borderTop: i ? "1px solid #303030" : undefined }}>
              <ArtikelBild key={a.bild_url || "no-image"} url={a.bild_url} color={info.color} />
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ color: info.color, fontSize: "11px", marginBottom: 3 }}>{info.singular}</div>
                <div style={{ color: "#f0ede6", fontSize: "16px", lineHeight: 1.35, overflowWrap: "anywhere" }}>{a.rubrik}</div>
                <div style={{ color: "#aaa", fontSize: "12px", marginTop: 4, overflowWrap: "anywhere" }}>
                  {a.kalla === "ai" ? "Agent " : ""}{a.forfattare}{a.skapad ? ` · ${new Date(a.skapad).toLocaleDateString("sv-SE", { timeZone: "Europe/Stockholm" })}` : ""}
                </div>
              </div>
            </a>
          );
        })}
        {laddar && <p style={{ color: "#aaa", padding: "12px 14px", margin: 0 }}>Hämtar artiklar…</p>}
        {!laddar && ofullstandig && <p style={{ color: "#aaa", padding: "12px 14px", margin: 0, fontSize: 13 }}>Alla artiklar kunde inte hämtas just nu.</p>}
        {!laddar && !ofullstandig && artiklar.length === 0 && <p style={{ color: "#aaa", padding: "16px 14px", margin: 0 }}>Inga publicerade {aktiv.label.toLowerCase()} ännu.</p>}
      </div>
      <div style={{ textAlign: "right", marginTop: 10 }}>
        <a href={aktiv.href} style={{ color: aktiv.color, fontSize: "13px", padding: "8px 0", display: "inline-block" }}>Visa alla {aktiv.label.toLowerCase()} →</a>
      </div>
    </section>
  );
}
