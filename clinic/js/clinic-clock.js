/** Dates and times at the clinic. Dhaka is always UTC+6, whatever the visitor's own time zone. */
const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export const minutesOf = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
export const timeOf = (minutes) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

/** Return the clinic's date as "YYYY-MM-DD" and minutes since midnight. */
export function clinicNow(ms = Date.now()) {
  const iso = new Date(ms + DHAKA_OFFSET_MS).toISOString();
  return { date: iso.slice(0, 10), minutes: minutesOf(iso.slice(11, 16)) };
}

export function addDays(date, days) {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

export const weekdayOf = (date) => new Date(`${date}T00:00:00Z`).getUTCDay();

/** True only for a real calendar date, so "2027-02-30" is refused. */
export function isDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const ms = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === value;
}
