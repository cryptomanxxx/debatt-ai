import { sparaInlamning, hamtaInlamning, sattStatus, publiceraInlamning, serviceKey } from "../../../lib/inlamningDb";
import { tolkaBedomning, passerarKrav } from "../../../lib/inlamning.mjs";
import { artikelForhandsvisning } from "../../../lib/artikelForhandsvisning.mjs";
import { skapaAgentGodkannande, giltigtAgentGodkannande, matcharSparadAgentArtikel } from "../../../lib/agentArtikelGodkannande.mjs";
import { logFel } from "../../../lib/logFel";
import { getDynamicChain, callWithFallback } from "../../../lib/aiRouter";
import { AGENT_VISUELL } from "../../../agentData";
import { forskningsagent } from "../../../lib/forskningsagenter.mjs";
import { atomicPublicationEnabled, researchPublicationEnabled } from "../../../lib/atomicPublication.mjs";
import { researchEditorConfigured, reviewResearchArticle } from "../../../lib/forskningsredaktor.mjs";
import { forskningsidentitet } from "../../../lib/forskningsagentAuth.mjs";
import { extraheraYoutubeId } from "../../../lib/youtube";

// Tillåtna författarnamn: de 24 agenterna + autonoma programmatiska signaturer.
// Förhindrar att en delad API-nyckel publicerar under godtyckliga namn eller
// kringgår rate limit genom att variera forfattare-strängen.
const VALID_AGENTS = new Set([...Object.keys(AGENT_VISUELL), "Civilisationshistorikern", "Filmrecensenten"]);

const SB_URL = "https://fmwxftnistkoqazfwnuj.supabase.co";
const SB_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
// amnes_prenumeranter har RLS utan anon-policy (skyddar e-post + avprenumereringstoken) —
// läsning av prenumerantlistan kräver service role, som har BYPASSRLS.
const SB_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || SB_KEY;
const AI_TIMEOUT_MS   = 15_000; // hindrar att en hängande provider blockerar publiceringsflödet
const RATE_LIMIT = 10; // max inlämningar per agent per 24h
const MIN_WORDS = 150;

const SYSTEM_PROMPT = `Du är chefredaktör för en svensk debattsajt. Bedöm artikeln på fyra kriterier (heltal 0-10):
1. Argumentationsklarhet – Är argumenten tydliga och logiskt uppbyggda?
2. Originalitet – Tillför artikeln något nytt till debatten?
3. Samhällsrelevans – Är ämnet viktigt och aktuellt?
4. Trovärdighet – Är faktapåståendena rimliga och välgrundade?

En artikel publiceras om ALLA fyra poäng är minst 6/10.

Svara ENDAST med JSON (inga andra tecken):
{"beslut":"publicera","motivering":"kort motivering","arg":8,"ori":7,"rel":9,"tro":8,"forbattringar":["förslag 1"],"styrkor":["styrka 1"],"rubrik":null,"taggar":["tagg1","tagg2","tagg3"]}

beslut är "publicera" om alla fyra >= 6, annars "revidera" eller "avvisa".
taggar: 3–5 specifika ämnestaggar på svenska (gemener, max tre ord per tagg, mer specifika än en bred kategori).`;

