import { createServer } from 'http'
import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { healthRouter } from './routes/health'
import { authRouter } from './routes/auth'
import { jwtAuthRouter, jwtAuthMiddleware } from './routes/jwt-auth'
import { setupWebSocket } from './routes/ws'

const app = new Hono()

app.use('*', logger())
app.use('*', cors({
  origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3003'],
  credentials: true
}))

// JWT authentication routes (for verifying tokens from main API)
app.route('/api/auth', jwtAuthRouter)

// Legacy PCP ID auth routes
app.route('/api/auth', authRouter)
app.route('/health', healthRouter)

const port = parseInt(process.env.PORT || '3004')

console.log(`Server starting on port ${port}`)

const httpServer = createServer()

// Initialize WebSocket
const io = setupWebSocket(httpServer)

console.log(`WebSocket server initialized`)

serve({
  fetch: app.fetch,
  createServer: () => httpServer,
  port
})
