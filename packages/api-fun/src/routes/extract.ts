/**
 * Idiomark-Fun Extract Route
 *
 * Uses the real extraction service to extract personality from platforms.
 * NO MORE MOCKS. This is the real deal.
 */

import { Hono } from 'hono'
import {
  extractPersonality,
  type PlatformName
} from '@idiomark/extraction-service'
import { generateFunLayer } from '../lib/fun-layer'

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

  // Validate platform
  const validPlatforms = ['github', 'twitter']
  if (!validPlatforms.includes(platform)) {
    return c.json({
      error: 'Invalid platform',
      validPlatforms
    }, 400)
  }

  try {
    console.log(`📊 Extracting personality: ${platform}/${username}`)

    // Get auth credentials from environment
    const auth = getAuthCredentials(platform)

    // Use the REAL extraction service
    const result = await extractPersonality({
      platforms: [platform as PlatformName],
      username,
      auth,
      options: {
        limit: 100,
        includeReplies: true
      }
    })

    // Check for errors
    if (result.metadata.errors.length > 0 && result.metadata.totalItems === 0) {
      return c.json({
        error: 'Extraction failed',
        details: result.metadata.errors
      }, 500)
    }

    // Extract personality from the Idiomark file
    const personality = transformToFunFormat(result.idiomark)

    // Generate fun layer (roast, facts, spiciness)
    const fun = generateFunLayer(personality)

    const response = {
      username,
      platform,
      personality,
      fun,
      generated_at: new Date().toISOString(),
      // Include extraction metadata for transparency
      _meta: {
        platforms: result.metadata.platforms,
        totalItems: result.metadata.totalItems,
        errors: result.metadata.errors.length > 0 ? result.metadata.errors : undefined
      }
    }

    return c.json(response)

  } catch (error) {
    console.error('Extraction error:', error)
    return c.json(
      {
        error: 'Failed to extract personality',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      500
    )
  }
})

/**
 * Get auth credentials from environment variables
 */
function getAuthCredentials(platform: string): Record<string, any> {
  switch (platform) {
    case 'github':
      return {
        github: {
          token: process.env.GITHUB_TOKEN
        }
      }
    case 'twitter':
      return {
        twitter: {
          bearerToken: process.env.TWITTER_BEARER_TOKEN
        }
      }
    default:
      return {}
  }
}

/**
 * Transform Idiomark v1.0 format to the Fun API format
 *
 * The Fun API has a specific format that the frontend expects.
 * This transforms the standard Idiomark format to that format.
 */
function transformToFunFormat(idiomark: any): any {
  const { personality } = idiomark

  return {
    voice: {
      tone: {
        primary: personality?.voice?.tone?.primary || 'Casual',
        secondary: personality?.voice?.tone?.secondary || 'Friendly'
      },
      patterns: extractPatterns(personality),
      quirks: extractQuirks(personality)
    },
    expertise: personality?.domains?.map((d: any) => d.name || d) || [],
    communication: {
      style: getCommunicationStyle(personality),
      frequency: getFrequency(personality),
      topics: personality?.knowledge?.topics?.primary || []
    }
  }
}

function extractPatterns(personality: any): string[] {
  const patterns: string[] = []

  if (personality?.voice?.formality !== undefined) {
    patterns.push(personality.voice.formality > 0.6 ? 'Formal communication' : 'Casual communication')
  }

  if (personality?.voice?.enthusiasm !== undefined) {
    patterns.push(personality.voice.enthusiasm > 0.6 ? 'High energy responses' : 'Measured responses')
  }

  if (personality?.voice?.directness !== undefined) {
    patterns.push(personality.voice.directness > 0.6 ? 'Direct and to the point' : 'Detailed explanations')
  }

  if (personality?.patterns?.emoji_usage?.frequency) {
    patterns.push(personality.patterns.emoji_usage.frequency === 'high' ? 'Uses emoji frequently' : 'Prefers plain text')
  }

  return patterns.length > 0 ? patterns : ['Thoughtful communication']
}

function extractQuirks(personality: any): string[] {
  const quirks: string[] = []

  if (personality?.voice?.sarcasm > 0.6) {
    quirks.push('Occasional dry humor')
  }

  if (personality?.voice?.humor > 0.7) {
   quirks.push('Jokes and light-hearted moments')
  }

  if (personality?.patterns?.punctuation?.exclamation_frequency > 0.15) {
    quirks.push('Enthusiastic punctuation!')
  }

  return quirks.length > 0 ? quirks : ['Consistent style']
}

function getCommunicationStyle(personality: any): string {
  const formality = personality?.voice?.formality || 0.5
  const enthusiasm = personality?.voice?.enthusiasm || 0.5

  if (formality > 0.7) return 'Formal and structured'
  if (formality < 0.3 && enthusiasm > 0.6) return 'Casual and energetic'
  if (enthusiasm < 0.3) return 'Calm and measured'
  return 'Balanced and adaptable'
}

function getFrequency(personality: any): string {
  // This would normally come from activity analysis
  return 'Regular contributor'
}
