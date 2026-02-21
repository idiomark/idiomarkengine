/**
 * Error handling middleware
 */

import type { Context } from 'hono'

export interface CabinetError extends Error {
  code: string
  details?: Record<string, unknown>
}

/**
 * Create a Cabinet API error
 */
export function createError(
  code: string,
  message: string,
  details?: Record<string, unknown>
): CabinetError {
  const error = new Error(message) as CabinetError
  error.code = code
  error.details = details
  return error
}

/**
 * Error handler for Hono
 */
export function errorHandler(err: Error, c: Context) {
  console.error('API Error:', err)

  // Handle Cabinet errors
  if ('code' in err) {
    const cabinetErr = err as CabinetError
    const status = getStatusCode(cabinetErr.code)

    return c.json({
      code: cabinetErr.code,
      message: cabinetErr.message,
      details: cabinetErr.details,
    }, status as 200 | 400 | 401 | 403 | 404 | 429 | 500)
  }

  // Handle generic errors
  return c.json({
    code: 'INTERNAL_ERROR',
    message: process.env.NODE_ENV === 'production'
      ? 'An unexpected error occurred'
      : err.message,
  }, 500)
}

/**
 * Map error codes to HTTP status codes
 */
function getStatusCode(code: string): number {
  const statusMap: Record<string, number> = {
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    VALIDATION_ERROR: 400,
    INVALID_REQUEST: 400,
    RATE_LIMITED: 429,
    SPECIMEN_NOT_FOUND: 404,
    CATEGORY_NOT_FOUND: 404,
    PACK_NOT_FOUND: 404,
    EXTRACTION_FAILED: 400,
  }

  return statusMap[code] || 500
}
