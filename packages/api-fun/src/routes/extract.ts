import { Hono } from 'hono'
import { generateFunLayer } from '../lib/fun-layer'
import { generatePersonality } from '../lib/personality'

export const extractRouter = new Hono()

interface ExtractRequest {
  platform: 'github' | 'twitter'
  username: string
}

extractRouter.post('/extract', async (c) => {
  const { platform, username } = await c.req.json<ExtractRequest>()

  if (!platform || !username) {
    return c.json({ error: 'Missing platform or username' }, 400)
  }

  // Validate username
  if (username.length < 2 || username.length > 39) {
    return c.json({ error: 'Invalid username length' }, 400)
  }

  try {
    console.log(`📊 Extracting personality: ${platform}/${username}`)

    // Generate personality profile
    const personality = await generatePersonality(platform, username)

    // Generate fun layer (roast, facts, spiciness)
    const fun = generateFunLayer(personality)

    const result = {
      username,
      platform,
      personality,
      fun,
      generated_at: new Date().toISOString(),
    }

    return c.json(result)
  } catch (error) {
    console.error('Extraction error:', error)
    return c.json(
      { error: 'Failed to extract personality', message: error instanceof Error ? error.message : 'Unknown error' },
      500
    )
  }
})
