/**
 * Idiomark Extraction Service
 *
 * A unified extraction layer that sits between doors (api-fun, api-core, etc.)
 * and the shared adapter infrastructure.
 *
 * This service:
 * 1. Imports adapters directly (no dynamic loading complexity)
 * 2. Provides a simple API for extraction from any combination of platforms
 * 3. Normalizes output to Idiomark v1.0 format
 */

// Direct imports of real adapters
import { GitHubAdapter } from '@idiomark/adapter-github'
import { TwitterAdapter } from '@idiomark/adapter-twitter'

// ============================================================
// Types
// ============================================================

export interface ExtractionRequest {
  /** Platforms to extract from */
  platforms: PlatformName[]

  /** Target username/user ID */
  username: string

  /** Auth credentials per platform */
  auth?: Partial<Record<PlatformName, AuthCredentials>>

  /** Extraction options */
  options?: ExtractionOptions
}

export type PlatformName =
  | 'github' | 'twitter' | 'reddit' | 'linkedin' | 'mastodon'
  | 'bluesky' | 'devto' | 'medium' | 'gitlab' | 'stackoverflow'
  | 'hackernews' | 'discord' | 'slack' | 'telegram'

export interface AuthCredentials {
  token?: string
  bearerToken?: string
  apiKey?: string
  oauth?: { accessToken: string; refreshToken?: string }
  [key: string]: any
}

export interface ExtractionOptions {
  /** Maximum items to extract per platform */
  limit?: number

  /** Date range for content */
  startDate?: Date
  endDate?: Date

  /** Include replies/comments */
  includeReplies?: boolean

  /** Concurrency for parallel extraction */
  concurrency?: number
}

export interface ExtractionResult {
  /** Generated Idiomark v1.0 file */
  idiomark: IdiomarkFile

  /** Metadata about the extraction */
  metadata: {
    platforms: string[]
    totalItems: number
    timeframe: { from: string; to: string }
    extractedAt: string
    errors: Array<{ platform: string; error: string }>
  }
}

export interface IdiomarkFile {
  idiomark: '1.0.0'
  id: string
  created: string
  updated: string
  metadata: {
    entity: {
      name?: string
      type: 'human' | 'brand' | 'bot'
      sources: string[]
    }
    extraction: {
      date: string
      sample_size: number
      timeframe: { from: string; to: string }
    }
  }
  personality: {
    voice: any
    patterns: any
    domains: any[]
    values: any[]
    knowledge: any
  }
}

// ============================================================
// Adapter Factory
// ============================================================

type AdapterFactory = (auth: AuthCredentials | undefined) => any

const adapterFactories: Record<string, AdapterFactory> = {
  github: (auth) => new GitHubAdapter({ token: auth?.token }),
  twitter: (auth) => new TwitterAdapter({ bearerToken: auth?.bearerToken }),
  // Add more adapters as they're implemented
  // reddit: (auth) => new RedditAdapter(auth),
  // linkedin: (auth) => new LinkedInAdapter(auth),
}

const supportedPlatforms = Object.keys(adapterFactories)

// ============================================================
// Service Implementation
// ============================================================

export class ExtractionService {
  /**
   * Extract personality from specified platforms
   */
  async extract(request: ExtractionRequest): Promise<ExtractionResult> {
    const { platforms, username, auth = {}, options = {} } = request
    const errors: Array<{ platform: string; error: string }> = []
    const allContent: any[] = []
    const sources: string[] = []

    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate || new Date()

    // Extract from each platform
    for (const platform of platforms) {
      try {
        // Check if platform is supported
        if (!supportedPlatforms.includes(platform)) {
          errors.push({
            platform,
            error: `Platform '${platform}' is not yet supported. Supported: ${supportedPlatforms.join(', ')}`
          })
          continue
        }

        // Get adapter
        const factory = adapterFactories[platform]
        const adapter = factory(auth[platform])

        // Fetch raw content
        console.log(`[Idiomark] Fetching from ${platform} for user ${username}...`)
        const rawContent = await adapter.fetchData({
          limit: options.limit || 100,
          startDate,
          endDate,
          includeReplies: options.includeReplies ?? true
        })

        // Normalize content
        const normalized = rawContent.map((raw: any) => adapter.normalize(raw))
        allContent.push(...normalized)
        sources.push(platform)

        console.log(`[Idiomark] Got ${rawContent.length} items from ${platform}`)

      } catch (error) {
        errors.push({
          platform,
          error: error instanceof Error ? error.message : String(error)
        })
        console.error(`[Idiomark] Error from ${platform}:`, error)
      }
    }

    // Generate Idiomark file from collected content
    const idiomark = this.generateIdiomark(username, allContent, sources, startDate, endDate)

    return {
      idiomark,
      metadata: {
        platforms: sources,
        totalItems: allContent.length,
        timeframe: {
          from: startDate.toISOString(),
          to: endDate.toISOString()
        },
        extractedAt: new Date().toISOString(),
        errors
      }
    }
  }

