// Runs the relay on Netlify. tools/build.mjs copies this folder into the clinic's build.
// The key is set in Netlify under Project configuration > Environment variables, as GEMINI_API_KEY.
import { AiRelay } from "./lib/ai-relay.js";

const ORIGINS = ["http://127.0.0.1:8080", "http://localhost:8081"];

export default (request, context) => new AiRelay({ key: Netlify.env.get("GEMINI_API_KEY"), origins: ORIGINS }).handle(request, context.geo?.country?.code);

// One question can take about eight requests, so this is a few questions a minute for each visitor.
export const config = { path: "/api/ai/*", rateLimit: { windowLimit: 40, windowSize: 60, aggregateBy: ["ip", "domain"] } };
