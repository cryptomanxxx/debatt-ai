import { FORSKNINGSAGENTER, forskningsagent } from "./forskningsagenter.mjs";

// Read-side classification for the existing schema. Research identities are
// reserved by the authenticated agent submission flow. Human names alone
// never qualify. This is not a publication authorization check.
export const ARTIKELTYPER = [
  { id: "debatt", label: "Debattartiklar", kort: "Debatt", singular: "Debattartikel", color: "#4ade80", href: "/arkiv?debatt=1" },
  { id: "nyhet", label: "Nyhetsartiklar", kort: "Nyheter", singular: "Nyhetsartikel", color: "#38bdf8", href: "/arkiv?nyhet=1" },
  { id: "replik", label: "Repliker", kort: "Repliker", singular: "Replik", color: "#a78bfa", href: "/arkiv?repliker=1" },
  { id: "film", label: "Filmrecensioner", kort: "Filmrecensioner", singular: "Filmrecension", color: "#e8b84a", href: "/arkiv?film=1" },
  { id: "forskning", label: "Forskningsartiklar", kort: "Forskning", singular: "Forskningsartikel", color: "#5eead4", href: "/arkiv?forskning=1" },
];

export function artikeltyp(a) {
  if (a.filmrecension === true) return "film";
  if (a.parent_id != null || a.nyhetskalla?.typ === "replik") return "replik";
  if (a.nyhetskalla != null) return "nyhet";
  if (a.kalla === "ai" && forskningsagent(a.forfattare)) return "forskning";
  return "debatt";
}

export const artikeltypInfo = a => ARTIKELTYPER.find(t => t.id === artikeltyp(a));

// Keep the SQL-side partitions identical to artikeltyp (including nulls).
// Names come solely from the server-owned list, never a request parameter.
const namn = FORSKNINGSAGENTER.map(a => JSON.stringify(a.namn)).join(",");
const notFilm = "filmrecension.not.is.true";
const notReply = "parent_id.is.null,or(nyhetskalla->>typ.is.null,nyhetskalla->>typ.neq.replik)";
const ownTopic = `${notFilm},parent_id.is.null,nyhetskalla.is.null`;
const conditions = {
  film: "filmrecension.is.true",
  replik: `${notFilm},or(parent_id.not.is.null,nyhetskalla->>typ.eq.replik)`,
  nyhet: `${notFilm},${notReply},nyhetskalla.not.is.null`,
  forskning: `${ownTopic},kalla.eq.ai,forfattare.in.(${namn})`,
  debatt: `${ownTopic},or(kalla.is.null,kalla.neq.ai,forfattare.is.null,forfattare.not.in.(${namn}))`,
};

export function senasteArtikelQuery(typ) {
  if (!Object.hasOwn(conditions, typ)) throw new Error("Okänd artikeltyp");
  return new URLSearchParams({
    select: "id,rubrik,forfattare,kalla,skapad,filmrecension,parent_id,nyhetskalla,bild_url,youtube_video_id",
    and: `(${conditions[typ]})`,
    order: "skapad.desc.nullslast,id.desc",
    limit: typ === "replik" ? "5" : "4",
  }).toString();
}

// Every category supplies its own top four. This guarantees the global
// top four even when one category dominates the latest publications.
export function senasteArtiklar(rows, typ = "alla") {
  const unique = new Map();
  for (const a of rows) {
    if (!a || a.id == null || (typ !== "alla" && artikeltyp(a) !== typ)) continue;
    if (!unique.has(String(a.id))) unique.set(String(a.id), a);
  }
  return [...unique.values()].sort((a,b) =>
    (Date.parse(b.skapad) || 0) - (Date.parse(a.skapad) || 0) || Number(b.id) - Number(a.id)
  ).slice(0,4);
}
