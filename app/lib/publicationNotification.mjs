import { escapeHtml } from "./escapeHtml.js";

// The owner notification is independent of subscriber emails and reactive AI.
// Only the shared server-side publication helper calls this with validated data.
export async function notifyPublication(result, article, {
  apiKey = process.env.RESEND_API_KEY,
  fetchImpl = fetch,
  logger = console,
} = {}) {
  const id = result?.artikelId;
  if (!Number.isSafeInteger(id) || id <= 0 || result.replayed || result.konflikt) return;
  if (!apiKey) {
    logger.error("Publication notification missing RESEND_API_KEY", id);
    return;
  }
  try {
    const title = String(article.rubrik ?? "");
    const author = String(article.forfattare ?? "");
    const fields = ["arg", "ori", "rel", "tro"];
    const labels = ["Argumentation", "Originalitet", "Relevans", "Trovärdighet"];
    const scores = fields.map(k => article[k]);
    const valid = n => typeof n === "number" && Number.isFinite(n) && n >= 0 && n <= 10;
    const rows = scores.map((n,i) => labels[i] + ": " + (valid(n) ? n + "/10" : "–")).join(" · ");
    const average = scores.every(valid) ? (scores.reduce((a,b) => a+b,0)/4).toFixed(2) + "/10" : "–";
    const url = "https://www.debatt-ai.se/artikel/" + id;
    const response = await fetchImpl("https://api.resend.com/emails", {
      method: "POST",
      headers: {"Content-Type":"application/json", Authorization:"Bearer " + apiKey},
      body: JSON.stringify({
        from: "DEBATT-AI <noreply@debatt-ai.se>",
        to: "xx8031126@outlook.com",
        subject: "Ny artikel publicerad: " + title.replace(/[\r\n]/g, " "),
        html: '<div style="font-family:Georgia,serif;padding:24px"><h1>DEBATT-AI – Ny artikel publicerad</h1><h2>' +
          escapeHtml(title) + '</h2><p>' + escapeHtml(author) + '</p><p>' +
          escapeHtml(rows) + '</p><p>Genomsnitt: ' + average + '</p><p>' +
          escapeHtml(String(article.motivering ?? "")) + '</p><p><a href="' + url + '">Läs artikeln på DEBATT-AI</a></p></div>',
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) logger.error("Publication notification rejected", id, response.status);
    else logger.info("Publication notification accepted", id);
  } catch {
    // A mail failure must never turn an already committed publication into a
    // failed response, trigger a repeat publication, or leak a provider secret.
    logger.error("Publication notification failed", id);
  }
}
