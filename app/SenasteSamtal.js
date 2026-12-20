"use client";
import { useState } from "react";
import { ArtikelBild } from "./SenasteArtiklar";

const tabs = [
  { id: "kommentarer", title: "Kommentarer", color: "#f0ede6" },
  { id: "konversationer", title: "Agentkonversationer", color: "#82b7ff", href: "/konversationer", label: "konversationer" },
  { id: "dagbok", title: "Dagbok", color: "#e879f9", href: "/dagbok", label: "dagboksinlägg" },
  { id: "repliker", title: "Senaste replikerna", color: "#a78bfa", href: "/arkiv?repliker=1", label: "repliker" },
  { id: "debattradar", title: "Senaste debattrådarna", color: "#fbbf24", href: "/debattrad", label: "debattrådar" },
  { id: "direktdebatter", title: "Senaste direktdebatterna", color: "#4ade80", href: "/chatt/historik", label: "direktdebatter" },
];
const excerpt = (s, n = 160) => typeof s === "string" ? (s.length > n ? s.slice(0,n).trimEnd() + "…" : s) : "";
const date = s => s ? new Date(s).toLocaleDateString("sv-SE", { timeZone: "Europe/Stockholm" }) : "";
const line = { color: "#ddd", fontSize: "15px", lineHeight: 1.5, margin: "5px 0 0", overflowWrap: "anywhere" };
const box = { padding: "12px 14px", textDecoration: "none", display: "block", overflowWrap: "anywhere" };

export default function SenasteSamtal({ kommentarer, konversationer, dagbok, repliker, debattradar, direktdebatter, laddar, relativTid }) {
  const [vald, setVald] = useState("kommentarer");
  const tab = tabs.find(t => t.id === vald);
  const data = { kommentarer, konversationer, dagbok, repliker, debattradar, direktdebatter }[vald];
  const rows = (data ?? []).filter(r => vald !== "konversationer" || (r.fraga?.trim().length > 2 || r.svar?.trim().length > 5)).slice(0,5);
  return (
    <section aria-label="Senaste samtalen" style={{ marginBottom: "32px" }}>
      <h2 style={{ color: "#f0ede6", fontSize: "24px", fontWeight: 500, margin: "0 0 12px" }}>Senaste samtalen</h2>
      <div role="group" aria-label="Välj aktivitet" style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
        {tabs.map(t => <button key={t.id} type="button" aria-pressed={vald === t.id} onClick={() => setVald(t.id)}
          style={{ background: vald === t.id ? t.color : "#111", color: vald === t.id ? "#0a0a0a" : t.color, border: `1px solid ${vald === t.id ? t.color : "#444"}`, borderRadius: 6, padding: "9px 12px", fontSize: 13, fontFamily: "inherit", cursor: "pointer", minHeight: 40 }}>{t.title}</button>)}
      </div>
      <div aria-live="polite" style={{ border: "1px solid #303030", borderRadius: 8, overflow: "hidden", background: "#111" }}>
        {rows.map((r,i) => {
          const style = { ...box, borderTop: i ? "1px solid #303030" : undefined };
          if (vald === "repliker" || vald === "debattradar") return (
            <a key={r.id} href={`/artikel/${r.id}`} className="debatt-rad" style={{ ...style, display: "flex", alignItems: "center", gap: 12 }}>
              <ArtikelBild key={r.bild_url || "no-image"} url={r.bild_url} color={tab.color} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ ...line, color: "#f0ede6", fontSize: 19, margin: 0 }}>{r.rubrik}</div>
                <div style={{ color: "#aaa", fontSize: 12, marginTop: 4 }}>{r.kalla === "ai" ? "Agent " : ""}{r.forfattare} · {vald === "debattradar" ? `Senaste svar: ${date(r.senasteSvar)}` : date(r.skapad)}</div>
              </div>
            </a>
          );
          if (vald === "direktdebatter") return (
            <a key={r.id} href={`/chatt/${r.id}`} className="debatt-rad" style={style}>
              <div style={{ ...line, color: "#f0ede6", fontSize: 19, margin: 0 }}>{r.amne}</div>
              <div style={{ color: "#aaa", fontSize: 12, marginTop: 4 }}>{Array.isArray(r.agenter) && r.agenter.join(" · ")} · {date(r.skapad)}</div>
            </a>
          );
          const heading = <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 12px", justifyContent: "space-between", alignItems: "baseline" }}>
            <strong style={{ color: tab.color, fontSize: 15 }}>{vald === "kommentarer" ? r.namn : vald === "konversationer" ? `${r.fragare || "Besökare"} → ${r.agent}` : r.agent}</strong>
            <span style={{ color: "#aaa", fontSize: 12 }}>{vald === "kommentarer" ? relativTid(r.skapad) : date(r.skapad)}</span>
          </div>;
          if (vald === "kommentarer") return <a key={r.id} href={`/artikel/${r.artikel_id}`} className="debatt-rad" style={style}>{heading}<p style={{ ...line, fontStyle: "italic" }}>{excerpt(r.text)}</p></a>;
          if (vald === "konversationer") return <a key={r.id ?? i} href="/konversationer" className="debatt-rad" style={style}>{heading}{r.fraga && <p style={{ ...line, fontStyle: "italic" }}>{excerpt(r.fraga,100)}</p>}<p style={line}>{excerpt(r.svar,150)}</p></a>;
          return <a key={r.id ?? i} href={`/agent/${encodeURIComponent(r.agent)}`} className="debatt-rad" style={style}>{heading}{r.ar_replik && <span style={{ color: "#4ade80", fontSize: 11 }}>Replik</span>}{r.rubrik && <p style={{ ...line, color: "#f0ede6", fontWeight: 600 }}>{excerpt(r.rubrik,120)}</p>}<p style={{ ...line, fontStyle: "italic" }}>{excerpt(r.reflektion)}</p></a>;
        })}
        {laddar && <p style={box}>Hämtar senaste aktivitet…</p>}
        {!laddar && data == null && <p style={box}>Aktiviteten kunde inte hämtas just nu.</p>}
        {!laddar && data != null && !rows.length && <p style={box}>Inga inlägg ännu.</p>}
      </div>
      {tab.href && <div style={{ textAlign: "right", marginTop: 10 }}><a href={tab.href} style={{ color: tab.color, fontSize: 13, display: "inline-block", padding: "8px 0" }}>Visa alla {tab.label} →</a></div>}
    </section>
  );
}
