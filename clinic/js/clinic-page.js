import { CLINIC } from "./clinic-data.js";
import { addDays } from "./clinic-clock.js";
import { Motion } from "./motion.js";
import { Text } from "./text.js";
import { ToothFigure } from "./tooth-figure.js";

const LANGUAGE_KEY = "dantokotha.language";

/**
 * Connects index.html to the appointment book.
 *
 * The public operations (findSlots, book, lookUp, cancel) each run one step and redraw the
 * page. The buttons and the clinic's agents (site-actions.js) call the same ones, so both follow
 * one set of rules. Moving focus stays in the button handlers.
 */
export class ClinicPage {
  constructor(doc, book, info, storage = null) {
    this.doc = doc;
    this.appointments = book;
    this.info = info;
    this.storage = storage;
    this.search = { treatmentId: info.treatments[0].id, date: null };
    this.draft = null;       // The slot being booked.
    this.booked = null;      // The booking just made.
    this.managed = null;     // The appointment shown under "My appointment".
    this.askingCancel = false;
    this.errors = { book: null, manage: null };
    let language = "en";
    try { language = storage?.getItem(LANGUAGE_KEY) || "en"; } catch { /* Storage is blocked. */ }
    this.text = new Text(language);
  }

  start() {
    this.byId("tooth").innerHTML = ToothFigure.svg();
    this.on("language", "click", () => this.setLanguage(this.text.language === "en" ? "bn" : "en"));
    this.on("day", "change", (event) => this.findSlots({ ...this.search, date: event.target.value || null }));
    this.on("book-form", "submit", (event) => { event.preventDefault(); this.submitBooking(); });
    this.on("book-back", "click", () => { this.draft = null; this.errors.book = null; this.render(); this.byId("day").focus(); });
    this.on("manage-form", "submit", (event) => {
      event.preventDefault();
      const result = this.lookUp(this.formValues("manage"));
      if (!result.ok) this.byId(`manage-${result.field}`).focus();
    });
    this.render();
    for (const id of ["flow", "treatment-list", "doctor-rows"]) Motion.playWhenSeen(this.byId(id));
  }

  // --- Operations ---------------------------------------------------------------

  setLanguage(language) {
    this.text = new Text(language);
    try { this.storage?.setItem(LANGUAGE_KEY, this.text.language); } catch { /* Storage is blocked. */ }
    this.render();
  }

  findSlots(search) {
    const result = this.appointments.findSlots(search);
    if (!result.ok) return this.explain(result);
    this.search = { treatmentId: search.treatmentId, date: search.date ?? null };
    this.draft = null;
    this.booked = null;
    this.errors.book = null;
    this.render();
    return result;
  }

  book(request) {
    const result = this.appointments.book(request);
    if (result.ok) {
      this.booked = result.booking;
      this.draft = null;
      this.errors.book = null;
      this.render();
      return result;
    }
    return this.explain(result);
  }

  lookUp(request) { return this.showManaged(this.appointments.lookUp(request)); }
  cancel(request) { return this.showManaged(this.appointments.cancel(request)); }

  /** Show the times for a treatment, and put one of them in the form when given. */
  showTimes({ treatmentId, date = null, doctorId = null, time = null }) {
    if (time !== null) {
      const free = this.appointments.checkSlot({ treatmentId, doctorId, date, time });
      if (!free.ok) return this.explain(free);
    }
    const result = this.findSlots({ treatmentId, date });
    if (result.ok && time !== null) this.holdSlot({ doctorId, date, time });
    return result;
  }

  /** The same checks book() and cancel() make, for the confirmation dialog. They change nothing. */
  checkBooking(request) { return this.explained(this.appointments.checkBooking(request)); }
  checkCancel(request) { return this.explained(this.appointments.checkCancel(request)); }
  explained(result) { return result.ok ? result : this.explain(result); }

  // --- Handlers' helpers ---------------------------------------------------------

