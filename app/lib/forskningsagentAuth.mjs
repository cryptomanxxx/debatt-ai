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
