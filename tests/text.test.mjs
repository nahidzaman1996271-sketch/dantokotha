import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { Text } from "../clinic/js/text.js";

const read = (path) => readFileSync(new URL(`../clinic/${path}`, import.meta.url), "utf8");
const keys = (value, path = "") => Object.entries(value).flatMap(([k, v]) => (typeof v === "string" ? [path + k] : keys(v, `${path}${k}.`)));

test("both languages have the same wording keys, and none is empty", () => {
  assert.deepEqual(keys(Text.WORDS.bn).sort(), keys(Text.WORDS.en).sort());
  for (const language of Text.LANGUAGES) for (const key of keys(Text.WORDS[language])) assert.ok(new Text(language).get(key).trim(), key);
});

test("every label in the HTML exists, and its English matches", () => {
  const english = new Text("en");
  for (const [, key, content] of read("index.html").matchAll(/data-t="([^"]+)"[^>]*>([^<]*)</g)) assert.equal(content, english.get(key), key);
});

test("every refusal the booking code can give has a message", () => {
  for (const [, code] of read("js/appointment-book.js").matchAll(/refuse\("(\w+)"/g)) assert.ok(Text.WORDS.en.error[code], code);
});

test("every treatment is written in both languages", () => {
  const info = JSON.parse(read("data/treatments.json"));
  for (const pair of [info.note, info.urgent, ...info.treatments.flatMap((t) => [t.concern, t.name, t.about])]) {
    assert.ok(pair.en);
    assert.match(pair.bn, /[\u0980-\u09ff]/);
  }
});

test("times, dates and money read naturally in both languages", () => {
  const en = new Text("en");
  const bn = new Text("bn");
  assert.equal(en.time("16:30"), "4:30 pm");
  assert.equal(en.time("12:00"), "12:00 pm");
  assert.equal(bn.time("16:30"), "বিকাল ৪:৩০");
  assert.equal(bn.time("10:00"), "সকাল ১০:০০");
  assert.equal(en.money(12000), "Tk 12,000");
  assert.equal(bn.money(12000), "১২,০০০ টাকা");
  assert.equal(en.money(500, 1500), "Tk 500 – 1,500");
  assert.equal(bn.money(500, 1500), "৫০০ – ১,৫০০ টাকা");
  assert.match(en.date("2026-12-28"), /Mon.*28 Dec/);
  assert.match(bn.date("2026-12-28", "long"), /সোমবার.*২৮.*ডিসেম্বর/);
});
