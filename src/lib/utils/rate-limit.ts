/**
 * Simple in-memory rate limiter for serverless environments.
 *
 * Note: This is not persistent across instances or cold starts.
 * For production at scale, consider Redis-based rate limiting.
 * This provides basic protection against abuse in the current architecture.
 */

interface RateLimitOptions {
  /** Time window in milliseconds */
  interval: number;
  /** Maximum number of requests allowed in the interval */
  limit: number;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
}

export function rateLimit(options: RateLimitOptions) {
  const { interval, limit } = options;
  const cache = new Map<string, RateLimitEntry>();

  // Periodically clean up expired entries to prevent memory leaks
  const cleanupInterval = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of cache.entries()) {
      if (now >= entry.resetAt) {
        cache.delete(key);
      }
    }
  }, interval * 2);

  // Allow garbage collection of the interval
  if (typeof cleanupInterval === 'object' && 'unref' in cleanupInterval) {
    cleanupInterval.unref();
  }

  return function check(identifier: string): RateLimitResult {
    const now = Date.now();
    const existing = cache.get(identifier);

    if (!existing || now >= existing.resetAt) {
      // Create new entry
      const entry: RateLimitEntry = {
        count: 1,
        resetAt: now + interval,
      };
      cache.set(identifier, entry);
      return {
        success: true,
        limit,
        remaining: limit - 1,
        resetAt: entry.resetAt,
      };
    }

    // Increment existing entry
    existing.count += 1;

    if (existing.count > limit) {
      return {
        success: false,
        limit,
        remaining: 0,
        resetAt: existing.resetAt,
      };
    }

    return {
      success: true,
      limit,
      remaining: limit - existing.count,
      resetAt: existing.resetAt,
    };
  };
}

/**
 * Pre-configured rate limiters for different use cases.
 */

/** Rate limiter for analytics tracking: 100 requests per minute per IP */
export const analyticsRateLimit = rateLimit({
  interval: 60_000,
  limit: 100,
});

/** Rate limiter for authentication attempts: 10 per minute per IP */
export const authRateLimit = rateLimit({
  interval: 60_000,
  limit: 10,
});

/** Rate limiter for API endpoints: 60 requests per minute per IP */
export const apiRateLimit = rateLimit({
  interval: 60_000,
  limit: 60,
});

/**
 * Helper to extract IP address from request headers.
 * Works with Vercel, Cloudflare, and standard proxy setups.
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0];
    if (first) return first.trim();
  }

  const realIp = request.headers.get('x-real-ip');
  if (realIp) return realIp;

  const cfIp = request.headers.get('cf-connecting-ip');
  if (cfIp) return cfIp;

  return '127.0.0.1';
}
