// Runs the real browser runtime with a scripted model, so nothing here calls an AI provider.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { AppointmentBook } from "../clinic/js/appointment-book.js";
import { ClinicPage } from "../clinic/js/clinic-page.js";
import { SiteActions } from "../clinic/site-actions.js";
import { AssistantMount } from "../clinic/site.js";
import { ActionRegistry } from "../clinic/runtime/actions.js";
import { AgentNetwork, validateNetwork } from "../clinic/runtime/kernel.js";
import { runAgent } from "../clinic/runtime/runner.js";
import { TraceBus } from "../clinic/runtime/trace.js";
import { ScriptedModel } from "./scripted-model.mjs";

const BASE = "http://127.0.0.1:8080";
const NETWORK = "dantokotha_front_desk";
const NOW = Date.parse("2026-12-28T02:00:00Z"); // Monday, 8:00 am in Dhaka.
const json = async (path) => JSON.parse(await readFile(new URL(`../clinic/${path}`, import.meta.url), "utf8"));
const info = await json("data/treatments.json");
const config = await json(`${NETWORK}.network.json`);
const manifest = await json("agent-manifest.json");

/** The real page logic, without drawing. */
class QuietPage extends ClinicPage {
  render() { this.renders = (this.renders ?? 0) + 1; }
}

function setUp({ confirm = async () => true, language = "en" } = {}) {
  const page = new QuietPage(null, new AppointmentBook({ treatments: info.treatments, now: () => NOW }), info);
  page.setLanguage(language);
  const registry = new ActionRegistry();
  const scope = { base: BASE, network: NETWORK };
  SiteActions.register({ register: (definition) => registry.register(scope, definition) }, page);
  const network = new AgentNetwork(config, NETWORK);
  const asked = [];
  const run = (steps, agent = network.findFrontMan()) => {
    const llm = new ScriptedModel(steps);
    const ctx = {
      network, manifest, llm, actions: registry, baseOrigin: BASE, displayOrigin: new URL(BASE).host, trace: new TraceBus(),
      isTop: true, frontMan: network.findFrontMan(), history: [],
      confirmWebsiteActions: async (items) => { asked.push(...items); return confirm(items); },
    };
    return runAgent(ctx, agent, { request: "test" }).then(() => llm);
  };
  return { page, registry, network, asked, run };
}

const toolText = (llm) => llm.calls.at(-1).messages.filter((m) => m.role === "tool").map((m) => m.content).join("\n");
const slot = (page) => page.appointments.findSlots({ treatmentId: "filling" }).slots[0];
const bookArgs = (page, extra = {}) => {
  const { doctorId, date, time } = slot(page);
  return { treatment: "filling", doctor: doctorId, date, time, patient_name: "Rahim Uddin", mobile: "০১৭১২৩৪৫৬৭৮", ...extra };
};
const SCHEDULER = "dantokotha_scheduler";

test("the network is valid and has three agents", () => {
  const { network } = setUp();
  assert.deepEqual(validateNetwork(network).errors, []);
  assert.equal(network.findFrontMan(), "dantokotha_reception");
  assert.deepEqual(config.tools.filter((t) => t.instructions).map((t) => t.name), ["dantokotha_reception", SCHEDULER, "dantokotha_treatment_guide"]);
});

test("only the scheduler can book or cancel", () => {
  for (const agent of config.tools.filter((t) => t.instructions)) {
    const risky = agent.tools.filter((name) => ["website_book_appointment", "website_cancel_appointment"].includes(name));
    assert.equal(risky.length, agent.name === SCHEDULER ? 2 : 0, agent.name);
  }
});

test("every action in the manifest is registered, and only two need a yes", () => {
  const { registry } = setUp();
  const catalog = registry.catalog({ base: BASE, network: NETWORK });
  assert.deepEqual(catalog.map((a) => a.name).sort(), [...manifest.actions.agentTools].sort());
  assert.deepEqual(catalog.filter((a) => a.effect === "irreversible").map((a) => a.name), SiteActions.CONFIRMED);
});

test("the front desk reads free times and doctors from the clinic's data", async () => {
  const { page, run, asked } = setUp();
  const llm = await run([{ tool: "website_get_clinic_state" }, { tool: "website_find_free_times", arguments: { treatment: "filling" } }, { text: "Here you go." }]);
  assert.match(toolText(llm), /"weekday":"Monday"/);
  assert.match(toolText(llm), new RegExp(slot(page).date));
  assert.equal(asked.length, 0);
});

test("the front desk hands a booking to the scheduler, which books after a yes", async () => {
  const { page, run, asked } = setUp();
  await run([
    { tool: SCHEDULER, arguments: { request: "book" } },
    { tool: "website_book_appointment", arguments: bookArgs(page) },
    { text: "Booked." }, { text: "It is booked." },
  ]);
  assert.equal(asked.length, 1);
  assert.equal(asked[0].action, "book_appointment");
  assert.equal(page.appointments.all().length, 1);
  assert.equal(page.booked.phone, "01712345678");
});

