// In-memory rate limiter. Tracks submission timestamps per IP.
// Suitable for single-instance deployments; for multi-instance use Redis.

const store = new Map<string, number[]>()

// Periodically clean up expired entries to prevent unbounded memory growth.
// Runs every 5 minutes.
const CLEANUP_INTERVAL_MS = 5 * 60 * 1000

function cleanup(windowMs: number) {
  const now = Date.now()
  for (const [ip, timestamps] of store.entries()) {
    const valid = timestamps.filter((t) => now - t < windowMs)
    if (valid.length === 0) {
      store.delete(ip)
    } else {
      store.set(ip, valid)
    }
  }
}

// Only schedule the interval in non-test environments to avoid leaking timers.
if (typeof setInterval !== 'undefined' && process.env.NODE_ENV !== 'test') {
  setInterval(() => cleanup(CLEANUP_INTERVAL_MS), CLEANUP_INTERVAL_MS).unref?.()
}

/**
 * Checks whether the given IP has exceeded the rate limit.
 *
 * @param ip       - The client IP address.
 * @param limit    - Maximum number of requests allowed within the window.
 * @param windowMs - Time window in milliseconds.
 * @returns `true` if the request is allowed, `false` if the limit is exceeded.
 */
export function checkRateLimit(
  ip: string,
  limit: number,
  windowMs: number
): boolean {
  const now = Date.now()
  const timestamps = (store.get(ip) ?? []).filter((t) => now - t < windowMs)

  if (timestamps.length >= limit) {
    // Do not record this attempt — the request is rejected.
    store.set(ip, timestamps)
    return false
  }

  timestamps.push(now)
  store.set(ip, timestamps)
  return true
}
