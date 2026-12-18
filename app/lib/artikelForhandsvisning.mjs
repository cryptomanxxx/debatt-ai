// Delad presentationsmodell för lässidan, mänsklig förhandsgranskning och
// agent-API. Ingen HTML injiceras: bara säkra ankarlänkar blir React-element.
import { parseRawAnchors, insertNamedLink } from "./rawAnchors.mjs";

export function artikelKalla(artikel) {
  const k = artikel?.nyhetskalla;
  if (!k || k.typ === "replik" || typeof k.namn !== "string" ||
      !/[\p{L}\p{N}]/u.test(k.namn) || typeof k.url !== "string" ||
      !/^https?:\/\//i.test(k.url)) return null;
  return { namn: k.namn, url: k.url };
}

export function artikelStycken(text, kalla = null) {
  // Behåll befintliga styckeindex: sparade argumentröster hör till dem.
  const paragraphs = (text || "").split("\n\n").filter(Boolean);
  const tokensPerStycke = paragraphs.map(p => parseRawAnchors(p) || [{ type: "text", value: p }]);
  let matchIndex = -1;
  if (kalla?.namn && /^https?:\/\//i.test(kalla?.url || "")) {
    for (let i = 0; i < tokensPerStycke.length; i++) {
      const { tokens, found } = insertNamedLink(tokensPerStycke[i], kalla.namn, kalla.url);
      if (found) {
        tokensPerStycke[i] = tokens;
        matchIndex = i;
        break;
      }
    }
  }
  return { paragraphs, tokensPerStycke, matchIndex };
}

export function formatVarningar(tokensPerStycke) {
  const bokstavligaTaggar = new Set();
  let osakraLankar = 0;
  for (const tokens of tokensPerStycke) {
    for (const token of tokens) {
      if (token.type === "unsafe-anchor") osakraLankar++;
      const text = token.type === "text" ? token.value : token.type === "link" ? token.text : "";
      for (const match of text.matchAll(/<\/?([a-z][a-z0-9:-]*)\b[^>]*>/gi)) {
        bokstavligaTaggar.add(match[1].toLowerCase());
      }
    }
  }
  const warnings = [];
  if (bokstavligaTaggar.size) warnings.push("HTML-taggar som visas som vanlig text: " + [...bokstavligaTaggar].join(", ") + ". Använd blankrader för stycken och säkra HTML-länkar för referenser.");
  if (osakraLankar) warnings.push(osakraLankar + " ogiltiga eller osäkra länkar visas som text. Använd http:// eller https://.");
  return warnings;
}

// Konservativt, valfritt formateringsförslag: bara hela fristående rader
// omslutna av enkla p/h1–h6 utan attribut. Bevarar ord och ankarlänkar.
// Kodexempel, okända/nästlade taggar och osäkra länkar ändras inte.
export function enkelFormatRevision(text) {
  if (typeof text !== "string" || /[\x60]|<\s*\/?(?:pre|code)\b/i.test(text)) return null;
  let changed = false;
  const lines = text.split("\n").map(line => {
    const m = /^\s*<(p|h[1-6])>(.+)<\/\1>\s*$/i.exec(line);
    if (!m) return line;
    const inner = m[2];
    const tokens = parseRawAnchors(inner) || [{type:"text",value:inner}];
    if (tokens.some(t => t.type === "unsafe-anchor" || /<[^>]+>/.test(t.type==="text"?t.value:t.text))) return line;
    changed = true;
    return "\n"+inner+"\n";
  });
  return changed ? lines.join("\n").replace(/\n{3,}/g,"\n\n").trim() : null;
}

export function artikelForhandsvisning(artikel) {
  const kalla = artikelKalla(artikel);
  const stycken = artikelStycken(artikel.artikel, kalla);
  return {
    artikel,
    stycken: stycken.tokensPerStycke,
    kallank: kalla && stycken.matchIndex === -1 ? kalla : null,
    varningar: formatVarningar(stycken.tokensPerStycke),
    formateringsforslag: enkelFormatRevision(artikel.artikel),
  };
}