test("nothing is booked when the visitor says no", async () => {
  const { page, run, asked } = setUp({ confirm: async () => false });
  const llm = await run([{ tool: "website_book_appointment", arguments: bookArgs(page) }, { text: "Not booked." }], SCHEDULER);
  assert.equal(asked.length, 1);
  assert.match(toolText(llm), /cancelled/);
  assert.equal(page.appointments.all().length, 0);
});

test("a cancellation also waits for a yes", async () => {
  const answers = [true, false, true];
  const { page, run } = setUp({ confirm: async () => answers.shift() });
  await run([{ tool: "website_book_appointment", arguments: bookArgs(page) }, { text: "ok" }], SCHEDULER);
  const cancel = [{ tool: "website_cancel_appointment", arguments: { code: page.booked.code, mobile: "01712345678" } }, { text: "ok" }];
  await run(cancel, SCHEDULER);
  assert.equal(page.appointments.all()[0].status, "booked");
  await run(cancel, SCHEDULER);
  assert.equal(page.appointments.all()[0].status, "cancelled");
});

test("a repeated booking call can't make a second appointment", async () => {
  const { page, run } = setUp();
  const args = bookArgs(page);
  const llm = await run([{ tool: "website_book_appointment", arguments: args }, { tool: "website_book_appointment", arguments: args }, { text: "ok" }], SCHEDULER);
  assert.match(toolText(llm), /"ok":false/);
  assert.equal(page.appointments.all().length, 1);
});

test("an action that breaks halfway is reported as unknown, and the agents are told not to retry", async () => {
  const { page, run } = setUp();
  page.book = () => { throw new Error("connection lost"); };
  const llm = await run([{ tool: "website_book_appointment", arguments: bookArgs(page) }, { text: "Please check." }], SCHEDULER);
  assert.match(toolText(llm), /"status":"unknown"/);
  assert.match(llm.calls[0].messages[0].content, /Status "unknown".*Do not retry/);
});

test("agents never receive the patient's name or number back", async () => {
  const { page, run } = setUp();
  const llm = await run([{ tool: "website_book_appointment", arguments: bookArgs(page) }, { text: "ok" }], SCHEDULER);
  assert.doesNotMatch(toolText(llm), /Rahim|01712345678/);
});

test("an invented doctor or treatment is refused before anything runs", async () => {
  const { page, run, asked } = setUp();
  const llm = await run([{ tool: "website_book_appointment", arguments: bookArgs(page, { doctor: "dr-smith" }) }, { text: "no" }], SCHEDULER);
  assert.match(toolText(llm), /Error from tool/);
  assert.equal(asked.length, 0);
  assert.equal(page.appointments.all().length, 0);
});

test("a time can be put in the page's form without booking it", async () => {
  const { page, run, asked } = setUp();
  const { doctorId, date, time } = slot(page);
  await run([{ tool: "website_show_times_on_page", arguments: { treatment: "filling", doctor: doctorId, date, time } }, { text: "Done." }]);
  assert.deepEqual(page.draft, { treatmentId: "filling", doctorId, date, time });
  assert.equal(asked.length + page.appointments.all().length, 0);
});

test("the dialog shows the clinic's record, in the page's language", () => {
  const { page } = setUp({ language: "bn" });
  const content = AssistantMount.dialog({ action: "book_appointment", origin: BASE, effect: "irreversible", arguments: bookArgs(page) }, page);
  assert.equal(content.title, "এই অ্যাপয়েন্টমেন্টটি নেবেন?");
  assert.equal(content.details["মোবাইল"], "০১৭১২৩৪৫৬৭৮");
  assert.equal(content.details["রোগী"], "Rahim Uddin");
  assert.match(content.exact, /book_appointment on http:\/\/127\.0\.0\.1:8080/);
});

test("the visitor is not asked about a booking the clinic would refuse", async () => {
  const { page } = setUp();
  const pack = { confirmAction: () => assert.fail("asked") };
  const item = { action: "book_appointment", origin: BASE, effect: "irreversible", arguments: bookArgs(page, { mobile: "01234567890" }) };
  await assert.rejects(AssistantMount.review([item], page, pack, null, BASE), /11-digit mobile/);
  await assert.rejects(AssistantMount.review([item, item], page, pack, null, BASE), /one at a time/);
});

test("another site's action with the same name never gets the clinic's dialog", async () => {
  const { page } = setUp();
  const item = { action: "book_appointment", origin: "https://other.example", arguments: {} };
  assert.equal(await AssistantMount.review([item], page, null, async () => "runtime dialog", BASE), "runtime dialog");
});

test("a date with the wrong year is read as the one in the booking window", async () => {
  const { page, run, asked } = setUp();
  const args = bookArgs(page);
  const llm = await run([{ tool: "website_book_appointment", arguments: { ...args, date: args.date.replace(/^\d{4}/, "2025") } }, { text: "ok" }], SCHEDULER);
  assert.equal(asked.length, 1);
  assert.equal(page.booked.date, args.date);
  assert.match(toolText(llm), /"outcome":"BOOKED"/);
  const book = page.appointments;
  assert.equal(book.fixYear("2026-01-05"), "2027-01-05");
  assert.equal(book.fixYear("2025-06-01"), "2025-06-01");
  assert.equal(book.fixYear("tomorrow"), "tomorrow");
  assert.equal(book.fixYear(null), null);
});
