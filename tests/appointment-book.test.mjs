import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { AppointmentBook } from "../clinic/js/appointment-book.js";
import { CLINIC } from "../clinic/js/clinic-data.js";
import { clinicNow, isDate, weekdayOf } from "../clinic/js/clinic-clock.js";
import { cleanPhone } from "../clinic/js/patient-details.js";

const { treatments } = JSON.parse(readFileSync(new URL("../clinic/data/treatments.json", import.meta.url), "utf8"));
const MONDAY_9AM = Date.parse("2026-12-28T09:00:00+06:00");

function fakeStorage() {
  const map = new Map();
  return { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, v) };
}
const newBook = (options = {}) => new AppointmentBook({ treatments, storage: fakeStorage(), now: () => MONDAY_9AM, ...options });
function request(book, extra = {}) {
  const [slot] = book.findSlots({ treatmentId: "tooth-pain" }).slots;
  return { treatmentId: "tooth-pain", ...slot, name: "Rahima Begum", phone: "01712345678", ...extra };
}

test("clinic time is Dhaka time, also around midnight", () => {
  assert.deepEqual(clinicNow(Date.parse("2026-12-28T18:30:00Z")), { date: "2026-12-29", minutes: 30 });
});

test("impossible dates are refused", () => {
  for (const bad of ["2027-02-30", "2027-13-01", "tomorrow", "", null]) assert.equal(isDate(bad), false, String(bad));
  assert.equal(isDate("2028-02-29"), true);
});

test("phone numbers are read in Bangla and English, with or without the country code", () => {
  for (const good of ["01712345678", "০১৭১২৩৪৫৬৭৮", "+880 1712-345678", "8801712345678", "+৮৮০১৭১২৩৪৫৬৭৮"]) {
    assert.equal(cleanPhone(good), "01712345678", good);
  }
  for (const bad of ["", "0171234567", "02123456789", "01212345678", "017123456789", undefined]) assert.equal(cleanPhone(bad), null, String(bad));
});

test("slots come earliest first, only on the doctor's days and never in the past", () => {
  const book = newBook({ now: () => Date.parse("2026-12-28T12:15:00+06:00") });
  const { slots } = book.findSlots({ treatmentId: "tooth-pain", limit: 200 });
  assert.ok(slots.length > 10);
  const keys = slots.map((s) => s.date + s.time);
  assert.deepEqual(keys, [...keys].sort());
  for (const slot of slots) {
    assert.ok(book.doctor(slot.doctorId).days.includes(weekdayOf(slot.date)));
    assert.ok(slot.date > "2026-12-28" || slot.time > "12:15");
  }
});

test("every treatment has a real doctor and at least one free slot", () => {
  for (const treatment of treatments) {
    for (const id of treatment.doctors) assert.ok(CLINIC.doctors.some((d) => d.id === id), id);
    assert.ok(newBook().findSlots({ treatmentId: treatment.id }).slots.length > 0, treatment.id);
  }
});

test("the search refuses unknown treatments, bad dates and dates outside the window", () => {
  const book = newBook();
  assert.equal(book.findSlots({ treatmentId: "x" }).code, "treatment");
  assert.equal(book.findSlots({ treatmentId: "scaling", date: "2027-02-30" }).code, "date");
  assert.equal(book.findSlots({ treatmentId: "scaling", date: "2026-12-27" }).code, "dateRange");
  assert.equal(book.findSlots({ treatmentId: "scaling", date: "2027-01-11" }).code, "dateRange");
  assert.equal(book.findSlots({ treatmentId: "scaling", doctorId: "mitu" }).code, "doctorTreatment");
});

test("checking a booking changes nothing", () => {
  const book = newBook();
  assert.equal(book.checkBooking(request(book)).ok, true);
  assert.equal(book.all().length, 0);
});

test("a booked slot can't be booked twice, even from another tab", () => {
  const storage = fakeStorage();
  const tabA = newBook({ storage });
  const tabB = newBook({ storage });
  const wanted = request(tabB);
  assert.equal(tabA.book(wanted).ok, true);
  assert.equal(tabB.book({ ...wanted, phone: "01812345678" }).code, "slotTaken");
  assert.equal(tabB.all().length, 1);
});

test("one phone can't hold two appointments at the same time", () => {
  const book = newBook();
  let pair = null;
  for (const a of book.findSlots({ treatmentId: "scaling", limit: 200 }).slots) {
    const b = book.findSlots({ treatmentId: "child-visit", limit: 200 }).slots.find((s) => s.date === a.date && s.time === a.time);
    if (b) { pair = [a, b]; break; }
  }
  assert.ok(pair, "sample data has two doctors free at once");
  assert.equal(book.book(request(book, { treatmentId: "scaling", ...pair[0] })).ok, true);
  assert.equal(book.book(request(book, { treatmentId: "child-visit", ...pair[1] })).code, "sameTime");
});

test("bad patient details are refused and nothing is saved", () => {
  const book = newBook();
  assert.equal(book.book(request(book, { name: " " })).field, "name");
  assert.equal(book.book(request(book, { phone: "12345" })).field, "phone");
  assert.equal(book.book(undefined).ok, false);
  assert.equal(book.all().length, 0);
});

test("cancelling needs the code and the phone, works once, and frees the slot", () => {
  const book = newBook();
  const wanted = request(book);
  const { booking } = book.book(wanted);
  assert.equal(book.cancel({ code: booking.code, phone: "01812345678" }).code, "notFound");
  assert.equal(book.cancel({ code: booking.code.toLowerCase(), phone: "০১৭১২৩৪৫৬৭৮" }).ok, true);
  assert.equal(book.cancel({ code: booking.code, phone: wanted.phone }).code, "alreadyCancelled");
  assert.ok(book.freeTimes(wanted.doctorId, wanted.date).includes(wanted.time));
});

test("an appointment that has started can't be cancelled", () => {
  let now = MONDAY_9AM;
  const book = newBook({ now: () => now });
  const { booking } = book.book(request(book));
  now = Date.parse(`${booking.date}T${booking.time}:00+06:00`);
  assert.equal(book.cancel(booking).code, "started");
});

test("blocked or damaged storage doesn't break booking", () => {
  const blocked = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
  const book = newBook({ storage: blocked });
  assert.equal(book.book(request(book)).ok, true);
  assert.equal(book.all().length, 1);
  assert.deepEqual(newBook({ storage: { getItem: () => "{oops", setItem() {} } }).all(), []);
});
