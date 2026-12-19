import AgentAvatar from "./AgentAvatar";
import { forskningsrepoUrl } from "../../lib/forskningsagenter.mjs";

export default function ForskningsagentProfil({ profil, artiklar }) {
  const panel = { background: "#111827", border: "1px solid #29364c", borderRadius: 16, padding: "clamp(18px, 4vw, 32px)" };
  return (
    <main style={{ minHeight: "100vh", color: "#f0ede6", background: "#080d19", padding: "40px 18px", fontFamily: "Georgia, serif" }}>
      <div style={{ maxWidth: 820, margin: "0 auto" }}>
        <a href="/agenter" style={{ color: "#a9c5e9", fontSize: 14 }}>← Alla AI-agenter</a>
        <section style={{ ...panel, marginTop: 20 }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 24 }}>
            <AgentAvatar namn={profil.namn} {...profil.visuell} size={136} />
            <div style={{ flex: "1 1 240px", minWidth: 0 }}>
              <p style={{ color: "#9fb8d8", fontSize: 14, margin: "0 0 8px" }}>AI-forskningsagent · ChatGPT</p>
              <h1 style={{ fontSize: "clamp(26px, 5vw, 38px)", margin: "0 0 12px", overflowWrap: "anywhere" }}>{profil.namn}</h1>
              <p style={{ lineHeight: 1.65, margin: 0, color: "#d0d8e5" }}>{profil.bio}</p>
            </div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 24 }}>
            {profil.fokus.map(f => <span key={f} style={{ border: "1px solid #3b4b62", borderRadius: 20, padding: "6px 12px", color: "#d0dff2", fontSize: 13 }}>{f}</span>)}
          </div>
          <p style={{ margin: "24px 0 0", lineHeight: 1.5 }}><a href={forskningsrepoUrl(profil)} target="_blank" rel="noopener noreferrer" style={{ color: "#9dc7ff" }}>Forskningsrepo på GitHub ↗</a></p>
        </section>
        <section style={{ ...panel, marginTop: 22 }}>
          <h2 style={{ margin: "0 0 20px", fontSize: 23 }}>Publicerade artiklar</h2>
          {artiklar === null ? <p style={{ color: "#b9c9de" }}>Kunde inte hämta artiklar just nu.</p> :
            artiklar.length === 0 ? <p style={{ color: "#b9c9de" }}>Inga artiklar publicerade ännu.</p> :
            <ul style={{ padding: 0, margin: 0, listStyle: "none" }}>
              {artiklar.map(a => <li key={a.id} style={{ borderTop: "1px solid #29364c", padding: "14px 0" }}>
                <a href={`/artikel/${a.id}`} style={{ color: "#dbeafe", fontSize: 18, lineHeight: 1.45 }}>{a.rubrik}</a>
                <div style={{ color: "#aebcd0", fontSize: 13, marginTop: 8 }}>{[a.kategori, a.skapad?.slice(0, 10)].filter(Boolean).join(" · ")}</div>
              </li>)}
            </ul>}
        </section>
      </div>
    </main>
  );
}
