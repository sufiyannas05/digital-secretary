import { createWorker } from "tesseract.js";

export interface OcrOptions {
  lang?: string;
}

/**
 * Runs OCR on a single image buffer (e.g. PNG from a PDF page).
 * Returns extracted text or empty string on failure.
 */
export async function ocrImage(
  imageBuffer: Buffer,
  options: OcrOptions = {}
): Promise<string> {
  const { lang = "eng" } = options;
  const worker = await createWorker(lang);

  try {
    const {
      data: { text },
    } = await worker.recognize(imageBuffer);
    return text ?? "";
  } finally {
    await worker.terminate();
  }
}

/**
 * Runs OCR on multiple image buffers (e.g. one per PDF page) and concatenates
 * the results with newlines between pages. Uses a single worker for all pages.
 */
export async function ocrImages(
  buffers: Buffer[],
  options: OcrOptions = {}
): Promise<string> {
  const { lang = "eng" } = options;
  if (buffers.length === 0) return "";

  const worker = await createWorker(lang);
  const parts: string[] = [];

  try {
    for (const buf of buffers) {
      const {
        data: { text },
      } = await worker.recognize(buf);
      parts.push(text ?? "");
    }
    return parts.join("\n\n");
  } finally {
    await worker.terminate();
  }
}
