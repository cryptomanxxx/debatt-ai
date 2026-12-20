// Server-only helpers. All switches must be explicitly enabled.
export const atomicPublicationEnabled = (env = process.env) => env.ATOMIC_PUBLICATION_ENABLED === "true";
export const researchPublicationEnabled = (env = process.env) =>
  atomicPublicationEnabled(env) &&
  env.RESEARCH_MCP_ENABLED === "true" &&
  env.RESEARCH_MCP_STATUS_ENABLED === "true" &&
  env.RESEARCH_MCP_WRITES_ENABLED === "true" &&
  env.RESEARCH_MCP_PUBLISH_ENABLED === "true";

// Retry only the exact same request. Never reset status or fall back to the
// legacy PATCH/POST path after an ambiguous response.
export async function publishAtomically({ url, key, snapshot, article, fromStatus, fetchImpl = fetch }) {
  if (!Number.isSafeInteger(snapshot?.id) || snapshot.id <= 0 ||
      !["inkorg", "avvisad"].includes(fromStatus) || snapshot.status !== fromStatus) {
    return { konflikt: true };
  }
  const body = JSON.stringify({ p_id: snapshot.id, p_expected: snapshot, p_article: article });
  for (let attempt = 0; attempt < 2; attempt++) {
    let response, result;
    try {
      response = await fetchImpl(url + "/rest/v1/rpc/publicera_inlamning_atomiskt", {
        method: "POST",
        headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json" },
        body, cache: "no-store", signal: AbortSignal.timeout(8000),
      });
      if (response.ok) result = await response.json();
    } catch {
      // The first request may have committed; replay the same immutable body.
      if (attempt === 0) continue;
      throw new Error("Publiceringsutfallet är okänt. Kontrollera status före nytt försök.");
    }
    if (!response.ok) {
      if (response.status >= 500 && attempt === 0) continue;
      throw new Error("Publicering misslyckades. Kontrollera status före nytt försök.");
    }
    if (result?.result === "conflict" || (result?.result === "replayed" && result.article_exists === false)) {
      return { konflikt: true };
    }
    if (["committed", "replayed"].includes(result?.result) &&
        result.article_exists === true && Number.isSafeInteger(result.artikel_id) && result.artikel_id > 0) {
      return { artikelId: result.artikel_id, replayed: result.result === "replayed" };
    }
    if (attempt === 1) throw new Error("Publiceringsutfallet är okänt. Kontrollera status före nytt försök.");
  }
}