  showManaged(result) {
    const answer = result.ok ? result : this.explain(result);
    if (result.ok || result.code !== "alreadyCancelled") this.managed = result.ok ? result.booking : null;
    if (result.ok && this.booked?.code === result.booking.code) this.booked = result.booking;
    this.askingCancel = false;
    this.errors.manage = result.ok ? null : answer;
    this.render();
    return answer;
  }

  /** Add the reason, in the page's language, to a refusal. */
  explain(refusal) { return { ...refusal, reason: this.text.get(`error.${refusal.code}`) }; }

  submitBooking() {
    if (!this.draft) return;
    const result = this.book({ ...this.draft, ...this.formValues("book") });
    if (result.ok) {
      this.byId("book-form").reset();
      this.byId("booked-title").focus();
      return;
    }
    this.errors.book = result;
    this.render();
    this.byId(["name", "phone"].includes(result.field) ? `book-${result.field}` : "book-back").focus();
  }

  formValues(form) { return Object.fromEntries(new FormData(this.byId(`${form}-form`))); }

  /** Put one free time in the booking form. Nothing is booked. */
  holdSlot(slot) {
    this.draft = { treatmentId: this.search.treatmentId, ...slot };
    this.booked = null;
    this.errors.book = null;
    this.render();
  }

  chooseSlot(slot) {
    this.holdSlot(slot);
    this.byId("booking-title").focus();
    this.byId("booking").scrollIntoView({ block: "nearest" });
  }

  // --- Drawing ---------------------------------------------------------------------

  render() {
    const { text } = this;
    this.doc.documentElement.lang = text.language;
    this.doc.title = text.get("title");
    for (const el of this.doc.querySelectorAll("[data-t]")) el.textContent = text.get(el.dataset.t);
    const toggle = this.byId("language");
    toggle.textContent = text.language === "en" ? "বাংলা" : "English";
    toggle.lang = text.language === "en" ? "bn" : "en";
    this.byId("urgent-text").textContent = text.of(this.info.urgent);
    this.byId("treatments-note").textContent = text.of(this.info.note);
    this.renderConcerns();
    this.renderSlots();
    this.renderBooking();
    this.renderTreatments();
    this.renderDoctors();
    this.renderManage();
    this.onRender?.();
  }

  renderConcerns() {
    const chosen = this.appointments.treatment(this.search.treatmentId);
    this.byId("tooth").dataset.figure = chosen.id;
    this.byId("tooth-name").textContent = this.text.of(chosen.name);
    this.byId("tooth-about").textContent = this.text.of(chosen.about);
    this.redraw("concerns", this.info.treatments.map((treatment) => {
      const button = this.button(this.text.of(treatment.concern), () => this.findSlots({ treatmentId: treatment.id, date: this.search.date }));
      button.dataset.key = treatment.id;
      button.setAttribute("aria-pressed", String(treatment.id === this.search.treatmentId));
      return button;
    }));
  }

  renderSlots() {
    const { text, appointments } = this;
    const { first, last } = appointments.bookingWindow();
    const treatment = appointments.treatment(this.search.treatmentId);
    const options = [new Option(text.get("anyDay"), "")];
    for (let day = first; day <= last; day = addDays(day, 1)) options.push(new Option(text.date(day), day));
    const picker = this.byId("day");
    picker.replaceChildren(...options);
    picker.value = this.search.date ?? "";

    const result = appointments.findSlots({ ...this.search, limit: 12 });
    const slots = result.ok ? result.slots : [];
    this.byId("slots-note").textContent = slots.length ? `${text.of(treatment.name)}: ${this.priceRange(treatment)}` : text.get("noSlots");
    this.byId("slots-status").textContent = slots.length ? text.get("slotsFound", { n: text.digits(slots.length) }) : text.get("noSlots");
    const days = new Map();
    for (const slot of slots) {
      if (!days.has(slot.date)) {
        const row = this.el("div", null, "day");
        row.append(this.el("h3", text.date(slot.date)), this.el("div", null, "times"));
        days.set(slot.date, row);
      }
      days.get(slot.date).lastChild.append(this.slotButton(slot));
    }
    this.redraw("slots", [...days.values()]);
    // Deal the times out only when they changed, not when the page redraws for another reason.
    const shown = JSON.stringify(this.search);
    if (this.dealt !== shown) Motion.play(this.byId("slots"));
    this.dealt = shown;
  }

