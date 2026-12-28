// Serves both sites for local use, each on its own host name so the browser treats them as two sites.
import { spawn } from "node:child_process";
import http from "node:http";
import { Readable } from "node:stream";
import { fileURLToPath } from "node:url";
import { AiRelay } from "../relay/ai-relay.js";

const server = fileURLToPath(new URL("../vendor/agentify/scripts/serve_site.mjs", import.meta.url));
for (const [site, port, host] of [["clinic", "8080", "127.0.0.1"], ["directory", "8081", "localhost"]]) {
  spawn(process.execPath, [server, fileURLToPath(new URL(`../${site}`, import.meta.url)), "--port", port, "--open-as", host], { stdio: "inherit" });
}

// The relay that adds the site's AI key. On Netlify it runs as an edge function on the clinic's address.
const relay = new AiRelay({ key: process.env.CLINIC_GEMINI_KEY, origins: ["http://127.0.0.1:8080", "http://localhost:8081"] });
http.createServer(async (req, res) => {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const body = chunks.length ? Buffer.concat(chunks) : undefined;
  const answer = await relay.handle(new Request(`http://127.0.0.1:8082${req.url}`, { method: req.method, headers: req.headers, body }));
  res.writeHead(answer.status, Object.fromEntries(answer.headers));
  if (answer.body) Readable.fromWeb(answer.body).on("error", () => res.destroy()).pipe(res);
  else res.end();
}).listen(8082, "127.0.0.1");
