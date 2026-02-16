/**
 * Simple PCPD API Server
 * Bypasses complex dependency issues by using Node.js built-ins
 */

const PORT = parseInt(process.env.PORT || '4000')
const HOST = process.env.HOST || '0.0.0.0'

// Rate limiting
const rateLimit = new Map()

// Simple rate limiter middleware
async function rateLimitMiddleware(req, res, next) {
  const ip = req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || 'unknown'
  const timestamps = rateLimit.get(ip) || []
  timestamps.push(Date.now())

  if (timestamps.length > 100) {
    res.writeHead(429, { 'Content-Type': 'application/json' })
    return res.end(JSON.stringify({ error: 'Rate limit exceeded', retryAfter: 60 }))
  }

  rateLimit.set(ip, timestamps)
  await next()
}

// Main app
import http from 'node:http'

const app = http.createServer(async (req, res) => {
  // Apply rate limiting
  await rateLimitMiddleware(req, res, () => {})

  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') {
    res.writeHead(200)
    res.end()
    return
  }

  // Parse URL
  const url = new URL(req.url, `http://${req.headers.host}`)
  const pathname = url.pathname

  // POST /api/v1/analyze
  if (pathname === '/api/v1/analyze' && req.method === 'POST') {
    let body = ''
    req.on('data', chunk => { body += chunk })
    req.on('end', async () => {
      try {
        const data = JSON.parse(body || '{}')
        const { code_samples } = data

        if (!code_samples || !Array.isArray(code_samples)) {
          res.writeHead(400, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: 'code_samples array required' }))
          return
        }

        if (code_samples.length === 0 || code_samples.length > 100) {
          res.writeHead(400, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: 'Invalid request' }))
          return
        }

        // Analyze
        const { analyzeDeveloperBehavior } = await import('@pcp/core/src/analyzer-dev.js')
        const result = await analyzeDeveloperBehavior(code_samples)

        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({
          ...result,
          meta: {
            processedAt: new Date().toISOString(),
            apiVersion: '1.0.0'
          }
        }))
      } catch (error) {
        console.error('Analysis error:', error)
        res.writeHead(500, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ error: error.message || 'Unknown error' }))
      }
    })
  }

  // GET /health
  if (pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({
      status: 'ok',
      service: 'pcpd-api',
      version: '1.0.0',
      timestamp: new Date().toISOString()
    }))
    return
  }

  // GET /
  if (pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({
      name: 'PCPD API',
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
      docs: 'https://docs.pcp-protocol.org/pcpd'
    }))
  }

  // Start server
const server = http.createServer(app.fetch)

server.listen(PORT, HOST, () => {
  console.log(`PCPD API listening on http://${HOST}:${PORT}`)
  console.log(`Health check: http://${HOST}:${PORT}/health`)
})

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server')
  server.close(() => {
    console.log('HTTP server closed')
  })
})
