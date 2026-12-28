// Mounts the assistant in index.html. Adapted from the agentify-website skill's site.js
// template (Apache-2.0, cognizant-ai-labs/agentic-web).
import { App } from "./js/app.js";
import { SiteActions } from "./site-actions.js";
import { TurnRecord } from "./turn-record.js";
import { ConsentPack } from "./consent-pack/consent-pack.js";

export class AssistantMount {
  static engine = null;
  static pack = null;
  static state = "askFailed";

  static async start() {
    const page = await App.ready;
    const base = new URL("./", import.meta.url).href;
    try {
      const { boot } = await import("./runtime/index.js");
      const { engine } = await boot("#agent-app", {
        originUrl: base,
        sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", base).href,
      });
      AssistantMount.engine = engine;
      AssistantMount.pack = new ConsentPack({
        language: () => page.text.language,
        chat: () => document.querySelector("#ns-msgs"),
      }).install(engine);
      new TurnRecord(page, AssistantMount.writeRecord).listen(engine.trace);
      const runtimeReview = engine.onActionConfirm;
      engine.onActionConfirm = (items) => AssistantMount.review(items, page, AssistantMount.pack, runtimeReview, location.origin);
      const needsKey = !engine.mockLLM && !engine.publisherFundedLLM && (!engine.byokKey || engine.byokKey === "demo");
      AssistantMount.state = needsKey ? "askNeedsKey" : "askConnected";
    } catch (error) {
      console.error("Assistant startup failed", error);
    }
    // The page redraws when its language changes. Keep the assistant's own lines in step.
    page.onRender = () => AssistantMount.describe(page);
    AssistantMount.describe(page);
  }

  /** Add the clinic's own lines under the reply, once the runtime has drawn it. */
  static writeRecord(lines) {
    if (document.querySelector(".ns-inputbar")?.dataset.turnActive === "true") {
      setTimeout(() => AssistantMount.writeRecord(lines), 100);
      return;
    }
    const chat = document.querySelector("#ns-msgs");
    for (const line of lines) {
      const note = document.createElement("p");
      note.className = "clinic-record";
      note.textContent = line;
      chat.append(note);
    }
    chat.scrollTop = chat.scrollHeight;
  }

  static describe(page) {
    document.querySelector("#assistant-status").textContent = page.text.get(AssistantMount.state);
    const first = document.querySelector("#ns-msgs .ns-msg.bot");
    // The runtime names the model in the network file here. The relay always uses Gemini.
    const inUse = document.querySelector("#ns-in-use");
    if (inUse && AssistantMount.engine?.publisherFundedLLM) inUse.textContent = page.text.get("aiInUse");
    if (first && AssistantMount.state === "askConnected") first.textContent = page.text.get("askGreeting");
  }

  /**
   * Ask before a booking or a cancellation. The clinic's own check runs first, so the
   * visitor is never asked about something the clinic would refuse.
   */
  static async review(items, page, pack, runtimeReview, origin) {
    const own = items.filter((item) => item.origin === origin && SiteActions.CONFIRMED.includes(item.action));
    if (!own.length) return runtimeReview(items);
    if (items.length > 1) throw new Error("Nothing ran. A booking or a cancellation needs its own confirmation, so do one at a time.");
    const content = AssistantMount.dialog(items[0], page);
    if (content.refusal) throw new Error(content.refusal);
    return pack.confirmAction(content);
  }

  /** What the dialog says, taken from the clinic's records and not from the agent's words. */
  static dialog(item, page) {
    const { text } = page;
    const cancelling = item.action === "cancel_appointment";
    const request = SiteActions.toRequest(item.arguments, page);
    const checked = cancelling ? page.checkCancel(request) : page.checkBooking(request);
    if (!checked.ok) return { refusal: checked.reason };
    const { booking } = checked;
    const doctor = page.appointments.doctor(booking.doctorId);
    const details = {
      [text.get("when")]: `${text.date(booking.date, "long")}, ${text.time(booking.time)}`,
      [text.get("slipDoctor")]: text.of(doctor.name),
      [text.get("slipFor")]: text.of(page.appointments.treatment(booking.treatmentId).name),
      [text.get("slipPatient")]: booking.name,
      [text.get("slipPhone")]: text.digits(booking.phone),
      [text.get("slipFee")]: text.money(doctor.fee),
    };
    if (cancelling) details[text.get("slipCode")] = booking.code;
    return {
      title: text.get(cancelling ? "cancelAskTitle" : "bookAskTitle"),
      sentence: text.get(cancelling ? "cancelAskText" : "bookAskText"),
      confirm: text.get(cancelling ? "cancelYes" : "bookButton"),
      decline: text.get(cancelling ? "cancelNo" : "bookAskNo"),
      details,
      exact: `${item.action} on ${item.origin} (${item.effect})\n${JSON.stringify({ ...item.arguments, mobile: request.phone }, null, 2)}`,
    };
  }
}

// Node tests import this file for the dialog. Only a browser starts the assistant.
if (typeof window !== "undefined") await AssistantMount.start();
