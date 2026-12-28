// Delad presentationsmodell för lässidan, mänsklig förhandsgranskning och
// agent-API. Ingen HTML injiceras: tillåten markup blir React-element.
import { simulationId, simulationCandidate, simulationLabel } from "./artikelSimulering.mjs";
import { parseArtikelMarkup, insertArtikelKallank, artikelTokensText } from "./artikelMarkup.mjs";
import { parseArtikelMarkdown, markdownOutsideFence } from "./artikelMarkdown.mjs";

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
  let fence = null;
  const tokensPerStycke = paragraphs.map(p => {
    const markdown = markdownOutsideFence(p, fence);
    fence = markdown.fence;
    const id = simulationId(p);
    return id ? [{type:"simulation", id, text:simulationLabel(id)}] :
      (markdown.allow ? parseArtikelMarkdown(p) : null) ?? parseArtikelMarkup(p);
  });
  let matchIndex = -1;
  if (kalla?.namn && /^https?:\/\//i.test(kalla?.url || "")) {
    for (let i = 0; i < tokensPerStycke.length; i++) {
      const { tokens, found } = insertArtikelKallank(tokensPerStycke[i], kalla.namn, kalla.url);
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
  function inspect(tokens) {
    for (const token of tokens) {
      if (token.type === "element") { inspect(token.children); continue; }
      if (token.type === "unsafe-anchor") osakraLankar++;
      const text = token.type === "text" ? token.value : token.type === "link" ? token.text : "";
      for (const match of text.matchAll(/<\/?([a-z][a-z0-9:-]*)\b[^>]*>/gi)) {
        bokstavligaTaggar.add(match[1].toLowerCase());
      }
    }
  }
  for (const tokens of tokensPerStycke) inspect(tokens);
  const warnings = [];
  if (bokstavligaTaggar.size) warnings.push("HTML-taggar som visas som vanlig text: " + [...bokstavligaTaggar].join(", ") + ". Kontrollera att taggarna stöds, saknar attribut (utom länkar) och är korrekt parade inom samma stycke.");
  if (osakraLankar) warnings.push(osakraLankar + " ogiltiga eller osäkra länkar visas som text. Använd http:// eller https://.");
  return warnings;
}

// Tal och preview använder samma säkra markupmodell.
export function artikelUpplasning(text) {
  return artikelStycken(text).tokensPerStycke.map(tokens => artikelTokensText(tokens)).join("\n\n");
}

export function artikelForhandsvisning(artikel) {
  const kalla = artikelKalla(artikel);
  const stycken = artikelStycken(artikel.artikel, kalla);
  return {
    artikel,
    stycken: stycken.tokensPerStycke,
    kallank: kalla && stycken.matchIndex === -1 ? kalla : null,
    varningar: [...formatVarningar(stycken.tokensPerStycke), ...stycken.paragraphs.flatMap(p => simulationCandidate(p) && !simulationId(p) ? ["Okänd eller felaktig simuleringsmarkör. Använd ett fristående stycke [[simulation:RE-001]] till [[simulation:RE-015]]."] : [])],
    // Behåll API-fältet bakåtkompatibelt. Stödd markup behöver inte skrivas om.
    formateringsforslag: null,
  };
}

export const MAX_ARTIKEL = 50_000;
// Begränsa också rådata innan markup tolkas, oberoende av synlig längd.
export function artikelMatt(artikel = "") {
  const raw = artikel.trim();
  if (raw.length > 150_000) {
    return { text: "", wordCount: 0, antal: null, fel: "För mycket HTML eller råtext (max 150 000 teckenenheter). Förenkla formateringen." };
  }
  const text = artikelStycken(raw).tokensPerStycke
    .map(tokens => artikelTokensText(tokens, { visible: true }))
    .join("\n\n").trim().replace(/\s+/gu, " ");
  const antal = Array.from(text).length;
  return {
    text, antal, wordCount: text ? text.split(" ").length : 0,
    fel: antal > MAX_ARTIKEL ? "Artikeln är för lång. Korta texten med " + (antal - MAX_ARTIKEL) + " tecken." : null,
  };
}
