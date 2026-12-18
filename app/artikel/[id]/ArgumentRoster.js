"use client";
import { useState, useEffect, useMemo, Fragment } from "react";
import { artikelStycken } from "../../lib/artikelForhandsvisning.mjs";

const LANK_STIL = { color: "#38bdf8", textDecoration: "underline", textDecorationColor: "#38bdf850" };

// Bygger React-noder av en tokenlista (från parseRawAnchors, eventuellt
// utökad med en enstaka namngiven källänk via insertNamedLink) — parsar
// ALDRIG texten som HTML (ingen dangerouslySetInnerHTML, texten skickas
// aldrig till DOM:en som markup). Varje "link"-token bygger ett eget,
// riktigt React-element av bara de extraherade href/text-värdena — alla
// andra attribut i ett matchat ankarmönster (t.ex. ett insmugglat
// onclick=...) kastas bort helt. En "unsafe-anchor"-token (osäkert eller
// saknat URL-schema, se rawAnchors.mjs) lämnas kvar som exakt sin
// ursprungliga text, overksam.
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

        return (
          <div
            key={i}
            style={{ position: "relative", margin: "0 0 28px 0" }}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
          >
            <p style={{ fontSize: "18px", lineHeight: 2, color: "#f0ede6", margin: 0, paddingRight: "48px" }}>{finalParagraphs[i]}</p>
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
