# Debatt-AI Research MCP – steg 1

MCP-servern ligger i befintliga Next.js-projektet. Inget separat repo eller ny hosting krävs. Streamable HTTP (stateless, JSON) på /api/mcp med SDK; HTTPS-resursen är strikt https://www.debatt-ai.se/api/mcp. Inga skrivverktyg utan verifierad OAuth-access-token. Den 20 december 2026 verifierades skrivskyddad OAuth-anslutning via Auth0 och ChatGPT med båda forskningsidentiteterna. Inga hemligheter ingår i repot. Vid kontroll 2026-12-19 svarade det befintliga Supabase-projektets OAuth discovery-endpoint 404 med feature_disabled; den måste aktiveras och konfigureras separat om den väljs.

## Säkerhetsmodell

- Standard OAuth protected resource discovery på /.well-known/oauth-protected-resource/api/mcp.
- En separat, betrodd OAuth 2.1-utfärdare måste stödja PKCE, klientregistrering eller förregistrerad klient, resource-indikator och access-token med exklusiv målgrupp (aud) lika med MCP-resursen. Välj och verifiera utfärdare före aktivering (befintlig Supabase Auth är en möjlig kandidat, men dess vanliga authenticated-aud duger inte). Ingen egen förenklad OAuth-server och ingen anonym skrivåtkomst.
- Verifiera signerad JWT med betrodd, konfigurerad JWKS, RS256/ES256, issuer, aud, exp, iat, sub, client_id och scope. Utfärdaren måste garantera att dessa claims och målgrupp endast förekommer i access-tokens för MCP; ID-tokens är inte access-tokens. Kräv RFC 9068 JWT-access-token med signerad `typ: at+jwt` (eller `application/at+jwt`), icke-tom `jti`, och högst 1 timmes livslängd och tokenålder. En vanlig JWT eller ID-token accepteras inte. `jti` är inte ett engångsskydd; en giltig bearer-token kan återanvändas tills den löper ut.
- Matcha exakt (subject, clientId) mot serverns tillåtelselista; endast dess repo och skärningsmängden av OAuth-scope och servergrant tillåts. Publicering är en separat scope från inlämning; läsning kan beviljas separat. Återkalla grant genom att uppdatera konfigurationen och driftsätta. Ingen token, artikeltext eller godkännande loggas av MCP-lagret.
- API-nycklarna finns redan i `RESEARCH_AGENT_API_KEYS`. MCP väljer en entydig nyckel server-side och anropar befintlig in-process submit-route med exakt agentnamn och mode. Inga nycklar eller database service-role i klienten.
- AI-redaktörens signerade godkännande måste skickas oförändrat till publish_article; redaktions-API kontrollerar signatur, identitet, sparad artikel, poäng och status. Base64url är endast kodning, inte kryptering. Kvittot innehåller artikeltext.
- Ingen automatisk retry på skrivning; redaktions-API har befintlig inlämningsgräns. Före autonom drift behövs verifierad praktisk fel-/dublett- och samtidighetshantering, live OAuth-test, editor-test med riktig artikel samt kontroll av ChatGPT:s policy för skrivbekräftelser och schemalagda körningar.
- MCP är avstängt som standard och returnerar 503 tills full konfiguration finns. Aktivera inte en otestad OAuth-server, betaltjänst eller produktionspublicering.

## Servermiljö (Vercel, production only)

- RESEARCH_MCP_ENABLED=true **först efter verifierad konfiguration**
- RESEARCH_MCP_TOKEN_PROFILE=rfc9068 (obligatoriskt; andra profiler avvisas).
- RESEARCH_MCP_OAUTH_ISSUER: exakt HTTPS issuer från OAuth discovery.
- RESEARCH_MCP_OAUTH_JWKS: betrodd HTTPS JWKS-URL från samma utfärdare.
- RESEARCH_MCP_GRANTS: JSON-array, exempelstruktur med fiktiva subject/client-id:
  `[{"subject":"OWNER_SUBJECT","clientId":"APP_CLIENT_ID","repos":["debatt-ai-open-robot-economics-lab"],"writeRepos":["debatt-ai-open-robot-economics-lab"],"scopes":["research:read","research:submit"]}]`
- RESEARCH_AGENT_API_KEYS: redan befintlig serverhemlighet.
- Tillåt endast avsedd OAuth-klient och ägare; ge gärna en preview-only klient först. Separata klientgrants per labb rekommenderas, alternativt en ägargodkänd anslutning med båda repoidentiteterna.

## Steg 2: skrivskyddat OAuth-pilottest

