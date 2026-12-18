"use client";
import { useState, useEffect, useMemo, Fragment, createElement } from "react";
import { artikelStycken } from "../../lib/artikelForhandsvisning.mjs";

const LANK_STIL = { color: "#38bdf8", textDecoration: "underline", textDecorationColor: "#38bdf850" };

// Bara uttryckligen tillåtna React-element och validerade HTTP(S)-länkar.
// Varken användarens attribut eller råa HTML-strängar skickas till DOM:en.
const ELEMENT_STIL = {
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

function renderTokens(tokens, keyPrefix) {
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
      const props = {key:`${keyPrefix}-${i}`,style:ELEMENT_STIL[t.tag]};
      return t.tag === "br" ? createElement("br",props) :
        createElement(t.tag,props,renderTokens(t.children,`${keyPrefix}-${i}`));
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
  const finalParagraphs = useMemo(() => tokensPerStycke.map((tokens, j) => <Fragment key={`p-${j}`}>{renderTokens(tokens, `p-${j}`)}</Fragment>), [tokensPerStycke]);
  const [votes, setVotes] = useState({});
  const [voted, setVoted] = useState({});
  const [hovered, setHovered] = useState(null);
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    if (preview || !artikelId) return;
    // Detect touch device
    if (window.matchMedia("(hover: none)").matches) setIsTouch(true);

    const v = {};
    paragraphs.forEach((_, i) => {
      if (localStorage.getItem(`arg_${artikelId}_${i}`) === "1") v[i] = true;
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
    localStorage.setItem(`arg_${artikelId}_${index}`, "1");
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
    <div style={{ marginBottom: "48px", maxWidth: "660px" }}>
      {/* Förklaringstext */}
      {!preview && <p style={{ fontSize: "11px", color: "#444", fontFamily: "monospace", letterSpacing: "0.06em", margin: "0 0 24px 0", textAlign: "right" }}>
        {isTouch ? "Tryck på ▲ bredvid ett stycke för att lyfta fram det bästa argumentet" : "Hovra över ett stycke och klicka ▲ för att lyfta fram det bästa argumentet"}
      </p>}

      {paragraphs.map((p, i) => {
        const hasVotes = (votes[i] || 0) > 0;
        const isVoted = !!voted[i];
        // On touch: always show button (at low opacity unless voted/has votes)
        // On desktop: show on hover or if voted/has votes
        const showBtn = isTouch || hovered === i || hasVotes || isVoted;
        const btnOpacity = isTouch && !hovered && !hasVotes && !isVoted ? 0.25 : 1;
        // Block-element får inte nästlas inuti ett p-element (HTML-hydrering).
        // Behåll riktiga p-element för äldre stycken med ren text/inline-markup.
        const Body = tokensPerStycke[i].some(t => t.type === "element" && /^(?:p|h[1-6]|ul|ol)$/.test(t.tag)) ? "div" : "p";

        return (
          <div
            key={i}
            style={{ position: "relative", margin: "0 0 28px 0" }}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
          >
            <Body style={{ fontSize: "18px", lineHeight: 2, color: "#f0ede6", margin: 0, paddingRight: "48px", overflowWrap:"anywhere" }}>{finalParagraphs[i]}</Body>
            {!preview && <button
              onClick={() => vote(i)}
              title={isVoted ? "Röstad" : "Lyft fram detta argument"}
              aria-label="Rösta på argument"
              style={{
                position: "absolute",
                right: 0,
                top: "4px",
                display: showBtn ? "flex" : "none",
                flexDirection: "column",
                alignItems: "center",
                gap: "1px",
                background: isVoted ? "#0a200a" : "transparent",
                border: isVoted ? "1px solid #4ade8040" : "1px solid transparent",
                borderRadius: "6px",
                cursor: isVoted ? "default" : "pointer",
                padding: "5px 8px",
                opacity: btnOpacity,
                transition: "opacity 0.15s, background 0.15s",
                minWidth: "32px",
              }}
            >
              <span style={{ fontSize: "12px", color: isVoted ? "#4ade80" : "#555555", lineHeight: 1 }}>▲</span>
              <span style={{ fontSize: "10px", color: isVoted ? "#4ade80" : "#666666", fontFamily: "monospace", lineHeight: 1, minHeight: "12px" }}>
                {hasVotes ? votes[i] : ""}
              </span>
            </button>}
          </div>
        );
      })}

      {/* Fallback när källnamnet inte nämns ordagrant i brödtexten — garanterar
          att en klickbar källänk alltid finns direkt i artikelflödet, inte bara
          i den separata metadata-boxen under artikeln. */}
      {matchIndex === -1 && /^https?:\/\//i.test(kalla?.url || "") && (
        <p style={{ fontSize: "15px", lineHeight: 1.8, color: "#8a8a8a", fontStyle: "italic", margin: "-4px 0 0 0" }}>
          Läs källan: <a href={kalla.url} target="_blank" rel="noopener noreferrer" style={{ color: "#38bdf8", textDecoration: "underline", textDecorationColor: "#38bdf850" }}>{kalla.namn}</a>
        </p>
      )}
    </div>
  );
}
