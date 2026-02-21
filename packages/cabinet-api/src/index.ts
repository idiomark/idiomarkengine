/**
 * Cabinet API
 *
 * Personality-as-a-Service API for games, chat apps, and AI products.
 *
 * @module @pcp/cabinet-api
 */

// Export the Hono app for serverless deployments
export { app } from './app'

// Export types
export * from '@pcp/cabinet-sdk/types'

// Export middleware
export { authMiddleware, requireApiKey } from './middleware/auth'
export { createError, errorHandler } from './middleware/error'
