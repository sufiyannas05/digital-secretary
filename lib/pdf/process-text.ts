/**
 * Normalizes and cleans extracted text (native or OCR).
 * Collapses whitespace, trims, and applies Unicode normalization.
 */
export function processText(raw: string): string {
  if (!raw || typeof raw !== "string") return "";

  return raw
    .normalize("NFKC")
    .replace(/\r\n|\r/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n /g, "\n")
    .replace(/ \n/g, "\n")
    .trim();
}
