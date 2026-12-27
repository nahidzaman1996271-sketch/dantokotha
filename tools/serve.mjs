// Serves both sites for local use, each on its own host name so the browser treats them as two sites.
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const server = fileURLToPath(new URL("../vendor/agentify/scripts/serve_site.mjs", import.meta.url));
for (const [site, port, host] of [["clinic", "8080", "127.0.0.1"], ["directory", "8081", "localhost"]]) {
  spawn(process.execPath, [server, fileURLToPath(new URL(`../${site}`, import.meta.url)), "--port", port, "--open-as", host], { stdio: "inherit" });
}
