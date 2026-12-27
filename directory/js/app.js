import { DirectoryPage } from "./directory-page.js";

/** Holds the one page object, for the filters and for the agent's actions. */
export class App {
  static page = typeof document === "undefined" ? null : new DirectoryPage(document);
}
