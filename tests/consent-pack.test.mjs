import assert from "node:assert/strict";
import test from "node:test";
import { ConsentPack } from "../consent-pack/consent-pack.js";
import { say, WORDS } from "../consent-pack/words.js";
import { fakeDocument } from "./fake-dom.mjs";

const placeholders = (text) => (text.match(/\{\w+\}/g) ?? []).sort();
const LONG = `Which clinics in Mirpur are open on Friday? ${"Please check every one. ".repeat(10)}End of message.`;
const INFO = { kind: "network", peerLabel: "Dhaka Dental Directory", peerOrigin: "localhost:8081", requestText: LONG, est: { totalTokens: 1200 } };

function setUp(language) {
  const doc = fakeDocument();
  const chat = doc.createElement("div");
  doc.body.append(chat);
  return { doc, chat, pack: new ConsentPack({ language: () => language, chat: () => chat, doc }) };
}

test("every language has every word, with the same placeholders", () => {
  for (const [language, words] of Object.entries(WORDS)) {
    assert.deepEqual(Object.keys(words).sort(), Object.keys(WORDS.en).sort(), language);
    for (const [key, text] of Object.entries(words)) {
      assert.ok(text.trim(), `${language} ${key}`);
      assert.deepEqual(placeholders(text), placeholders(WORDS.en[key]), `${language} ${key}`);
    }
  }
});

test("the Bangla words are in Bangla", () => {
  for (const [key, text] of Object.entries(WORDS.bn)) assert.match(text, /[\u0980-\u09ff]/, key);
});

test("an unknown language falls back to English, and text in a value is left alone", () => {
  assert.equal(say("fr", "allow"), "Send it");
  assert.equal(say("en", "partnerTitle", { partner: "{origin} $& Clinic" }), "Send this message to {origin} $& Clinic?");
});

for (const language of ["en", "bn"]) {
  test(`the ${language} card shows the site, its address and the whole message`, () => {
    const { chat, pack } = setUp(language);
    pack.askPartner(INFO);
    const card = chat.children[0];
    assert.equal(card.lang, language);
    assert.ok(card.textContent.includes(INFO.peerLabel));
    assert.ok(card.textContent.includes(INFO.peerOrigin));
    assert.ok(card.textContent.includes(LONG));
    for (const key of ["allow", "always", "decline"]) assert.equal(card.all(`consent-${key}`)[0].textContent, WORDS[language][key]);
  });
}

for (const answer of ["allow", "always", "decline"]) {
  test(`pressing "${answer}" gives the runtime "${answer}"`, async () => {
    const { chat, pack } = setUp("bn");
    const engine = {};
    pack.install(engine);
    const decision = engine.onConsent(INFO);
    chat.all(`consent-${answer}`)[0].click();
    assert.equal(await decision, answer);
    assert.equal(chat.all("consent-actions").length, 0);
    assert.equal(chat.all("consent-done")[0].textContent, say("bn", answer === "decline" ? "declined" : "sent", { partner: INFO.peerLabel }));
  });
}

test("the card takes focus from the chat, but not from a form being filled in", () => {
  const { doc, chat, pack } = setUp("en");
  pack.askPartner(INFO);
  assert.equal(doc.activeElement, chat.all("consent-title")[0]);
  const field = doc.createElement("input");
  field.focus();
  pack.askPartner(INFO);
  assert.equal(doc.activeElement, field);
});

test("only the confirm button confirms an action", async () => {
  const words = { title: "Book?", sentence: "We hold it.", confirm: "Book", decline: "Don't book", details: { When: "4:30 pm" }, exact: "book {}" };
  const outcomes = { confirm: (d) => d.all("consent-allow")[0].click(), decline: (d) => d.all("consent-decline")[0].click(), escape: (d) => d.close() };
  for (const [name, act] of Object.entries(outcomes)) {
    const { doc, pack } = setUp("bn");
    const answer = pack.confirmAction(words);
    const dialog = doc.body.children.at(-1);
    assert.ok(dialog.open && dialog.children[0].autofocus);
    assert.ok(dialog.textContent.includes("4:30 pm"));
    act(dialog);
    assert.equal(await answer, name === "confirm", name);
  }
});
