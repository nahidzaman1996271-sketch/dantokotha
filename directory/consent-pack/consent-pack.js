import { say } from "./words.js";

/**
 * Asks a visitor's permission in their own language, on any Agentic Web site.
 *
 * It uses the browser runtime's own hooks, so no runtime file changes:
 *   engine.onConsent        before a message goes to another site
 *   engine.onActionConfirm  before an action that can't be undone (call confirmAction there)
 *
 * The runtime's card is in English and shows the first 140 characters of a message. This
 * card shows the whole message, because the other site gets the whole message.
 */
export class ConsentPack {
  /**
   * @param {object} options
   * @param {() => string} options.language The page's language now, such as "bn".
   * @param {() => Element} options.chat The element that holds the chat messages.
   */
  constructor({ language, chat, doc = globalThis.document }) {
    this.language = language;
    this.chat = chat;
    this.doc = doc;
  }

  /** Take over the partner question. Returns this, so a site can keep it for confirmAction. */
  install(engine) {
    engine.onConsent = (info) => this.askPartner(info);
    return this;
  }

  /** Show the partner card. Resolves with "allow", "always" or "decline". */
  askPartner(info) {
    const language = this.language();
    const partner = info.peerLabel;
    const t = (key, values) => say(language, key, { partner, ...values });
    const card = this.el("div", null, "ns-msg bot consent-card");
    card.lang = language;
    card.setAttribute("role", "group");
    const title = this.el("p", t("partnerTitle"), "consent-title");
    card.setAttribute("aria-label", title.textContent);
    card.append(title, this.el("p", t("partnerSite", { origin: info.peerOrigin }), "consent-quiet"));
    if (info.requestText) {
      const message = this.el("blockquote", info.requestText);
      message.setAttribute("aria-label", t("partnerMessage"));
      card.append(message);
    }
    card.append(this.el("p", t("partnerNote"), "consent-quiet"));
    if (info.est?.totalTokens) card.append(this.el("p", t("cost", { tokens: info.est.totalTokens.toLocaleString(language === "bn" ? "bn-BD" : "en") }), "consent-quiet"));

    return new Promise((resolve) => {
      const buttons = this.el("div", null, "consent-actions");
      for (const answer of ["allow", "decline", "always"]) {
        const button = this.el("button", t(answer), `consent-${answer}`);
        button.type = "button";
        button.addEventListener("click", () => {
          buttons.replaceWith(this.el("p", t(answer === "decline" ? "declined" : "sent"), "consent-done"));
          resolve(answer);
        }, { once: true });
        buttons.append(button);
      }
      card.append(buttons);
      const chat = this.chat();
      chat.append(card);
      chat.scrollTop = chat.scrollHeight;
      this.focusQuietly(title);
    });
  }

  /**
   * Ask before an action that can't be undone. The site gives its own words and details.
   * Resolves with true only when the visitor presses the confirm button.
   */
  confirmAction({ title, sentence, confirm, decline, details = {}, exact }) {
    const language = this.language();
    const dialog = this.el("dialog", null, "consent-dialog");
    dialog.lang = language;
    const heading = this.el("h2", title);
    // Start on the heading, so a stray Enter confirms nothing.
    heading.tabIndex = -1;
    heading.autofocus = true;
    dialog.setAttribute("aria-label", title);
    const list = this.el("dl");
    for (const [label, value] of Object.entries(details)) list.append(this.el("dt", label), this.el("dd", value));
    const technical = this.el("details");
    technical.append(this.el("summary", say(language, "technical")), this.el("pre", exact));
    const buttons = this.el("div", null, "consent-actions");
    for (const [answer, label] of [["confirm", confirm], ["decline", decline]]) {
      const button = this.el("button", label, answer === "decline" ? "consent-decline" : "consent-allow");
      button.type = "button";
      button.addEventListener("click", () => dialog.close(answer));
      buttons.append(button);
    }
    dialog.append(heading, this.el("p", sentence), list, technical, buttons);
    this.doc.body.append(dialog);
    return new Promise((resolve) => {
      // Escape closes the dialog without an answer, which counts as no.
      dialog.addEventListener("close", () => { dialog.remove(); resolve(dialog.returnValue === "confirm"); });
      dialog.showModal();
    });
  }

  /** Move focus to the question, but never away from a form the visitor is filling in. */
  focusQuietly(title) {
    const active = this.doc.activeElement;
    if (active && active !== this.doc.body && !active.closest("#agent-app")) return;
    title.tabIndex = -1;
    title.focus();
  }

  el(tag, text = null, className = "") {
    const el = this.doc.createElement(tag);
    if (text !== null) el.textContent = text;
    if (className) el.className = className;
    return el;
  }
}