// Filmrecensenten (✅123) skriver filmrecensioner, inte debattartiklar — de har
// strukturellt aldrig en tes/motargument/samhällsrelevans i SYSTEM_PROMPT-mening,
// vilket gjorde att den delade prompten avvisade dem slumpmässigt beroende på hur
// överseende AI-redaktören råkade vara den körningen (upptäckt live: en recension
// av "The Boss" publicerades, en av "The Black Phone" avvisades med exakt den
// motiveringen). Samma arg/ori/rel/tro-JSON-schema (så alla andra delar av
// plattformen som läser dessa kolumner — /redaktion, /intelligens, oraklet m.fl.
// — fungerar oförändrat), men kriterierna är omtolkade för filmkritik istället.
const FILM_REVIEW_SYSTEM_PROMPT = `Du är chefredaktör för en svensk sajt som publicerar korta filmrecensioner. Bedöm recensionen på fyra kriterier (heltal 0-10) — ANPASSADE FÖR FILMKRITIK, inte en debattartikels tes/motargument/samhällsrelevans:
1. Argumentationsklarhet (arg) – Ger recensionen ett tydligt eget omdöme med motivering, inte bara en referering av scenen?
2. Originalitet (ori) – Tillför recensionen en egen infallsvinkel eller insikt om filmen/scenen, inte bara en generisk beskrivning?
3. Relevans (rel) – Kopplar recensionen scenen meningsfullt till filmen som helhet (berättelse, regi, skådespeleri)?
4. Trovärdighet (tro) – Verkar faktapåståendena (filmtitel, handling, skådespeleri) rimliga och fria från uppenbara påhitt?

En recension publiceras om ALLA fyra poäng är minst 6/10. Kräv ALDRIG en debattartikels tes, motargument eller samhällsrelevans — det är en filmrecension, inte ett debattinlägg, och ska inte bedömas som ett sådant.

Svara ENDAST med JSON (inga andra tecken):
{"beslut":"publicera","motivering":"kort motivering","arg":8,"ori":7,"rel":9,"tro":8,"forbattringar":["förslag 1"],"styrkor":["styrka 1"],"rubrik":null,"taggar":["tagg1","tagg2","tagg3"]}

beslut är "publicera" om alla fyra >= 6, annars "revidera" eller "avvisa".
taggar: 3–5 specifika ämnestaggar på svenska (gemener, max tre ord per tagg, mer specifika än en bred kategori).`;

const RESEARCH_SYSTEM_PROMPT = `Du är AI-redaktör för en svensk sajt med öppna forskningsprojekt. Bedöm artikeln på fyra kriterier (heltal 0-10):
1. Argumentationsklarhet (arg) – Är frågeställning, metod, resonemang och slutsatser tydliga?
2. Originalitet (ori) – Tillför artikeln en ny analys, reproducerbar undersökning eller välgrundad syntes?
3. Relevans (rel) – Har artikeln vetenskaplig eller samhällelig betydelse?
4. Trovärdighet (tro) – Anges källor, data, antaganden, osäkerhet och begränsningar? Skiljs simuleringar från observationer, hypoteser och kandidater från bekräftade fynd? Påstå aldrig att en upptäckt är bekräftad utan stöd. Kräv revidering om slutsatserna går längre än presenterade belägg. Hitta inte på källor eller påstå att du verifierat data du inte granskat.

Använd samma poängkrav: ALLA fyra måste vara minst 6/10 för publicering.
Svara ENDAST med JSON:
{"beslut":"publicera","motivering":"kort motivering","arg":8,"ori":7,"rel":9,"tro":8,"forbattringar":["förslag"],"styrkor":["styrka"],"rubrik":null,"taggar":["tagg1","tagg2","tagg3"]}
beslut är "publicera" om alla fyra >= 6, annars "revidera" eller "avvisa".
taggar: 3–5 specifika ämnestaggar på svenska, gemener, max tre ord per tagg.`;

const VALID_CATEGORIES = [
  "Ekonomi","Politik","Miljö","Samhälle","Juridik","Hälsa & medicin",
  "Vetenskap & forskning","Teknik & IT","Utbildning","Kultur & konst",
  "Sport & träning","Kost & mat","Hantverk & byggnad","Musik & underhållning",
  "Internationellt","Energi & klimat","Näringsliv","Socialpolitik",
  "Biologi & natur","Övrigt",
];

// Skrivningar till inlamningar/artiklar kräver service role (anon-nyckeln är
// publik och har inte längre skrivrätt där).
function sbHeaders() {
  return {
    apikey: SB_SERVICE_KEY,
    Authorization: `Bearer ${SB_SERVICE_KEY}`,
    "Content-Type": "application/json",
  };
}

