import { AREAS } from "./directory-data.js";

/**
 * A sketch of where the areas sit in Dhaka. Pressing one filters the list, like the Area menu.
 * Each square shows how many clinics match the other filters, so the map answers "where else?".
 */
export class AreaMap {
  /** Percent from the left and the top. Rough positions, not to scale. */
  static PLACES = { uttara: [60, 10], mirpur: [27, 32], banani: [70, 39], mohammadpur: [28, 55], dhanmondi: [46, 71], "old-dhaka": [66, 88] };
  static ROADS = [["uttara", "banani"], ["mirpur", "banani"], ["mirpur", "mohammadpur"], ["mohammadpur", "dhanmondi"], ["dhanmondi", "banani"], ["dhanmondi", "old-dhaka"], ["banani", "old-dhaka"]];

  constructor(doc, box, onChoose) {
    this.buttons = {};
    const lines = AreaMap.ROADS.map(([a, b]) => {
      const [[x1, y1], [x2, y2]] = [AreaMap.PLACES[a], AreaMap.PLACES[b]];
      return `<path pathLength="1" d="M${x1} ${y1}L${x2} ${y2}"/>`;
    }).join("");
    box.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>`;
    for (const [id, [left, top]] of Object.entries(AreaMap.PLACES)) {
      const button = doc.createElement("button");
      button.type = "button";
      button.style.left = `${left}%`;
      button.style.top = `${top}%`;
      button.append(doc.createElement("b"), doc.createElement("span"));
      button.lastChild.textContent = AREAS[id].en;
      button.addEventListener("click", () => onChoose(id));
      this.buttons[id] = button;
      box.append(button);
    }
  }

  show(counts, chosen) {
    for (const [id, button] of Object.entries(this.buttons)) {
      const count = counts[id] || 0;
      const number = button.firstChild;
      if (number.textContent !== String(count)) {
        number.textContent = count;
        number.getAnimations?.().forEach((animation) => { animation.cancel(); animation.play(); });
      }
      button.classList.toggle("none", !count);
      button.setAttribute("aria-pressed", String(id === chosen));
      button.setAttribute("aria-label", `${AREAS[id].en}, ${count} ${count === 1 ? "clinic" : "clinics"}`);
    }
  }
}