  slotButton(slot) {
    const { text } = this;
    const doctor = text.of(this.appointments.doctor(slot.doctorId).name);
    const button = this.button("", () => this.chooseSlot(slot));
    button.dataset.key = `${slot.doctorId} ${slot.date} ${slot.time}`;
    button.className = "slot";
    button.setAttribute("aria-label", `${text.date(slot.date)}, ${text.time(slot.time)}, ${doctor}`);
    button.setAttribute("aria-pressed", String(Boolean(this.draft) && ["doctorId", "date", "time"].every((k) => this.draft[k] === slot[k])));
    button.append(this.el("strong", text.time(slot.time)), this.el("span", doctor));
    return button;
  }

  renderBooking() {
    const shown = this.booked || this.draft;
    this.byId("booking").hidden = !shown;
    this.byId("book-form").hidden = Boolean(this.booked);
    this.byId("booked").hidden = !this.booked;
    this.byId("slip").replaceChildren(...(shown ? this.slip(shown) : []));
    const printed = shown ? JSON.stringify(shown) : null;
    if (printed && this.printed !== printed) Motion.play(this.byId("slip"));
    this.printed = printed;
    this.renderErrors("book", ["name", "phone"]);
    const error = this.errors.book;
    this.byId("book-form-error").textContent = error && !["name", "phone"].includes(error.field) ? this.explain(error).reason : "";
  }

  /** The contents of an appointment slip, for a draft or a booking. */
  slip(item) {
    const { text } = this;
    const doctor = this.appointments.doctor(item.doctorId);
    const status = { booked: "slipBooked", cancelled: "slipCancelled" }[item.status] || "slipDraft";
    const head = this.el("div", null, "slip-head");
    head.append(this.el("span", text.get("slipHeading")), this.el("span", text.get(status), `status ${item.status || "draft"}`));
    const when = this.el("p", null, "slip-when");
    when.append(this.el("strong", text.time(item.time)), this.el("span", text.date(item.date, "long")));
    const facts = this.el("dl");
    const add = (key, value) => facts.append(this.el("dt", text.get(key)), this.el("dd", value));
    if (item.name) add("slipPatient", item.name);
    add("slipDoctor", `${text.of(doctor.name)}, ${text.of(doctor.role)}`);
    add("slipFor", text.of(this.appointments.treatment(item.treatmentId).name));
    add("slipFee", text.money(doctor.fee));
    const parts = [head, when, facts];
    if (item.code) {
      const code = this.el("p", null, "slip-code");
      code.append(this.el("span", text.get("slipCode")), this.el("strong", item.code));
      parts.push(code);
    }
    return parts;
  }

  renderTreatments() {
    const { text } = this;
    this.redraw("treatment-list", this.info.treatments.map((treatment) => {
      const row = this.el("article");
      const icon = this.el("div", null, "tooth-icon");
      icon.dataset.figure = treatment.id;
      icon.innerHTML = ToothFigure.svg();
      const about = this.el("div");
      about.append(this.el("h3", text.of(treatment.name)), this.el("p", text.of(treatment.about)));
      const cost = this.el("div", null, "cost");
      const visits = treatment.visits === 1 ? text.get("oneVisit") : text.get("manyVisits", { n: text.digits(treatment.visits) });
      cost.append(this.el("strong", this.priceRange(treatment)), this.priceBar(treatment), this.el("span", visits));
      const button = this.button(text.get("seeTimes"), () => {
        this.findSlots({ treatmentId: treatment.id, date: null });
        this.byId("main").scrollIntoView();
        this.byId("day").focus({ preventScroll: true });
      });
      button.className = "plain";
      button.dataset.key = `see ${treatment.id}`;
      button.setAttribute("aria-label", `${text.get("seeTimes")}: ${text.of(treatment.name)}`);
      row.append(icon, about, cost, button);
      return row;
    }));
  }

