import { AREAS, SERVICES, WEEK } from "./directory-data.js";
import { Directory } from "./directory.js";

const FIELDS = ["area", "service", "open_on", "step_free"];

/** Draws the list and keeps it in step with the four filters. */
export class DirectoryPage {
  constructor(doc) {
    this.doc = doc;
    this.form = doc.getElementById("filters");
    this.fill("area", Object.entries(AREAS).map(([id, name]) => [id, name.en]));
    this.fill("service", Object.entries(SERVICES).map(([id, name]) => [id, name.en]));
    this.fill("open_on", WEEK.map((day) => [day, day[0].toUpperCase() + day.slice(1)]));
    this.form.addEventListener("input", () => this.render());
    this.form.addEventListener("reset", () => setTimeout(() => this.render()));
    this.render();
  }

  fill(name, options) { this.form.elements[name].append(...options.map(([value, label]) => new Option(label, value))); }

  filters() {
    const { area, service, open_on, step_free } = this.form.elements;
    return { area: area.value || null, service: service.value || null, open_on: open_on.value || null, step_free: step_free.checked };
  }

  /** Set all four filters. One that is left out is cleared. */
  filter(filters) {
    for (const name of FIELDS) {
      if (name === "step_free") this.form.elements[name].checked = Boolean(filters[name]);
      else this.form.elements[name].value = filters[name] ?? "";
    }
    return this.render();
  }

  render() {
    const found = Directory.search(this.filters());
    this.doc.getElementById("count").textContent = found.length ? `${found.length} ${found.length === 1 ? "clinic" : "clinics"}` : "No clinic matches all of these. Clear one filter.";
    this.doc.getElementById("clinics").replaceChildren(...found.map((clinic) => this.row(clinic)));
    return found.length;
  }

  row(clinic) {
    const row = this.el("li");
    const heading = this.el("h2", clinic.name.en);
    const bangla = this.el("span", clinic.name.bn);
    bangla.lang = "bn";
    heading.append(" ", bangla);
    const place = this.el("div");
    place.append(heading, this.el("p", `${AREAS[clinic.area].en}. ${clinic.stepFree ? "Step-free entrance" : "Steps at the entrance"}.`), this.el("p", clinic.services.map((id) => SERVICES[id].en).join(", ")));
    if (clinic.site) {
      const link = this.el("a", `Visit ${clinic.name.en}`);
      link.href = clinic.site;
      place.append(link);
    }
    const when = this.el("div");
    when.append(this.el("p", Directory.hours(clinic)), this.el("p", Directory.days(clinic)));
    row.append(place, when, this.el("p", `Tk ${clinic.fee.toLocaleString("en-IN")} visit fee`));
    return row;
  }

  el(tag, text = null) {
    const el = this.doc.createElement(tag);
    if (text !== null) el.textContent = text;
    return el;
  }
}