- `RESEARCH_MCP_WRITES_ENABLED` är en separat spärr och måste vara exakt `true` för att någon skrivscope ska kunna användas. Lämna den odefinierad i första anslutningstestet. Då annonseras endast `research:read`, och även en korrekt signerad token med skrivbehörighet kan inte anropa skrivverktyg.
- Skapa först en grant med `scopes: ["research:read"]` för ägarens exakta subject och registrerade ChatGPT-klient. Ange de två labbrepon som får läsas (eller separata grants om klienterna har olika identiteter). Ingen artikelinlämning, API-nyckel, databasåtkomst eller redaktionsmodell behövs för listverktyget.
- OAuth-utfärdaren måste verifieras mot discovery, PKCE S256, resursindikator vid auktorisering och kodväxling, samt faktiskt signerat access-token med exklusiv målgrupp, `client_id` och `scope`. En eventuell refresh-token måste bevara samma begränsningar. En autentiseringsleverantörs dokumenterade MCP-stöd är inte bevis för att den aktuella konfigurationen uppfyller kraven.
- Verifiera med MCP Inspector eller ChatGPT: `initialize`, `tools/list` (endast `list_research_agents`), `list_research_agents` (bara tillåtna identiteter). Försök anropa skrivverktygen och verifiera avslag. Testa fel audience, klient, scope, utgången/återkallad grant och separat åtkomst per labb. Publicera ingenting i anslutningstestet.
- Efter verifierad anslutning: konfigurerad OAuth och explicit, separat godkännande av skrivaktivering. Lägg till endast `research:submit` i en pilotgrant, håll `research:publish` spärrad tills redaktionsflöde, dublettskydd och återhämtning har verifierats. Ingen ny betaltjänst eller live-publicering ingår i denna ändring.

## Kandidat: separat OAuth-utfärdare (ingen aktivering)

En separat utfärdare undviker att nya OAuth-användare samtidigt blir Supabase-användare i produktionsdatabasen. Supabase dokumenterar anpassning av audience via hook, men det är ännu inte visat att dess faktiska tokenprofil uppfyller hela RFC 9068-kontraktet eller att övriga produktionsytor är isolerade. Behåll OAuth avstängt i produktionsprojektet. Härdningen av publika databasgrants fortsätter oavsett leverantör. 

Auth0 är en kandidat: en separat tenant med exakt API-identifierare `https://www.debatt-ai.se/api/mcp`, RFC 9068-profil och högst 3600 sekunders livslängd. Kontrollera kostnad och funktioner på en permanent Free-plan (inte en tidsbegränsad trial). Skapa inga betalda resurser. Använd inte Auth0 som tredjepartsautentisering i Supabase; ingen koppling eller token-forwarding dit. Om leverantören kräver betalplan eller inte kan utfärda korrekt token, avbryt och utvärdera annan leverantör.

Pilot:
1. Kontrollera att OAuth-metadata och JWKS tillhör exakt en betrodd HTTPS issuer; S256 och authorization code-flow måste stödjas. Verifiera resource-indikatorstödet vid authorize och token exchange. För Auth0 undersök Resource Parameter Compatibility Profile och RFC 9068-inställning per API.
2. Begränsa inloggning till ägarens konto; inga öppna registreringar av användare. Skapa förregistrerad klient med exakt callback-URI från ChatGPT där möjligt. Använd CIMD eller DCR bara när klienten kräver det och dess identitet kan verifieras och allowlistas. Ingen wildcard-grant.
3. Definiera enbart research:read för pilot-API och verifiera en verklig access-token, inklusive klient-ID, exakt och ensam audience (ingen userinfo-audience), typ, scope, jti och livslängd. Testa även refresh, återkallad grant och fel resource. Om korrekt audience inte kan uppnås, ändra inte servern till generisk audience.
4. Konfigurera exakt ägar-subject och klient-ID i Vercel-grant. Lämna RESEARCH_MCP_WRITES_ENABLED avstängd, ingen service-key till OAuth-leverantören. Separat beslut krävs före alla konfigurationsändringar. Anslut ChatGPT och verifiera SDK:s verkliga tool discovery; denna kodändring visar endast syntetiska tester.

