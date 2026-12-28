import { Directory } from "./js/directory.js";

/**
 * The runtime calls this when it loads the module named in agent-manifest.json. The guide only
 * reads: an action that changes this page would make another site open a window here.
 */
export function registerActions(actions) {
  for (const read of Directory.reads()) actions.register(read);
}
