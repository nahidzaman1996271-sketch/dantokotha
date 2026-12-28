/**
 * Writes one line from the clinic's own records under a chat reply that was about a booking.
 *
 * A model can say "booked" when nothing was booked. This line never comes from the model, so
 * the visitor can always see what really changed. It also remembers the mobile numbers the
 * visitor typed, because a model can miscopy Bangla digits, and switches the page to Bangla when the
 * visitor writes Bangla, so no model request is spent on that.
 */
export class TurnRecord {
  static SCHEDULER = "dantokotha_scheduler";

  constructor(page, write) {
    this.page = page;
    this.write = write;
    this.typed = [];
    this.reset();
    page.visitorMobile = (given) => this.mobile(given);
    page.onAgentChange = (kind, booking) => this.changes.push({ kind, booking });
  }

  reset() { this.changes = []; this.attempted = false; }

  static mobilesIn(message) {
    const digits = message.replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6)).replace(/[\s-]/g, "");
    return digits.match(/01[3-9]\d{8}/g) ?? [];
  }

  /** The number to use for a booking: the one the visitor typed last, unless the agent's is also one they typed. */
  mobile(given) {
    const [copied] = TurnRecord.mobilesIn(String(given ?? ""));
    return this.typed.length && !this.typed.includes(copied) ? this.typed.at(-1) : given;
  }

  listen(trace) {
    trace.addEventListener("event", ({ detail }) => this.handle(detail));
    return this;
  }

  handle({ phase, kind, agent, input }) {
    if (kind === "run" && phase === "start") {
      const message = String(input ?? "");
      this.reset();
      const mobiles = TurnRecord.mobilesIn(message);
      this.typed.push(...mobiles);
      this.attempted = mobiles.length > 0;
      if (/[\u0985-\u09b9]/.test(message) && this.page.text.language !== "bn") this.page.setLanguage("bn");
    }
    if (kind === "agent" && phase === "start" && agent === TurnRecord.SCHEDULER) this.attempted = true;
    if (kind === "run" && phase === "end" && (this.attempted || this.changes.length)) this.write(this.lines());
  }

  lines() {
    const { text } = this.page;
    if (!this.changes.length) return [text.get("recordNothing")];
    return this.changes.map(({ kind, booking }) => text.get(kind === "book" ? "recordBooked" : "recordCancelled", {
      code: booking.code, when: `${text.date(booking.date, "long")}, ${text.time(booking.time)}`,
    }));
  }
}
