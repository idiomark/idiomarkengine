/**
 * PCP Extraction Service
 *
 * A unified extraction layer that sits between doors (api-fun, api-core, etc.)
 * and the shared adapter infrastructure.
 *
 * This service:
 * 1. Initializes the adapter registry with all available adapters
 * 2. Provides a simple API for extraction from any combination of platforms
 * 3. Normalizes output to PCP v1.0 format
 */

import {
  AdapterRegistry,
  type AdapterInfo,
  type AdapterCategory,
  type AuthType
} from '@pcp/core/adapters/registry'
import type { PlatformAdapter, NormalizedContent, RawContent } from '@pcp/core/types'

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
  /** Generated PCP v1.0 file */
  pcp: PCPFile

  /** Metadata about the extraction */
  metadata: {
    platforms: string[]
    totalItems: number
    timeframe: { from: string; to: string }
    extractedAt: string
    errors: Array<{ platform: string; error: string }>
  }
}

export interface PCPFile {
  pcp: '1.0.0'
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
// Service Implementation
// ============================================================

export class ExtractionService {
  private registry: AdapterRegistry
  private initialized: boolean = false

  constructor() {
    this.registry = new AdapterRegistry()
  }

  /**
   * Initialize the service by registering all available adapters
   */
  async initialize(): Promise<void> {
    if (this.initialized) return

    // Register all adapters
    // In production, this would dynamically load from @pcp/adapters-* packages
    await this.registerAdapters()

    this.initialized = true
  }

  /**
   * Register all available adapters
   */
  private async registerAdapters(): Promise<void> {
    const adapters: AdapterInfo[] = [
      // GitHub
      {
        name: 'github',
        displayName: 'GitHub',
        description: 'Extract from commits, issues, PRs, discussions',
        version: '1.0.0',
        type: 'code',
        category: 'development',
        authType: 'oauth2',
        packageName: '@pcp/adapters-github',
        enabled: true
      },
      // Twitter
      {
        name: 'twitter',
        displayName: 'Twitter/X',
        description: 'Extract from tweets, replies, likes',
        version: '1.0.0',
        type: 'code',
        category: 'social',
        authType: 'bearer_token',
        packageName: '@pcp/adapters-twitter',
        enabled: true
      },
      // Reddit
      {
        name: 'reddit',
        displayName: 'Reddit',
        description: 'Extract from posts, comments',
        version: '1.0.0',
        type: 'code',
        category: 'social',
        authType: 'oauth2',
        packageName: '@pcp/adapters-reddit',
        enabled: true
      },
      // LinkedIn
      {
        name: 'linkedin',
        displayName: 'LinkedIn',
        description: 'Extract from posts, articles',
        version: '1.0.0',
        type: 'code',
        category: 'social',
        authType: 'oauth2',
        packageName: '@pcp/adapters-linkedin',
        enabled: true
      },
      // Mastodon
      {
        name: 'mastodon',
        displayName: 'Mastodon',
        description: 'Extract from toots, boosts',
        version: '1.0.0',
        type: 'code',
        category: 'social',
        authType: 'bearer_token',
        packageName: '@pcp/adapters-mastodon',
        enabled: true
      },
      // Bluesky
      {
        name: 'bluesky',
        displayName: 'Bluesky',
        description: 'Extract from posts, likes',
        version: '1.0.0',
        type: 'code',
        category: 'social',
        authType: 'custom',
        packageName: '@pcp/adapters-bluesky',
        enabled: true
      },
      // DEV.to
      {
        name: 'devto',
        displayName: 'DEV.to',
        description: 'Extract from posts, comments',
        version: '1.0.0',
        type: 'code',
        category: 'content',
        authType: 'api_key',
        packageName: '@pcp/adapters-devto',
        enabled: true
      },
      // Medium
      {
        name: 'medium',
        displayName: 'Medium',
        description: 'Extract from articles, responses',
        version: '1.0.0',
        type: 'code',
        category: 'content',
        authType: 'bearer_token',
        packageName: '@pcp/adapters-medium',
        enabled: true
      },
      // Add more adapters as needed...
    ]

    this.registry.registerMany(adapters)
  }

