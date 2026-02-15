/**
 * Guest Rate Limit Middleware
 *
 * Rate limiting middleware for guest session endpoints.
 * Uses Redis INCR with expiry for distributed rate limiting.
 * Supports endpoint-specific limits: extract (5/hour), chat (20/hour).
 */

import { Redis } from 'ioredis'

// Rate limit configuration per endpoint type
const RATE_LIMITS = {
  extract: 5,  // 5 requests per hour for extract endpoint
  chat: 20,    // 20 requests per hour for chat endpoint
} as const

const RATE_LIMIT_WINDOW = 3600 // 1 hour in seconds

export interface RateLimitConfig {
  endpoint?: 'extract' | 'chat'
}

export interface Context {
  ip: string
}

export interface RateLimitResult {
  success: boolean
  resetAt?: number
}

// Get Redis connection - will be initialized when Redis plugin is registered
let redis: Redis | null = null

/**
 * Initialize Redis connection for rate limiting
 * This should be called when the Fastify Redis plugin is ready
 */
export function initGuestRateLimitStore(redisClient: Redis): void {
  redis = redisClient
}

/**
 * Get the Redis instance, throwing if not initialized
 */
function getRedis(): Redis {
  if (!redis) {
    throw new Error('Redis not initialized. Call initGuestRateLimitStore() first.')
  }
  return redis
}

/**
 * Generate Redis key for rate limiting
 * Format: ratelimit:{endpoint}:{ip}
 */
function getRateLimitKey(endpoint: string, ip: string): string {
  return `ratelimit:${endpoint}:${ip}`
}

/**
 * Guest rate limit function
 * Uses Redis INCR with expiry for distributed rate limiting.
 *
 * @param c - Context containing client IP
 * @param config - Optional rate limit configuration with endpoint type
 * @returns Promise<{ success: boolean; resetAt?: number }>
 *
 * @example
 * ```ts
 * const result = await guestRateLimit({ ip: '192.168.1.1' }, { endpoint: 'extract' })
 * if (!result.success) {
 *   console.log('Rate limited until', new Date(result.resetAt!))
 * }
 * ```
 */
export async function guestRateLimit(
  c: Context,
  config?: RateLimitConfig
): Promise<RateLimitResult> {
  const endpoint = config?.endpoint || 'extract' // Default to extract for backward compatibility
  const limit = RATE_LIMITS[endpoint]
  const key = getRateLimitKey(endpoint, c.ip)
  const redisClient = getRedis()

  // Use Redis pipeline for atomic INCR + EXPIRE operations
  const pipeline = redisClient.pipeline()

  // Increment the counter
  pipeline.incr(key)

  // Set expiry if this is a new key (when count is 1)
  // Note: We need to check the result after INCR to conditionally set EXPIRE
  const results = await pipeline.exec()

  if (!results || results.length === 0) {
    throw new Error('Redis pipeline execution failed')
  }

  const [incrResult] = results
  const currentCount = incrResult[1] as number

  // Set expiry only on first request (when counter is 1)
  if (currentCount === 1) {
    await redisClient.expire(key, RATE_LIMIT_WINDOW)
  }

  // Calculate reset time (current time + window duration)
  const now = Math.floor(Date.now() / 1000) // Unix timestamp in seconds
  const resetAt = (now + RATE_LIMIT_WINDOW) * 1000 // Convert to milliseconds

  // Check if limit exceeded
  if (currentCount > limit) {
    return {
      success: false,
      resetAt,
    }
  }

  return {
    success: true,
  }
}
