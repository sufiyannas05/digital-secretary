/**
 * In-memory rate limiting for syllabus parse requests.
 * Allows a configurable number of parses per minute per user.
 *
 * Not shared across serverless instances; each instance has its own map.
 */

const WINDOW_MS = 60 * 1000; // 1 minute

interface WindowState {
  count: number;
  resetAt: number;
}

const store = new Map<string, WindowState>();

function getLimit(): number {
  const raw = process.env.RATE_LIMIT_PARSE_PER_MIN;
  if (raw == null || raw === "") return 5;
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return 5;
  return Math.floor(n);
}

export type RateLimitResult =
  | { ok: true }
  | { ok: false; retryAfter: number };

/**
 * Checks whether the user has not exceeded the parse rate limit.
 * Uses in-memory storage keyed by userId.
 *
 * @param userId - Unique identifier for the user (e.g. session.user.id or session.user.email)
 * @returns { ok: true } if allowed, or { ok: false, retryAfter } (seconds) if limited
 */
export async function checkRateLimit(userId: string): Promise<RateLimitResult> {
  const limit = getLimit();
  const now = Date.now();

  let state = store.get(userId);

  if (!state) {
    state = { count: 1, resetAt: now + WINDOW_MS };
    store.set(userId, state);
    return { ok: true };
  }

  if (now >= state.resetAt) {
    state = { count: 1, resetAt: now + WINDOW_MS };
    store.set(userId, state);
    return { ok: true };
  }

  state.count += 1;

  if (state.count <= limit) {
    return { ok: true };
  }

  const retryAfter = Math.ceil((state.resetAt - now) / 1000);
  return { ok: false, retryAfter };
}
