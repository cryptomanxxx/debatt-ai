import { delningsToken, tokenMatchar } from "./lasarbildToken.mjs";
import { passerarKrav } from "./inlamning.mjs";

// Signera exakt den artikel (inklusive all publiceringsmetadata) som servern
// har granskat. Ingen POÄNG, text eller metadata från bekräftelseanropet
// accepteras utan en giltig signatur från service role-hemligheten.
const tokenText = receipt => "agent-artikel:v1:" + JSON.stringify(receipt);

export function skapaAgentGodkannande(receipt, secret) {
  if (!secret) throw new Error("Service role-nyckel saknas");
  return { receipt, token: delningsToken(tokenText(receipt), secret) };
}

export function giltigtAgentGodkannande(approval, agent, secret) {
  const r = approval?.receipt;
  return !!(r && Number.isSafeInteger(r.id) && r.id > 0 &&
    r.artikel?.kalla === "ai" && r.artikel.forfattare === agent &&
    passerarKrav(r.artikel) && tokenMatchar(tokenText(r), approval.token, secret));
}

export function matcharSparadAgentArtikel(receipt, saved) {
  if (!saved || saved.id !== receipt.id || saved.kalla !== "ai" || saved.status !== "inkorg" || saved.beslut !== "publicera") return false;
  const r = receipt.artikel;
  return ["rubrik","forfattare","artikel","kategori","motivering","arg","ori","rel","tro","filmrecension",
    "bild_url","bild_fotograf","youtube_video_id"].every(k => (saved[k] ?? null) === (r[k] ?? null))
    && JSON.stringify(saved.taggar || []) === JSON.stringify(r.taggar || [])
    && JSON.stringify(galleriFalt(saved.galleri)) === JSON.stringify(galleriFalt(r.galleri));
}

// JSONB may reorder object keys, so compare explicit normalized fields.
const galleriFalt = rows => (Array.isArray(rows) ? rows : []).map(b => [b?.url ?? null, b?.kredit ?? null, b?.alt ?? null]);
