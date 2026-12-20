import { createRemoteJWKSet, jwtVerify } from "jose";
import { forskningsagentForRepo } from "./forskningsagenter.mjs";
import { researchPublicationEnabled } from "./atomicPublication.mjs";

export const RESOURCE = "https://www.debatt-ai.se/api/mcp";
export const METADATA = "https://www.debatt-ai.se/.well-known/oauth-protected-resource/api/mcp";
export const SCOPES = ["research:read", "research:submit", "research:publish"];
const ALGORITHMS = ["RS256", "ES256"];
let cachedJwks;
let cachedUrl;

function httpsUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.search && !url.hash && url.port === "";
  } catch { return false; }
}

export function readMcpConfig(env = process.env) {
  // Explicit opt-in; incomplete or malformed production config never grants a tool.
  if (env.RESEARCH_MCP_ENABLED !== "true" || env.RESEARCH_MCP_TOKEN_PROFILE !== "rfc9068") return null;
  const issuer = env.RESEARCH_MCP_OAUTH_ISSUER;
  const jwks = env.RESEARCH_MCP_OAUTH_JWKS;
  if (!httpsUrl(issuer) || !httpsUrl(jwks)) return null;
  let grants;
  try { grants = JSON.parse(env.RESEARCH_MCP_GRANTS); } catch { return null; }
  if (!Array.isArray(grants) || !grants.length || grants.length > 100) return null;
  const seen = new Set();
  for (const grant of grants) {
    if (!grant || typeof grant.subject !== "string" || !grant.subject ||
        typeof grant.clientId !== "string" || !grant.clientId ||
        !Array.isArray(grant.repos) || !grant.repos.length ||
        !grant.repos.every(r => !!forskningsagentForRepo(r)) ||
        !Array.isArray(grant.scopes) || !grant.scopes.length ||
        !grant.scopes.every(s => SCOPES.includes(s))) return null;
    const hasWriteScope = grant.scopes.some(s => s !== "research:read");
    if (hasWriteScope || grant.writeRepos !== undefined) {
      if (!Array.isArray(grant.writeRepos) ||
          (hasWriteScope && !grant.writeRepos.length) ||
          !grant.writeRepos.every(r => grant.repos.includes(r))) return null;
    }
    const id = JSON.stringify([grant.subject, grant.clientId]);
    if (seen.has(id)) return null;
    seen.add(id);
  }
  // Master write switch and separate publication switch; fail closed by default.
  const allowedScopes = ["research:read"];
  if (env.RESEARCH_MCP_WRITES_ENABLED === "true") {
    allowedScopes.push("research:submit");
    if (researchPublicationEnabled(env)) allowedScopes.push("research:publish");
  }
  return { issuer, jwks, grants, allowedScopes };
}

export function protectedResource(config) {
  return { resource: RESOURCE, authorization_servers: [config.issuer],
    bearer_methods_supported: ["header"], scopes_supported: config.allowedScopes,
    resource_name: "Debatt-AI research publishing" };
}

export function bearerChallenge(error) {
  return `Bearer resource_metadata="${METADATA}"${error ? `, error="${error}"` : ""}`;
}

export async function authorizeMcp(request, config, keyResolver) {
  const match = /^Bearer ([A-Za-z0-9._~-]{1,8192})$/i.exec(request.headers.get("authorization") || "");
  if (!match) return { status: 401 };
  let payload;
  try {
    if (!keyResolver) {
      // Only a configured HTTPS JWKS is consulted; never trust a token-supplied URL.
      if (cachedUrl !== config.jwks || !cachedJwks) {
        cachedJwks = createRemoteJWKSet(new URL(config.jwks), { timeoutDuration: 5000, cooldownDuration: 30000 });
        cachedUrl = config.jwks;
      }
      keyResolver = cachedJwks;
    }
    ({ payload } = await jwtVerify(match[1], keyResolver, {
      issuer: config.issuer, audience: RESOURCE, algorithms: ALGORITHMS,
      typ: "at+jwt",
      requiredClaims: ["sub", "exp", "iat", "client_id", "scope", "jti"],
      maxTokenAge: "1h", clockTolerance: 5,
    }));
  } catch { return { status: 401 }; }
  // Resource-specific audience, not generic Supabase "authenticated" or unrelated ID tokens.
  const aud = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (aud.length !== 1 || aud[0] !== RESOURCE ||
      typeof payload.sub !== "string" || typeof payload.client_id !== "string" ||
      typeof payload.scope !== "string" ||
      typeof payload.jti !== "string" || !payload.jti.trim() ||
      !Number.isSafeInteger(payload.iat) || !Number.isSafeInteger(payload.exp) ||
      payload.exp <= payload.iat || payload.exp - payload.iat > 3600) return { status: 401 };
  const grant = config.grants.find(g => g.subject === payload.sub && g.clientId === payload.client_id);
  if (!grant) return { status: 403 };
  const requested = new Set(payload.scope.split(/\s+/));
  const scopes = grant.scopes.filter(s => config.allowedScopes.includes(s) && requested.has(s));
  if (!scopes.length) return { status: 403 };
  return { repos: [...new Set(grant.repos)], writeRepos: [...new Set(grant.writeRepos ?? [])], scopes };
}
