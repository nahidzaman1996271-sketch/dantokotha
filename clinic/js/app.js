import { AppointmentBook } from "./appointment-book.js";
import { ClinicPage } from "./clinic-page.js";
import { Text } from "./text.js";

function browserStorage() {
  try { return window.localStorage; } catch { return null; }
}

/** Starts the page. The clinic's agents reach the same page object through App.ready. */
export class App {
  static page = null;

  static async start() {
    try {
      const response = await fetch(new URL("../data/treatments.json", import.meta.url));
      if (!response.ok) throw new Error(`treatments.json answered ${response.status}`);
      const info = await response.json();
      const storage = browserStorage();
      App.page = new ClinicPage(document, new AppointmentBook({ treatments: info.treatments, storage }), info, storage);
      App.page.start();
      return App.page;
    } catch (error) {
      console.error(error);
      document.getElementById("slots-note").textContent = `${new Text("en").get("loadFailed")} ${new Text("bn").get("loadFailed")}`;
      return null;
    }
  }
}

// Tests import this file in Node, where there is no page to start.
App.ready = typeof document === "undefined" ? Promise.resolve(null) : App.start();
