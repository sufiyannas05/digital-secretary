const DEFAULT_MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export type SyllabusFileInput = {
  size: number;
  mimetype?: string;
  name?: string;
};

export type ValidateSyllabusResult =
  | { ok: true }
  | { ok: false; error: string };

export type ValidateSyllabusOptions = {
  maxBytes?: number;
};

/**
 * Validates a syllabus file for upload: PDF type and size limit.
 * Use this in the upload API route; optional client-side pre-check.
 */
export function validateSyllabusFile(
  file: SyllabusFileInput,
  options: ValidateSyllabusOptions = {}
): ValidateSyllabusResult {
  const maxBytes = options.maxBytes ?? DEFAULT_MAX_BYTES;

  if (file.size <= 0) {
    return { ok: false, error: "File is empty." };
  }

  if (file.size > maxBytes) {
    const maxMb = Math.round(maxBytes / (1024 * 1024));
    return { ok: false, error: `File too large. Maximum size is ${maxMb} MB.` };
  }

  const mime = (file.mimetype ?? "").toLowerCase();
  const name = (file.name ?? "").toLowerCase();
  const isPdf =
    mime === "application/pdf" || name.endsWith(".pdf");

  if (!isPdf) {
    return { ok: false, error: "Only PDF files are allowed." };
  }

  return { ok: true };
}