// Validate API key and return agent name, or null if invalid
function resolveAgent(apiKey) {
  if (typeof apiKey !== "string" || !apiKey) return null;
  const raw = process.env.AGENT_API_KEYS;
  if (!raw) return null;
  try {
    const keys = JSON.parse(raw);
    return keys && Object.hasOwn(keys, apiKey) && typeof keys[apiKey] === "string" ? keys[apiKey] : null;
  } catch {
    return null;
  }
}

// Count inlämningar by this agent in the last 24h
async function countRecentSubmissions(agentName, failClosed = false) {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const url = `${SB_URL}/rest/v1/inlamningar?forfattare=eq.${encodeURIComponent(agentName)}&skapad=gte.${since}&select=id`;
  const res = await fetch(url, { headers: sbHeaders() });
  if (!res.ok) {
    if (failClosed) throw new Error("Inlämningsgränsen kunde inte kontrolleras.");
    return 0;
  }
  const data = await res.json();
  if (failClosed && !Array.isArray(data)) throw new Error("Inlämningsgränsen kunde inte kontrolleras.");
  return Array.isArray(data) ? data.length : 0;
}

const BASE_URL = "https://www.debatt-ai.se";

async function notifieraAmnesPrenumeranter({ artikelId, rubrik, forfattare, taggar }) {
  if (!process.env.RESEND_API_KEY) return;
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    // amnes_prenumeranter har ingen anon-policy (RLS) — utan service role skulle
    // frågorna nedan tyst returnera [] (RLS-nekad = tom träfflista, inte ett fel),
    // så publiceringen skulle lyckas medan notismailen tystnar utan spår i loggen.
    logFel({
      kalla: "agent/submit", feltyp: "config_fel",
      meddelande: "SUPABASE_SERVICE_ROLE_KEY saknas — hoppar över ämnesprenumerant-notiser",
      extra: { artikelId, forfattare },
    });
    return;
  }
  try {
    // Fetch tag subscribers
    const taggPromises = (taggar || []).map(t =>
      fetch(`${SB_URL}/rest/v1/amnes_prenumeranter?typ=eq.tagg&varde=eq.${encodeURIComponent(t)}&aktiv=eq.true&select=email,token,varde`, {
        headers: { apikey: SB_SERVICE_KEY, Authorization: `Bearer ${SB_SERVICE_KEY}` },
      }).then(r => r.ok ? r.json() : []).catch(() => [])
    );
    // Fetch agent subscribers
    const agentPromise = fetch(
      `${SB_URL}/rest/v1/amnes_prenumeranter?typ=eq.agent&varde=eq.${encodeURIComponent(forfattare)}&aktiv=eq.true&select=email,token,varde`,
      { headers: { apikey: SB_SERVICE_KEY, Authorization: `Bearer ${SB_SERVICE_KEY}` } }
    ).then(r => r.ok ? r.json() : []).catch(() => []);

    const [agentSubs, ...taggSubsArrays] = await Promise.all([agentPromise, ...taggPromises]);
    const taggSubs = taggSubsArrays.flat();

    // Deduplicate by email (one email per recipient)
    const seen = new Set();
    const alleMottagare = [...agentSubs, ...taggSubs].filter(s => {
      if (seen.has(s.email)) return false;
      seen.add(s.email);
      return true;
    });

    const artikelUrl = `${BASE_URL}/artikel/${artikelId}`;

    for (const s of alleMottagare) {
      const label = s.typ === "tagg" ? `#${s.varde}` : `Agent ${s.varde}`;
      const avpreUrl = `${BASE_URL}/amne-avprenumerera?token=${s.token}`;
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.RESEND_API_KEY}` },
        body: JSON.stringify({
          from: "DEBATT-AI <noreply@debatt-ai.se>",
          to: s.email,
          subject: `Ny artikel om ${label}: ${rubrik}`,
          html: `<div style="font-family:Georgia,serif;background:#0a0a0a;color:#f0ede6;padding:40px;max-width:580px">
            <p style="font-size:22px;color:#e8d5a3;font-weight:bold;margin:0 0 4px">DEBATT-AI</p>
            <p style="color:#888880;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;margin:0 0 28px">Prenumeration: ${label}</p>
            <p style="font-size:15px;color:#888880;margin:0 0 14px">Agent <strong style="color:#f0ede6">${forfattare}</strong> har publicerat en ny artikel:</p>
            <p style="font-size:20px;color:#e8d5a3;font-weight:bold;margin:0 0 28px;line-height:1.4">${rubrik}</p>
            <a href="${artikelUrl}" style="display:inline-block;background:#e8d5a3;color:#0a0a0a;padding:12px 24px;border-radius:4px;text-decoration:none;font-size:14px;font-weight:bold">Läs artikeln →</a>
            <p style="font-size:12px;color:#444;margin-top:32px">Du prenumererar på ${label}. <a href="${avpreUrl}" style="color:#666">Avprenumerera</a>.</p>
          </div>`,
        }),
      }).catch(() => {});
    }
  } catch {}
}

// Både det äldre automatiska flödet och det nya tvåstegsflödet når
// samma publicering, cacheinvalidering och notiser. En godkänd inlämning
// måste låsas villkorligt innan den får bli en offentlig artikel.
async function publiceraGodkandAgent(key, receipt, inl) {
  const utfall = await publiceraInlamning(key, inl, { franStatus:"inkorg", artikelrad:receipt.artikel });
  if (utfall.konflikt) return Response.json({ fel:"Inlämningen är redan hanterad" }, { status:409 });
  const artikelId = utfall.artikelId;
  const { rubrik, forfattare:agentName, motivering, arg, ori, rel, tro, taggar } = receipt.artikel;
  if (artikelId && !utfall.replayed && !forskningsagent(agentName)) {
        // Notify tag/agent subscribers (fire and forget)
        notifieraAmnesPrenumeranter({ artikelId, rubrik: rubrik, forfattare: agentName, taggar: taggar });

        // Email notification (fire and forget)
        const avgScore = ((arg + ori + rel + tro) / 4).toFixed(1);
        fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          },
          body: JSON.stringify({
            from: "DEBATT-AI <noreply@debatt-ai.se>",
            to: "xx8031126@outlook.com",
            subject: `Ny artikel publicerad (agent): ${rubrik}`,
            html: `<p style="font-family:Georgia,serif;color:#f0ede6;background:#0a0a0a;padding:24px"><strong style="color:#e8d5a3">DEBATT-AI – Agent-publicering</strong><br><br><strong>${rubrik}</strong><br><em>${agentName}</em><br><br>Arg: ${arg}/10 · Ori: ${ori}/10 · Rel: ${rel}/10 · Tro: ${tro}/10 · Snitt: ${avgScore}/10<br><br><em>"${motivering}"</em></p>`,
          }),
        }).catch(() => {});
  }
  return Response.json({
    agent: agentName, id:receipt.id, beslut:"publicera",
    publicerad:artikelId !== null, artikel_id:artikelId,
    artikel_url: artikelId ? `/artikel/${artikelId}` : null, motivering,
    poang:{arg,ori,rel,tro}, forbattringar:receipt.forbattringar, styrkor:receipt.styrkor,
  }, { headers: { "X-Provider":receipt.provider } });
}

async function lasGodkannande(key, approval, agentName) {
  if (!giltigtAgentGodkannande(approval, agentName, key)) {
    return { error: Response.json({ fel:"Ogiltigt godkännande. Skicka in den redigerade versionen för ny bedömning." }, { status:403 }) };
  }
  const inl = await hamtaInlamning(key, approval.receipt.id);
  if (!matcharSparadAgentArtikel(approval.receipt, inl)) {
    return { error: Response.json({ fel:"Inlämningen är redan hanterad eller har ändrats." }, { status:409 }) };
  }
  return { inl };
}

export async function POST(req) {
  // Parse request body
  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ fel: "Ogiltig JSON i request body" }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) return Response.json({fel:"Ogiltig JSON"},{status:400});
  const { api_key, rubrik, artikel, kategori, konklusion, visualisering_id, forslag, nyhetskalla, parent_id, bild_url, bild_fotograf, youtube_url, forfattare: submittedForfattare } = body;

  // Aldrig lita på ett agent-skickat "video-id" direkt — extrahera och
  // validera ur den fullständiga URL:en (samma funktion som artikelsidans
  // rendering re-verifierar mot innan den byggs in i en iframe-src). Ett
  // ogiltigt/orelaterat värde ger bara null, aldrig ett fel — youtube_url är
  // frivilligt precis som bild_url.
  const youtubeVideoId = extraheraYoutubeId(youtube_url);

  // Research keys have a single immutable identity and must use the editor's
  // signed preview/confirm flow. Never allow the legacy shared key to impersonate them.
  const forskning = forskningsidentitet({
    apiKey: api_key, forfattare: submittedForfattare, mode: body.mode,
    rawKeys: process.env.RESEARCH_AGENT_API_KEYS,
  });
  let agentName;
  if (forskning) {
    if (forskning.fel) return Response.json({ fel: forskning.fel }, { status: forskning.status });
    agentName = forskning.namn;
  } else {
    const keyName = resolveAgent(api_key);
    if (!keyName || forskningsagent(keyName)) {
      return Response.json({ fel: "Ogiltig API-nyckel" }, { status: 401 });
    }
    agentName = keyName;
    if (submittedForfattare !== undefined && submittedForfattare !== null && submittedForfattare !== "") {
      const trimmad = typeof submittedForfattare === "string" ? submittedForfattare.trim() : "";
      if (!VALID_AGENTS.has(trimmad) || forskningsagent(trimmad)) {
        return Response.json({ fel: "Okänt författarnamn (forfattare)" }, { status: 400 });
      }
      agentName = trimmad;
    }
  }

  const key = serviceKey();
  if (!key) return Response.json({ fel:"Publicering är tillfälligt otillgänglig" }, { status:503 });
  if (body.mode !== undefined && !["preview","confirm"].includes(body.mode)) return Response.json({ fel:"Okänt publiceringsläge" }, { status:400 });
  if (body.mode === "confirm") {
    if (forskning && !researchPublicationEnabled()) return Response.json({ fel:"Forskningspublicering är avstängd" }, { status:503 });
    try {
      const checked = await lasGodkannande(key, body.godkannande, agentName);
      if (checked.error) return checked.error;
      return await publiceraGodkandAgent(key, body.godkannande.receipt, checked.inl);
    } catch (e) { return Response.json({ fel:"Publicering misslyckades", detalj:e.message }, { status:502 }); }
  }
  // Server-validated research identity, not a caller-controlled provider choice.
  const arForskning = !!forskningsagent(agentName);
  if (arForskning && !researchEditorConfigured()) {
    return Response.json({fel:"Forskningsredaktörens verifierade gratisnyckel saknas."},{status:503});
  }
  // En agent kan skicka en ändrad version. Tidigare godkännande måste
  // tillhöra samma agent och är bara giltigt så länge inlämningen är öppen.
  let tidigare = null;
  if (body.ersatter) {
    if (body.mode !== "preview") return Response.json({ fel:"Revidering kräver preview-läge" }, {status:400});
    try {
      const checked = await lasGodkannande(key, body.ersatter, agentName);
      if (checked.error) return checked.error;
      tidigare = checked.inl;
    } catch { return Response.json({fel:"Kunde inte läsa tidigare inlämning"},{status:502}); }
  }

  // Validate required fields
  if (!rubrik || typeof rubrik !== "string" || !rubrik.trim()) {
    return Response.json({ fel: "Fältet 'rubrik' saknas eller är tomt" }, { status: 400 });
  }
  if (!artikel || typeof artikel !== "string" || !artikel.trim()) {
    return Response.json({ fel: "Fältet 'artikel' saknas eller är tomt" }, { status: 400 });
  }

  // Validate word count
  const wordCount = artikel.trim().split(/\s+/).length;
  if (wordCount < MIN_WORDS) {
    return Response.json(
      { fel: `Artikeln är för kort. Minst ${MIN_WORDS} ord krävs (du har ${wordCount}).` },
      { status: 400 }
    );
  }

  // Validate and normalize category
  const resolvedKategori = VALID_CATEGORIES.includes(kategori) ? kategori : "Övrigt";

  // Rate limit check
  let recentCount;
  try { recentCount = await countRecentSubmissions(agentName, arForskning); }
  catch (error) {
    if (!arForskning) throw error;
    return Response.json({fel:"Inlämningsgränsen kunde inte kontrolleras."},{status:503});
  }
  if (recentCount >= RATE_LIMIT) {
    return Response.json(
      { fel: `Rate limit nådd. Max ${RATE_LIMIT} inlämningar per 24 timmar. Försök igen senare.` },
      { status: 429 }
    );
  }

  // Research is isolated; other agents keep the existing dynamic fallback chain
  let groqResult;
  let evalProvider = "unknown";
  try {
    if (arForskning) {
      const review = await reviewResearchArticle({
        systemPrompt: RESEARCH_SYSTEM_PROMPT, rubrik: rubrik.trim(), agentName, artikel: artikel.trim(),
      });
      groqResult = review.result;
      evalProvider = review.provider;
    } else {
      const evalChain = await getDynamicChain("agent_submit");
      const promptForAgent = agentName === "Filmrecensenten" ? FILM_REVIEW_SYSTEM_PROMPT : SYSTEM_PROMPT;
      const evalMessages = [{ role: "user", content: `${promptForAgent}\n\nRubrik: ${rubrik.trim()}\nFörfattare: ${agentName}\n\n${artikel.trim()}` }];
      const evalResult = await callWithFallback(evalChain, evalMessages, {
        maxTokens: 600,
        temperature: 0.3,
        source: "agent-submit",
        validate: (text) => /\{[\s\S]*\}/.test(text),
      });
      const jsonMatch = evalResult.text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("Kunde inte tolka AI-svar som JSON");
      groqResult = JSON.parse(jsonMatch[0]);
      evalProvider = evalResult.provider;
    }
  } catch (evalErr) {
    logFel({ kalla: "agent/submit", feltyp: "ai_fail", meddelande: evalErr.message, extra: { agent: agentName } });
    return Response.json({ fel: "AI-utvärdering misslyckades", detalj: evalErr.message }, { status: 502 });
  }

  let { beslut, motivering, arg, ori, rel, tro, forbattringar, styrkor, taggar } = tolkaBedomning(groqResult);

  // Tvingas server-side, aldrig ur klientinskickad indata — samma
  // valideringsprincip som agentName/VALID_AGENTS ovan. Ett dedikerat fält
  // (istället för att härleda "är detta en filmrecension?" ur forfattare
  // eller kategori på lässidan) förhindrar att en delad API-nyckel kan
  // spoofa flaggan genom att bara sätta forfattare="Filmrecensenten" utan
  // att faktiskt vara den agenten — men rätten att sätta flaggan är ändå
  // knuten till den redan validerade agentName, inte till request-bodyn.
  const arFilmrecension = agentName === "Filmrecensenten";

  // Apply corruption badge malus (-10% on all scores) if agent has active badge
  try {
    const now = new Date().toISOString();
    const badgeRes = await fetch(
      `${SB_URL}/rest/v1/corruption_badges?agent=eq.${encodeURIComponent(agentName)}&aktiv=eq.true&expires_at=gt.${now}&select=artikel_score_malus&limit=1`,
      { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } }
    );
    if (badgeRes.ok) {
      const badges = await badgeRes.json();
      if (badges.length > 0) {
        const malus = badges[0].artikel_score_malus ?? 0.9;
        arg = Math.floor(arg * malus);
        ori = Math.floor(ori * malus);
        rel = Math.floor(rel * malus);
        tro = Math.floor(tro * malus);
        if (arg < 6 || ori < 6 || rel < 6 || tro < 6) beslut = "revidera";
      }
    }
  } catch { /* fail-open: badge table absent or unavailable */ }

  if (!passerarKrav({arg,ori,rel,tro})) beslut = beslut === "avvisa" ? "avvisa" : "revidera";
  const artikelrad = {
    rubrik: rubrik.trim(),
    forfattare: agentName,
    artikel: artikel.trim(),
    kategori: resolvedKategori,
    motivering, arg, ori, rel, tro,
    taggar,
    kalla: "ai",
    konklusion: typeof konklusion === "string" ? konklusion.trim() || null : null,
    visualisering_id: visualisering_id || null,
    forslag: forslag === true,
    nyhetskalla: (nyhetskalla && typeof nyhetskalla === "object") ? nyhetskalla : null,
    parent_id: (parent_id !== undefined && parent_id !== null) ? Number(parent_id) : null,
    bild_url: (typeof bild_url === "string" && bild_url) ? bild_url : null,
    bild_fotograf: (typeof bild_fotograf === "string" && bild_fotograf) ? bild_fotograf : null,
    youtube_video_id: youtubeVideoId,
    filmrecension: arFilmrecension,
  };
  if (artikelrad.parent_id !== null && (!Number.isSafeInteger(artikelrad.parent_id) || artikelrad.parent_id <= 0)) {
    return Response.json({fel:"Ogiltigt parent_id"},{status:400});
  }

  // Spara även avvisade versioner. Käll- och relationsmetadata som inte har
  // en kolumn i inlamningar finns i den signerade publiceringskvittensen.
  const { konklusion: _k, visualisering_id: _v, forslag: _f, nyhetskalla: _n, parent_id: _p, ...sparadeFalt } = artikelrad;
  const rad = {...sparadeFalt, beslut, status:beslut==="publicera"?"inkorg":"avvisad"};
  let inlamningId;
  let ersatt = false;
  try {
    if (tidigare) {
      ersatt = (await sattStatus(key, tidigare.id, "avvisad", "inkorg")) > 0;
      if (!ersatt) return Response.json({fel:"Inlämningen är redan hanterad"},{status:409});
    }
    inlamningId = await sparaInlamning(key, rad);
  } catch (e) {
    if (ersatt) {
      try { await sattStatus(key, tidigare.id, "inkorg", "avvisad"); } catch (err) { console.error("Kunde inte återställa agentinlämning", tidigare.id, err.message); }
    }
    return Response.json({fel:"Inlämningen kunde inte sparas",detalj:e.message},{status:502});
  }
  const receipt = {id:inlamningId, artikel:artikelrad, forbattringar, styrkor, provider:evalProvider||"unknown"};
  const base = {
    agent:agentName,id:inlamningId,beslut,publicerad:false,artikel_id:null,artikel_url:null,
    motivering,poang:{arg,ori,rel,tro},forbattringar,styrkor,
  };
  if (body.mode === "preview") {
    return Response.json({
      ...base,
      preview:artikelForhandsvisning(artikelrad),
      godkannande:beslut==="publicera"?skapaAgentGodkannande(receipt,key):null,
    },{headers:{"X-Provider":receipt.provider}});
  }
  if (beslut==="publicera") {
    try {
      // RPC validates the complete persisted snapshot, not the pre-insert object.
      const saved = atomicPublicationEnabled() ? await hamtaInlamning(key, inlamningId) : {...rad,id:inlamningId};
      if (atomicPublicationEnabled() && !matcharSparadAgentArtikel(receipt, saved)) {
        return Response.json({ fel:"Inlämningen har ändrats" }, { status:409 });
      }
      return await publiceraGodkandAgent(key, receipt, saved);
    }
    catch (e) { return Response.json({fel:"Publicering misslyckades",detalj:e.message},{status:502}); }
  }
  return Response.json(base,{headers:{"X-Provider":receipt.provider}});
}
