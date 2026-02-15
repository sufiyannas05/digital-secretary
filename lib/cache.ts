import { createHash } from "node:crypto";

interface CacheEntry<T> {
  value: T;
  timestamp: number;
}

// In-memory cache (for development; use Redis/KV in production)
const cache = new Map<string, CacheEntry<any>>();

const DEFAULT_TTL_MS = 60 * 60 * 1000; // 1 hour

/**
 * Generates a hash key from a buffer (e.g., PDF content)
 */
export function hashBuffer(buffer: Buffer): string {
  return createHash("sha256").update(buffer).digest("hex");
}

/**
 * Gets a cached value by key
 */
export function getCache<T>(key: string): T | null {
  const entry = cache.get(key);
  if (!entry) return null;

  const age = Date.now() - entry.timestamp;
  if (age > DEFAULT_TTL_MS) {
    cache.delete(key);
    return null;
  }

  return entry.value as T;
}

/**
 * Sets a cached value by key
 */
export function setCache<T>(key: string, value: T): void {
  cache.set(key, {
    value,
    timestamp: Date.now(),
  });
}

/**
 * Checks if a key exists in cache (and is not expired)
 */
export function hasCache(key: string): boolean {
  return getCache(key) !== null;
}
