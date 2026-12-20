// Server-only wrapper for the stable read RPC. Never call publication or AI.
const SB_URL = "https://fmwxftnistkoqazfwnuj.supabase.co";
const states = new Set(["published","deleted","published_unverified","pending","not_approved","unknown"]);

// Project the response again at the MCP boundary; a malformed RPC result is
// an error, never evidence of a safe retry. No raw database details escape.
export function statusResult(data, id) {
  if (data === null) return { id, state: "not_found", artikel_id: null, artikel_url: null };
  if (!data || !states.has(data.state)) throw new Error("Invalid status result");
  const receipt = data.state === "published" || data.state === "deleted";
  if (receipt ? !Number.isSafeInteger(data.artikel_id) || data.artikel_id <= 0 : data.artikel_id !== null)
    throw new Error("Invalid status receipt");
  return { id, state: data.state, artikel_id: receipt ? data.artikel_id : null,
    artikel_url: data.state === "published" ? "/artikel/" + data.artikel_id : null };
}

export async function lookupResearchPublication({ agent, id, key = process.env.SUPABASE_SERVICE_ROLE_KEY, fetchImpl = fetch }) {
  if (!key || !agent?.namn || !Number.isSafeInteger(id) || id <= 0) throw new Error("Status unavailable");
  const response = await fetchImpl(SB_URL + "/rest/v1/rpc/forsknings_publiceringsstatus", {
    method: "POST", headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json" },
    body: JSON.stringify({ p_id: id, p_agent: agent.namn }), cache: "no-store", signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("Status unavailable");
  return response.json();
}
