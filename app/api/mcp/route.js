import { POST as submitArticle } from "../agent/submit/route";
import { handleResearchMcp } from "../../lib/forskningsMcp.mjs";
import { lookupResearchPublication } from "../../lib/researchPublicationStatus.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function handler(request) {
  return handleResearchMcp(request, { submit: submitArticle, lookup: lookupResearchPublication,
    audit: event => console.info("research-mcp", event) });
}
export { handler as GET, handler as POST, handler as DELETE };
