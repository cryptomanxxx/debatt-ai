// Begränsad, miljöoberoende artikelmarkup. Inga användarattribut eller
// HTML-strängar skickas till DOM:en. Tillåtna taggar blir strukturerade tokens.
import { parseRawAnchors, insertNamedLink } from "./rawAnchors.mjs";

const INLINE = new Set(["strong", "b", "em", "i", "u", "br"]);
const BLOCK = new Set(["p", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol"]);
const LIST = new Set(["ul", "ol"]);
const TABLE = new Map([
  ["table", ["thead","tbody","tr","tfoot","caption"]],
  ["thead", ["tr"]], ["tbody", ["tr"]], ["tfoot", ["tr"]],
  ["tr", ["th","td"]],
]);
const TAG = /<!--[^]*?-->|<\/?[a-z](?:"[^"]*"|'[^']*'|[^"'>])*?>/iy;
const SIMPLE_TAG = /^<(\/?)([a-z][a-z0-9]*)(\s*\/?)>$/i;
const MAX_DEPTH = 32;

function allowedChild(parent, child) {
  if (TABLE.has(parent)) return TABLE.get(parent).includes(child);
  if (child === "table") return parent === null;
  if (LIST.has(parent)) return child === "li";
  if (child === "li") return false;
  if (parent === null || parent === "li") return INLINE.has(child) || BLOCK.has(child);
  return INLINE.has(child);
}

function decodeEntities(value) {
  // Bara några vanliga skrivtecken. Resultatet blir alltid text, aldrig markup.
  return value.replace(/&(amp|lt|gt|quot|apos|nbsp|#39);/g, (_, entity) =>
    ({ amp:"&", lt:"<", gt:">", quot:'"', apos:"'", nbsp:"\u00a0", "#39":"'" })[entity]);
}

function legacyTokens(paragraph) {
  return parseRawAnchors(paragraph) || [{ type:"text", value:paragraph }];
}

export function parseArtikelMarkup(paragraph) {
  const original = legacyTokens(paragraph);
  // Markdown-kod och explicita kodexempel ska kunna visa HTML-syntax.
  if (/\x60|<\s*\/?(?:pre|code)\b/i.test(paragraph)) return original;
  const root = { tag:null, children:[] };
  const stack = [root];
  const current = () => stack[stack.length - 1];
  function append(token) {
    if (TABLE.has(current().tag)) {
      if (token.type === "text" && !token.value.trim()) return true;
      if (token.type !== "element" || !allowedChild(current().tag, token.tag)) return false;
    }
    // Whitespace mellan listpunkterna är inte eget innehåll i en lista.
    if (LIST.has(current().tag)) {
      if (token.type === "text" && !token.value.trim()) return true;
      if (token.type !== "element" || token.tag !== "li") return false;
    }
    current().children.push(token);
    return true;
  }
  function text(value) {
    return !value || append({ type:"text", value:decodeEntities(value) });
  }

  for (const token of original) {
    if (token.type !== "text") {
      const t = token.type === "link" ? {
        ...token, href:token.href.replace(/&amp;/g, "&"), text:decodeEntities(token.text),
      } : token;
      if (!append(t)) return original;
      continue;
    }
    let last = 0;
    // Sök varje taggstart en gång. Vid en oavslutad tagg får vi
    // aldrig skanna om samma suffix för varje inre '<'.
    const starts = /<!--|<\/?[a-z]/gi;
    let start;
    while ((start = starts.exec(token.value))) {
      TAG.lastIndex = start.index;
      const match = TAG.exec(token.value);
      if (!match) return original;
      starts.lastIndex = TAG.lastIndex;
      if (!text(token.value.slice(last, match.index))) return original;
      last = match.index + match[0].length;
      const parsed = SIMPLE_TAG.exec(match[0]);
      const tag = parsed?.[2].toLowerCase();
      if (!parsed || !(INLINE.has(tag) || BLOCK.has(tag) || tag === "li" || TABLE.has(tag) || ["td","th","caption"].includes(tag))) {
        // Okänd tagg, kommentar eller attribut: behåll synlig och overksam.
        if (!append({ type:"text", value:match[0] })) return original;
        continue;
      }
      const closing = Boolean(parsed[1]);
      const selfClosing = parsed[3].trim() === "/";
      if (closing) {
        if (selfClosing || tag === "br" || current().tag !== tag) return original;
        // React kräver explicit tbody även för tabeller med bara tr.
        if (tag === "table") {
          const sections = [];
          let body = null;
          for (const child of current().children) {
            if (child.tag !== "tr") {
              sections.push(child);
              body = null;
              continue;
            }
            if (!body) {
              body = { type:"element", tag:"tbody", children:[] };
              sections.push(body);
            }
            body.children.push(child);
          }
          current().children = sections;
        }
        stack.pop();
        continue;
      }
      if (!allowedChild(current().tag, tag) || (selfClosing && tag !== "br")) return original;
      const node = { type:"element", tag, children:[] };
      if (!append(node)) return original;
      if (tag !== "br") {
        stack.push(node);
        if (stack.length > MAX_DEPTH) return original;
      }
    }
    if (!text(token.value.slice(last))) return original;
  }
  // Ett obalanserat stycke visas som text i stället för att gissa.
  return stack.length === 1 ? root.children : original;
}

// Autolänka källnamnet i synlig text i dokumentordning, även i formaterad
// text; aldrig i redan befintlig länks egen text eller taggens namn.
export function insertArtikelKallank(tokens, namn, href) {
  for (let i=0; i<tokens.length; i++) {
    const t = tokens[i];
    if (t.type === "element") {
      const result = insertArtikelKallank(t.children, namn, href);
      if (result.found) return { tokens:[...tokens.slice(0,i), {...t,children:result.tokens}, ...tokens.slice(i+1)], found:true };
    } else if (t.type === "text") {
      const result = insertNamedLink([t], namn, href);
      if (result.found) return { tokens:[...tokens.slice(0,i), ...result.tokens, ...tokens.slice(i+1)], found:true };
    }
  }
  return { tokens, found:false };
}

export function artikelTokensText(tokens, { visible = false } = {}) {
  return tokens.map(t => {
    if (t.type === "element") {
      if (t.tag === "br") return "\n";
      const text = artikelTokensText(t.children, { visible });
      return INLINE.has(t.tag) ? text : text + "\n";
    }
    if (visible && t.type === "unsafe-anchor") return t.raw;
    return t.type === "text" ? t.value : t.text;
  }).join("");
}
