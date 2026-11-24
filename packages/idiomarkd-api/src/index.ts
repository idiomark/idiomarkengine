/**
 * IdiomarkD API - Static Behavioral Analysis Server
 *
 * Analyzes code samples for developer behavioral patterns
 */

import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { analyzeDeveloperBehavior } from '@idiomark/core'
import type { CodeSample } from '@idiomark/core'

const PORT = parseInt(process.env.PORT || '4000')
const HOST = process.env.HOST || '0.0.0.0'

// Rate limiting (simple in-memory for now)
const rateLimit = new Map<string, number[]>()
const RATE_LIMIT_PER_MIN = parseInt(process.env.RATE_LIMIT_PER_MIN || '100')
const CLEANUP_RATE_LIMIT_MS = 60 * 1000 // 1 minute

// Cleanup old rate limit entries
setInterval(() => {
  const now = Date.now()
  for (const [ip, timestamps] of rateLimit.entries()) {
    const valid = timestamps.filter(t => now - t < CLEANUP_RATE_LIMIT_MS)
    if (valid.length === 0) {
      rateLimit.delete(ip)
    } else {
      rateLimit.set(ip, valid)
    }
  }
}, CLEANUP_RATE_LIMIT_MS)

// Simple rate limiter middleware
async function rateLimitMiddleware(c: any, next: any) {
  const ip = c.req.header.get('x-forwarded-for') || c.req.header.get('x-real-ip') || 'unknown'
  const now = Date.now()

  const timestamps = rateLimit.get(ip) || []
  timestamps.push(now)

  // Remove timestamps older than 1 minute
  const valid = timestamps.filter(t => now - t < CLEANUP_RATE_LIMIT_MS)

  if (valid.length > RATE_LIMIT_PER_MIN) {
    return c.json({ error: 'Rate limit exceeded', retryAfter: 60 }, 429)
  }

  rateLimit.set(ip, valid)
  await next()
}

const app = new Hono()

app.use(cors())
app.use(rateLimitMiddleware)

/**
 * POST /api/v1/analyze
 *
 * Analyzes code samples for developer behavioral patterns
 */
app.post('/api/v1/analyze', async (c) => {
  try {
    const { code_samples } = await c.req.json()

    // Validate request
    if (!code_samples || !Array.isArray(code_samples)) {
      return c.json({ error: 'code_samples array required' }, 400)
    }

    if (code_samples.length === 0) {
      return c.json({ error: 'at least one code sample required' }, 400)
    }

    if (code_samples.length > 100) {
      return c.json({ error: 'max 100 samples per request' }, 400)
    }

    // Validate each sample
    for (const sample of code_samples) {
      if (!sample.filePath || typeof sample.filePath !== 'string') {
        return c.json({ error: 'each sample requires filePath (string)' }, 400)
      }
      if (!sample.content || typeof sample.content !== 'string') {
        return c.json({ error: 'each sample requires content (string)' }, 400)
      }
      if (sample.content.length > 100000) { // 100KB per sample max
        return c.json({ error: 'sample content too large (max 100KB)' }, 400)
      }
    }

    // Run analysis
    const startTime = Date.now()
    const result = await analyzeDeveloperBehavior(code_samples as CodeSample[])
    const duration = Date.now() - startTime

    // Add metadata
    return c.json({
      ...result,
      meta: {
        processedAt: new Date().toISOString(),
        processingTimeMs: duration,
        apiVersion: '1.0.0'
      }
    })

  } catch (error) {
    console.error('Analysis error:', error)
    return c.json({
      error: error instanceof Error ? error.message : 'Unknown error',
      statusCode: 500
    }, 500)
  }
})

/**
 * GET /health
 *
 * Health check endpoint
 */
app.get('/health', (c) => {
  return c.json({
    status: 'ok',
    service: 'idiomarkd-api',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  })
})

/**
 * GET /
 *
 * Root endpoint with API info
 */
app.get('/', (c) => {
  return c.json({
    name: 'IdiomarkD API',
    version: '1.0.0',
    description: 'Static behavioral analysis for developer code samples',
    endpoints: {
      analyze: {
        method: 'POST',
        path: '/api/v1/analyze',
        description: 'Analyze code samples for behavioral patterns'
      },
      health: {
        method: 'GET',
        path: '/health',
        description: 'Health check'
      }
    },
    docs: 'https://docs.idiomark.org/idiomarkd'
  })
})

/**
 * Start server
 */
async function start() {
  try {
    const http = require('node:http')
    const server = http.createServer(app.fetch)

    server.listen(PORT, HOST, () => {
      console.log(`IdiomarkD API listening on http://${HOST}:${PORT}`)
      console.log(`Health check: http://${HOST}:${PORT}/health`)
    })

    // Graceful shutdown
    process.on('SIGTERM', () => {
      console.log('SIGTERM signal received: closing HTTP server')
      server.close(() => {
        console.log('HTTP server closed')
      })
    })
  } catch (error) {
    console.error('Failed to start server:', error)
    process.exit(1)
  }
}

// Start if running directly
if (import.meta.main) {
  start()
}

export { app }
