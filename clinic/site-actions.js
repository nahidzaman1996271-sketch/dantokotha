import { App } from "./js/app.js";
import { ClinicFacts } from "./js/clinic-facts.js";
import { ClinicPage } from "./js/clinic-page.js";

const DETAILS = {
  patient_name: { type: "string", minLength: 2, maxLength: 60, description: "The patient's name as the visitor wrote it." },
  mobile: { type: "string", minLength: 8, maxLength: 24, description: "The patient's Bangladeshi mobile number. Bangla or English digits." },
};
const CODE = { type: "string", minLength: 8, maxLength: 12, description: "The appointment code, such as DK-7KQ2M." };

/**
 * What the clinic's agents can do on this page. Each action calls the operation the page's
 * own buttons call, so the agents follow the same rules and the visitor sees the result.
 */
export class SiteActions {
  /** The actions that wait for the visitor's yes in the page's own dialog. */
  static CONFIRMED = ["book_appointment", "cancel_appointment"];

  /** Turn the agents' argument names into the appointment book's. */
  static toRequest(args, page = null) {
    return {
      treatmentId: args.treatment, doctorId: args.doctor, date: page?.appointments.fixYear(args.date) ?? args.date ?? null, time: args.time ?? null,
      name: args.patient_name, phone: page?.visitorMobile?.(args.mobile) ?? args.mobile, code: args.code,
    };
  }

  static register(actions, page) {
    const facts = new ClinicFacts(page.info, page.appointments);
    const { treatment, doctor, date, time } = facts.fields();
    const { toRequest } = SiteActions;
    const add = (name, effect, description, properties, required, execute) => actions.register({
      name, effect, description, execute,
      inputSchema: { type: "object", properties, required, additionalProperties: false },
    });
    // The outcome is spelled out, because a small model can misread ok: true as a refusal.
    const changed = (kind, result) => {
      if (result.ok) page.onAgentChange?.(kind, result.booking);
      return { outcome: result.ok ? { book: "BOOKED", cancel: "CANCELLED" }[kind] : "NOTHING CHANGED", ...answer(result) };
    };
    const answer = (result) => (result.ok ? { ok: true, appointment: facts.appointment(result.booking) } : facts.refusal(result));

    for (const read of facts.reads()) actions.register(read);
    add("show_times_on_page", "write",
      "Show a treatment's free times on the page. With doctor, date and time together, also put that time in the page's booking form, where the visitor types their own name and number. Books nothing.",
      { treatment, doctor, date, time }, ["treatment"],
      async (args) => {
        const { treatmentId, doctorId, date: day, time: at } = toRequest(args, page);
        if (at && !(doctorId && day)) return { ok: false, reason: "Give the doctor and the date together with a time.", field: "time" };
        const result = page.showTimes({ treatmentId, doctorId, date: day, time: at });
        return result.ok ? { ok: true, shown: at ? "The time is in the booking form. It is not booked yet." : "The free times are on the page." } : facts.refusal(result);
      });
    add("look_up_appointment", "read", "Read one appointment by its code and mobile number. Changes nothing.",
      { code: CODE, mobile: DETAILS.mobile }, ["code", "mobile"],
      async (args) => answer(page.explained(page.appointments.lookUp(toRequest(args, page)))));
    add("book_appointment", "irreversible", "Book a free time for a patient. The page asks the visitor to confirm first.",
      { treatment, doctor, date, time, ...DETAILS }, ["treatment", "doctor", "date", "time", "patient_name", "mobile"],
      async (args) => changed("book", page.book(toRequest(args, page))));
    add("cancel_appointment", "irreversible", "Cancel one appointment by its code and mobile number. The page asks the visitor to confirm first.",
      { code: CODE, mobile: DETAILS.mobile }, ["code", "mobile"],
      async (args) => changed("cancel", page.cancel(toRequest(args, page))));
  }
}

/** The runtime calls this when it loads the module named in agent-manifest.json. */
export async function registerActions(actions) {
  const page = await App.ready;
  if (!(page instanceof ClinicPage)) throw new Error("The clinic page did not load, so its actions are unavailable.");
  SiteActions.register(actions, page);
}
