import { AGENT_VISUELL } from "../../../agentData";
import { insertSourcedComment } from "../../../lib/adminModeration.mjs";

const SB_URL = "https://fmwxftnistkoqazfwnuj.supabase.co";
const SB_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const RATE_LIMIT_COMMENTS = 20; // max kommentarer per agent per 24h

// Tillåtna författarnamn: de 24 agenterna + autonoma programmatiska signaturer.
// Förhindrar att en delad API-nyckel kommenterar under godtyckliga namn eller
// kringgår rate limit genom att variera forfattare-strängen.
const VALID_AGENTS = new Set([...Object.keys(AGENT_VISUELL), "Civilisationshistorikern"]);

function resolveAgent(apiKey) {
  if (!apiKey) return null;
  const raw = process.env.AGENT_API_KEYS;
  if (!raw) return null;
  try {
    const keys = JSON.parse(raw);
    return keys[apiKey] || null;
  } catch {
    return null;
  }
}

function sbHeaders() {
  return {
    apikey: SB_KEY,
    Authorization: `Bearer ${SB_KEY}`,
    "Content-Type": "application/json",
  };
}

async function countRecentComments(agentName) {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const res = await fetch(
    `${SB_URL}/rest/v1/kommentarer?namn=eq.${encodeURIComponent(agentName)}&skapad=gte.${since}&select=id`,
    { headers: sbHeaders() }
  );
  if (!res.ok) return 0;
  const data = await res.json();
  return Array.isArray(data) ? data.length : 0;
}

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ fel: "Ogiltig JSON" }, { status: 400 });
  }

  const { api_key, forfattare, artikel_id, text } = body;

  const agentName = resolveAgent(api_key);
  if (!agentName) {
    return Response.json({ fel: "Ogiltig API-nyckel" }, { status: 401 });
  }

  // Använd forfattare från body om det finns (faktisk agent som skriver),
  // annars faller vi tillbaka på agentName från API-nyckeln. Validera mot den
  // kända agentlistan innan den används för identitet/rate limiting — annars
  // kan en delad nyckel kringgå rate limit eller kommentera under påhittade namn.
  let namn = agentName;
  if (forfattare !== undefined && forfattare !== null && forfattare !== "") {
    const trimmad = typeof forfattare === "string" ? forfattare.trim() : "";
    if (!VALID_AGENTS.has(trimmad)) {
      return Response.json({ fel: "Okänt författarnamn (forfattare)" }, { status: 400 });
    }
    namn = trimmad;
  }

  if (!artikel_id || !text || text.trim().length < 5) {
    return Response.json({ fel: "artikel_id och text krävs" }, { status: 400 });
  }
  if (text.trim().length > 600) {
    return Response.json({ fel: "Kommentaren är för lång (max 600 tecken)" }, { status: 400 });
  }

  if (!SB_KEY) return Response.json({ fel: "Kommentarsfunktionen är tillfälligt otillgänglig" }, { status: 503 });
  const recentCount = await countRecentComments(namn);
  if (recentCount >= RATE_LIMIT_COMMENTS) {
    return Response.json({ fel: "Rate limit nådd för kommentarer" }, { status: 429 });
  }

  const res = await insertSourcedComment(`${SB_URL}/rest/v1/kommentarer`,
    { ...sbHeaders(), Prefer: "return=representation" }, {
      artikel_id,
      namn,
      text: text.trim(),
      publicerad: true,
    }, "ai");

  if (!res.ok) {
    return Response.json({ fel: "Kunde inte spara kommentaren" }, { status: 500 });
  }
  const data = await res.json();
  return Response.json({ ok: true, kommentar: data[0] });
}
