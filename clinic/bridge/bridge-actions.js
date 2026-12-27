// What other agent sites may read here. The runtime loads this file in a hidden frame on
// the clinic's own origin when a visitor on another site allows a message to the clinic.
import { AppointmentBook } from "../js/appointment-book.js";
import { ClinicFacts } from "../js/clinic-facts.js";

/**
 * Shares the three public reads with every site. They return only what the public page
 * shows. Booking, cancelling and looking up an appointment are never shared.
 */
export async function registerActions(actions) {
  const response = await fetch(new URL("../data/treatments.json", import.meta.url));
  if (!response.ok) throw new Error(`treatments.json answered ${response.status}`);
  const info = await response.json();
  // A fresh book with no storage: nothing one visitor did here can reach another site.
  const facts = new ClinicFacts(info, new AppointmentBook({ treatments: info.treatments }));
  for (const read of facts.reads({ availability: "bridge", callerOrigins: ["*"] })) actions.register(read);
}
