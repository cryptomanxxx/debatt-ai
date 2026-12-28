// Begränsad Markdown-blocksyntax för artikelbrödtext. Samma säkra tokens
// som HTML-renderaren; aldrig HTML-injektion eller användarstyrda attribut.
import { parseArtikelMarkup } from "./artikelMarkup.mjs";

const INLINE = new Set(["strong","b","em","i","u","br"]);
function inlineChildren(text) {
  const tokens = parseArtikelMarkup(text);
  // Tillåt bara inline-innehåll i rubriker och celler, aldrig nästlade block.
  const safe = list => list.every(t => t.type !== "element" ||
    (INLINE.has(t.tag) && safe(t.children)));
  return safe(tokens) ? tokens : null;
}
const el = (tag,children) => ({type:"element",tag,children});

// Enbart en avgränsad rad, med valfria yttre pipes. Escapade pipes är text.
// Backticks kan innehålla pipes och annan kod: sådana rader lämnas oförändrade.
function tableRow(line) {
  if (/[\x60]/.test(line) || /^ {4}|^\t/.test(line)) return null;
  const parts = [""];
  let separators = 0;
  for (let i=0;i<line.length;i++) {
    const char=line[i];
    if (char === "\\" && line[i+1] === "|") { parts[parts.length-1]+="|"; i++; }
    else if (char === "\\" && line[i+1] === "\\") { parts[parts.length-1]+="\\\\"; i++; }
    else if (char === "|") { parts.push(""); separators++; }
    else parts[parts.length-1]+=char;
  }
  if (!separators) return null;
  if (parts[0].trim()==="") parts.shift();
  if (parts.at(-1)?.trim()==="") parts.pop();
  if (parts.length<2 || parts.length>64) return null;
  return parts.map(s=>s.trim());
}

export function parseArtikelMarkdown(paragraph) {
  const lines=paragraph.split(/\r?\n/);
  if(lines.length===1) {
    const heading=/^ {0,3}(#{1,6})[ \t]+(.+?)\s*$/.exec(lines[0]);
    if(!heading) return null;
    const label=heading[2].replace(/[ \t]+#+[ \t]*$/,"").trim();
    if(!label || /^#+$/.test(label)) return null;
    const children=inlineChildren(label);
    return children ? [el("h"+heading[1].length,children)] : null;
  }
  // Ett helt stycke måste vara en tabell. Felaktiga/saknade celler och
  // intilliggande prosa förblir text; inga data försvinner eller fylls i.
  if(lines.length<2 || lines.length>1002) return null;
  const headers=tableRow(lines[0]), delimiter=tableRow(lines[1]);
  if(!headers || !delimiter || headers.length!==delimiter.length ||
    !delimiter.every(s=>/^:?-{3,}:?$/.test(s))) return null;
  const alignment=delimiter.map(s=>s.endsWith(":")?(s.startsWith(":")?"center":"right"):"left");
  function row(values,tag) {
    if(!values || values.length!==headers.length) return null;
    const cells=values.map((value,i)=>{
      const children=inlineChildren(value);
      return children===null?null:{...el(tag,children),align:alignment[i]};
    });
    return cells.every(Boolean)?el("tr",cells):null;
  }
  const header=row(headers,"th");
  const rows=lines.slice(2).map(line=>row(tableRow(line),"td"));
  if(!header || !rows.every(Boolean)) return null;
  return [el("table",[el("thead",[header]),el("tbody",rows)])];
}

// Fenced code can contain blank lines (and thus span original article
// paragraphs). Never interpret a heading/table inside a fenced example.
export function markdownOutsideFence(paragraph, previous) {
  let fence=previous, containsFence=Boolean(previous);
  for(const line of paragraph.split(/\r?\n/)) {
    const match=/^ {0,3}(\x60{3,}|~{3,})(.*)$/.exec(line);
    if(!match) continue;
    if(fence) {
      if(match[1][0]===fence.char && match[1].length>=fence.length && !match[2].trim()) fence=null;
    } else {
      fence={char:match[1][0],length:match[1].length};
    }
    containsFence=true;
  }
  return {fence,allow:!containsFence};
}
