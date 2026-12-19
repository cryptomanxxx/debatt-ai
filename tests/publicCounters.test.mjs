import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createCounterHandler } from "../app/lib/publicCounters.mjs";

const url = "https://www.debatt-ai.se/api/lasning";
const request = (body, headers = {}) => new Request(url, {
  method: "POST",
  headers: { "content-type": "application/json", origin: new URL(url).origin,
    "sec-fetch-site": "same-origin", ...headers },
  body: JSON.stringify(body),
});
function fixture(kind = "reads", key = "test-service-key", upstream = 204) {
  const calls = [];
  const handler = createCounterHandler(kind, {
    getKey: () => key,
    fetchImpl: async (target, options) => {
      calls.push({ target, options });
      return new Response(null, { status: upstream });
    },
  });
  return { calls, handler };
}
test("reads use one atomic RPC with the server key and a fixed payload", async () => {
  const { handler, calls } = fixture();
  for (const id of [3190, "3190"]) assert.equal((await handler(request({ id }))).status, 200);
  assert.equal(calls.length, 2);
  for (const { target, options } of calls) {
    assert.ok(target.endsWith("/rest/v1/rpc/increment_lasningar"));
    assert.deepEqual(JSON.parse(options.body), { p_artikel_id: 3190 });
    assert.equal(options.headers.Authorization, "Bearer test-service-key");
    assert.equal(options.headers.apikey, "test-service-key");
    assert.equal(options.redirect, "error");
  }
});
test("visitors can only increment the fixed counter", async () => {
  const { handler, calls } = fixture("visitors");
  assert.equal((await handler(request({}))).status, 200);
  assert.equal((await handler(request({ id: 2 }))).status, 400);
  assert.equal(calls.length, 1);
  assert.ok(calls[0].target.endsWith("/rest/v1/rpc/increment_visitors"));
  assert.equal(calls[0].options.body, "{}");
});
test("malformed IDs, unexpected keys and invalid JSON do not reach Supabase", async () => {
  const { handler, calls } = fixture();
  for (const body of [null, [], {}, { id: 0 }, { id: -1 }, { id: 1.1 },
    { id: true }, { id: "1&select=*" }, { id: "1e2" },
    { id: " 1" }, { id: Number.MAX_SAFE_INTEGER + 1 },
    { id: 1, rpc: "other" }]) {
    assert.equal((await handler(request(body))).status, 400);
  }
  assert.equal((await handler(new Request(url, { method: "POST",
    headers: { "content-type": "application/json" }, body: "{" }))).status, 400);
  assert.equal(calls.length, 0);
});
test("reject cross-origin, wrong content type and oversized bodies", async () => {
  const { handler, calls } = fixture();
  assert.equal((await handler(request({ id: 1 }, { origin: "https://other.example" }))).status, 403);
  assert.equal((await handler(request({ id: 1 }, { "sec-fetch-site": "cross-site" }))).status, 403);
  assert.equal((await handler(request({ id: 1 }, { "content-type": "text/plain" }))).status, 415);
  assert.equal((await handler(request({ id: "1".repeat(300) }))).status, 413);
  assert.equal((await handler(request({ id: 1 }, { "content-length": "300" }))).status, 413);
  assert.equal(calls.length, 0);
});
test("missing secret fails closed; upstream errors never return success or upstream details", async () => {
  const missing = fixture("reads", "");
  assert.equal((await missing.handler(request({ id: 1 }))).status, 503);
  assert.equal(missing.calls.length, 0);
  const failing = fixture("reads", "key", 403);
  const response = await failing.handler(request({ id: 1 }));
  assert.equal(response.status, 502);
  assert.deepEqual(await response.json(), { ok: false });
});
test("rate limit bounds repeated counts per instance and IP", async () => {
  const { handler, calls } = fixture("visitors");
  for (let i = 0; i < 30; i++) assert.equal((await handler(request({}))).status, 200);
  const blocked = await handler(request({}));
  assert.equal(blocked.status, 429);
  assert.ok(Number(blocked.headers.get("retry-after")) > 0);
  assert.equal(calls.length, 30);
  assert.equal((await handler(request({}, { "x-forwarded-for": "192.0.2.1" }))).status, 200);
});
test("browser components no longer call either RPC directly", () => {
  const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
  const interactions = read("app/artikel/[id]/Interactions.js");
  const counter = read("app/artikel/[id]/ReadCounter.js");
  const home = read("app/client.js");
  for (const code of [interactions, counter, home]) {
    assert.doesNotMatch(code, /rpc\/increment_(lasningar|visitors)/);
    assert.doesNotMatch(code, /SUPABASE_SERVICE_ROLE_KEY/);
  }
  assert.match(counter, /fetch\("\/api\/lasning"/);
  assert.match(counter, /sessionStorage\.getItem/);
  assert.match(home, /fetch\("\/api\/besokare"/);
  for (const path of ["app/api/lasning/route.js", "app/api/besokare/route.js"]) {
    assert.match(read(path), /process\.env\.SUPABASE_SERVICE_ROLE_KEY/);
    assert.doesNotMatch(read(path), /ANON_KEY/);
  }
});
