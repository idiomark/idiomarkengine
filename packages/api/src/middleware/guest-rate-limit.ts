/**
 * Guest Rate Limit Middleware
 *
 * Rate limiting middleware for guest session endpoints.
 * Prevents abuse by limiting the number of requests per time window.
 */

import { FastifyRequest, FastifyReply } from 'fastify'

declare module 'fastify' {
  interface FastifyRequest {
    guestRateLimit?: {
      limit: number
      remaining: number
      reset: number
    }
  }
}

// Rate limit configuration
const RATE_LIMIT_WINDOW = 60 * 1000 // 1 minute in milliseconds
const RATE_LIMIT_MAX_REQUESTS = 10 // Max 10 requests per minute per IP

// In-memory rate limit store (in production, use Redis)
const rateLimitStore = new Map<string, { count: number; resetAt: number }>()

/**
 * Extract client IP from request
 */
function getClientIP(request: FastifyRequest): string {
  // Check for forwarded IP (behind proxy)
  const forwarded = request.headers['x-forwarded-for'] as string | undefined
  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }

  // Check for real IP header
  const realIP = request.headers['x-real-ip'] as string | undefined
  if (realIP) {
    return realIP
  }

  // Fall back to remote address
  return request.ip || 'unknown'
}

/**
 * Clean up expired rate limit entries
 */
function cleanupExpiredEntries() {
  const now = Date.now()
  for (const [key, value] of rateLimitStore.entries()) {
    if (value.resetAt < now) {
      rateLimitStore.delete(key)
    }
  }
}

/**
 * Guest rate limit middleware
 * Returns an object with success status and rate limit info
 */
export async function guestRateLimit(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<{ success: boolean; limit: number; remaining: number; reset: number }> {
  const clientIP = getClientIP(request)
  const now = Date.now()

  // Clean up expired entries periodically (every 100 requests)
  if (rateLimitStore.size % 100 === 0) {
    cleanupExpiredEntries()
  }

  // Get or create rate limit entry for this IP
  let entry = rateLimitStore.get(clientIP)

  if (!entry || entry.resetAt < now) {
    // Create new entry
    entry = {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW,
    }
    rateLimitStore.set(clientIP, entry)
  } else {
    // Increment count
    entry.count++
  }

  const remaining = Math.max(0, RATE_LIMIT_MAX_REQUESTS - entry.count)
  const reset = entry.resetAt

  // Set rate limit headers
  reply.header('X-RateLimit-Limit', RATE_LIMIT_MAX_REQUESTS.toString())
  reply.header('X-RateLimit-Remaining', remaining.toString())
  reply.header('X-RateLimit-Reset', new Date(reset).toISOString())

  // Attach rate limit info to request
  request.guestRateLimit = {
    limit: RATE_LIMIT_MAX_REQUESTS,
    remaining,
    reset,
  }

  // Check if limit exceeded
  if (entry.count > RATE_LIMIT_MAX_REQUESTS) {
    return {
      success: false,
      limit: RATE_LIMIT_MAX_REQUESTS,
      remaining: 0,
      reset,
    }
  }

  return {
    success: true,
    limit: RATE_LIMIT_MAX_REQUESTS,
    remaining,
    reset,
  }
}

/**
 * Guest rate limit middleware as a Fastify hook
 * Automatically sends 429 response when rate limit is exceeded
 */
export async function guestRateLimitHook(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const result = await guestRateLimit(request, reply)

  if (!result.success) {
    reply.status(429).send({
      success: false,
      error: 'Rate limit exceeded',
      message: `Too many requests. Please try again after ${new Date(result.reset).toISOString()}`,
      rateLimit: result,
    })
  }
}
