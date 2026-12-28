/**
 * Lets visitors use the assistant without their own AI key.
 *
 * The page sends its request here with no key. This adds the site's key, which lives only in the
 * host's settings, and passes the request to Gemini. The visitor never receives the key.
 * It is not an open door to the provider: the model and the reply length are fixed here.
 */
export class AiRelay {
  static MODEL = "models/gemini-3.5-flash-lite";
  static PROVIDER = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
  static MAX_BODY = 200_000;
  static MAX_REPLY_TOKENS = 4096;

  /** Google allows an unpaid key to serve visitors everywhere except the EEA, Switzerland and the UK. */
  static OWN_KEY_COUNTRIES = new Set("AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO CH GB".split(" "));

  /** The runtime shows these to the visitor as they are, up to 300 characters. */
  static SAY = {
    country: "The free assistant isn't available in your country. Add your own AI key in the settings below the chat. The rest of the page works without one.",
    notSet: "The free assistant is not switched on yet. Add your own AI key in the settings below the chat. এখনও চালু হয়নি, নিচের সেটিংসে নিজের AI কী দিন।",
    busy: "The free assistant is busy or has reached its limit. Wait a minute and try again, or add your own AI key below. একটু পরে আবার চেষ্টা করুন।",
    failed: "The AI service did not answer. Try again in a minute. AI সেবা সাড়া দেয়নি, একটু পরে আবার চেষ্টা করুন।",
    tooLong: "This conversation is too long for the free assistant. Reload the page to start again.",
    badRequest: "The request was not a chat request.",
  };

  constructor({ key, origins, fetchImpl = fetch }) { Object.assign(this, { key, origins, fetchImpl }); }

  async handle(request, country = null) {
    const origin = request.headers.get("Origin");
    if (!this.origins.includes(origin)) return new Response("This address serves only this project's two sites.", { status: 403 });
    if (request.method === "OPTIONS") {
      return this.reply(null, 204, origin, { "Access-Control-Allow-Methods": "POST", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400" });
    }
    const say = (reason, status) => this.reply(AiRelay.SAY[reason], status, origin, { "Content-Type": "text/plain; charset=utf-8" });
    if (request.method !== "POST" || !new URL(request.url).pathname.endsWith("/chat/completions")) return say("badRequest", 404);
    if (AiRelay.OWN_KEY_COUNTRIES.has(country)) return say("country", 403);
    if (!this.key) return say("notSet", 503);

    const text = await request.text();
    if (text.length > AiRelay.MAX_BODY) return say("tooLong", 413);
    let asked;
    try { asked = JSON.parse(text); } catch { return say("badRequest", 400); }
    if (!Array.isArray(asked?.messages) || !asked.messages.length) return say("badRequest", 400);

    const body = { model: AiRelay.MODEL, messages: asked.messages, stream: true, max_tokens: AiRelay.MAX_REPLY_TOKENS };
    if (Array.isArray(asked.tools) && asked.tools.length) Object.assign(body, { tools: asked.tools, tool_choice: "auto" });
    let answer;
    try {
      answer = await this.fetchImpl(AiRelay.PROVIDER, {
        method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${this.key}` }, body: JSON.stringify(body), signal: request.signal,
      });
    } catch { return say("failed", 502); }
    if (!answer.ok) {
      // Only the status is logged. The provider's text could name the key's project.
      console.error(`The AI provider answered ${answer.status}.`);
      await answer.body?.cancel();
      return answer.status === 429 || answer.status === 503 ? say("busy", 429) : say("failed", 502);
    }
    return this.reply(answer.body, 200, origin, { "Content-Type": "text/event-stream; charset=utf-8" });
  }

  reply(body, status, origin, headers) {
    return new Response(body, { status, headers: { "Access-Control-Allow-Origin": origin, Vary: "Origin", "Cache-Control": "no-store", ...headers } });
  }
}
