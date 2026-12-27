import { AREAS, CLINICS, SERVICES, WEEK } from "./directory-data.js";

const time = (value) => {
  const [hour, minute] = value.split(":").map(Number);
  return `${hour % 12 || 12}${minute ? `:${String(minute).padStart(2, "0")}` : ""} ${hour < 12 ? "am" : "pm"}`;
};

/** Searches the clinic list. The page, its agent and other sites' agents all use it. */
export class Directory {
  static HOME = "http://localhost:8081/";
  static search({ area = null, service = null, open_on = null, step_free = false } = {}) {
    return CLINICS.filter((clinic) => (!area || clinic.area === area)
      && (!service || clinic.services.includes(service))
      && (!open_on || clinic.days.includes(open_on))
      && (!step_free || clinic.stepFree));
  }

  static hours(clinic) { return `${time(clinic.from)} – ${time(clinic.to)}`; }

  /** "Every day", "Every day except Friday" or a list of days. */
  static days(clinic) {
    const closed = WEEK.filter((day) => !clinic.days.includes(day));
    const name = (day) => day[0].toUpperCase() + day.slice(1);
    if (!closed.length) return "Every day";
    return closed.length === 1 ? `Every day except ${name(closed[0])}` : WEEK.filter((day) => clinic.days.includes(day)).map(name).join(", ");
  }

  static facts(clinic) {
    return {
      name: clinic.name, area: AREAS[clinic.area], openDays: Directory.days(clinic), hours: Directory.hours(clinic),
      visitFee: `Tk ${clinic.fee.toLocaleString("en-IN")}`, stepFree: clinic.stepFree,
      services: clinic.services.map((id) => SERVICES[id]), website: clinic.site ?? "none",
    };
  }

  static FILTERS = {
    area: { type: "string", enum: Object.keys(AREAS), description: "The part of Dhaka." },
    service: { type: "string", enum: Object.keys(SERVICES), description: "The treatment needed." },
    open_on: { type: "string", enum: WEEK, description: "A day the clinic must be open." },
    step_free: { type: "boolean", description: "True for clinics you can enter without steps." },
  };

  /** The two reads. Extra fields, such as callerOrigins, are added to each one. */
  static reads(extra = {}) {
    const read = (name, description, properties, execute) => ({
      name, description, execute, effect: "read", ...extra,
      inputSchema: { type: "object", properties, required: [], additionalProperties: false },
    });
    return [
      read("get_directory_state", "Read the areas and services this directory covers, how many clinics it lists, and its links. Changes nothing.", {},
        async () => ({ clinics: CLINICS.length, note: "All clinics are made up for a demo.", areas: AREAS, services: SERVICES, links: { directory: Directory.HOME, dantokothaDental: CLINICS[0].site } })),
      read("search_clinics", "Find clinics by area, service, open day and step-free access. Leave a filter out to ignore it. Changes nothing.", Directory.FILTERS,
        async (filters) => ({ found: Directory.search(filters).length, clinics: Directory.search(filters).map(Directory.facts), directory: Directory.HOME })),
    ];
  }
}
