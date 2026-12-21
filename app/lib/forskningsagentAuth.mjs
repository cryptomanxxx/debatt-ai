import { forskningsagentForRepo } from "./forskningsagenter.mjs";

// Return null only for unrecognized credentials; recognized research keys
// must never fall back to the shared debate-agent authorization.
export function forskningsidentitet({ apiKey, forfattare, mode, rawKeys }) {
  if (typeof apiKey !== "string" || !apiKey || !rawKeys) return null;
  let keys;
  try { keys = JSON.parse(rawKeys); } catch { return null; }
  if (!keys || typeof keys !== "object" || Array.isArray(keys) || !Object.hasOwn(keys, apiKey)) return null;
  const agent = forskningsagentForRepo(keys[apiKey]);
  if (!agent) return { status: 401, fel: "Ogiltig API-nyckel" };
  if (forfattare !== undefined && forfattare !== null && forfattare !== "" &&
      (typeof forfattare !== "string" || forfattare.trim() !== agent.namn)) {
    return { status: 403, fel: "API-nyckeln tillhör en annan forskningsagent" };
  }
  if (mode !== "preview" && mode !== "confirm") {
    return { status: 400, fel: "Forskningsagenter kräver preview eller confirm" };
  }
  return { namn: agent.namn };
}

const EXTRA_REPOS = new Set(["debatt-ai-orchestrator", "debatt-ai-open-photonic-lab"]);

// The historical production secret is intentionally write-only. A distinct
// additive secret allows new keys without exporting or replacing that secret.
// Invalid supplemental config grants no additional identity and preserves the
// original map (including its existing compatibility behavior).
export function researchAgentKeys(env = process.env) {
  const primary = env.RESEARCH_AGENT_API_KEYS;
  const extra = env.RESEARCH_AGENT_API_KEYS_ADDITIONAL;
  if (!extra) return primary;
  try {
    const original = JSON.parse(primary);
    const added = JSON.parse(extra);
    const isMap = v => v && typeof v === "object" && !Array.isArray(v);
    if (!isMap(original) || !isMap(added)) return primary;
    const entries = Object.entries(added);
    const repos = new Set(Object.values(original));
    if (!entries.length || entries.length > EXTRA_REPOS.size) return primary;
    for (const [key, repo] of entries) {
      if (!/^[a-f0-9]{64}$/.test(key) || !EXTRA_REPOS.has(repo) ||
          Object.hasOwn(original, key) || repos.has(repo)) return primary;
      repos.add(repo);
    }
    return JSON.stringify({ ...original, ...added });
  } catch { return primary; }
}
