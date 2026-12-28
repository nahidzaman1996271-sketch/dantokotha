import { CLINIC } from "./clinic-data.js";
import { addDays, clinicNow, isDate, minutesOf, timeOf, weekdayOf } from "./clinic-clock.js";
import { cleanName, cleanPhone, toLatinDigits } from "./patient-details.js";

const STORE_KEY = "dantokotha.appointments.v1";
const CODE_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // No 0, O, 1 or I: easy to mix up.

const refuse = (code, field) => ({ ok: false, code, field });

/**
 * The clinic's appointments and the rules for them.
 *
 * Every operation returns {ok: true, ...} or {ok: false, code, field} and changes nothing
 * when it refuses. It never throws for bad input: the agent runtime treats a thrown error
 * as "this may have happened". Bookings are kept in this browser only.
 */
export class AppointmentBook {
  constructor({ treatments, storage = null, now = () => Date.now(), random = Math.random }) {
    this.treatments = treatments;
    this.storage = storage;
    this.now = now;
    this.random = random;
    this.memory = [];
  }

  treatment(id) { return this.treatments.find((item) => item.id === id) || null; }
  doctor(id) { return CLINIC.doctors.find((item) => item.id === id) || null; }

  /** Read bookings afresh each time, so a booking made in another tab counts. */
  all() {
    try {
      const saved = JSON.parse(this.storage?.getItem(STORE_KEY) ?? "null");
      if (Array.isArray(saved)) this.memory = saved;
    } catch { /* Storage is blocked or damaged: keep what this page knows. */ }
    return this.memory;
  }

  save(bookings) {
    this.memory = bookings;
    try { this.storage?.setItem(STORE_KEY, JSON.stringify(bookings)); } catch { /* As above. */ }
  }

  /**
   * An AI model can write last year by habit. If only the year puts a date outside the booking
   * window, use the year that fits. The visitor still confirms the full date.
   */
  fixYear(date) {
    if (!isDate(date)) return date;
    const { first, last } = this.bookingWindow();
    if (date >= first && date <= last) return date;
    const fits = [first, last].map((d) => d.slice(0, 4) + date.slice(4)).find((d) => isDate(d) && d >= first && d <= last);
    return fits ?? date;
  }

  bookingWindow() {
    const today = clinicNow(this.now()).date;
    return { first: today, last: addDays(today, CLINIC.bookingDays - 1) };
  }

  /** Sample data: other patients' bookings, the same on every visit. */
  static takenByOthers(doctorId, date, time) {
    let hash = 2166136261;
    for (const char of `${doctorId}|${date}|${time}`) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
    return ((hash >>> 8) % 100) < 45;
  }

  /** Every free time for one doctor on one day. */
  freeTimes(doctorId, date) {
    const doctor = this.doctor(doctorId);
    const { first, last } = this.bookingWindow();
    if (!doctor || !isDate(date) || date < first || date > last || !doctor.days.includes(weekdayOf(date))) return [];
    const now = clinicNow(this.now());
    const mine = this.all().filter((b) => b.status === "booked" && b.doctorId === doctorId && b.date === date);
    const times = [];
    for (let at = minutesOf(doctor.from); at + CLINIC.slotMinutes <= minutesOf(doctor.to); at += CLINIC.slotMinutes) {
      const time = timeOf(at);
      const past = date === now.date && at <= now.minutes;
      if (!past && !mine.some((b) => b.time === time) && !AppointmentBook.takenByOthers(doctorId, date, time)) times.push(time);
    }
    return times;
  }

