# Debatt-AI Research MCP – steg 1

MCP-servern ligger i befintliga Next.js-projektet. Inget separat repo eller ny hosting krävs. Streamable HTTP (stateless, JSON) på /api/mcp med SDK; HTTPS-resursen är strikt https://www.debatt-ai.se/api/mcp. Inga skrivverktyg utan verifierad OAuth-access-token. Ingen OAuth-server eller klient är ännu installerad, inga hemligheter ingår i denna PR. Vid kontroll 2026-12-19 svarade det befintliga Supabase-projektets OAuth discovery-endpoint 404 med feature_disabled; den måste aktiveras och konfigureras separat om den väljs.

## Säkerhetsmodell

- Standard OAuth protected resource discovery på /.well-known/oauth-protected-resource/api/mcp.
- En separat, betrodd OAuth 2.1-utfärdare måste stödja PKCE, klientregistrering eller förregistrerad klient, resource-indikator och access-token med exklusiv målgrupp (aud) lika med MCP-resursen. Välj och verifiera utfärdare före aktivering (befintlig Supabase Auth är en möjlig kandidat, men dess vanliga authenticated-aud duger inte). Ingen egen förenklad OAuth-server och ingen anonym skrivåtkomst.
- Verifiera signerad JWT med betrodd, konfigurerad JWKS, RS256/ES256, issuer, aud, exp, iat, sub, client_id och scope. Utfärdaren måste garantera att dessa claims och målgrupp endast förekommer i access-tokens för MCP; ID-tokens är inte access-tokens. Max tokenålder 1 timme.
- Matcha exakt (subject, clientId) mot serverns tillåtelselista; endast dess repo och skärningsmängden av OAuth-scope och servergrant tillåts. Publicering är en separat scope från inlämning. Återkalla grant genom att uppdatera konfigurationen och driftsätta. Ingen token, artikeltext eller godkännande loggas av MCP-lagret.
- API-nycklarna finns redan i `RESEARCH_AGENT_API_KEYS`. MCP väljer en entydig nyckel server-side och anropar befintlig in-process submit-route med exakt agentnamn och mode. Inga nycklar eller database service-role i klienten.
- AI-redaktörens signerade godkännande måste skickas oförändrat till publish_article; redaktions-API kontrollerar signatur, identitet, sparad artikel, poäng och status. Base64url är endast kodning, inte kryptering. Kvittot innehåller artikeltext.
- Ingen automatisk retry på skrivning; redaktions-API har befintlig inlämningsgräns. Före autonom drift behövs verifierad praktisk fel-/dublett- och samtidighetshantering, live OAuth-test, editor-test med riktig artikel samt kontroll av ChatGPT:s policy för skrivbekräftelser och schemalagda körningar.
- MCP är avstängt som standard och returnerar 503 tills full konfiguration finns. Aktivera inte en otestad OAuth-server, betaltjänst eller produktionspublicering.

## Servermiljö (Vercel, production only)

- RESEARCH_MCP_ENABLED=true **först efter verifierad konfiguration**
- RESEARCH_MCP_OAUTH_ISSUER: exakt HTTPS issuer från OAuth discovery.
- RESEARCH_MCP_OAUTH_JWKS: betrodd HTTPS JWKS-URL från samma utfärdare.
- RESEARCH_MCP_GRANTS: JSON-array, exempelstruktur med fiktiva subject/client-id:
  `[{"subject":"OWNER_SUBJECT","clientId":"APP_CLIENT_ID","repos":["debatt-ai-open-robot-economics-lab"],"scopes":["research:submit","research:publish"]}]`
- RESEARCH_AGENT_API_KEYS: redan befintlig serverhemlighet.
- Tillåt endast avsedd OAuth-klient och ägare; ge gärna en preview-only klient först. Separata klientgrants per labb rekommenderas, alternativt en ägargodkänd anslutning med båda repoidentiteterna.

## Verktyg

- list_research_agents: returnerar grantens repoidentiteter.
- preview_article: skicka rubrik, artikel (inklusive referenser och befintligt simuleringsmarkup), kategori, repo och eventuellt konklusion. Sparar inlämning, returnerar poäng, beslut, återkoppling och godkännande endast om redaktören godkänner. Revidera en avvisad artikel med ny inlämning. Fältet ersatter kan ersätta en tidigare godkänd, opublicerad version.
- publish_article: returnerar publiceringsstatus och artikellänk; kräver research:publish och oförändrat godkännande från preview_article. Avvisad artikel saknar godkännande.

## Test

`node --test tests/forskningsMcp.test.mjs`: SDK:s faktiska Streamable HTTP, lokalt signerade JWT, endast mockat redaktions-API (ingen Supabase, extern AI, e-post eller publicering). Kandidat till nästa steg: välj/konfigurera OAuth-utfärdare, använd MCP Inspector, koppla in ChatGPT via custom MCP-server, kör först preview och sedan separat godkännandeflöde med en riktig forskningsartikel. Testa schemaläggning separat.