  /**
   * Extract personality from specified platforms
   */
  async extract(request: ExtractionRequest): Promise<ExtractionResult> {
    await this.initialize()

    const { platforms, username, auth = {}, options = {} } = request
    const errors: Array<{ platform: string; error: string }> = []
    const allContent: NormalizedContent[] = []
    const sources: string[] = []

    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate || new Date()

    // Extract from each platform
    for (const platform of platforms) {
      try {
        const adapterAuth = auth[platform]
        const adapter = await this.registry.get(platform, { auth: adapterAuth })

        // Fetch raw content
        const rawContent = await adapter.fetchData({
          limit: options.limit || 100,
          startDate,
          endDate,
          includeReplies: options.includeReplies ?? true
        })

        // Normalize content
        const normalized = rawContent.map(raw => adapter.normalize(raw))
        allContent.push(...normalized)
        sources.push(platform)

      } catch (error) {
        errors.push({
          platform,
          error: error instanceof Error ? error.message : String(error)
        })
      }
    }

    // Generate PCP file from collected content
    const pcp = await this.generatePCP(username, allContent, sources, startDate, endDate)

    return {
      pcp,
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
   * Generate a PCP v1.0 file from normalized content
   */
  private async generatePCP(
    username: string,
    content: NormalizedContent[],
    sources: string[],
    startDate: Date,
    endDate: Date
  ): Promise<PCPFile> {
    // Analyze content for personality traits
    // This would integrate with @pcp/core's analyzer in production

    const personality = this.analyzeContent(content)

    return {
      pcp: '1.0.0',
      id: `pcp_${username.toLowerCase()}_${Date.now()}`,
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
  private analyzeContent(content: NormalizedContent[]): PCPFile['personality'] {
    // Simple analysis - in production this would use @pcp/core's analyzer
    const texts = content.map(c => c.text).filter(Boolean)

    // Extract basic patterns
    const allText = texts.join(' ')
    const words = allText.split(/\s+/)

    // Analyze tone
    const exclamations = (allText.match(/!/g) || []).length
    const questions = (allText.match(/\?/g) || []).length
    const emojis = (allText.match(/[\p{Emoji}]/gu) || []).length

    // Calculate formality (simple heuristic)
    const formalIndicators = ['therefore', 'consequently', 'furthermore', 'moreover']
    const casualIndicators = ['lol', 'haha', 'yeah', 'gonna', 'wanna']
    const formalCount = formalIndicators.filter(w => allText.toLowerCase().includes(w)).length
    const casualCount = casualIndicators.filter(w => allText.toLowerCase().includes(w)).length

    const formality = Math.max(0, Math.min(1, 0.5 + (formalCount - casualCount) * 0.1))

    // Calculate enthusiasm
    const enthusiasm = Math.min(1, exclamations / Math.max(1, texts.length) * 0.5 + emojis / Math.max(1, words.length) * 10)

    return {
      voice: {
        tone: {
          primary: enthusiasm > 0.6 ? 'enthusiastic' : formality > 0.6 ? 'professional' : 'casual',
          secondary: questions > exclamations ? 'inquisitive' : 'direct',
          confidence: 0.8
        },
        formality,
        humor: Math.min(1, emojis * 0.05 + casualCount * 0.1),
        sarcasm: 0.3, // Would need sentiment analysis
        enthusiasm,
        directness: 0.5
      },
      patterns: {
        sentence_length: {
          mean: words.length / Math.max(1, texts.length),
          stddev: 0
        },
        emoji_usage: {
          frequency: emojis > 10 ? 'high' : emojis > 5 ? 'medium' : 'low',
          top_emojis: [] // Would extract actual emojis
        },
        punctuation: {
          exclamation_frequency: exclamations / Math.max(1, words.length),
          question_frequency: questions / Math.max(1, words.length)
        }
      },
      domains: [], // Would extract from content analysis
      values: [], // Would extract from sentiment analysis
      knowledge: {
        frequent_terms: [], // Would extract with TF-IDF
        topics: { primary: [], secondary: [] }
      }
    }
  }

  /**
   * Get available platforms
   */
  getAvailablePlatforms(): AdapterInfo[] {
    return this.registry.list({ enabled: true })
  }

  /**
   * Get registry stats
   */
  getStats() {
    return this.registry.getStats()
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

export function getAvailablePlatforms(): AdapterInfo[] {
  return extractionService.getAvailablePlatforms()
}
