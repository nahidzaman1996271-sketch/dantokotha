import assert from "node:assert/strict";
import test from "node:test";
import { Text } from "../clinic/js/text.js";
import { TurnRecord } from "../clinic/turn-record.js";

const BOOKING = { code: "DK-7KQ2M", date: "2026-12-29", time: "10:00" };
function setUp(language = "en") {
  const page = { text: new Text(language), setLanguage(next) { this.text = new Text(next); } };
  const written = [];
  const record = new TurnRecord(page, (lines) => written.push(...lines));
  const turn = (input, during = () => {}) => {
    record.handle({ kind: "run", phase: "start", input });
    during();
    record.handle({ kind: "run", phase: "end" });
  };
  return { page, written, record, turn };
}

test("a booking attempt that changed nothing says so, whatever the model claimed", () => {
  const { written, turn } = setUp("bn");
  turn("সকাল ১০টায়, রহিম উদ্দিন, ০১৭১২-৩৪৫৬৭৮");
  assert.deepEqual(written, [new Text("bn").get("recordNothing")]);
});

test("asking the scheduler counts as an attempt even without a number in the message", () => {
  const { written, record, turn } = setUp();
  turn("Yes, book it", () => record.handle({ kind: "agent", phase: "start", agent: TurnRecord.SCHEDULER }));
  assert.equal(written.length, 1);
});

test("a real booking shows its code, and the next turn starts clean", () => {
  const { page, written, turn } = setUp();
  turn("book it", () => page.onAgentChange("book", BOOKING));
  assert.match(written[0], /booked for .*10:00 am\. Code DK-7KQ2M/);
  turn("What is a root canal?");
  assert.equal(written.length, 1);
});

test("writing Bangla switches the page to Bangla, and English does not switch it back", () => {
  const { page, turn } = setUp();
  turn("My tooth hurts");
  assert.equal(page.text.language, "en");
  turn("আমার দাঁতে ব্যথা");
  turn("thanks");
  assert.equal(page.text.language, "bn");
});

test("a miscopied number is replaced by the one the visitor typed", () => {
  const { page, turn } = setUp();
  assert.equal(page.visitorMobile("০৭১২৩৪৫৬৭৮"), "০৭১২৩৪৫৬৭৮");
  turn("রহিম উদ্দিন, ০১৭১২৩৪৫৬৭৮");
  assert.equal(page.visitorMobile("০৭১২৩৪৫৬৭৮"), "01712345678");
  assert.equal(page.visitorMobile("01712345679"), "01712345678");
  turn("Use 01812345678 instead");
  assert.equal(page.visitorMobile("01712345678"), "01712345678");
  assert.equal(page.visitorMobile("0181234567"), "01812345678");
});
