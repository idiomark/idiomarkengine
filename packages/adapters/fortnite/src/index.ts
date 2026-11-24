/**
 * Fortnite Adapter for Idiomark
 *
 * Fetches player statistics and match history from Fortnite API
 * Extracts personality signals for Idiomark analysis
 *
 * Note: Uses third-party tracker APIs (e.g., FortniteTracker, FortniteAPI)
 * as Epic Games doesn't provide a public API for player stats.
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

import type {
  FortniteAuth,
  FortniteUser,
  FortniteMatch,
  FortniteActivity,
  FortniteFetchOptions,
  FortniteAdapterOutput
} from './types'

export type {
  FortniteAuth,
  FortniteUser,
  FortniteMatch,
  FortniteActivity,
  FortniteFetchOptions,
  FortniteAdapterOutput
}

// ============================================
// Error Classes
// ============================================

export class FortniteAdapterError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number
  ) {
    super(message)
    this.name = 'FortniteAdapterError'
  }
}

export class FortniteAuthError extends FortniteAdapterError {
  constructor(message = 'Authentication failed') {
    super(message, 'AUTH_FAILED', 401)
    this.name = 'FortniteAuthError'
  }
}

export class FortniteRateLimitError extends FortniteAdapterError {
  constructor() {
    super('Rate limit exceeded. Please wait before making more requests.', 'RATE_LIMIT_EXCEEDED', 429)
    this.name = 'FortniteRateLimitError'
  }
}

export class FortniteUserNotFoundError extends FortniteAdapterError {
  constructor(accountName: string) {
    super(`User not found: ${accountName}`, 'USER_NOT_FOUND', 404)
    this.name = 'FortniteUserNotFoundError'
  }
}

// ============================================
// Main Adapter Class
// ============================================

export class FortniteAdapter implements PlatformAdapter {
  readonly name = 'fortnite'
  private auth: FortniteAuth
  private baseURL = 'https://fortnite-api.com'
  private currentUser?: FortniteUser
  private requestCount = 0
  private readonly maxRequestsPerMinute = 60
  private requestResetTime = Date.now() + 60000

  constructor(auth: FortniteAuth) {
    this.auth = auth
  }

  /**
   * Authenticate with Fortnite API
   */
  async authenticate(): Promise<boolean> {
    try {
      await this.checkRateLimit()

      const accountName = this.auth.accountName
      const platform = this.auth.platform || 'epic'

      // Try to fetch user stats to verify auth
      const response = await fetch(
        `${this.baseURL}/v1/stats/${accountName}?platform=${platform}`,
        {
          headers: {
            'Authorization': `Bearer ${this.auth.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      )

      if (response.status === 401) {
        throw new FortniteAuthError('Invalid API key')
      }

      if (response.status === 404) {
        throw new FortniteUserNotFoundError(accountName)
      }

      if (response.status === 429) {
        throw new FortniteRateLimitError()
      }

      if (!response.ok) {
        throw new FortniteAuthError(`Authentication failed: ${response.statusText}`)
      }

      const data = await response.json() as FortniteStatsResponse
      this.currentUser = data.data
      return true
    } catch (error) {
      if (error instanceof FortniteAdapterError) {
        throw error
      }
      throw new FortniteAuthError(`Authentication error: ${(error as Error).message}`)
    }
  }

  /**
   * Fetch data from Fortnite API
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const fortniteOptions = options as unknown as FortniteFetchOptions

    // Authenticate first
    if (!this.currentUser) {
      await this.authenticate()
    }

    const allContent: RawContent[] = []

    // Fetch player stats
    const stats = await this.fetchPlayerStats()
    allContent.push(this.statsToContent(stats))

    // Fetch match history
    if (fortniteOptions.includeMatches) {
      const matches = await this.fetchMatchHistory(fortniteOptions)
      allContent.push(...matches.map(m => this.matchToContent(m)))
    }

    return allContent
  }

  /**
   * Fetch player statistics
   */
  async fetchPlayerStats(): Promise<FortniteUser> {
    if (this.currentUser) {
      return this.currentUser
    }

    await this.checkRateLimit()

    try {
      const accountName = this.auth.accountName
      const platform = this.auth.platform || 'epic'

      const response = await fetch(
        `${this.baseURL}/v1/stats/${accountName}?platform=${platform}`,
        {
          headers: {
            'Authorization': `Bearer ${this.auth.apiKey}`
          }
        }
      )

      if (!response.ok) {
        throw new FortniteAdapterError('Failed to fetch player stats', response.status)
      }

      const data = await response.json() as FortniteStatsResponse
      const user = assertFortniteUser(data?.data, response.status)
      return this.currentUser = user
    } catch (error) {
      if (error instanceof FortniteAdapterError) {
        throw error
      }
      throw new FortniteAdapterError(`Failed to fetch stats: ${(error as Error).message}`)
    }
  }

  /**
   * Fetch match history
   */
  private async fetchMatchHistory(options: FortniteFetchOptions = {}): Promise<FortniteMatch[]> {
    await this.checkRateLimit()

    const { limit = 50 } = options

    try {
      const accountName = this.auth.accountName
      const platform = this.auth.platform || 'epic'

      const response = await fetch(
        `${this.baseURL}/v1/matches/${accountName}?platform=${platform}&limit=${limit}`,
        {
          headers: {
            'Authorization': `Bearer ${this.auth.apiKey}`
          }
        }
      )

      if (!response.ok) {
        throw new FortniteAdapterError('Failed to fetch matches', response.status)
      }

      const data = await response.json() as { data: FortniteMatch[] }
      return data.data || []
    } catch (error) {
      if (error instanceof FortniteAdapterError) {
        throw error
      }
      throw new FortniteAdapterError(`Failed to fetch matches: ${(error as Error).message}`)
    }
  }

  /**
   * Convert stats to content format
   */
  private statsToContent(stats: FortniteUser): RawContent {
    const text = [
      `Overall Score: ${stats.stats.all.overallScore}`,
      `Win Rate: ${(stats.stats.all.winRate * 100).toFixed(1)}%`,
      `K/D: ${stats.stats.all.kd.toFixed(2)}`,
      `Matches: ${stats.stats.all.matchesPlayed}`
    ].join('\n')

    return {
      id: stats.account.id,
      type: 'post',
      text,
      timestamp: new Date().toISOString(),
      created_at: new Date().toISOString(),
      author: {
        id: stats.account.id,
        username: stats.account.name,
        name: stats.account.name
      },
      metrics: {
        likes: stats.stats.all.top1,
        shares: stats.stats.squad?.top1 || 0
      },
      raw: stats
    } as RawContent
  }

  /**
   * Convert match to content format
   */
  private matchToContent(match: FortniteMatch): RawContent {
    const text = [
      `Mode: ${match.mode}`,
      `Placement: ${this.formatPlacement(match.placement)}`,
      `Kills: ${match.kills}`,
      `Damage: ${match.damage}`
    ].join(' | ')

    return {
      id: match.id,
      type: 'post',
      text,
      timestamp: match.timestamp,
      created_at: match.timestamp,
      author: {
        id: this.auth.accountName,
        username: this.auth.accountName,
        name: this.auth.accountName
      },
      metrics: {
        likes: match.placement === 1 ? 1 : 0
      },
      raw: match
    } as RawContent
  }

  /**
   * Format placement as readable text
   */
  private formatPlacement(placement: number): string {
    if (placement === 1) return 'Victory Royale! 🏆'
    if (placement <= 5) return `Top ${placement}`
    if (placement <= 10) return `Top 10`
    if (placement <= 25) return `Top 25`
    return 'Top 50'
  }

  /**
   * Normalize to Idiomark format
   */
  normalize(raw: RawContent): NormalizedContent {
    return {
      id: raw.id,
      platform: this.name,
      type: raw.type === 'text' ? 'post' : 'comment',
      text: raw.text,
      timestamp: raw.created_at,
      author: raw.author,
      metrics: raw.metrics,
      raw: raw.raw
    }
  }

  /**
   * Extract personality signals from Fortnite data
   */
  extractPersonalitySignals(content: RawContent[]): FortniteAdapterOutput['personalitySignals'] {
    const stats = this.currentUser?.stats

    if (!stats) {
      return this.getDefaultSignals()
    }

    const all = stats.all
    const solo = stats.solo
    const duo = stats.duo
    const squad = stats.squad

    // Voice analysis
    const commonPhrases: string[] = []
    const emojiUsage: Array<{ emoji: string; count: number }> = []
    const slang = ['victory royale', 'bots', 'sweat', 'crank', '90s', 'tryhard', 'bt']

    // Interests
    const favoriteModes = this.analyzeFavoriteModes(solo, duo, squad)
    const weaponPreferences = this.analyzeWeapons(content)
    const mapPreferences = ['Diverse maps', 'Variety']

    // Values
    const competitiveness = this.analyzeCompetitiveness(all)
    const teamwork = this.analyzeTeamwork(duo, squad)
    const strategicThinking = this.analyzeStrategy(all)
    const persistence = this.analyzePersistence(all)
    const creativity = this.analyzeCreativity(content)

    // Gaming patterns
    const playstyle = this.detectPlayStyle(solo, duo, squad)
    const preferredTimeOfDay = this.analyzeTimePatterns(content)

    return {
      voice: {
        commonPhrases,
        emojiUsage,
        slang
      },
      communication: {
        messageCount: 0,
        avgMessageLength: 0,
        voiceChatActivity: 0
      },
      interests: {
        favoriteModes,
        favoritePlaylists: [],
        weaponPreferences,
        mapPreferences
      },
      values: {
        competitiveness,
        teamwork,
        strategicThinking,
        persistence,
        creativity
      },
      gaming: {
        playstyle,
        performance: {
          killsPerMatch: all.kd || 0,
          deathsPerMatch: 0,
          survivalTime: all.minutesPlayed / (all.matchesPlayed || 1)
        },
        preferredTimeOfDay,
        improvementRate: this.calculateImprovement(content)
      }
    }
  }

  /**
   * Get default signals when no data available
   */
  private getDefaultSignals(): FortniteAdapterOutput['personalitySignals'] {
    return {
      voice: { commonPhrases: [], emojiUsage: [], slang: [] },
      communication: { messageCount: 0, avgMessageLength: 0, voiceChatActivity: 0 },
      interests: { favoriteModes: [], favoritePlaylists: [], weaponPreferences: [], mapPreferences: [] },
      values: { competitiveness: 0.5, teamwork: 0.5, strategicThinking: 0.5, persistence: 0.5, creativity: 0.5 },
      gaming: {
        playstyle: ['unknown'],
        performance: { killsPerMatch: 0, deathsPerMatch: 0, survivalTime: 0 },
        preferredTimeOfDay: [],
        improvementRate: 0
      }
    }
  }

  /**
   * Get structured output for Idiomark analysis
   */
  async getStructuredOutput(options: FortniteFetchOptions = {}): Promise<FortniteAdapterOutput> {
    const content = await this.fetchData(options)

    const personalitySignals = this.extractPersonalitySignals(content)

    const stats = this.currentUser?.stats?.all
    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate || new Date()

    return {
      rawContent: content.map((c: any) => c.text || ''),
      metadata: {
        sampleSize: content.length,
        timeframe: {
          from: startDate.toISOString(),
          to: endDate.toISOString()
        },
        sources: ['fortnite'],
        accountName: this.auth.accountName,
        platform: this.auth.platform || 'epic',
        totalMatches: stats?.matchesPlayed || 0,
        totalWins: stats?.top1 || 0,
        totalKills: stats?.kills || 0,
        totalDeaths: stats?.deaths || 0,
        kd: stats?.kd || 0,
        winRate: stats?.winRate || 0,
        playtime: stats?.minutesPlayed || 0
      },
      personalitySignals
    }
  }

  // ============================================
  // Private Helper Methods
  // ============================================

  private async checkRateLimit(): Promise<void> {
    const now = Date.now()

    if (now > this.requestResetTime) {
      this.requestCount = 0
      this.requestResetTime = now + 60000
    }

    if (this.requestCount >= this.maxRequestsPerMinute) {
      const waitTime = this.requestResetTime - now
      console.warn(`Rate limit reached. Waiting ${Math.ceil(waitTime / 1000)}s...`)
      await new Promise(resolve => setTimeout(resolve, waitTime))
      this.requestCount = 0
    }

    this.requestCount++
  }

  private analyzeFavoriteModes(solo: any, duo: any, squad: any): string[] {
    const modes: Array<{ name: string; score: number }> = []

    if (solo) {
      modes.push({ name: 'solo', score: solo.wins || 0 })
    }
    if (duo) {
      modes.push({ name: 'duo', score: duo.wins || 0 })
    }
    if (squad) {
      modes.push({ name: 'squad', score: squad.wins || 0 })
    }

    return modes
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(m => m.name)
  }

  private analyzeWeapons(content: RawContent[]): string[] {
    const weapons = ['assault rifle', 'shotgun', 'sniper', 'smg', 'pistol', 'ar', 'rpg', 'minigun']
    const found = new Set<string>()

    for (const item of content) {
      const text = item.text?.toLowerCase() || ''
      for (const weapon of weapons) {
        if (text.includes(weapon)) {
          found.add(weapon)
        }
      }
    }

    return Array.from(found)
  }

  private analyzeCompetitiveness(all: any): number {
    // Based on KD ratio and win rate
    const kdScore = Math.min(1, all.kd / 5) // 5.0+ is very competitive
    const winRateScore = all.winRate || 0

    return (kdScore + winRateScore) / 2
  }

  private analyzeTeamwork(duo: any, squad: any): number {
    if (!duo && !squad) return 0

    const duoWins = duo?.wins || 0
    const squadWins = squad?.wins || 0
    const teamWins = duoWins + squadWins

    // Higher team wins = better teamwork preference
    return Math.min(1, teamWins / 100)
  }

  private analyzeStrategy(all: any): number {
    // Strategy based on survival and placement consistency
    const top10Rate = (all?.top10 || 0) / (all?.matchesPlayed || 1)
    const top5Rate = (all?.top5 || 0) / (all?.matchesPlayed || 1)

    return (top10Rate + top5Rate) / 2
  }

  private analyzePersistence(all: any): number {
    // Based on matches played and continued play
    const playtime = all?.minutesPlayed || 0
    const matches = all?.matchesPlayed || 0

    return Math.min(1, playtime / 10000) // 10000+ minutes = highly persistent
  }

  private analyzeCreativity(content: RawContent[]): number {
    const creativeKeywords = ['build', 'edit', 'creative', 'trap', 'tower', 'base', 'structure']
    let matches = 0

    for (const item of content) {
      const text = item.text?.toLowerCase() || ''
      for (const keyword of creativeKeywords) {
        if (text.includes(keyword)) {
          matches++
          break
        }
      }
    }

    return Math.min(1, matches / Math.max(1, content.length / 20))
  }

  private detectPlayStyle(solo: any, duo: any, squad: any): string[] {
    const styles = new Set<string>()

    if (solo && solo.wins > 50) styles.add('solo player')
    if (duo && duo.wins > solo.wins) styles.add('duo player')
    if (squad && squad.wins > 50) styles.add('squad player')

    // Check for aggressive playstyle (high KD)
    if (solo && solo.kd > 3) styles.add('aggressive')
    if (solo && solo.kd < 1) styles.add('strategic')

    return Array.from(styles)
  }

  private analyzeTimePatterns(content: RawContent[]): string[] {
    // Extract time patterns from match timestamps
    const hourCounts = new Map<number, number>()

    for (const item of content) {
      const date = new Date(item.timestamp)
      const hour = date.getHours()
      hourCounts.set(hour, (hourCounts.get(hour) || 0) + 1)
    }

    const periods = {
      'early morning (6-9)': 0,
      'mid-morning (9-12)': 0,
      'afternoon (12-17)': 0,
      'evening (17-21)': 0,
      'late night (21-6)': 0
    }

    for (const [hour, count] of hourCounts) {
      if (hour >= 6 && hour < 9) periods['early morning (6-9)'] += count
      else if (hour >= 9 && hour < 12) periods['mid-morning (9-12)'] += count
      else if (hour >= 12 && hour < 17) periods['afternoon (12-17)'] += count
      else if (hour >= 17 && hour < 21) periods['evening (17-21)'] += count
      else periods['late night (21-6)'] += count
    }

    return Object.entries(periods)
      .sort((a, b) => b[1] - a[1])
      .filter(([_, count]) => count > 0)
      .slice(0, 3)
      .map(([period]) => period)
  }

  private calculateImprovement(content: RawContent[]): number {
    // Simplified improvement calculation
    // In real implementation, would compare recent vs older matches
    return 0.5 // Default neutral value
  }
}

// ============================================
// Convenience Factory Functions
// ============================================

/**
 * Create a Fortnite adapter instance
 */
export function createFortniteAdapter(
  apiKey: string,
  accountName: string,
  options?: {
    platform?: FortniteAuth['platform']
    trackerUrl?: string
  }
): FortniteAdapter {
  return new FortniteAdapter({
    apiKey,
    accountName,
    platform: options?.platform || 'epic',
    trackerUrl: options?.trackerUrl
  })
}

/**
 * Quick fetch of Fortnite stats
 */
export async function fetchFortniteStats(
  apiKey: string,
  accountName: string,
  options?: FortniteFetchOptions & { platform?: FortniteAuth['platform'] }
): Promise<FortniteAdapterOutput> {
  const adapter = createFortniteAdapter(apiKey, accountName, options)
  return adapter.getStructuredOutput(options)
}

// ============================================
// Helpers
// ============================================

/**
 * Assert that a stats response contained user data
 */
function assertFortniteUser(user: FortniteUser | undefined, statusCode?: number): FortniteUser {
  if (!user) {
    throw new FortniteAdapterError(
      'Fortnite API returned no user data',
      'INVALID_RESPONSE',
      statusCode
    )
  }
  return user
}
