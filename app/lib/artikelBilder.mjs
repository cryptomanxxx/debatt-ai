export const MAX_BILDER = 5;

const SB_URL = "https://fmwxftnistkoqazfwnuj.supabase.co";
const LASARBILD_PREFIX = `${SB_URL}/storage/v1/object/public/lasarbilder/`;
const LASARBILD_FILNAMN_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/i;

export function giltigLasarbild(url) {
  return typeof url === "string" && url.startsWith(LASARBILD_PREFIX)
    && LASARBILD_FILNAMN_RE.test(url.slice(LASARBILD_PREFIX.length));
}

export function valideraGalleri(bilder, omslag, giltigBild = giltigLasarbild) {
  if (bilder == null) return [];
  if (!Array.isArray(bilder) || bilder.length >= MAX_BILDER || (bilder.length && !omslag)) return null;
  const seen = new Set([omslag]);
  const result = [];
  for (const bild of bilder) {
    if (!giltigBild(bild?.url) || seen.has(bild.url)) return null;
    seen.add(bild.url);
    result.push({
      url: bild.url,
      kredit: typeof bild.kredit === "string" ? bild.kredit.trim().slice(0,200) : "",
      alt: typeof bild.alt === "string" ? bild.alt.trim().slice(0,300) : "",
    });
  }
  return result;
}

// Forskningsartiklarnas bilder är oftast diagram eller illustrationer, inte foton.
export function bildkreditText(kredit, { forskning = false, url = "" } = {}) {
  if (!kredit) return "";
  return `${forskning ? "Bild" : "Foto"}: ${kredit}${url?.includes("pexels.com") ? " / Pexels" : ""}`;
}
