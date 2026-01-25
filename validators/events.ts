/**
 * Validation for SyllabusEvent date and time fields.
 * Use to filter or normalize events before returning from the parse API.
 */

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_HHMM_RE = /^\d{1,2}:\d{2}(?::\d{2})?$/;

/**
 * Validates an ISO date string YYYY-MM-DD. Does not check calendrical validity.
 */
export function isValidDate(value: string | undefined | null): boolean {
  if (value == null || typeof value !== "string") return false;
  const t = value.trim();
  if (!DATE_RE.test(t)) return false;
  const [y, m, d] = t.split("-").map(Number);
  return Number.isFinite(y) && Number.isFinite(m) && Number.isFinite(d) && m >= 1 && m <= 12 && d >= 1 && d <= 31;
}

/**
 * Validates an optional time string HH:mm or HH:mm:ss.
 */
export function isValidTime(value: string | undefined | null): boolean {
  if (value == null || value === "") return true;
  if (typeof value !== "string") return false;
  const t = value.trim();
  if (!TIME_HHMM_RE.test(t)) return false;
  const [h, m, s] = t.split(":").map(Number);
  if (h < 0 || h > 23 || m < 0 || m > 59) return false;
  if (s !== undefined && (Number.isNaN(s) || s < 0 || s > 59)) return false;
  return true;
}
