/**
 * Extract Routes
 *
 * Endpoints for personality extraction from user data.
 */

import { Hono } from 'hono'
// TODO: Wire up to @idiomark/core IdiomarkExtractor
// import { IdiomarkExtractor } from '@idiomark/core'
import { createError } from '../middleware/error'

const app = new Hono()

// In-memory store for extraction status (in production, use Redis)
const extractionStore = new Map<string, any>()

/**
 * POST /extract - Extract personality from user data
 */
app.post('/', async (c) => {
  const body = await c.req.json<{
    sources: string[]
    sampleSize?: number
    timeRange?: { from: string; to: string }
    options?: {
      includeReplies?: boolean
      includeReactions?: boolean
      verbose?: boolean
    }
  }>()

  if (!body.sources || body.sources.length === 0) {
    throw createError('INVALID_REQUEST', 'At least one source is required')
  }

  // Generate extraction ID
  const extractionId = `ext_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

  // For now, return pending status
  // In production, this would queue a background job
  extractionStore.set(extractionId, {
    extractionId,
    status: 'pending',
    createdAt: new Date().toISOString(),
    request: body,
  })

  // Simulate immediate processing for demo
  // TODO: Connect to actual IdiomarkExtractor from @idiomark/core
  const result = {
    id: extractionId,
    extractedAt: new Date().toISOString(),
    sources: body.sources,
    sampleSize: body.sampleSize || 500,
    confidence: 0.75 + Math.random() * 0.2,
    voice: {
      tone: 'analytical, direct, technical',
      patterns: [
        'Uses precise terminology',
        'Favors structured explanations',
        'Includes code examples frequently',
      ],
      formality: 0.7,
      humor: 0.3,
      sarcasm: 0.4,
      enthusiasm: 0.5,
      directness: 0.8,
    },
    domains: [
      { name: 'technology', confidence: 0.92 },
      { name: 'software-development', confidence: 0.88 },
      { name: 'web-development', confidence: 0.85 },
    ],
    patterns: {
      sentenceLength: {
        mean: 18.5,
        stddev: 8.2,
      },
      emojiUsage: {
        frequency: 'low',
        topEmojis: ['💻', '🚀', '✨'],
      },
      punctuation: {
        exclamationFrequency: 0.05,
        questionFrequency: 0.12,
      },
    },
    matchedArchetypes: [
      { specimenId: 'athena-greek-pantheon', similarity: 0.78 },
      { specimenId: 'sherlock-holmes', similarity: 0.65 },
    ],
  }

  extractionStore.set(extractionId, {
    extractionId,
    status: 'completed',
    result,
  })

  return c.json(result)
})

/**
 * GET /extract/:extractionId - Get extraction status/result
 */
app.get('/:extractionId', (c) => {
  const extractionId = c.req.param('extractionId')
  const stored = extractionStore.get(extractionId)

  if (!stored) {
    throw createError('NOT_FOUND', `Extraction not found: ${extractionId}`, { extractionId })
  }

  if (stored.status === 'completed') {
    return c.json(stored.result)
  }

  return c.json({
    extractionId: stored.extractionId,
    status: stored.status,
    createdAt: stored.createdAt,
  })
})

/**
 * GET /extract/auth/:platform - Get OAuth URL for platform
 */
app.get('/auth/:platform', (c) => {
  const platform = c.req.param('platform')

  // TODO: Implement OAuth flow for each platform
  // For now, return placeholder URLs

  const oauthUrls: Record<string, string> = {
    twitter: 'https://twitter.com/i/oauth2/authorize',
    github: 'https://github.com/login/oauth/authorize',
    discord: 'https://discord.com/api/oauth2/authorize',
    reddit: 'https://www.reddit.com/api/v1/authorize',
    youtube: 'https://accounts.google.com/o/oauth2/v2/auth',
    linkedin: 'https://www.linkedin.com/oauth/v2/authorization',
    bluesky: 'https://bsky.app/oauth/authorize',
    mastodon: 'https://mastodon.social/oauth/authorize',
  }

  const authUrl = oauthUrls[platform]

  if (!authUrl) {
    throw createError('INVALID_REQUEST', `Unsupported platform: ${platform}`)
  }

  const state = Math.random().toString(36).substr(2, 16)

  return c.json({
    authUrl: `${authUrl}?state=${state}&client_id=YOUR_CLIENT_ID&redirect_uri=http://localhost:3001/callback`,
    state,
  })
})

export { app as extractRoutes }
