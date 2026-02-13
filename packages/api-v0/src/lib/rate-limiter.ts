/**
 * Rate Limiter for PCP-Fun API
 *
 * Simple in-memory rate limiting for development.
 * TODO: Use Upstash Redis for production
 */

export interface RateLimitStore {
  getCount(key: string): Promise<number>
  increment(key: string): Promise<number>
  reset(key: string): Promise<void>
}

// Simple in-memory for development
// TODO: Use Upstash Redis for production
class MemoryRateLimitStore implements RateLimitStore {
  private store = new Map<string, { count: number; resetTime: number }>()

  async getCount(key: string): Promise<number> {
    const entry = this.store.get(key)
    if (!entry) return 0
    if (Date.now() > entry.resetTime) {
      this.store.delete(key)
      return 0
    }
    return entry.count
  }

  async increment(key: string): Promise<number> {
    const entry = this.store.get(key) || { count: 0, resetTime: Date.now() + 60000 }
    entry.count++
    if (Date.now() > entry.resetTime) {
      entry.count = 1
      entry.resetTime = Date.now() + 60000
    }
    this.store.set(key, entry)
    return entry.count
  }

  async reset(key: string): Promise<void> {
    this.store.delete(key)
  }
}

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  resetAt: Date
}

export async function checkRateLimit(
  identifier: string,
  limit: number = 10
): Promise<RateLimitResult> {
  const store = new MemoryRateLimitStore()
  const count = await store.increment(`ratelimit:${identifier}`)

  if (count > limit) {
    // Get the entry to check reset time
    const currentCount = await store.getCount(`ratelimit:${identifier}`)
    // If we're over limit, we need to calculate reset time
    const resetTime = Date.now() + 60000

    return {
      allowed: false,
      remaining: 0,
      resetAt: new Date(resetTime)
    }
  }

  return {
    allowed: true,
    remaining: limit - count,
    resetAt: new Date(Date.now() + 60000)
  }
}