  /**
   * Generate a Idiomark v1.0 file from normalized content
   */
  private generateIdiomark(
    username: string,
    content: any[],
    sources: string[],
    startDate: Date,
    endDate: Date
  ): IdiomarkFile {
    const personality = this.analyzeContent(content)

    return {
      idiomark: '1.0.0',
      id: `idiomark_${username.toLowerCase()}_${Date.now()}`,
      created: new Date().toISOString(),
      updated: new Date().toISOString(),
      metadata: {
        entity: {
          name: username,
          type: 'human',
          sources
        },
        extraction: {
          date: new Date().toISOString(),
          sample_size: content.length,
          timeframe: {
            from: startDate.toISOString(),
            to: endDate.toISOString()
          }
        }
      },
      personality
    }
  }

  /**
   * Analyze normalized content to extract personality traits
   */
  private analyzeContent(content: any[]): IdiomarkFile['personality'] {
    if (!content || content.length === 0) {
      return this.getDefaultPersonality()
    }

    const texts = content.map(c => c.text).filter(Boolean)
    const allText = texts.join(' ')
    const words = allText.split(/\s+/)

    // Analyze punctuation
    const exclamations = (allText.match(/!/g) || []).length
    const questions = (allText.match(/\?/g) || []).length
    const emojis = (allText.match(/[\p{Emoji}]/gu) || []).length

    // Calculate formality
    const formalIndicators = ['therefore', 'consequently', 'furthermore', 'moreover']
    const casualIndicators = ['lol', 'haha', 'yeah', 'gonna', 'wanna']
    const formalCount = formalIndicators.filter(w => allText.toLowerCase().includes(w)).length
    const casualCount = casualIndicators.filter(w => allText.toLowerCase().includes(w)).length
    const formality = Math.max(0, Math.min(1, 0.5 + (formalCount - casualCount) * 0.1))

    // Calculate enthusiasm
    const enthusiasm = Math.min(1,
      exclamations / Math.max(1, texts.length) * 0.5 +
      emojis / Math.max(1, words.length) * 10
    )

    // Determine primary tone
    let primaryTone = 'Casual'
    if (enthusiasm > 0.6) primaryTone = 'Enthusiastic'
    else if (formality > 0.6) primaryTone = 'Professional'
    else if (questions > exclamations * 2) primaryTone = 'Inquisitive'

    // Secondary tone
    let secondaryTone = 'Friendly'
    if (casualCount > 2) secondaryTone = 'Playful'
    else if (formality > 0.5) secondaryTone = 'Precise'

    return {
      voice: {
        tone: {
          primary: primaryTone,
          secondary: secondaryTone,
          confidence: 0.8
        },
        formality,
        humor: Math.min(1, emojis * 0.05 + casualCount * 0.1),
        sarcasm: 0.3,
        enthusiasm,
        directness: 0.5
      },
      patterns: {
        sentence_length: {
          mean: words.length / Math.max(1, texts.length),
          stddev: 5
        },
        emoji_usage: {
          frequency: emojis > 10 ? 'high' : emojis > 5 ? 'medium' : 'low',
          top_emojis: []
        },
        punctuation: {
          exclamation_frequency: exclamations / Math.max(1, words.length),
          question_frequency: questions / Math.max(1, words.length)
        }
      },
      domains: [],
      values: [],
      knowledge: {
        frequent_terms: [],
        topics: { primary: [], secondary: [] }
      }
    }
  }

  private getDefaultPersonality(): IdiomarkFile['personality'] {
    return {
      voice: {
        tone: { primary: 'Casual', secondary: 'Friendly', confidence: 0.5 },
        formality: 0.5,
        humor: 0.5,
        sarcasm: 0.3,
        enthusiasm: 0.5,
        directness: 0.5
      },
      patterns: {
        sentence_length: { mean: 12, stddev: 5 },
        emoji_usage: { frequency: 'medium', top_emojis: [] },
        punctuation: { exclamation_frequency: 0.1, question_frequency: 0.05 }
      },
      domains: [],
      values: [],
      knowledge: { frequent_terms: [], topics: { primary: [], secondary: [] } }
    }
  }

  /**
   * Get supported platforms
   */
  getSupportedPlatforms(): string[] {
    return supportedPlatforms
  }
}

// ============================================================
// Singleton Instance
// ============================================================

export const extractionService = new ExtractionService()

// ============================================================
// Convenience Functions
// ============================================================

export async function extractPersonality(request: ExtractionRequest): Promise<ExtractionResult> {
  return extractionService.extract(request)
}

export function getSupportedPlatforms(): string[] {
  return extractionService.getSupportedPlatforms()
}
