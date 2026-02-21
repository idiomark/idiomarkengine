/**
 * Cabinet API Hono App
 *
 * Exportable Hono app for serverless deployments (Vercel, Cloudflare Workers, etc.)
 */

import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { prettyJSON } from 'hono/pretty-json'

import { specimensRoutes } from './routes/specimens'
import { categoriesRoutes } from './routes/categories'
import { extractRoutes } from './routes/extract'
import { packsRoutes } from './routes/packs'
import { authMiddleware } from './middleware/auth'
import { errorHandler } from './middleware/error'

export const app = new Hono()

// Global middleware
app.use('*', logger())
app.use('*', cors())
app.use('*', prettyJSON())

// Health check (no auth required)
app.get('/health', (c) => c.json({ status: 'ok', timestamp: new Date().toISOString() }))

// API routes (auth required)
const api = new Hono()
api.use('*', authMiddleware)
api.route('/specimens', specimensRoutes)
api.route('/categories', categoriesRoutes)
api.route('/extract', extractRoutes)
api.route('/packs', packsRoutes)

app.route('/v1', api)

// Error handler
app.onError(errorHandler)

// 404 handler
app.notFound((c) => c.json({ code: 'NOT_FOUND', message: 'Endpoint not found' }, 404))
