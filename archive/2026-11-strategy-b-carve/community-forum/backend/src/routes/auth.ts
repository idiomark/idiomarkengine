import { Hono } from 'hono'
import { z } from 'zod'
import { authenticateByPCPID } from '../services/pcp-auth'

export const authRouter = new Hono()

const authSchema = z.object({
  pcp_input: z.string().min(1)
})

authRouter.post('/login', async (c) => {
  try {
    const body = await c.req.json()
    const { pcp_input } = authSchema.parse(body)

    const result = await authenticateByPCPID(pcp_input)

    if (!result.success) {
      return c.json({ error: result.error }, 401)
    }

    // In production, return JWT or session token
    return c.json({
      user: {
        id: result.user!.id,
        pcp_id: result.user!.pcp_id,
        trust_score: result.user!.trust_score
      }
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return c.json({ error: 'Invalid input', details: error.errors }, 400)
    }
    return c.json({ error: 'Internal server error' }, 500)
  }
})