  /** Free slots for a treatment, earliest first. Optionally on one day or with one doctor. */
  findSlots({ treatmentId, date = null, doctorId = null, limit = 6 } = {}) {
    const treatment = this.treatment(treatmentId);
    if (!treatment) return refuse("treatment", "treatmentId");
    const window = this.bookingWindow();
    if (date !== null) {
      if (!isDate(date)) return refuse("date", "date");
      if (date < window.first || date > window.last) return refuse("dateRange", "date");
    }
    if (doctorId !== null && !treatment.doctors.includes(doctorId)) return refuse("doctorTreatment", "doctorId");
    const doctors = doctorId ? [doctorId] : treatment.doctors;
    const slots = [];
    for (let day = date ?? window.first; day <= (date ?? window.last) && slots.length < limit; day = addDays(day, 1)) {
      const today = doctors.flatMap((id) => this.freeTimes(id, day).map((time) => ({ doctorId: id, date: day, time })));
      slots.push(...today.sort((a, b) => a.time.localeCompare(b.time)));
    }
    return { ok: true, slots: slots.slice(0, limit) };
  }

  /** Check that a time is free for a treatment. It changes nothing. */
  checkSlot({ treatmentId, doctorId, date, time } = {}) {
    const treatment = this.treatment(treatmentId);
    if (!treatment) return refuse("treatment", "treatmentId");
    const doctor = this.doctor(doctorId);
    if (!doctor || !treatment.doctors.includes(doctorId)) return refuse("doctorTreatment", "doctorId");
    if (!isDate(date)) return refuse("date", "date");
    const { first, last } = this.bookingWindow();
    if (date < first || date > last) return refuse("dateRange", "date");
    if (!this.freeTimes(doctorId, date).includes(time)) return refuse("slotTaken", "time");
    return { ok: true, fee: doctor.fee };
  }

  /** The whole check for a booking. It changes nothing. */
  checkBooking({ treatmentId, doctorId, date, time, name, phone } = {}) {
    const slot = this.checkSlot({ treatmentId, doctorId, date, time });
    if (!slot.ok) return slot;
    const patient = cleanName(name);
    if (!patient) return refuse("name", "name");
    const mobile = cleanPhone(phone);
    if (!mobile) return refuse("phone", "phone");
    if (this.all().some((b) => b.status === "booked" && b.phone === mobile && b.date === date && b.time === time)) {
      return refuse("sameTime", "time");
    }
    return { ok: true, booking: { treatmentId, doctorId, date, time, name: patient, phone: mobile, fee: slot.fee } };
  }

  book(request) {
    const checked = this.checkBooking(request);
    if (!checked.ok) return checked;
    const booking = { code: this.newCode(), status: "booked", ...checked.booking };
    this.save([...this.all(), booking]);
    return { ok: true, booking: { ...booking } };
  }

  /** Find a booking by its code and phone. The refusal never says which of the two was wrong. */
  lookUp({ code, phone } = {}) {
    const wanted = toLatinDigits(code).trim().toUpperCase();
    if (!wanted) return refuse("codeMissing", "code");
    const mobile = cleanPhone(phone);
    if (!mobile) return refuse("phone", "phone");
    const booking = this.all().find((b) => b.code === wanted && b.phone === mobile);
    return booking ? { ok: true, booking: { ...booking } } : refuse("notFound", "code");
  }

  /** The whole check for a cancellation. It changes nothing. */
  checkCancel(request) {
    const found = this.lookUp(request);
    if (!found.ok) return found;
    if (found.booking.status === "cancelled") return refuse("alreadyCancelled", "code");
    const now = clinicNow(this.now());
    const { date, time } = found.booking;
    if (date < now.date || (date === now.date && minutesOf(time) <= now.minutes)) return refuse("started", "code");
    return found;
  }

  cancel(request) {
    const checked = this.checkCancel(request);
    if (!checked.ok) return checked;
    const booking = { ...checked.booking, status: "cancelled" };
    this.save(this.all().map((b) => (b.code === booking.code ? booking : b)));
    return { ok: true, booking };
  }

  newCode() {
    let code = "DK-";
    while (code.length < 8) code += CODE_LETTERS[Math.floor(this.random() * CODE_LETTERS.length)];
    return this.all().some((b) => b.code === code) ? this.newCode() : code;
  }
}
