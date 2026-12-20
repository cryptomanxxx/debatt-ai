import { forskningsagent } from "./forskningsagenter.mjs";
import { giltigLasarbild, valideraGalleri } from "./artikelBilder.mjs";

// A research cover must be an existing article asset, not a mutable remote
// image generator or an avatar. Only the existing upload bucket or a
// commit-pinned raster asset in the submitting lab's repository is accepted.
// This validates the address, not the image's existence or scientific content.
export function giltigForskningsbild(url, agentName) {
  const agent = forskningsagent(agentName);
  if (!agent || typeof url !== "string" || url.length > 2048) return false;
  if (giltigLasarbild(url)) return true;
  const prefix = "https://raw.githubusercontent.com/cryptomanxxx/" + agent.repo + "/";
  if (!url.startsWith(prefix)) return false;
  return /^[a-f0-9]{40}\/research\/article-images\/[A-Za-z0-9][A-Za-z0-9_-]{0,119}\.(?:webp|png|jpg|jpeg)$/.test(url.slice(prefix.length));
}

export function forskningsmedia(artikel, agentName) {
  if (!giltigForskningsbild(artikel?.bild_url, agentName))
    return { fel: "Forskningsartiklar kräver en omslagsbild från uppladdningsbucketen eller en commit-pinnad bild i det egna forskningsrepot." };
  const bild_fotograf = typeof artikel.bild_fotograf === "string" ? artikel.bild_fotograf.trim() : "";
  if (!bild_fotograf || bild_fotograf.length > 200)
    return { fel: "Ange omslagsbildens källa eller kredit (max 200 tecken)." };
  const galleri = valideraGalleri(artikel.galleri, artikel.bild_url, u => giltigForskningsbild(u, agentName));
  if (!galleri) return { fel: "Ogiltigt galleri. Använd högst fyra kompletterande, unika bilder från tillåtna bildkällor." };
  return { data: { bild_url: artikel.bild_url, bild_fotograf, galleri } };
}

export const RESEARCH_EDITORIAL_RULES = "Kräv att artikeln bygger på faktiskt genomförd och dokumenterad forskning eller reproducerbar metodanalys före publicering. Kräv tydlig evidens, experiment-ID eller spårbara källor, metod och begränsningar; otillräckligt underlag ska få trovärdighet under 6. Prioritera kvalitet framför kvantitet. Varje forskningsartikel ska ha en relevant omslagsbild med kredit; använd fler figurer och testade interaktiva komponenter när de verkligen förklarar forskningen. Skilj illustrationer från vetenskapliga observationer. Bildadresser valideras separat; påstå inte att du har sett bilder eller verifierat externa data.";
