/**
 * Roblox Adapter for Idiomark
 *
 * Fetches user data, game history, and activity from Roblox API
 * Extracts personality signals for Idiomark analysis
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

import type {
  RobloxAuth,
  RobloxUser,
  RobloxGame,
  RobloxActivity,
  RobloxChatMessage,
  RobloxFetchOptions,
  RobloxAdapterOutput
} from './types'

export type {
  RobloxAuth,
  RobloxUser,
  RobloxGame,
  RobloxActivity,
  RobloxChatMessage,
  RobloxFetchOptions,
  RobloxAdapterOutput
}

// ============================================
// Error Classes
// ============================================

export class RobloxAdapterError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number
  ) {
    super(message)
    this.name = 'RobloxAdapterError'
  }
}

export class RobloxAuthError extends RobloxAdapterError {
  constructor(message = 'Authentication failed') {
    super(message, 'AUTH_FAILED', 401)
    this.name = 'RobloxAuthError'
  }
}

export class RobloxRateLimitError extends RobloxAdapterError {
  constructor() {
    super('Rate limit exceeded. Please wait before making more requests.', 'RATE_LIMIT_EXCEEDED', 429)
    this.name = 'RobloxRateLimitError'
  }
}

export class RobloxUserNotFoundError extends RobloxAdapterError {
  constructor(username: string) {
    super(`User not found: ${username}`, 'USER_NOT_FOUND', 404)
    this.name = 'RobloxUserNotFoundError'
  }
}

// ============================================
// Main Adapter Class
// ============================================

export class RobloxAdapter implements PlatformAdapter {
  readonly name = 'roblox'
  private auth: RobloxAuth
  private baseURL = 'https://users.roblox.com'
  private gamesBaseURL = 'https://games.roblox.com'
  private currentUser?: RobloxUser
  private requestCount = 0
  private readonly maxRequestsPerMinute = 60
  private requestResetTime = Date.now() + 60000

  constructor(auth: RobloxAuth) {
    this.auth = auth
  }

  /**
   * Authenticate with Roblox
   */
  async authenticate(): Promise<boolean> {
    try {
      await this.checkRateLimit()

      const response = await fetch(`${this.baseURL}/v1/users/authenticated`, {
        headers: {
          'Cookie': `.ROBLOSECURITY=${this.auth.cookie}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.status === 401) {
        throw new RobloxAuthError('Invalid cookie token')
      }

      if (response.status === 429) {
        throw new RobloxRateLimitError()
      }

      if (!response.ok) {
        throw new RobloxAuthError(`Authentication failed: ${response.statusText}`)
      }

      const data = await response.json() as { user: RobloxUser }
      this.currentUser = data.user
      return true
    } catch (error) {
      if (error instanceof RobloxAdapterError) {
        throw error
      }
      throw new RobloxAuthError(`Authentication error: ${(error as Error).message}`)
    }
  }

  /**
   * Fetch data from Roblox
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const robloxOptions = options as unknown as RobloxFetchOptions

    // Authenticate first
    if (!this.currentUser) {
      await this.authenticate()
    }

    const allContent: RawContent[] = []

    // Fetch user profile
    const userProfile = await this.fetchUserProfile()
    allContent.push({
      id: userProfile.id,
      type: 'post',
      text: userProfile.description || '',
      timestamp: userProfile.created,
      created_at: userProfile.created,
      author: {
        id: userProfile.id,
        username: userProfile.username,
        name: userProfile.displayName
      },
      raw: userProfile
    } as RawContent)

    // Fetch games played
    if (robloxOptions.includeGames !== false) {
      const games = await this.fetchGamesHistory(robloxOptions)
      allContent.push(...games as unknown as RawContent[])
    }

    // Fetch friend activity
    if (robloxOptions.includeFriends) {
      const friends = await this.fetchFriendsActivity(robloxOptions)
      allContent.push(...friends as unknown as RawContent[])
    }

    // Fetch chat history
    if (robloxOptions.includeChat) {
      const chat = await this.fetchChatHistory(robloxOptions)
      allContent.push(...chat as unknown as RawContent[])
    }

    return allContent
  }

  /**
   * Fetch user profile information
   */
  async fetchUserProfile(): Promise<RobloxUser> {
    if (this.currentUser) {
      return this.currentUser
    }

    await this.checkRateLimit()

    try {
      const response = await fetch(`${this.baseURL}/v1/users/authenticated`, {
        headers: {
          'Cookie': `.ROBLOSECURITY=${this.auth.cookie}`
        }
      })

      if (!response.ok) {
        throw new RobloxAdapterError('Failed to fetch user profile', response.status)
      }

      const data = await response.json() as { user: RobloxUser }
      this.currentUser = data.user
      return this.currentUser
    } catch (error) {
      if (error instanceof RobloxAdapterError) {
        throw error
      }
      throw new RobloxAdapterError(`Failed to fetch user: ${(error as Error).message}`)
    }
  }

  /**
   * Fetch user's game history
   */
  private async fetchGamesHistory(options: RobloxFetchOptions = {}): Promise<RobloxGame[]> {
    await this.checkRateLimit()

    const { limit = 50 } = options

    try {
      const userId = this.currentUser!.id
      const response = await fetch(
        `${this.gamesBaseURL}/v2/users/${userId}/games?limit=${limit}`,
        {
          headers: {
            'Cookie': `.ROBLOSECURITY=${this.auth.cookie}`,
            'Accept': 'application/json'
          }
        }
      )

      if (!response.ok) {
        throw new RobloxAdapterError('Failed to fetch games', response.status)
      }

      const data = await response.json() as { data: Array<{ id: string; name: string; rootPlace: any }> }
      return data.data.map((game: any) => ({
        id: game.id,
        name: game.name,
        description: game.rootPlace?.description || '',
        creator: {
          id: game.rootPlace?.creator?.id || '',
          username: game.rootPlace?.creator?.name || 'Roblox'
        },
        playing: game.rootPlace?.playerCount || 0,
        visits: game.rootPlace?.visits || 0,
        upvotes: game.rootPlace?.votes?.upCount || 0,
        downvotes: game.rootPlace?.votes?.downCount || 0,
        favorited: game.rootPlace?.favorites || 0,
        created: game.rootPlace?.created || '',
        updated: game.rootPlace?.updated || '',
        genre: game.rootPlace?.genre || 'All',
        maxPlayers: game.rootPlace?.maxPlayers || 0
      }))
    } catch (error) {
      if (error instanceof RobloxAdapterError) {
        throw error
      }
      throw new RobloxAdapterError(`Failed to fetch games: ${(error as Error).message}`)
    }
  }

  /**
   * Fetch friend activity
   */
  private async fetchFriendsActivity(options: RobloxFetchOptions = {}): Promise<RobloxActivity[]> {
    await this.checkRateLimit()

    const { limit = 50 } = options

    try {
      const userId = this.currentUser!.id
      const response = await fetch(
        `${this.baseURL}/v1/users/${userId}/friends/activity?limit=${limit}`,
        {
          headers: {
            'Cookie': `.ROBLOSECURITY=${this.auth.cookie}`
          }
        }
      )

      if (!response.ok) {
        // Friends endpoint might fail, return empty
        return []
      }

      const data = await response.json() as { data: Array<any> }
      return data.data.map((activity: any) => ({
        id: activity.id || `activity_${Date.now()}_${Math.random()}`,
        type: activity.type || 'friend_added',
        timestamp: activity.created || new Date().toISOString(),
        content: activity.content || '',
        metadata: {
          friendId: activity.friendId,
          friendName: activity.friendName
        }
      }))
    } catch {
      return []
    }
  }

  /**
   * Fetch chat history
   */
  private async fetchChatHistory(options: RobloxFetchOptions = {}): Promise<RobloxChatMessage[]> {
    // Note: Roblox chat API requires special permissions
    // This is a placeholder for when chat API is available
    return []
  }

  /**
   * Normalize to Idiomark format
   */
  normalize(raw: RawContent): NormalizedContent {
    const item = raw as any

    // Handle game data
    if (item.playing !== undefined) {
      return {
        id: item.id,
        platform: this.name,
        type: 'post',
        text: `Played ${item.name} - ${item.description || ''}`,
        timestamp: item.created || new Date().toISOString(),
        author: {
          id: item.creator?.id || 'roblox',
          username: item.creator?.username || 'Roblox',
          name: item.creator?.username || 'Roblox'
        },
        metrics: {
          likes: item.upvotes,
          shares: item.favorited
        },
        metadata: {
          game: item.name,
          genre: item.genre,
          visits: item.visits,
          playing: item.playing
        },
        raw: item
      }
    }

    // Handle user profile
    if (item.description !== undefined) {
      return {
        id: item.id,
        platform: this.name,
        type: 'post',
        text: item.description,
        timestamp: item.created || new Date().toISOString(),
        author: {
          id: item.id,
          username: item.username,
          name: item.displayName
        },
        raw: item
      }
    }

    return raw as unknown as NormalizedContent
  }

  /**
   * Extract personality signals from Roblox data
   */
  extractPersonalitySignals(content: RawContent[]): RobloxAdapterOutput['personalitySignals'] {
    const games = content.filter((c: any) => c.playing !== undefined) as any[]
    const profile = content.find((c: any) => c.friendCount !== undefined) as any

    // Voice analysis
    const commonPhrases = this.extractCommonPhrases(content)
    const emojiUsage = this.extractEmojiUsage(content)
    const slang = this.extractSlang(content)

    // Interests
    const favoriteGenres = this.extractGenres(games)
    const favoriteGames = this.extractFavoriteGames(games)
    const mentionedCreators = this.extractCreators(games)

    // Values
    const sociability = profile?.friendCount ? Math.min(1, profile.friendCount / 200) : 0
    const creativity = this.analyzeCreativity(games)
    const leadership = this.analyzeLeadership(games)
    const competitiveness = this.analyzeCompetitiveness(games)
    const exploration = this.analyzeExploration(games)

    // Gaming patterns
    const playstyle = this.detectPlayStyle(games)
    const preferredGameTypes = this.detectGameTypes(games)
    const socialVsSolo = this.analyzeSocialVsSolo(games)

    return {
      voice: {
        commonPhrases,
        emojiUsage,
        slang
      },
      communication: {
        messageCount: content.length,
        avgMessageLength: this.avgMessageLength(content),
        chatInitiation: 0, // Would need chat data
        responseTime: 0
      },
      interests: {
        favoriteGenres,
        favoriteGames,
        mentionedCreators,
        groupInterests: []
      },
      values: {
        sociability,
        creativity,
        leadership,
        competitiveness,
        exploration
      },
      gaming: {
        playstyle,
        preferredGameTypes,
        timeOfDayPatterns: [],
        socialVsSolo
      }
    }
  }

  /**
   * Get structured output for Idiomark analysis
   */
  async getStructuredOutput(options: RobloxFetchOptions = {}): Promise<RobloxAdapterOutput> {
    const content = await this.fetchData(options)

    const games = content.filter((c: any) => c.playing !== undefined)
    const profile = content.find((c: any) => c.friendCount !== undefined)

    const personalitySignals = this.extractPersonalitySignals(content)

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
        sources: ['roblox'],
        userId: this.currentUser?.id || '',
        username: this.currentUser?.username || '',
        totalActivities: content.length,
        gamesPlayed: games.length,
        friendsCount: profile?.friendCount || 0,
        groupsCount: 0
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

  private extractCommonPhrases(content: RawContent[]): string[] {
    const phrases = new Map<string, number>()

    for (const item of content) {
      const text = typeof item.text === 'string' ? item.text : ''
      const words = text.toLowerCase().split(/\s+/)

      for (let i = 0; i < words.length - 1; i++) {
        const phrase = `${words[i]} ${words[i + 1]}`
        phrases.set(phrase, (phrases.get(phrase) || 0) + 1)
      }
    }

    return Array.from(phrases.entries())
      .filter(([_, count]) => count >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([phrase]) => phrase)
  }

  private extractEmojiUsage(content: RawContent[]): Array<{ emoji: string; count: number }> {
    const emojis = new Map<string, number>()
    const emojiRegex = /\p{Emoji}/gu

    for (const item of content) {
      const text = typeof item.text === 'string' ? item.text : ''
      const found = text.match(emojiRegex)
      found?.forEach(e => emojis.set(e, (emojis.get(e) || 0) + 1))
    }

    return Array.from(emojis.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([emoji, count]) => ({ emoji, count }))
  }

  private extractSlang(content: RawContent[]): string[] {
    const robloxSlang = [
      'oof', 'noob', 'pro', 'gg', 'ez', 'rekt',
      'abc', 'raid', 'boot', 'kick', 'ban', 'lol', 'lmao',
      'smh', 'nvm', 'brb', 'afk', 'rp', 'od'
    ]

    const found = new Set<string>()
    for (const item of content) {
      const text = typeof item.text === 'string' ? item.text.toLowerCase() : ''
      for (const slang of robloxSlang) {
        if (text.includes(slang)) {
          found.add(slang)
        }
      }
    }

    return Array.from(found)
  }

  private extractGenres(games: any[]): string[] {
    const genreCounts = new Map<string, number>()

    for (const game of games) {
      const genre = (game as any).metadata?.genre || 'Unknown'
      genreCounts.set(genre, (genreCounts.get(genre) || 0) + 1)
    }

    return Array.from(genreCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([genre]) => genre)
  }

  private extractFavoriteGames(games: any[]): string[] {
    return games
      .sort((a, b) => (b as any).playing - (a as any).playing)
      .slice(0, 10)
      .map((game: any) => game.metadata?.game || game.name)
  }

  private extractCreators(games: any[]): string[] {
    const creators = new Set<string>()

    for (const game of games) {
      const creator = game.author?.username
      if (creator) {
        creators.add(creator)
      }
    }

    return Array.from(creators).slice(0, 20)
  }

  private analyzeCreativity(games: any[]): number {
    const creativeKeywords = ['building', 'tycoon', 'simulator', 'design', 'create']
    let matches = 0

    for (const game of games) {
      const name = (game.metadata?.game || game.text || '').toLowerCase()
      for (const keyword of creativeKeywords) {
        if (name.includes(keyword)) {
          matches++
          break
        }
      }
    }

    return Math.min(1, matches / Math.max(1, games.length / 10))
  }

  private analyzeLeadership(games: any[]): number {
    const leadershipKeywords = ['military', 'war', 'clan', 'group', 'squad', 'team']
    let matches = 0

    for (const game of games) {
      const name = (game.metadata?.game || game.text || '').toLowerCase()
      for (const keyword of leadershipKeywords) {
        if (name.includes(keyword)) {
          matches++
          break
        }
      }
    }

    return Math.min(1, matches / Math.max(1, games.length / 20))
  }

  private analyzeCompetitiveness(games: any[]): number {
    const competitiveKeywords = ['battle', 'fight', 'pvp', 'competitive', 'ranking', 'leaderboard']
    let matches = 0

    for (const game of games) {
      const name = (game.metadata?.game || game.text || '').toLowerCase()
      for (const keyword of competitiveKeywords) {
        if (name.includes(keyword)) {
          matches++
          break
        }
      }
    }

    return Math.min(1, matches / Math.max(1, games.length / 15))
  }

  private analyzeExploration(games: any[]): number {
    const explorationKeywords = ['adventure', 'explore', 'survival', 'discovery', 'journey']
    let matches = 0

    for (const game of games) {
      const name = (game.metadata?.game || game.text || '').toLowerCase()
      for (const keyword of explorationKeywords) {
        if (name.includes(keyword)) {
          matches++
          break
        }
      }
    }

    return Math.min(1, matches / Math.max(1, games.length / 25))
  }

  private detectPlayStyle(games: any[]): string[] {
    const styles = new Set<string>()

    const builderKeywords = ['building', 'tycoon', 'construction', 'city']
    const fighterKeywords = ['battle', 'fight', 'war', 'shooter']
    const socialKeywords = ['roleplay', 'social', 'hangout', 'chat']
    const explorerKeywords = ['adventure', 'explore', 'survival']
    const creatorKeywords = ['create', 'design', 'studio', 'maker']

    for (const game of games) {
      const name = (game.metadata?.game || game.text || '').toLowerCase()

      if (builderKeywords.some(k => name.includes(k))) styles.add('builder')
      if (fighterKeywords.some(k => name.includes(k))) styles.add('fighter')
      if (socialKeywords.some(k => name.includes(k))) styles.add('social')
      if (explorerKeywords.some(k => name.includes(k))) styles.add('explorer')
      if (creatorKeywords.some(k => name.includes(k))) styles.add('creator')
    }

    return Array.from(styles)
  }

  private detectGameTypes(games: any[]): string[] {
    const types = new Set<string>()

    for (const game of games) {
      const genre = (game as any).metadata?.genre || 'Unknown'
      types.add(genre)
    }

    return Array.from(types)
  }

  private analyzeSocialVsSolo(games: any[]): number {
    const socialKeywords = ['multiplayer', 'online', 'team', 'clan', 'group']
    const soloKeywords = ['solo', 'single player', 'survival']

    let social = 0
    let solo = 0

    for (const game of games) {
      const name = (game.metadata?.game || game.text || '').toLowerCase()

      for (const keyword of socialKeywords) {
        if (name.includes(keyword)) {
          social++
          break
        }
      }

      for (const keyword of soloKeywords) {
        if (name.includes(keyword)) {
          solo++
          break
        }
      }
    }

    const total = social + solo
    if (total === 0) return 0.5

    return social / total
  }

  private avgMessageLength(content: RawContent[]): number {
    const textItems = content.filter(c => typeof c.text === 'string')
    if (textItems.length === 0) return 0

    const total = textItems.reduce((sum, c) => sum + (c.text?.length || 0), 0)
    return Math.round(total / textItems.length)
  }
}

// ============================================
// Convenience Factory Functions
// ============================================

/**
 * Create a Roblox adapter instance
 */
export function createRobloxAdapter(
  cookie: string,
  options?: { apiKey?: string }
): RobloxAdapter {
  return new RobloxAdapter({
    cookie,
    apiKey: options?.apiKey
  })
}


/**
 * Quick fetch of Roblox user data
 */
export async function fetchRobloxUser(
  cookie: string,
  options?: RobloxFetchOptions & { apiKey?: string }
): Promise<RobloxAdapterOutput> {
  const adapter = createRobloxAdapter(cookie, options)
  return adapter.getStructuredOutput(options)
}
