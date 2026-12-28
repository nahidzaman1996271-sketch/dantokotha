import { CLINIC } from "./clinic-data.js";
import { clinicNow } from "./clinic-clock.js";
import { Text } from "./text.js";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const english = new Text("en");

/**
 * The clinic's public facts, in the shape agents read them.
 *
 * The page's agents and other sites' agents (bridge/bridge-actions.js) use the same three
 * reads. Names come in both languages, so an agent never has to translate a doctor's name.
 */
export class ClinicFacts {
  static DIRECTORY = "http://localhost:8081/";

  constructor(info, appointments) {
    this.info = info;
    this.appointments = appointments;
  }

  /** Input fields built from the clinic's own ids, so an agent can't invent a doctor. */
  fields() {
    return {
      treatment: { type: "string", enum: this.info.treatments.map((t) => t.id), description: "What the visit is for." },
      doctor: { type: "string", enum: CLINIC.doctors.map((d) => d.id), description: "The doctor's id." },
      date: { type: "string", format: "date", description: "YYYY-MM-DD, within the booking window in get_clinic_state." },
      time: { type: "string", minLength: 5, maxLength: 5, description: "24-hour start time, such as 16:30, from find_free_times." },
    };
  }

  /** The three reads. Extra fields, such as callerOrigins, are added to each one. */
  reads(extra = {}) {
    const { treatment, doctor, date } = this.fields();
    const read = (name, description, properties, required, execute) => ({
      name, description, execute, effect: "read", ...extra,
      inputSchema: { type: "object", properties, required, additionalProperties: false },
    });
    return [
      read("get_clinic_state", "Read today's date in Dhaka, the booking window, the doctors with their days, hours and visit fee, and links. Changes nothing.",
        {}, [], async () => this.state()),
      read("find_free_times", "Find up to 6 free times for a treatment, earliest first, optionally on one date or with one doctor. Changes nothing.",
        { treatment, date, doctor }, ["treatment"],
        async (args) => this.freeTimes(args)),
      read("get_treatment_guide", "Read every treatment: what it is, sample price range in taka, number of visits, which doctors do it, and the emergency signs. Changes nothing.",
        {}, [], async () => this.guide()),
    ];
  }

  state() {
    const now = clinicNow(this.appointments.now());
    const { first, last } = this.appointments.bookingWindow();
    return {
      clinic: { en: "Dantokotha Dental", bn: "দন্তকথা ডেন্টাল", note: "A made-up demo clinic in Dhaka. It is closed on Fridays." },
      today: this.day(now.date),
      timeNow: `${String(Math.floor(now.minutes / 60)).padStart(2, "0")}:${String(now.minutes % 60).padStart(2, "0")}`,
      bookingWindow: { first, last },
      doctors: CLINIC.doctors.map((d) => ({
        id: d.id, name: d.name, role: d.role, days: d.days.map((day) => DAYS[day]), from: d.from, to: d.to, visitFee: english.money(d.fee),
      })),
      links: { clinicDirectory: ClinicFacts.DIRECTORY },
    };
  }

  freeTimes({ treatment, date = null, doctor = null }) {
    const result = this.appointments.findSlots({ treatmentId: treatment, date: this.appointments.fixYear(date), doctorId: doctor });
    if (!result.ok) return this.refusal(result);
    return {
      ok: true,
      freeTimes: result.slots.map((slot) => ({
        doctor: slot.doctorId, doctorName: this.appointments.doctor(slot.doctorId).name, ...this.day(slot.date), time: slot.time, visitFee: english.money(this.appointments.doctor(slot.doctorId).fee),
      })),
      note: result.slots.length ? "Times are 24-hour, Dhaka time." : "Nothing is free then. Try another day.",
    };
  }

  guide() {
    return {
      emergency: this.info.urgent,
      note: this.info.note,
      treatments: this.info.treatments.map((t) => ({
        id: t.id, name: t.name, about: t.about, price: english.money(t.priceMin, t.priceMax), visits: t.visits, doctors: t.doctors,
      })),
    };
  }

  /** One appointment without the patient's name or number: the agent has no use for them. */
  appointment(booking) {
    const doctor = this.appointments.doctor(booking.doctorId);
    return {
      code: booking.code, status: booking.status, ...this.day(booking.date), time: booking.time,
      doctor: doctor.name, treatment: this.appointments.treatment(booking.treatmentId).name, visitFee: english.money(doctor.fee),
    };
  }

  refusal(result) { return { ok: false, field: result.field, reason: result.reason ?? english.get(`error.${result.code}`) }; }
  day(date) { return { date, weekday: DAYS[new Date(`${date}T00:00:00Z`).getUTCDay()] }; }
}
