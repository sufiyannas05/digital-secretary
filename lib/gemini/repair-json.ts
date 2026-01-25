/**
 * Tries to parse JSON and applies simple repairs on failure (trailing commas,
 * truncation at last }). Used when Gemini returns slightly malformed JSON.
 */

function tryParse(s: string): unknown {
  return JSON.parse(s);
}

function removeTrailingCommas(s: string): string {
  return s
    .replace(/,(\s*[}\]])/g, "$1")
    .replace(/,(\s*)$/g, "$1");
}

/**
 * Parse JSON with simple repair attempts. On failure, throws.
 *
 * @param raw - String that should be JSON (e.g. {"events":[]})
 * @returns Parsed value (object/array)
 * @throws If parsing fails after repairs
 */
export function repairJson(raw: string): unknown {
  let s = raw.trim();
  if (!s) throw new Error("Empty JSON string.");

  try {
    return tryParse(s);
  } catch {
    // ignore
  }

  s = removeTrailingCommas(s);
  try {
    return tryParse(s);
  } catch {
    // ignore
  }

  // Truncate at the last } that might close the root object
  const last = s.lastIndexOf("}");
  if (last >= 0) {
    const candidate = s.slice(0, last + 1);
    try {
      return tryParse(candidate);
    } catch {
      // ignore
    }
  }

  throw new Error("Could not parse Gemini JSON response.");
}
