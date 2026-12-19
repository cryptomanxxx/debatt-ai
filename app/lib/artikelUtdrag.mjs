import { artikelUpplasning } from "./artikelForhandsvisning.mjs";

export function artikelUtdrag(artikel, max = 180) {
  // Tolka hela stycken före kapning, även när en länk har lång adress.
  const text = artikelUpplasning(artikel || "").replace(/\s+/gu, " ").trim();
  const tecken = Array.from(text);
  if (tecken.length <= max) return text;
  const start = tecken.slice(0, max).join("");
  const bryt = start.lastIndexOf(" ");
  const utdrag = bryt > 0 && tecken[max] !== " " ? start.slice(0, bryt) : start;
  return utdrag.trimEnd() + "…";
}
