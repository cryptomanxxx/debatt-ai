import { createCounterHandler } from "../../lib/publicCounters.mjs";

export const POST = createCounterHandler("reads", {
  getKey: () => process.env.SUPABASE_SERVICE_ROLE_KEY,
});
