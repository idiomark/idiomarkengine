import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { extractRouter } from './routes/extract'
import { exportRouter } from './routes/export'

const app = new Hono()

// CORS for web app on port 3000
app.use('/*', cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true,
}))

// Health check
app.get('/', (c) => {
  return c.json({ status: 'ok', service: 'idiomark-fun-api', version: '0.1.0' })
})

app.get('/health', (c) => {
  return c.json({ status: 'healthy', timestamp: new Date().toISOString() })
})

// Routes
app.route('/api', extractRouter)
app.route('/api', exportRouter)

const port = 3002

console.log(`🔥 Idiomark-Fun API starting on port ${port}`)

serve({
  fetch: app.fetch,
  port,
})

console.log(`✅ Idiomark-Fun API ready at http://localhost:${port}`)
