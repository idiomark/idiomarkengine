/**
 * Simple Node.js HTTP server for IdiomarkD API
 * Using built-in node:http module
 */

import http from 'node:http'
import { analyzeDeveloperBehavior } from '@idiomark/core'

const PORT = parseInt(process.env.PORT || '4000')
const HOST = process.env.HOST || '0.0.0.0'

// Simple in-memory rate limiting
const rateLimit = new Map()
const RATE_LIMIT_PER_MIN = parseInt(process.env.RATE_LIMIT_PER_MIN || '100')
const CLEANUP_RATE_LIMIT_MS = 60 * 1000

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

// Rate limiter middleware
function rateLimitMiddleware(req, res, next) {
  const ip = req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || 'unknown'
  const now = Date.now()

  const timestamps = rateLimit.get(ip) || []
  timestamps.push(now)

  const valid = timestamps.filter(t => now - t < CLEANUP_RATE_LIMIT_MS)

  if (valid.length > RATE_LIMIT_PER_MIN) {
    res.writeHead(429, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Rate limit exceeded', retryAfter: 60 }))
    return
  }

  rateLimit.set(ip, valid)
  next()
}

const server = http.createServer(async (req, res) => {
  // Apply rate limiting
  rateLimitMiddleware(req, res, () => {})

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

  // Health check endpoint
  if (pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({
      status: 'ok',
      service: 'idiomarkd-api',
      version: '1.0.0',
      timestamp: new Date().toISOString()
    }))
    return
  }

  // Root endpoint
  if (pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({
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
    }))
    return
  }

  // Analyze endpoint
  if (pathname === '/api/v1/analyze' && req.method === 'POST') {
    let body = ''
    req.on('data', chunk => { body += chunk })
    req.on('end', async () => {
      try {
        const data = JSON.parse(body || '{}')
        const { code_samples } = data

        // Validate request
        if (!code_samples || !Array.isArray(code_samples)) {
          res.writeHead(400, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: 'code_samples array required' }))
          return
        }

        if (code_samples.length === 0) {
          res.writeHead(400, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: 'at least one code sample required' }))
          return
        }

        if (code_samples.length > 100) {
          res.writeHead(400, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: 'max 100 samples per request' }))
          return
        }

        // Validate each sample
        for (const sample of code_samples) {
          if (!sample.filePath || typeof sample.filePath !== 'string') {
            res.writeHead(400, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: 'each sample requires filePath (string)' }))
            return
          }
          if (!sample.content || typeof sample.content !== 'string') {
            res.writeHead(400, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: 'each sample requires content (string)' }))
            return
          }
          if (sample.content.length > 100000) {
            res.writeHead(400, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: 'sample content too large (max 100KB)' }))
            return
          }
        }

        // Run analysis
        const startTime = Date.now()
        const result = await analyzeDeveloperBehavior(code_samples)
        const duration = Date.now() - startTime

        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({
          ...result,
          meta: {
            processedAt: new Date().toISOString(),
            processingTimeMs: duration,
            apiVersion: '1.0.0'
          }
        }))
      } catch (error) {
        console.error('Analysis error:', error)
        res.writeHead(500, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({
          error: error.message || 'Unknown error',
          statusCode: 500
        }))
      }
    })
    return
  }

  // 404 for unknown routes
  res.writeHead(404, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify({
    error: 'Not Found',
    message: `Route ${req.method} ${pathname} not found`,
    statusCode: 404
  }))
})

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