  /** Where this price sits between nothing and the dearest treatment. */
  priceBar({ priceMin, priceMax }) {
    const dearest = Math.max(...this.info.treatments.map((t) => t.priceMax));
    const bar = this.el("span", null, "price-bar");
    bar.setAttribute("aria-hidden", "true");
    const fill = this.el("i");
    fill.style.left = `${(priceMin / dearest) * 100}%`;
    fill.style.width = `${((priceMax - priceMin) / dearest) * 100}%`;
    bar.append(fill);
    return bar;
  }

  renderDoctors() {
    const { text } = this;
    // The working week starts on Saturday.
    const week = [6, 0, 1, 2, 3, 4, 5];
    this.byId("doctor-rows").replaceChildren(...CLINIC.doctors.map((doctor) => {
      const row = this.el("tr");
      const name = this.el("th");
      name.scope = "row";
      name.append(this.el("strong", text.of(doctor.name)), this.el("span", text.of(doctor.role)));
      const days = this.el("td");
      const strip = this.el("ul", null, "week");
      strip.append(...week.map((day) => {
        const works = doctor.days.includes(day);
        const cell = this.el("li", text.weekday(day), works ? "on" : "");
        if (!works) cell.append(this.el("span", ` ${text.get("weekOff")}`, "visually-hidden"));
        return cell;
      }));
      days.append(strip);
      row.append(name, days, this.el("td", `${text.time(doctor.from)} – ${text.time(doctor.to)}`), this.el("td", text.money(doctor.fee)));
      return row;
    }));
  }

  renderManage() {
    this.renderErrors("manage", ["code", "phone"]);
    const box = this.byId("manage-result");
    if (!this.managed) { box.replaceChildren(); return; }
    const slip = this.el("div", null, "slip");
    slip.append(...this.slip(this.managed));
    const parts = [slip];
    if (this.managed.status === "booked") {
      const buttons = this.el("div", null, "buttons");
      if (this.askingCancel) {
        parts.push(this.el("p", this.text.get("cancelAsk")));
        const yes = this.button(this.text.get("cancelYes"), () => {
          this.cancel(this.managed);
          this.byId("manage-code").focus();
        });
        yes.className = "danger";
        buttons.append(yes, this.askButton("cancelNo", false));
      } else buttons.append(this.askButton("cancelButton", true));
      parts.push(buttons);
    }
    box.replaceChildren(...parts);
  }

  askButton(key, asking) {
    const button = this.button(this.text.get(key), () => {
      this.askingCancel = asking;
      this.render();
      this.byId("manage-result").querySelector(".buttons button:last-child").focus();
    });
    button.className = "plain";
    return button;
  }

  renderErrors(form, fields) {
    const error = this.errors[form];
    for (const field of fields) {
      const wrong = error?.field === field;
      this.byId(`${form}-${field}-error`).textContent = wrong ? this.explain(error).reason : "";
      this.byId(`${form}-${field}`).setAttribute("aria-invalid", String(wrong));
    }
  }

  priceRange(treatment) { return this.text.money(treatment.priceMin, treatment.priceMax); }

  // --- Small helpers ------------------------------------------------------------------

  byId(id) { return this.doc.getElementById(id); }
  on(id, event, handler) { this.byId(id).addEventListener(event, handler); }

  /** Replace a list's children, keeping keyboard focus on the same item. */
  redraw(id, children) {
    const box = this.byId(id);
    const active = this.doc.activeElement;
    const key = box.contains(active) ? active.dataset.key : null;
    box.replaceChildren(...children);
    if (key) [...box.querySelectorAll("[data-key]")].find((el) => el.dataset.key === key)?.focus({ preventScroll: true });
  }

  el(tag, content = null, className = "") {
    const el = this.doc.createElement(tag);
    if (content !== null) el.textContent = content;
    if (className) el.className = className;
    return el;
  }

  button(label, onClick) {
    const button = this.el("button", label);
    button.type = "button";
    button.addEventListener("click", onClick);
    return button;
  }
}
