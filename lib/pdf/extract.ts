import { Readable } from "node:stream";
import { PDFParse } from "pdf-parse";
import { processText } from "./process-text";
import { ocrImages } from "./ocr";
import type { PdfExtractResult, PdfExtractOptions } from "./types";

const DEFAULT_MIN_CHARS_PER_PAGE = 30;
const DEFAULT_OCR_SCALE = 2;
const DEFAULT_OCR_LANG = "eng";

/**
 * Consumes a Node.js Readable stream and returns a Buffer.
 */
async function streamToBuffer(stream: Readable): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as ArrayBufferView));
  }
  return Buffer.concat(chunks);
}

function isReadableStream(
  input: Buffer | Readable
): input is Readable {
  return (
    typeof input === "object" &&
    input !== null &&
    "readable" in input &&
    typeof (input as Readable).readable === "boolean"
  );
}

/**
 * Checks whether the extracted text suggests the PDF has selectable text
 * (vs. scanned/image-only). Uses a simple chars-per-page heuristic.
 */
function hasSelectableText(
  text: string,
  pages: number,
  minCharsPerPage: number
): boolean {
  if (pages < 1) return false;
  const trimmed = text.trim();
  if (!trimmed) return false;
  const charsPerPage = trimmed.length / pages;
  return charsPerPage >= minCharsPerPage;
}

/**
 * Extracts text from a PDF buffer or readable stream.
 * - If the file has selectable text: extracts natively and processes it.
 * - Otherwise: renders each page to an image, runs OCR (Tesseract), then
 *   processes the combined text.
 *
 * Use this from API routes or server-side code only. Do not import in
 * client components.
 *
 * @param input - PDF as Buffer or Node.js Readable stream
 * @param options - Optional extraction settings
 * @returns Extracted text, method used (native vs OCR), and page count
 */
export async function extractTextFromPdf(
  input: Buffer | Readable,
  options: PdfExtractOptions = {}
): Promise<PdfExtractResult> {
  const buffer = isReadableStream(input) ? await streamToBuffer(input) : input;

  const minCharsPerPage =
    options.minCharsPerPage ?? DEFAULT_MIN_CHARS_PER_PAGE;
  const ocrScale = options.ocrScale ?? DEFAULT_OCR_SCALE;
  const ocrLang = options.ocrLang ?? DEFAULT_OCR_LANG;

  const parser = new PDFParse({ data: buffer });

  try {
    const textResult = await parser.getText();
    const text = textResult.text ?? "";
    const pages = Math.max(1, (textResult as { total?: number }).total ?? 1);

    if (hasSelectableText(text, pages, minCharsPerPage)) {
      return {
        text: processText(text),
        method: "native",
        pages,
      };
    }

    const screenshotResult = await parser.getScreenshot({
      scale: ocrScale,
      imageDataUrl: false,
      imageBuffer: true,
    });

    const pageBuffers: Buffer[] = (screenshotResult.pages ?? []).map(
      (p: { data?: Buffer | Uint8Array }) => {
        const d = p.data;
        return Buffer.isBuffer(d) ? d : Buffer.from(d ?? []);
      }
    );

    if (pageBuffers.length === 0) {
      return {
        text: processText(text),
        method: "native",
        pages,
      };
    }

    const ocrText = await ocrImages(pageBuffers, { lang: ocrLang });
    return {
      text: processText(ocrText),
      method: "ocr",
      pages: pageBuffers.length,
    };
  } finally {
    await parser.destroy();
  }
}
