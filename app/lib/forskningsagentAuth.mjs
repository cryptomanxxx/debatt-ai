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
const CLAUDE_REPOS = new Set([
  "debatt-ai-open-quantum-lab", "debatt-ai-open-energy-system-lab",
  "debatt-ai-open-model-lab", "debatt-ai-open-mathematics-lab",
]);

// Each write-only supplemental secret is independent. A malformed or
// conflicting addition is ignored atomically, preserving earlier valid keys.
function addResearchKeys(primary, extra, allowedRepos) {
  if (!extra) return primary;
  try {
    const original = JSON.parse(primary);
    const added = JSON.parse(extra);
    const isMap = v => v && typeof v === "object" && !Array.isArray(v);
    if (!isMap(original) || !isMap(added)) return primary;
    const entries = Object.entries(added);
    const repos = new Set(Object.values(original));
    if (!entries.length || entries.length > allowedRepos.size) return primary;
    for (const [key, repo] of entries) {
      if (!/^[a-f0-9]{64}$/.test(key) || !allowedRepos.has(repo) ||
          Object.hasOwn(original, key) || repos.has(repo)) return primary;
      repos.add(repo);
    }
    return JSON.stringify({ ...original, ...added });
  } catch { return primary; }
}

export function researchAgentKeys(env = process.env) {
  const existing = addResearchKeys(env.RESEARCH_AGENT_API_KEYS,
    env.RESEARCH_AGENT_API_KEYS_ADDITIONAL, EXTRA_REPOS);
  return addResearchKeys(existing, env.RESEARCH_AGENT_API_KEYS_CLAUDE_CODE, CLAUDE_REPOS);
}
