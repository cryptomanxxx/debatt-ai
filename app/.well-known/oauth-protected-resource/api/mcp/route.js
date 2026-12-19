import { protectedResource, readMcpConfig } from "../../../../lib/forskningsMcpAuth.mjs";
export const dynamic = "force-dynamic";
export function GET() {
  const config = readMcpConfig();
  return Response.json(config ? protectedResource(config) : { error: "not_configured" }, {
    status: config ? 200 : 503, headers: { "Cache-Control": "no-store" },
  });
}
