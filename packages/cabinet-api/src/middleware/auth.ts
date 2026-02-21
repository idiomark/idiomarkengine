/**
 * Authentication middleware
 *
 * Validates X-API-Key header against configured API keys.
 */

import type { Context, MiddlewareHandler } from 'hono'

// In production, this would be a database lookup or external service
const VALID_API_KEYS = new Set(
  (process.env.CABINET_API_KEYS || 'dev-key,test-key').split(',')
)

export const authMiddleware: MiddlewareHandler = async (c, next) => {
  // Skip auth for health and openapi endpoints
  const path = c.req.path
  if (path === '/health' || path === '/openapi.yaml') {
    return next()
  }

  const apiKey = c.req.header('X-API-Key')

  if (!apiKey) {
    return c.json({
      code: 'UNAUTHORIZED',
      message: 'Missing API key. Include X-API-Key header.',
    }, 401)
  }

  if (!VALID_API_KEYS.has(apiKey)) {
    return c.json({
      code: 'UNAUTHORIZED',
      message: 'Invalid API key',
    }, 401)
  }

  // Store API key in context for rate limiting / analytics
  c.set('apiKey', apiKey)

  return next()
}

/**
 * Require API key (for programmatic use)
 */
export function requireApiKey(c: Context): string {
  const apiKey = c.get('apiKey')
  if (!apiKey) {
    throw new Error('API key not found in context')
  }
  return apiKey
}
