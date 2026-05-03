/**
 * In-Memory Rate Limiter
 *
 * Simple sliding-window rate limiter for auth and API routes.
 * Uses in-memory store — works for single-server deployments.
 * Upgrade to Redis when scaling horizontally.
 *
 * Usage:
 *   const limiter = createRateLimiter({ maxAttempts: 5, windowMs: 60_000 });
 *   const { allowed, retryAfterMs } = limiter.check(identifier);
 */

interface RateLimiterOptions {
  /** Maximum attempts allowed within the window */
  maxAttempts: number;
  /** Time window in milliseconds */
  windowMs: number;
}

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterMs: number;
}

interface RateLimitEntry {
  attempts: number[];
}

export function createRateLimiter(options: RateLimiterOptions) {
  const { maxAttempts, windowMs } = options;
  const store = new Map<string, RateLimitEntry>();

  // Clean up stale entries every 60 seconds to prevent memory leaks
  const cleanupInterval = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of store.entries()) {
      const validAttempts = entry.attempts.filter(
        (timestamp) => now - timestamp < windowMs
      );
      if (validAttempts.length === 0) {
        store.delete(key);
      } else {
        entry.attempts = validAttempts;
      }
    }
  }, 60_000);

  // Prevent the interval from keeping the process alive
  if (cleanupInterval.unref) {
    cleanupInterval.unref();
  }

  return {
    check(identifier: string): RateLimitResult {
      const now = Date.now();
      const entry = store.get(identifier) || { attempts: [] };

      // Filter to only attempts within the current window
      entry.attempts = entry.attempts.filter(
        (timestamp) => now - timestamp < windowMs
      );

      if (entry.attempts.length >= maxAttempts) {
        const oldestAttempt = entry.attempts[0];
        const retryAfterMs = oldestAttempt + windowMs - now;
        return {
          allowed: false,
          remaining: 0,
          retryAfterMs: Math.max(0, retryAfterMs),
        };
      }

      // Record this attempt
      entry.attempts.push(now);
      store.set(identifier, entry);

      return {
        allowed: true,
        remaining: maxAttempts - entry.attempts.length,
        retryAfterMs: 0,
      };
    },

    reset(identifier: string): void {
      store.delete(identifier);
    },
  };
}

// ─── Pre-configured limiters ─────────────────────────────────────────────────

/** Auth routes: 5 attempts per minute per IP */
export const authRateLimiter = createRateLimiter({
  maxAttempts: 5,
  windowMs: 60_000,
});

/** API routes: 30 requests per minute per user */
export const apiRateLimiter = createRateLimiter({
  maxAttempts: 30,
  windowMs: 60_000,
});

/** Password reset: 3 attempts per 15 minutes per IP */
export const passwordResetRateLimiter = createRateLimiter({
  maxAttempts: 3,
  windowMs: 15 * 60_000,
});
