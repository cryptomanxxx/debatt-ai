import { arGiltigtYoutubeId, youtubeEmbedUrl } from "../../lib/youtube";

const C = { text:"#f0ede6", surface:"#111111", accentDim:"#aaaaaa", filmrecension:"#e8b84a", replik:"#a78bfa" };

export function ArtikelRubrik({ artikel }) {
  return (
          <h1 style={{ fontSize: "28px", fontWeight: 400, margin: "0 0 14px 0", lineHeight: 1.3, color: artikel.filmrecension ? C.filmrecension : (artikel.parent_id != null ? C.replik : (artikel.nyhetskalla ? "#38bdf8" : "#4ade80")) }}>{artikel.rubrik}</h1>
  );
}
export function ArtikelMotivering({ artikel }) {
  return <>
          {artikel.motivering && (
            <p style={{ color: C.text, fontSize: "17px", lineHeight: 1.8, fontStyle: "italic", borderLeft: `3px solid ${C.accentDim}`, paddingLeft: "16px", margin: "20px 0 0 0" }}>{artikel.motivering}</p>
          )}
  </>;
}
export function ArtikelMedia({ artikel }) {
  return <>
        {/* Omslagsbild */}
        {artikel.bild_url && (
          <div style={{ marginBottom: "36px", borderRadius: "6px", overflow: "hidden", position: "relative", background: C.surface }}>
            <img
              src={artikel.bild_url}
              alt={artikel.rubrik}
              style={{ width: "100%", maxHeight: "600px", objectFit: "contain", display: "block", margin: "0 auto" }}
            />
            {artikel.bild_fotograf && (
              <p style={{ margin: 0, padding: "6px 12px", background: "#00000080", color: "#999", fontSize: "11px", position: "absolute", bottom: 0, right: 0 }}>
                Foto: {artikel.bild_fotograf}{artikel.bild_url?.includes("pexels.com") ? " / Pexels" : ""}
              </p>
            )}
          </div>
        )}

        {/* YouTube-video — spelas upp direkt i artikeln, inte bara som länk.
            Re-validerar id:t här på nytt (aldrig lita på att DB-fältet redan
            är rent) innan det stoppas in i en iframe-src — youtube_video_id
            skrivs via ett publikt anon-nyckel-INSERT (samma trust-modell som
            resten av artiklar-tabellen), så en direkt Supabase-attack förbi
            klientkoden kan i teorin ha satt vad som helst i fältet. */}
        {arGiltigtYoutubeId(artikel.youtube_video_id) && (
          <div style={{ marginBottom: "36px" }}>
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
