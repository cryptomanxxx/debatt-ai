import { artikeltypInfo } from "../../lib/artikeltyper.mjs";
import { forskningsagent } from "../../lib/forskningsagenter.mjs";
import { giltigForskningsbild } from "../../lib/forskningsmedia.mjs";
import { bildkreditText, valideraGalleri } from "../../lib/artikelBilder.mjs";
import { arGiltigtYoutubeId, youtubeEmbedUrl } from "../../lib/youtube";
import styles from "./ArtikelLayout.module.css";

const C = { text:"#f0ede6", surface:"#111111", accentDim:"#aaaaaa", filmrecension:"#e8b84a", replik:"#a78bfa" };

export function ArtikelRubrik({ artikel }) {
  return (
          <h1 className={styles.title} style={{ color: artikeltypInfo(artikel).color }}>{artikel.rubrik}</h1>
  );
}
export function ArtikelMotivering({ artikel }) {
  return <>
          {artikel.motivering && (
            <details className={styles.editor}>
              <summary>AI-redaktörens motivering</summary>
              <p>{artikel.motivering}</p>
            </details>
          )}
  </>;
}
export function ArtikelMedia({ artikel }) {
  const research = artikel.kalla === "ai" && forskningsagent(artikel.forfattare);
  const bilder = valideraGalleri(artikel.galleri, artikel.bild_url, research ? u => giltigForskningsbild(u, artikel.forfattare) : undefined) || [];
  const kreditText = bildkreditText(artikel.bild_fotograf, { forskning: !!research, url: artikel.bild_url });
  return <>
        {/* Omslagsbild */}
        {artikel.bild_url && (
          <div className={styles.media} style={{ borderRadius: "6px", overflow: "hidden", position: "relative", background: C.surface, ...(kreditText && research ? { marginBottom: 0 } : {}) }}>
            <img
              src={artikel.bild_url}
              alt={artikel.rubrik}
              style={{ width: "100%", maxHeight: "600px", objectFit: "contain", display: "block", margin: "0 auto" }}
            />
            {kreditText && !research && (
              <p style={{ margin: 0, padding: "6px 12px", background: "#00000080", color: "#999", fontSize: "11px", position: "absolute", bottom: 0, right: 0 }}>
                {kreditText}
              </p>
            )}
          </div>
        )}
        {/* Forskningsbilder är ofta diagram med fotnoter: krediten får inte täcka bilden. */}
        {artikel.bild_url && kreditText && research && (
          <p className={styles.media} style={{ marginTop: "8px", color: C.accentDim, fontSize: "13px", overflowWrap: "anywhere" }}>{kreditText}</p>
        )}

        {bilder.length > 0 && <section aria-label="Bildgalleri" className={styles.media}
          style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,220px),1fr))",gap:12}}>
          {bilder.map(({url,kredit,alt},i)=>(
            <figure key={url} style={{margin:0,minWidth:0}}>
              <a href={url} target="_blank" rel="noopener noreferrer">
                <img loading="lazy" src={url} alt={alt || "Öppna bild " + (i+2)} style={{width:"100%",height:180,objectFit:"contain",background:C.surface,borderRadius:6}}/>
              </a>
              {kredit && <figcaption style={{fontSize:13,overflowWrap:"anywhere"}}>{bildkreditText(kredit, { forskning: !!research })}</figcaption>}
            </figure>
          ))}
        </section>}

        {/* YouTube-video — spelas upp direkt i artikeln, inte bara som länk.
            Re-validerar id:t här på nytt (aldrig lita på att DB-fältet redan
            är rent) innan det stoppas in i en iframe-src — youtube_video_id
            skrivs via ett publikt anon-nyckel-INSERT (samma trust-modell som
            resten av artiklar-tabellen), så en direkt Supabase-attack förbi
            klientkoden kan i teorin ha satt vad som helst i fältet. */}
        {arGiltigtYoutubeId(artikel.youtube_video_id) && (
          <div className={styles.media}>
            <div style={{ position: "relative", paddingTop: "56.25%", borderRadius: "6px", overflow: "hidden", background: "#000" }}>
              <iframe
                src={youtubeEmbedUrl(artikel.youtube_video_id)}
                title="Bifogad YouTube-video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                loading="lazy"
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
              />
            </div>
          </div>
        )}


  </>;
}
