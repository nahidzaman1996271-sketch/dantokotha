// What other agent sites may read here: the public list, for every site.
import { Directory } from "../js/directory.js";

export function registerActions(actions) {
  for (const read of Directory.reads({ availability: "bridge", callerOrigins: ["*"] })) actions.register(read);
}
