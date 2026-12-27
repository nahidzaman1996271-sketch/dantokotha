/** Cleans what patients type, in Bangla or English digits. */
export function toLatinDigits(value) {
  return String(value ?? "").replace(/[০-৯]/g, (digit) => String(digit.charCodeAt(0) - 0x09e6));
}

/** Turn any common way of writing a Bangladeshi mobile number into 01XXXXXXXXX, or null. */
export function cleanPhone(value) {
  const digits = toLatinDigits(value).replace(/[\s()-]/g, "").replace(/^(\+|00)?880?(?=1)/, "0");
  return /^01[3-9]\d{8}$/.test(digits) ? digits : null;
}

/** Collapse spaces. Return null when the name is too short or too long to be one. */
export function cleanName(value) {
  const name = String(value ?? "").trim().replace(/\s+/g, " ");
  return name.length >= 2 && name.length <= 60 ? name : null;
}
