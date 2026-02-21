/**
 * Cabinet API Server
 *
 * Personality-as-a-Service API for games, chat apps, and AI products.
 */

import { serve } from '@hono/node-server'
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

const app = new Hono()

// Global middleware
app.use('*', logger())
app.use('*', cors())
app.use('*', prettyJSON())

// Health check (no auth required)
app.get('/health', (c) => c.json({ status: 'ok', timestamp: new Date().toISOString() }))

// OpenAPI spec (no auth required)
app.get('/openapi.yaml', async (c) => {
  const fs = await import('fs/promises')
  const spec = await fs.readFile(new URL('../openapi.yaml', import.meta.url), 'utf-8')
  return c.text(spec, 200, { 'Content-Type': 'text/yaml' })
})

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

// Start server
const port = Number(process.env.PORT) || 3002

console.log(`🚀 Cabinet API running at http://localhost:${port}`)
console.log(`📚 OpenAPI spec: http://localhost:${port}/openapi.yaml`)
console.log(`❤️  Health check: http://localhost:${port}/health`)

serve({ fetch: app.fetch, port })
