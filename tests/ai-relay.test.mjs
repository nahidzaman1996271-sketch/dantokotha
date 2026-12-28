import assert from "node:assert/strict";
import { test } from "node:test";
import { AiRelay } from "../relay/ai-relay.js";

const SITE = "https://clinic.example";
const ask = (body, { origin = SITE, method = "POST", path = "/api/ai/chat/completions" } = {}) =>
  new Request(`${SITE}${path}`, { method, headers: { Origin: origin, Authorization: "Bearer visitor" }, ...(method === "POST" ? { body: typeof body === "string" ? body : JSON.stringify(body) } : {}) });
const chat = { model: "expensive-model", max_tokens: 999999, n: 9, messages: [{ role: "user", content: "hi" }] };

function relay(answer = () => new Response("data: [DONE]\n\n"), key = "site-key") {
  const calls = [];
  const fetchImpl = async (url, options) => { calls.push({ url, ...options, body: JSON.parse(options.body) }); return answer(); };
  return { calls, relay: new AiRelay({ key, origins: [SITE], fetchImpl }) };
}

test("it adds the site's key, fixes the model and the length, and drops everything else", async () => {
  const { relay: r, calls } = relay();
  const answer = await r.handle(ask(chat), "BD");
  assert.equal(answer.status, 200);
  assert.equal(await answer.text(), "data: [DONE]\n\n");
  assert.equal(answer.headers.get("Access-Control-Allow-Origin"), SITE);
  assert.equal(calls[0].headers.Authorization, "Bearer site-key");
  assert.deepEqual(calls[0].body, { model: AiRelay.MODEL, messages: chat.messages, stream: true, max_tokens: AiRelay.MAX_REPLY_TOKENS });
});

test("it refuses without calling the provider", async () => {
  const { relay: r, calls } = relay();
  assert.equal((await r.handle(ask(chat, { origin: "https://other.example" }))).status, 403);
  assert.equal((await r.handle(ask(chat), "DE")).status, 403);
  assert.equal((await r.handle(ask(chat, { path: "/api/ai/models" }))).status, 404);
  assert.equal((await r.handle(ask("not json"))).status, 400);
  assert.equal((await r.handle(ask({ messages: [] }))).status, 400);
  assert.equal((await r.handle(ask("x".repeat(AiRelay.MAX_BODY + 1)))).status, 413);
  assert.equal((await r.handle(ask(null, { method: "OPTIONS" }))).status, 204);
  assert.equal(calls.length, 0);
  assert.equal((await relay(undefined, "").relay.handle(ask(chat))).status, 503);
});

test("a provider error becomes a short message, with no key or provider text in it", async (t) => {
  t.mock.method(console, "error", () => {});
  for (const [status, expected] of [[429, 429], [503, 429], [400, 502]]) {
    const answer = await relay(() => new Response("site-key project 123", { status })).relay.handle(ask(chat), "BD");
    assert.equal(answer.status, expected);
    assert.match(answer.headers.get("Content-Type"), /^text\/plain/);
    assert.doesNotMatch(await answer.text(), /site-key|project/);
  }
  assert.equal((await relay(() => { throw new Error("offline"); }).relay.handle(ask(chat))).status, 502);
});

test("every message fits what the runtime shows", () => {
  for (const text of Object.values(AiRelay.SAY)) assert.ok(text.length <= 300, text);
});
