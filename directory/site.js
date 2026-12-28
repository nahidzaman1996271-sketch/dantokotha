// Mounts the assistant in index.html. This site has no action that needs a confirmation,
// so it uses only the consent pack's partner card.
import { ConsentPack } from "./consent-pack/consent-pack.js";

const status = document.querySelector("#assistant-status");
const base = new URL("./", import.meta.url).href;
try {
  const { boot } = await import("./runtime/index.js");
  const { engine } = await boot("#agent-app", { originUrl: base, sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", base).href });
  // The page is in English, so the card follows the visitor's browser language.
  new ConsentPack({
    language: () => (navigator.language.startsWith("bn") ? "bn" : "en"),
    chat: () => document.querySelector("#ns-msgs"),
  }).install(engine);
  const needsKey = !engine.mockLLM && !engine.publisherFundedLLM && (!engine.byokKey || engine.byokKey === "demo");
  status.textContent = needsKey ? "To start, add your AI provider key in the settings below the chat." : "Ready. Ask in Bangla or English.";
  // The runtime names the model in the network file here. The relay always uses Gemini.
  const inUse = document.querySelector("#ns-in-use");
  if (inUse && engine.publisherFundedLLM) inUse.textContent = "In use: Google Gemini, paid for by Dantokotha Dental's site. No key needed.";
  const first = document.querySelector("#ns-msgs .ns-msg.bot");
  if (first && !needsKey) first.textContent = "Tell me the area, the day and what you need. I'll look through the list.";
} catch (error) {
  console.error("Assistant startup failed", error);
  status.textContent = "The assistant could not load. The list and its filters still work.";
}
