import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";
import { AppointmentBook } from "../clinic/js/appointment-book.js";
import { ClinicFacts } from "../clinic/js/clinic-facts.js";
import { registerActions as shareDirectory } from "../directory/bridge/bridge-actions.js";
import { AREAS, CLINICS, SERVICES, WEEK } from "../directory/js/directory-data.js";
import { Directory } from "../directory/js/directory.js";
import { AgentNetwork, validateNetwork } from "../directory/runtime/kernel.js";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const ids = (list) => list.map((c) => c.id);

test("every clinic uses real areas, services and days", () => {
  for (const clinic of CLINICS) {
    assert.ok(AREAS[clinic.area], clinic.id);
    assert.ok(clinic.services.every((s) => SERVICES[s]) && clinic.days.every((d) => WEEK.includes(d)), clinic.id);
  }
});

test("filters narrow the list together", () => {
  assert.equal(Directory.search().length, CLINICS.length);
  assert.deepEqual(ids(Directory.search({ area: "mirpur", open_on: "friday" })), ["sheora", "golchattar"]);
  assert.deepEqual(ids(Directory.search({ area: "mirpur", open_on: "friday", step_free: true })), ["golchattar"]);
  assert.deepEqual(Directory.search({ area: "old-dhaka", service: "implant" }), []);
});

test("the directory's network is valid", async () => {
  const network = new AgentNetwork(JSON.parse(await read("directory/dhaka_dental_directory.network.json")), "dhaka_dental_directory");
  assert.deepEqual(validateNetwork(network).errors, []);
});

test("each site allows only the other one, and labels it on the card", async () => {
  for (const [site, network, peer] of [["clinic", "dantokotha_front_desk", "http://localhost:8081"], ["directory", "dhaka_dental_directory", "http://127.0.0.1:8080"]]) {
    const manifest = JSON.parse(await read(`${site}/agent-manifest.json`));
    const config = JSON.parse(await read(`${site}/${network}.network.json`));
    assert.deepEqual(manifest.allowed_peers, [peer]);
    assert.equal(manifest.peer_policy.mode, "closed");
    assert.ok(Object.keys(config.link_labels).every((url) => url.startsWith(`${peer}/`)));
  }
});

test("only public reads are shared with other sites", async () => {
  const shared = [];
  shareDirectory({ register: (action) => shared.push(action) });
  const info = JSON.parse(await read("clinic/data/treatments.json"));
  shared.push(...new ClinicFacts(info, new AppointmentBook({ treatments: info.treatments })).reads({ availability: "bridge", callerOrigins: ["*"] }));
  assert.equal(shared.length, 5);
  assert.ok(shared.every((action) => action.effect === "read"));
  const bridge = await read("clinic/bridge/bridge-actions.js");
  assert.doesNotMatch(bridge, /site-actions|localStorage/);
});

test("both sites carry unchanged copies of the shared parts", async () => {
  for (const [source, copy] of [["vendor/agentify/runtime", "runtime"], ["consent-pack", "consent-pack"]]) {
    for (const entry of await readdir(new URL(`../${source}`, import.meta.url), { recursive: true, withFileTypes: true })) {
      if (!entry.isFile() || entry.parentPath.includes("generated")) continue;
      const original = await read(`${source}/${entry.name}`);
      for (const site of ["clinic", "directory"]) assert.equal(await read(`${site}/${copy}/${entry.name}`), original, `${site}/${copy}/${entry.name}`);
    }
  }
});
