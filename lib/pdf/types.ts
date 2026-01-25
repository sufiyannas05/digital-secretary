export type PdfExtractMethod = "native" | "ocr";

export interface PdfExtractResult {
  /** Extracted and processed text from the PDF. */
  text: string;
  /** Whether text came from native extraction or OCR. */
  method: PdfExtractMethod;
  /** Number of pages in the document. */
  pages: number;
}

export interface PdfExtractOptions {
  /**
   * Minimum characters per page (on average) to consider the PDF as having
   * selectable text. Below this, OCR is used. Default: 30.
   */
  minCharsPerPage?: number;
  /**
   * Scale factor for rendering pages to images when using OCR. Higher = better
   * quality but slower. Default: 2.
   */
  ocrScale?: number;
  /**
   * Tesseract.js language(s). Default: "eng".
   */
  ocrLang?: string;
}
