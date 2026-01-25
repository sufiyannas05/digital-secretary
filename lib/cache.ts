/**
 * In-memory cache for PDF extraction results, keyed by SHA-256 hash of the PDF buffer.
 * Reduces duplicate extraction when the same PDF is parsed multiple times.
 *
 * Not shared across serverless instances. Optional TTL to avoid unbounded growth.
 */

import type { PdfExtractResult } from "@/lib/pdf/types";

interface CacheEntry {
  value: PdfExtractResult;
  expiresAt: number | null;
}

const store = new Map<string, CacheEntry>();

function getTtlSeconds(): number | null {
  const raw = process.env.CACHE_EXTRACT_TTL_SEC;
  if (raw == null || raw === "") return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.floor(n);
}

/**
 * Looks up a cached extraction result by content hash.
 *
 * @param hash - SHA-256 hex digest of the PDF buffer
 * @returns The cached result, or null if miss or expired
 */
export async function getCachedExtract(
  hash: string
): Promise<PdfExtractResult | null> {
  const entry = store.get(hash);
  if (!entry) return null;

  if (entry.expiresAt != null && Date.now() >= entry.expiresAt) {
    store.delete(hash);
    return null;
  }

  return entry.value;
}

/**
 * Stores an extraction result in the cache.
 *
 * @param hash - SHA-256 hex digest of the PDF buffer
 * @param result - Result from extractTextFromPdf
 * @param ttlSeconds - Optional override; if omitted, uses CACHE_EXTRACT_TTL_SEC (or no TTL)
 */
export async function setCachedExtract(
  hash: string,
  result: PdfExtractResult,
  ttlSeconds?: number
): Promise<void> {
  const ttl = ttlSeconds ?? getTtlSeconds();
  const expiresAt =
    ttl != null ? Date.now() + ttl * 1000 : null;

  store.set(hash, { value: result, expiresAt });
}