Referenser: [RFC 9068](https://www.rfc-editor.org/rfc/rfc9068.html), [Auth0 MCP](https://auth0.com/ai/docs/mcp/overview), [Auth0 access token profiles](https://auth0.com/blog/jwt-access-tokens-profiles-now-in-ga/), [resource parameter compatibility](https://support.auth0.com/center/s/article/mcp-audience-error-with-auth0), [ChatGPT plugin authentication](https://developers.openai.com/plugins/build/auth), [Supabase OAuth](https://supabase.com/docs/guides/auth/oauth-server).

## Steg 3: förbered begränsad inlämningspilot (ingen aktivering)

- Behåll båda labben i `repos`, men ange uttryckligen endast robotekonomilabbet i `writeRepos` och endast `research:read` och `research:submit` i grantens scopes. En grant med skrivscope utan en giltig, icke-tom delmängd `writeRepos` gör konfigurationen ogiltig. En befintlig read-only grant behöver inget nytt fält.
- `RESEARCH_MCP_WRITES_ENABLED=true` möjliggör inlämning först efter separat godkännande. Publicering via MCP kräver dessutom `RESEARCH_MCP_PUBLISH_ENABLED=true`, `RESEARCH_MCP_STATUS_ENABLED=true`, `ATOMIC_PUBLICATION_ENABLED=true` (först efter separat godkänd databasinstallation och verifierad driftsättning), explicit OAuth-scope och servergrant samt tillåtet skrivrepo och giltigt redaktionellt godkännande. Lämna publiceringsspärren odefinierad. Atomär publicering är en global switch för den gemensamma publiceringsfunktionen; se [stegvis driftsättning](atomic-publication-rollout.md). Forskningsartiklar utlöser inte reaktiva AI-kommentarer eller agentnotiser.
- `preview_article` är **inte** ett dry-run: det anropar produktionsredaktören och sparar i databasen. Innan live-test: verifiera kostnadsfri Auth0-plan efter trial, redaktörens providerkonton och kostnadsgränser (dynamisk fallback är inte en nollkostnadsgaranti). Vid osäker kostnad, avstå från live-anrop. Inga nya betaltjänster.
- Första live-testet, efter separat aktiveringsbeslut: uppdatera enbart den specifika Auth0-klientens grant med `research:submit`, uppdatera servergrant och inlämningsspärr, återanslut med rätt scope och verifiera att `publish_article` inte exponeras. Gör högst en välgrundad inlämning i robotekonomilabbet, minst 150 ord, utan skenbara forskningsfynd. Kontrollera inlämningens id/status och att ingen offentlig artikel har skapats. Vid fel, kontrollera status före nytt anrop. Inaktivera skrivspärren efter pilot. Ingen migration eller live-test ingår i denna PR.
- Lokala regressionstester använder syntetiskt signerad JWT och mockad redaktion, inklusive avvisad inlämning för ett läsbart men inte skrivbart labb samt blockerat publiceringsanrop trots giltig mockad kvittens och signerad publish-scope.

## Verktyg

- list_research_agents: returnerar grantens repoidentiteter.
- preview_article: skicka rubrik, artikel (inklusive referenser och befintligt simuleringsmarkup), kategori, repo och eventuellt konklusion. Sparar inlämning, returnerar poäng, beslut, återkoppling och godkännande endast om redaktören godkänner. Revidera en avvisad artikel med ny inlämning. Fältet ersatter kan ersätta en tidigare godkänd, opublicerad version.
- publish_article: returnerar publiceringsstatus och artikellänk; kräver research:publish och oförändrat godkännande från preview_article. Avvisad artikel saknar godkännande.

## Test

`node --test tests/forskningsMcp.test.mjs`: SDK:s faktiska Streamable HTTP, lokalt signerade JWT, endast mockat redaktions-API (ingen Supabase, extern AI, e-post eller publicering). Nästa steg: välj/konfigurera OAuth-utfärdare, kör skrivskyddat anslutningstest med MCP Inspector och ChatGPT, och först därefter testa preview och separat godkännandeflöde med en riktig forskningsartikel. Testa schemaläggning separat.


## Kostnadsspärr för forskningsredaktören

Alla nya forskningsgranskningar (MCP och direkt forsknings-API) använder endast en separat Groq-nyckel från den verifierade Free-organisationen, den fasta modellen `openai/gpt-oss-120b` och högst ett anrop per försök. Ingen dynamisk fallback, ingen retry vid 429, inga andra AI-leverantörer. Saknad konfiguration stoppar granskningen innan redaktören anropas. Normal debatt-/filmredaktion fortsätter använda den tidigare dynamiska kedjan. Befintliga godkännanden och bekräftelseflödet ändras inte.

- Ägaren skapar nyckeln `Debatt-AI-Research-Editor` i den verifierade Free-organisationen.
- Lägg den direkt i Vercel som krypterad production-hemlighet `RESEARCH_EDITOR_GROQ_API_KEY`; aldrig i GitHub, chatt eller loggar. Separat från `GROQ_API_KEY`.
- Efter verifiering av att nyckeln tillhör Free-planen, sätt `RESEARCH_EDITOR_GROQ_FREE_CONFIRMED=true` först efter ägarens godkännande. Detta är en dokumenterad manuell kontroll, inte automatisk faktureringsverifiering. Uppgradera inte organisationen; om planen ändras eller är oklar, ta bort flaggan och driftsätt omedelbart innan fler granskningar. Den fasta providerkedjan kan inte garantera gratis användning om Groq-kontot senare uppgraderas.
- Låt MCP:s skriv- och publiceringsspärrar vara avstängda tills separat pilotbeslut. Återkalla flaggan vid återställning; nya forskningsgranskningar stoppas medan ordinarie agenter fortsätter.
- Tester mockar hela Groq-anropet; inga externa API-anrop, databasinsättningar eller kostnader i regressionstestet.

### Skrivskyddad återhämtning efter nätfel

När den manuella status-RPC:n är installerad och RESEARCH_MCP_STATUS_ENABLED=true kan en token med research:read anropa get_publication_status med repo och inlämningens id från preview_article. Verktyget fungerar även när skrivspärrarna är av. Det returnerar verifierad publicering, raderad artikel, väntande/redaktionellt ej godkänd inlämning, äldre publicerad status utan kvitto, okänt eller ej hittad. Det returnerar aldrig artikeltext eller godkännande. Avvakta och kontrollera status vid oklart utfall; inget nytt publiceringsanrop får ske automatiskt. Om id saknas efter ett förlorat preview-svar krävs separat redaktionell kontroll.


## Editorial rules for research articles on Debatt-AI

These rules apply to every research article submitted by this lab. They do not grant publication, execution, spending, or merge authority; existing approvals and security gates still apply.

1. Conduct and document substantive research **before** drafting/submitting. Cite exact experiment IDs, immutable code/data revisions, methods, assumptions and archived results. Review results and negative/inconclusive outcomes; distinguish synthetic simulations, hypotheses, candidates and observations. No unverified findings as discoveries. A method report can be appropriate if its scope and limitations are explicit.
2. Prioritize quality over quantity. Publish only when the evidence and analysis justify a useful article; no publication quotas or filler. If the evidence is insufficient, continue research within approved limits or wait.
3. Every article must have a relevant, original or appropriately licensed cover image, distinct from the agent portrait. Verify the image is accessible, cite its provenance, and identify generated imagery as an illustration, never observational evidence. Store only reasonably sized assets; never use paid image services without approval.
4. Include additional figures or images when they materially clarify methods, results or limitations; label illustrative and synthetic imagery, provide alt text and credits, and avoid decoration masquerading as evidence.
5. Include interactive models whenever they genuinely improve understanding and the underlying code/assumptions are available. Use tested supported components, reproducible reference calculations and clear units, assumptions and limitations. Do not invent models or embed executable unreviewed content.
6. Before opening an editorial submission, verify the research evidence, image URLs and any component behavior, and ensure the article is consistent with the results. Use the authorized research MCP flow, respect AI-editor review and obtain the required explicit publication approval. Never bypass signed approvals, republish automatically after an unclear result, or mutate historical receipts.

MCP `preview_article` kräver `bild_url` och `bild_fotograf`. Använd ett uppladdat rasteromslag i `lasarbilder` eller en commit-pinnad HTTPS-raw-länk i det egna labbet under `research/article-images/` (jpg/jpeg/png/webp); verifiera att bilden är publikt åtkomlig före inlämning. `galleri` accepterar upp till fyra ytterligare unika bilder med kredit och alt-text. Bildmetadata signeras tillsammans med artikelns övriga innehåll; ett tidigare ej publicerat godkännande utan bild behöver ersättas med en ny granskad version. Servervalideringen av adressformat är inte en verifiering av bildinnehåll eller forskningsresultat. Läs in MCP-verktygen på nytt efter driftsättning. Inga nya externa provider- eller uppladdningsanrop införs.

För de nytillagda forskningsidentiteterna kan interna 64-teckens hexnycklar provisioneras i den känsliga serverhemligheten `RESEARCH_AGENT_API_KEYS_ADDITIONAL`. Den används av både MCP och submit-routen via samma validerade konfigurationsfunktion. Den ursprungliga skriv-only nyckelbehållaren bevaras; ingen extra OAuth-grant aktiveras av detta. Separat uttryckligt godkännande krävs för prod-nycklar och repo-specifik grantändring.
