// Public counters accept only a small, fixed write operation. The service key
// is supplied inside server routes, never by a browser or request payload.
const SB_URL = "https://fmwxftnistkoqazfwnuj.supabase.co";
const MAX_BODY_BYTES = 256;
const WINDOW_MS = 60_000;
const MAX_IPS = 10_000;

function result(status, extraHeaders = {}) {
  return Response.json({ ok: status === 200 }, {
    status, headers: { "Cache-Control": "no-store", ...extraHeaders },
  });
}

// Best effort, per instance: not a distributed quota or authentication.
// Bound memory even under a flood of unique IPs.
function createLimiter(limit) {
  const counts = new Map();
  let end = 0;
  return req => {
    const now = Date.now();
    if (now >= end) {
      counts.clear();
      end = now + WINDOW_MS;
    }
    const ip = (req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      req.headers.get("x-real-ip") || "unknown").slice(0, 128);
    const count = counts.get(ip) || 0;
    if (count >= limit || (!counts.has(ip) && counts.size >= MAX_IPS)) {
      return Math.max(1, Math.ceil((end - now) / 1000));
    }
    counts.set(ip, count + 1);
    return 0;
  };
}

async function parseBody(req) {
  const reader = req.body?.getReader();
  if (!reader) throw new Error("Missing body");
  try {
    let size = 0;
    const decoder = new TextDecoder("utf-8", { fatal: true });
    let text = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        // Do not wait on attacker-controlled stream cancellation.
        reader.cancel().catch(() => {});
        return { tooLarge: true };
      }
      text += decoder.decode(value, { stream: true });
    }
    return { body: JSON.parse(text + decoder.decode()) };
  } finally {
    reader.releaseLock();
  }
}

export function createCounterHandler(kind, { fetchImpl = fetch, getKey } = {}) {
  if (kind !== "reads" && kind !== "visitors") throw new Error("Unknown counter");
  const rpc = kind === "reads" ? "increment_lasningar" : "increment_visitors";
  const limit = createLimiter(kind === "reads" ? 60 : 30);
  return async req => {
    const origin = req.headers.get("origin");
    const site = req.headers.get("sec-fetch-site");
    if ((origin !== null && origin !== new URL(req.url).origin) ||
        (site !== null && site !== "same-origin")) return result(403);
    if (req.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
      return result(415);
    }
    const retry = limit(req);
    if (retry) return result(429, { "Retry-After": String(retry) });

    let parsed;
    try {
      if (Number(req.headers.get("content-length")) > MAX_BODY_BYTES) return result(413);
      parsed = await parseBody(req);
    } catch { return result(400); }
    if (parsed.tooLarge) return result(413);
    const { body } = parsed;
    if (!body || typeof body !== "object" || Array.isArray(body)) return result(400);
    let params = {};
    if (kind === "reads") {
      if (Object.keys(body).length !== 1 || !Object.hasOwn(body, "id")) return result(400);
      const id = typeof body.id === "string" && /^[1-9][0-9]*$/.test(body.id)
        ? Number(body.id) : body.id;
      if (!Number.isSafeInteger(id) || id <= 0) return result(400);
      params = { p_artikel_id: id };
    } else if (Object.keys(body).length !== 0) {
      return result(400);
    }

    const key = getKey?.();
    if (!key) return result(503);
    try {
      const response = await fetchImpl(`${SB_URL}/rest/v1/rpc/${rpc}`, {
        method: "POST",
        headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify(params),
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) {
        console.error("[counter]", kind, "upstream status", response.status);
        return result(502);
      }
      return result(200);
    } catch {
      console.error("[counter]", kind, "upstream unavailable");
      return result(502);
    }
  };
}
