import { AreaMap } from "./area-map.js";
import { AREAS, SERVICES, WEEK } from "./directory-data.js";
import { Directory } from "./directory.js";


/** Draws the list and keeps it in step with the four filters. */
export class DirectoryPage {
  constructor(doc) {
    this.doc = doc;
    this.form = doc.getElementById("filters");
    this.fill("area", Object.entries(AREAS).map(([id, name]) => [id, name.en]));
    this.fill("service", Object.entries(SERVICES).map(([id, name]) => [id, name.en]));
    this.fill("open_on", WEEK.map((day) => [day, day[0].toUpperCase() + day.slice(1)]));
    this.map = new AreaMap(doc, doc.getElementById("map"), (id) => {
      const menu = this.form.elements.area;
      menu.value = menu.value === id ? "" : id;
      this.change();
    });
    this.form.addEventListener("input", () => this.change());
    this.form.addEventListener("reset", () => setTimeout(() => this.change()));
    this.render();
  }

  fill(name, options) { this.form.elements[name].append(...options.map(([value, label]) => new Option(label, value))); }

  filters() {
    const { area, service, open_on, step_free } = this.form.elements;
    return { area: area.value || null, service: service.value || null, open_on: open_on.value || null, step_free: step_free.checked };
  }

  /** Redraw after a filter changed. Rows that stay slide to their new place where the browser can do it. */
  change() {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (this.doc.startViewTransition && !still) this.doc.startViewTransition(() => this.render());
    else this.render();
  }

  render() {
    const filters = this.filters();
    const found = Directory.search(filters);
    const counts = {};
    for (const { area } of Directory.search({ ...filters, area: null })) counts[area] = (counts[area] || 0) + 1;
    this.map.show(counts, filters.area);
    this.doc.getElementById("count").textContent = found.length ? `${found.length} ${found.length === 1 ? "clinic" : "clinics"}` : "No clinic matches all of these. Clear one filter.";
    this.doc.getElementById("clinics").replaceChildren(...found.map((clinic) => this.row(clinic)));
    return found.length;
  }

  row(clinic) {
    const row = this.el("li");
    row.style.viewTransitionName = `clinic-${clinic.id}`;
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
    when.append(this.el("p", Directory.hours(clinic)), this.hoursBar(clinic), this.el("p", Directory.days(clinic)));
    row.append(place, when, this.el("p", `Tk ${clinic.fee.toLocaleString("en-IN")} visit fee`));
    return row;
  }

  /** Opening hours on a line from 8 am to 11 pm, so clinics compare at a glance. */
  hoursBar({ from, to }) {
    const at = (time) => { const [hour, minute] = time.split(":").map(Number); return ((hour + minute / 60 - 8) / 15) * 100; };
    const bar = this.el("div");
    bar.className = "hours-bar";
    bar.setAttribute("aria-hidden", "true");
    const open = this.el("i");
    open.style.left = `${at(from)}%`;
    open.style.width = `${at(to) - at(from)}%`;
    bar.append(open);
    return bar;
  }

  el(tag, text = null) {
    const el = this.doc.createElement(tag);
    if (text !== null) el.textContent = text;
    return el;
  }
}
