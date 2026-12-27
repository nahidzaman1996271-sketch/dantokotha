import { App } from "./js/app.js";
import { Directory } from "./js/directory.js";

/** The runtime calls this when it loads the module named in agent-manifest.json. */
export function registerActions(actions, page = App.page) {
  for (const read of Directory.reads()) actions.register(read);
  actions.register({
    name: "filter_list_on_page", effect: "write",
    description: "Filter the clinic list the visitor sees. A filter that is left out is cleared.",
    inputSchema: { type: "object", properties: Directory.FILTERS, required: [], additionalProperties: false },
    execute: async (filters) => ({ ok: true, clinicsShown: page.filter(filters) }),
  });
}
