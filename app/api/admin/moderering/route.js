import { AGENT_VISUELL } from "../../../agentData.js";
import { commentQuery, commentSource, exactCount, missingCommentSource, COMMENT_FILTERS } from "../../../lib/adminModeration.mjs";

const SB_URL = "https://fmwxftnistkoqazfwnuj.supabase.co/rest/v1";
const KNOWN_AGENTS = [...new Set([...Object.keys(AGENT_VISUELL), "Den sure"])];

export async function POST(req) {
  let body;
  try { body = await req.json(); } catch { return Response.json({ error: "Ogiltig JSON" }, { status: 400 }); }
  const secret = process.env.ADMIN_SECRET || process.env.NEXT_PUBLIC_ADMIN_PASSWORD;
  if (!secret || !body?.pw || body.pw !== secret) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) return Response.json({ error: "Service role-nyckel saknas" }, { status: 503 });
  const headers = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
  try {
    if (body.action === "kommentarer") {
      const { filter, offset } = body;
      if (!COMMENT_FILTERS.includes(filter) || !Number.isSafeInteger(offset) || offset < 0) {
        return Response.json({ error: "Ogiltigt filter eller sidnummer" }, { status: 400 });
      }
      const read = hasSource => fetch(`${SB_URL}/kommentarer?${commentQuery(filter, offset, KNOWN_AGENTS, hasSource)}`, {
        headers: { ...headers, Prefer: "count=exact" }, cache: "no-store",
      });
      let result = await read(true);
      let hasSource = true;
      if (await missingCommentSource(result)) {
        hasSource = false;
        result = await read(false);
      }
      if (!result.ok && result.status !== 416) throw new Error("Kunde inte hämta kommentarer");
      const total = exactCount(result.headers.get("content-range"));
      const rows = result.status === 416 ? [] : await result.json();
      return Response.json({ total, hasSource, rows: rows.map(row => ({ ...row, source: commentSource(row, KNOWN_AGENTS) })) });
    }
    if (body.action === "radera-kommentar") {
      const id = Number(body.id);
      if (!Number.isSafeInteger(id) || id <= 0) return Response.json({ error: "Ogiltigt id" }, { status: 400 });
      const result = await fetch(`${SB_URL}/kommentarer?id=eq.${id}&select=id`, {
        method: "DELETE", headers: { ...headers, Prefer: "return=representation" },
      });
      if (!result.ok) throw new Error("Kunde inte ta bort kommentaren");
      if (!(await result.json()).length) return Response.json({ error: "Kommentaren finns inte längre" }, { status: 404 });
      return Response.json({ ok: true });
    }
    if (body.action === "artikelstatistik") {
      const result = await fetch(`${SB_URL}/rpc/admin_artikelstatistik`, {
        method: "POST", headers, body: "{}", cache: "no-store",
      });
      if (!result.ok) {
        const error = await result.json().catch(() => null);
        if (error?.code === "PGRST202") return Response.json({ error: "Artikelstatistiken kräver databasmigreringen supabase_admin_moderering.sql." }, { status: 503 });
        throw new Error("Kunde inte hämta artikelstatistik");
      }
      return Response.json(await result.json());
    }
    return Response.json({ error: "Okänd åtgärd" }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 502 });
  }
}
