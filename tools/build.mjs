// Builds both sites' agent networks.
//
//   node tools/build.mjs                      build in place, for http://127.0.0.1:8080 and http://localhost:8081
//   node tools/build.mjs --check              only check that the built files are current
//   node tools/build.mjs --clinic https://a.example --directory https://b.example
//                                             write dist/clinic and dist/directory for those addresses
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const SITES = {
  clinic: { origin: "http://127.0.0.1:8080", network: "dantokotha_front_desk" },
  directory: { origin: "http://localhost:8081", network: "dhaka_dental_directory" },
};
/** The local address of the AI relay. Once hosted, it runs on the clinic's address. */
const RELAY = "http://127.0.0.1:8082";
const TEXT_FILE = /\.(html|js|json|hocon)$/;

export class SiteBuild {
  static async inPlace(check) {
    for (const [site, { network }] of Object.entries(SITES)) {
      const folder = path.join(ROOT, site);
      if (!check) await SiteBuild.copyShared(folder);
      SiteBuild.network(folder, network, check);
    }
  }

  /** Each site is served on its own, so each needs its own copy of the shared parts. */
  static async copyShared(folder) {
    for (const [from, to] of [["vendor/agentify/runtime", "runtime"], ["consent-pack", "consent-pack"]]) {
      await rm(path.join(folder, to), { recursive: true, force: true });
      await cp(path.join(ROOT, from), path.join(folder, to), { recursive: true });
    }
  }

  static async forHosting(origins) {
    const dist = path.join(ROOT, "dist");
    await rm(dist, { recursive: true, force: true });
    for (const [site, { network }] of Object.entries(SITES)) {
      const folder = path.join(dist, site, "public");
      await cp(path.join(ROOT, site), folder, { recursive: true });
      await SiteBuild.setOrigins(folder, origins);
      SiteBuild.network(folder, network, false);
      await writeFile(path.join(dist, site, "netlify.toml"), '[build]\n  publish = "public"\n');
    }
    // Only the clinic runs the relay, so the AI key is set in one place.
    const edge = path.join(dist, "clinic/netlify/edge-functions");
    await mkdir(path.join(edge, "lib"), { recursive: true });
    await cp(path.join(ROOT, "relay/netlify-edge.js"), path.join(edge, "ai.js"));
    await cp(path.join(ROOT, "relay/ai-relay.js"), path.join(edge, "lib/ai-relay.js"));
    await SiteBuild.setOrigins(edge, origins);
  }

  static async setOrigins(folder, origins) {
    for (const entry of await readdir(folder, { recursive: true, withFileTypes: true })) {
      const file = path.join(entry.parentPath, entry.name);
      if (!entry.isFile() || !TEXT_FILE.test(entry.name) || file.includes(`${path.sep}runtime${path.sep}`)) continue;
      const before = await readFile(file, "utf8");
      let after = before.replaceAll(RELAY, origins.clinic);
      for (const [site, { origin }] of Object.entries(SITES)) after = after.replaceAll(origin, origins[site]);
      if (after !== before) await writeFile(file, after);
    }
  }

  static network(folder, network, check) {
    const script = path.join(ROOT, "vendor/agentify/scripts/build_network.mjs");
    const run = spawnSync(process.execPath, [script, path.join(folder, `${network}.hocon`), "--manifest", path.join(folder, "agent-manifest.json"), ...(check ? ["--check"] : [])], { stdio: "inherit" });
    if (run.status !== 0) throw new Error(`The ${network} network did not build.`);
  }

  static origin(value, name) {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.pathname !== "/") throw new Error(`--${name} must be an https address with no path, such as https://clinic.example`);
    return url.origin;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { check: { type: "boolean" }, clinic: { type: "string" }, directory: { type: "string" } } });
  if (values.clinic || values.directory) {
    if (!values.clinic || !values.directory) throw new Error("Give both --clinic and --directory.");
    const origins = { clinic: SiteBuild.origin(values.clinic, "clinic"), directory: SiteBuild.origin(values.directory, "directory") };
    // On one origin the runtime shows no permission card, which is the point of this project.
    if (origins.clinic === origins.directory) throw new Error("The two sites need different addresses.");
    await SiteBuild.forHosting(origins);
  } else await SiteBuild.inPlace(Boolean(values.check));
}
