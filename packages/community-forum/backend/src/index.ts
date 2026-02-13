import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { healthRouter } from './routes/health'
import { authRouter } from './routes/auth'

const app = new Hono()

app.use('*', logger())
app.use('*', cors({
  origin: ['http://localhost:3000'],
  credentials: true
}))

app.route('/api/auth', authRouter)
app.route('/health', healthRouter)

const port = parseInt(process.env.PORT || '3001')

console.log(`Server starting on port ${port}`)

serve({
  fetch: app.fetch,
  port
})
