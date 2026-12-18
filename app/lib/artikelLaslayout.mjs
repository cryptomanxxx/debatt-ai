import { artikelTokensText } from "./artikelMarkup.mjs";

export const LASLAGEN = { kompakt:"Kompakt", standard:"Standard", stor:"Stor text" };
export const LASLAGE_KEY = "debatt-ai:laslage";
export function giltigtLaslage(value) {
  return typeof value === "string" && Object.hasOwn(LASLAGEN, value);
}

// Samma tokenväg som renderTokens, utan ändring av styckeindex eller råtext.
export function artikelRubriker(tokensPerStycke, prefix) {
  const headings = [];
  function walk(tokens, key, stycke) {
    tokens.forEach((t,i) => {
      if (t.type !== "element") return;
      const path = key + "-" + i;
      if (/^h[1-6]$/.test(t.tag)) {
        const label = artikelTokensText(t.children).replace(/\s+/g," ").trim();
        if (label) headings.push({id:prefix+"-"+path, path, stycke, label, level:Number(t.tag[1])});
      }
      walk(t.children,path,stycke);
    });
  }
  tokensPerStycke.forEach((tokens,i)=>walk(tokens,"p-"+i,i));
  return headings;
}

const REFERENSRUBRIK = /^(?:referenser|källor|källförteckning|referenslista|litteratur(?:förteckning)?|references|sources|bibliography)\s*[:.]?$/iu;
export function referensStycken(tokensPerStycke, headings) {
  const compact = new Set();
  const byIndex = new Map();
  for (const h of headings) byIndex.set(h.stycke,h);
  let inReferences = false;
  tokensPerStycke.forEach((_,i)=>{
    const heading = byIndex.get(i);
    if (heading) inReferences = REFERENSRUBRIK.test(heading.label);
    else if (inReferences) compact.add(i);
  });
  return compact;
}

// 0 innan brödtexten syns, 1 när sista delen av brödtexten är synlig.
// En kort artikel som ryms i viewporten blir färdig direkt.
export function lasProgress(top, height, viewportHeight) {
  if (![top,height,viewportHeight].every(Number.isFinite) || height <= 0 || viewportHeight <= 0) return 0;
  return Math.min(1,Math.max(0,(viewportHeight-top)/height));
}
