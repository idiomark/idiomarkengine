/**
 * VRChat Adapter for Idiomark
 *
 * Fetches user data, chat history, and activity from VRChat API
 * Extracts personality signals for Idiomark analysis
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

import type {
  VRChatAuth,
  VRChatUser,
  VRChatWorld,
  VRChatMessage,
  VRChatActivity,
  VRChatFetchOptions,
  VRChatAdapterOutput
} from './types'

export type {
  VRChatAuth,
  VRChatUser,
  VRChatWorld,
  VRChatMessage,
  VRChatActivity,
  VRChatFetchOptions,
  VRChatAdapterOutput
}

// ============================================
// Error Classes
// ============================================

export class VRChatAdapterError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number
  ) {
    super(message)
    this.name = 'VRChatAdapterError'
  }
}

export class VRChatAuthError extends VRChatAdapterError {
  constructor(message = 'Authentication failed') {
    super(message, 'AUTH_FAILED', 401)
    this.name = 'VRChatAuthError'
  }
}

export class VRChatRateLimitError extends VRChatAdapterError {
  constructor(retryAfter?: number) {
    super('Rate limit exceeded. Please wait before making more requests.', 'RATE_LIMIT_EXCEEDED', 429)
    this.name = 'VRChatRateLimitError'
  }
}

export class VRChatUserNotFoundError extends VRChatAdapterError {
  constructor(userId: string) {
    super(`User not found: ${userId}`, 'USER_NOT_FOUND', 404)
    this.name = 'VRChatUserNotFoundError'
  }
}

// ============================================
// Main Adapter Class
// ============================================

export class VRChatAdapter implements PlatformAdapter {
  readonly name = 'vrchat'
  private auth: VRChatAuth
  private baseURL = 'https://api.vrchat.cloud/api/1'
  private currentUser?: VRChatUser
  private requestCount = 0
  private readonly maxRequestsPerMinute = 100
  private requestResetTime = Date.now() + 60000

  constructor(auth: VRChatAuth) {
    this.auth = auth
  }

  /**
   * Authenticate with VRChat
   */
  async authenticate(): Promise<boolean> {
    try {
      await this.checkRateLimit()

      const response = await fetch(`${this.baseURL}/auth/user`, {
        headers: {
          'Authorization': `Bearer ${this.auth.authToken}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.status === 401) {
        throw new VRChatAuthError('Invalid auth token')
      }

      if (response.status === 429) {
        throw new VRChatRateLimitError()
      }

      if (!response.ok) {
        throw new VRChatAuthError(`Authentication failed: ${response.statusText}`)
      }

      const user = await response.json() as VRChatUser
      this.currentUser = user
      return true
    } catch (error) {
      if (error instanceof VRChatAdapterError) {
        throw error
      }
      throw new VRChatAuthError(`Authentication error: ${(error as Error).message}`)
    }
  }

  /**
   * Fetch data from VRChat
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const vrchatOptions = options as unknown as VRChatFetchOptions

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
      text: userProfile.bio || '',
      timestamp: userProfile.last_activity,
      created_at: userProfile.last_activity,
      author: {
        id: userProfile.id,
        username: userProfile.username,
        name: userProfile.displayName
      },
      raw: userProfile
    } as RawContent)

    // Fetch world visit history
    if (vrchatOptions.includeWorlds) {
      const worlds = await this.fetchWorldHistory(vrchatOptions)
      allContent.push(...worlds as unknown as RawContent[])
    }

    // Fetch friend activity
    if (vrchatOptions.includeFriends) {
      const friends = await this.fetchFriendsActivity(vrchatOptions)
      allContent.push(...friends as unknown as RawContent[])
    }

    // Fetch chat history
    if (vrchatOptions.includeChat) {
      const chat = await this.fetchChatHistory(vrchatOptions)
      allContent.push(...chat as unknown as RawContent[])
    }

    return allContent
  }

  /**
   * Fetch user profile information
   */
  async fetchUserProfile(): Promise<VRChatUser> {
    if (this.currentUser) {
      return this.currentUser
    }

    await this.checkRateLimit()

    try {
      const response = await fetch(`${this.baseURL}/auth/user`, {
        headers: {
          'Authorization': `Bearer ${this.auth.authToken}`
        }
      })

      if (!response.ok) {
        throw new VRChatAdapterError('Failed to fetch user profile', response.status)
      }

      const user = await response.json() as VRChatUser
      this.currentUser = user
      return this.currentUser
    } catch (error) {
      if (error instanceof VRChatAdapterError) {
        throw error
      }
      throw new VRChatAdapterError(`Failed to fetch user: ${(error as Error).message}`)
    }
  }

  /**
   * Fetch world visit history
   */
  private async fetchWorldHistory(options: VRChatFetchOptions = {}): Promise<VRChatActivity[]> {
    await this.checkRateLimit()

    const { limit = 50 } = options

    try {
      const userId = this.currentUser!.id
      const response = await fetch(
        `${this.baseURL}/users/${userId}/worlds?limit=${limit}`,
        {
          headers: {
            'Authorization': `Bearer ${this.auth.authToken}`
          }
        }
      )

      if (!response.ok) {
        throw new VRChatAdapterError('Failed to fetch worlds', response.status)
      }

      const data = await response.json() as VRChatWorld[]
      return data.map(world => ({
        id: world.id,
        type: 'world_visit',
        timestamp: world.created,
        content: `Visited ${world.name}`,
        metadata: {
          worldId: world.id,
          worldName: world.name,
          worldGenre: world.genre
        }
      }))
    } catch (error) {
      if (error instanceof VRChatAdapterError) {
        throw error
      }
      throw new VRChatAdapterError(`Failed to fetch worlds: ${(error as Error).message}`)
    }
  }

  /**
   * Fetch friend activity
   */
  private async fetchFriendsActivity(options: VRChatFetchOptions = {}): Promise<VRChatActivity[]> {
    await this.checkRateLimit()

    const { limit = 50 } = options

    try {
      const userId = this.currentUser!.id
      const response = await fetch(
        `${this.baseURL}/auth/user/friends?limit=${limit}`,
        {
          headers: {
            'Authorization': `Bearer ${this.auth.authToken}`
          }
        }
      )

      if (!response.ok) {
        throw new VRChatAdapterError('Failed to fetch friends', response.status)
      }

      const data = await response.json() as VRChatUser[]
      return data.map(friend => ({
        id: `friend_${friend.id}`,
        type: 'friend_added',
        timestamp: friend.last_login,
        content: `Friend with ${friend.displayName}`,
        metadata: {
          friendId: friend.id,
          friendName: friend.displayName
        }
      }))
    } catch (error) {
      if (error instanceof VRChatAdapterError) {
        throw error
      }
      throw new VRChatAdapterError(`Failed to fetch friends: ${(error as Error).message}`)
    }
  }

  /**
   * Fetch chat history
   */
  private async fetchChatHistory(options: VRChatFetchOptions = {}): Promise<VRChatMessage[]> {
    await this.checkRateLimit()

    const { limit = 100 } = options

    try {
      const response = await fetch(
        `${this.baseURL}/auth/user/messages?limit=${limit}`,
        {
          headers: {
            'Authorization': `Bearer ${this.auth.authToken}`
          }
        }
      )

      if (!response.ok) {
        // Messages endpoint might not be available
        return []
      }

      const data = await response.json() as VRChatMessage[]
      return data
    } catch {
      return []
    }
  }

  /**
   * Normalize to Idiomark format
   */
  normalize(raw: RawContent): NormalizedContent {
    const item = raw as any

    return {
      id: item.id,
      platform: this.name,
      type: item.type === 'text' ? 'post' : 'comment',
      text: item.content || item.text || '',
      timestamp: item.timestamp,
      author: item.author || item.from || {
        id: this.currentUser?.id || '',
        username: this.currentUser?.username || 'VRChat',
        name: this.currentUser?.displayName || 'VRChat'
      },
      metadata: {
        messageType: item.type,
        worldId: item.worldId,
        worldName: item.worldName
      },
      raw: item
    }
  }

  /**
   * Extract personality signals from VRChat data
   */
  extractPersonalitySignals(content: RawContent[]): VRChatAdapterOutput['personalitySignals'] {
    const messages = content.filter((c: any) => c.type === 'text')
    const worlds = content.filter((c: any) => c.metadata?.worldId)
    const profile = content.find((c: any) => c.bio !== undefined)

    // Voice analysis
    const commonPhrases = this.extractCommonPhrases(messages)
    const emojiUsage = this.extractEmojiUsage(messages)
    const slang = this.extractSlang(messages)

    // Interests
    const favoriteWorlds = this.extractFavoriteWorlds(worlds)
    const favoriteGenres = this.extractFavoriteGenres(worlds)
    const mentionedUsers = this.extractMentionedUsers(messages)

    // Values
    const sociability = profile?.friendCount ? Math.min(1, profile.friendCount / 100) : 0
    const creativity = this.analyzeCreativity(profile)
    const leadership = this.analyzeLeadership(content)
    const exploration = this.analyzeExploration(worlds)
    const technicalGaming = this.analyzeTechnicalGaming(content)

    // Gaming patterns
    const playstyle = this.detectPlayStyle(worlds)
    const socialVsSolo = this.analyzeSocialVsSolo(messages)
    const worldPreferences = this.analyzeWorldPreferences(worlds)

    return {
      voice: {
        commonPhrases,
        emojiUsage,
        slang
      },
      communication: {
        messageCount: messages.length,
        avgMessageLength: this.avgMessageLength(messages),
        chatInitiation: this.analyzeChatInitiation(messages),
        responseTime: 0
      },
      interests: {
        favoriteWorlds,
        favoriteGenres,
        mentionedUsers,
        avatarInterests: []
      },
      values: {
        sociability,
        creativity,
        leadership,
        exploration,
        technicalGaming
      },
      gaming: {
        playstyle,
        socialVsSolo,
        preferredTimeOfDay: [],
        worldPreferences
      }
    }
  }

  /**
   * Get structured output for Idiomark analysis
   */
  async getStructuredOutput(options: VRChatFetchOptions = {}): Promise<VRChatAdapterOutput> {
    const content = await this.fetchData(options)

    const messages = content.filter((c: any) => c.type === 'text')
    const worlds = content.filter((c: any) => c.metadata?.worldId)
    const profile = content.find((c: any) => c.bio !== undefined)

    const personalitySignals = this.extractPersonalitySignals(content)

    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate || new Date()

    return {
      rawContent: content.map((c: any) => c.content || c.text || ''),
      metadata: {
        sampleSize: content.length,
        timeframe: {
          from: startDate.toISOString(),
          to: endDate.toISOString()
        },
        sources: ['vrchat'],
        userId: this.currentUser?.id || '',
        username: this.currentUser?.username || '',
        displayName: this.currentUser?.displayName || '',
        totalActivities: content.length,
        worldsVisited: worlds.length,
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

  private extractCommonPhrases(messages: RawContent[]): string[] {
    const phrases = new Map<string, number>()

    for (const msg of messages) {
      const text = (msg as any).content || ''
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

  private extractEmojiUsage(messages: RawContent[]): Array<{ emoji: string; count: number }> {
    const emojis = new Map<string, number>()
    const emojiRegex = /\p{Emoji}/gu

    for (const msg of messages) {
      const text = (msg as any).content || ''
      const found = text.match(emojiRegex)
      found?.forEach((e: string) => emojis.set(e, (emojis.get(e) || 0) + 1))
    }

    return Array.from(emojis.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([emoji, count]) => ({ emoji, count }))
  }

  private extractSlang(content: RawContent[]): string[] {
    const vrchatSlang = [
      'gg', 'ez', 'lmao', 'lol', 'pog', 'nice', 'cool',
      'rip', 'xd', 'kekw', 'sus', 'based', 'cringe'
    ]

    const found = new Set<string>()
    for (const item of content) {
      const text = ((item as any).content || '').toLowerCase()
      for (const slang of vrchatSlang) {
        if (text.includes(slang)) {
          found.add(slang)
        }
      }
    }

    return Array.from(found)
  }

  private extractFavoriteWorlds(content: RawContent[]): string[] {
    const worldCounts = new Map<string, number>()

    for (const item of content) {
      const worldName = (item as any).metadata?.worldName
      if (worldName) {
        worldCounts.set(worldName, (worldCounts.get(worldName) || 0) + 1)
      }
    }

    return Array.from(worldCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([world]) => world)
  }

  private extractFavoriteGenres(content: RawContent[]): string[] {
    const genreCounts = new Map<string, number>()

    for (const item of content) {
      const genre = (item as any).metadata?.worldGenre
      if (genre) {
        genreCounts.set(genre, (genreCounts.get(genre) || 0) + 1)
      }
    }

    return Array.from(genreCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([genre]) => genre)
  }

  private extractMentionedUsers(messages: RawContent[]): string[] {
    const mentioned = new Set<string>()

    for (const msg of messages) {
      const content = (msg as any).content || ''
      const matches = content.match(/@(\w+)/g)
      matches?.forEach((m: string) => mentioned.add(m.substring(1)))
    }

    return Array.from(mentioned).slice(0, 20)
  }

  private analyzeCreativity(profile: any): number {
    const bio = profile?.bio || ''
    const creativeKeywords = ['avatar', 'world', 'create', 'build', 'design', 'art', 'music', 'shader']
    let matches = 0

    const lowerBio = bio.toLowerCase()
    for (const keyword of creativeKeywords) {
      if (lowerBio.includes(keyword)) {
        matches++
      }
    }

    return Math.min(1, matches / Math.max(1, creativeKeywords.length))
  }

  private analyzeLeadership(content: RawContent[]): number {
    const leadershipKeywords = ['everyone', 'welcome', 'rules', 'follow', 'group', 'event', 'tournament']
    let matches = 0

    for (const msg of content) {
      const text = ((msg as any).content || '').toLowerCase()
      for (const keyword of leadershipKeywords) {
        if (text.includes(keyword)) {
          matches++
          break
        }
      }
    }

    return Math.min(1, matches / Math.max(1, content.length / 20))
  }

  private analyzeExploration(content: RawContent[]): number {
    const uniqueWorlds = new Set()
    for (const item of content) {
      const worldId = (item as any).metadata?.worldId
      if (worldId) {
        uniqueWorlds.add(worldId)
      }
    }

    return Math.min(1, uniqueWorlds.size / 50)
  }

  private analyzeTechnicalGaming(content: RawContent[]): number {
    const techKeywords = ['avatar', 'quest', 'steamvr', 'oculus', 'index', 'tracking', 'fps']
    let matches = 0

    for (const msg of content) {
      const text = ((msg as any).content || '').toLowerCase()
      for (const keyword of techKeywords) {
        if (text.includes(keyword)) {
          matches++
          break
        }
      }
    }

    return Math.min(1, matches / Math.max(1, content.length / 25))
  }

  private detectPlayStyle(content: RawContent[]): string[] {
    const styles = new Set<string>()

    const socialWorlds = content.filter((c: any) => (c as any).metadata?.worldGenre === 'social')
    const gameWorlds = content.filter((c: any) => (c as any).metadata?.worldGenre === 'game')
    const avatarWorlds = content.filter((c: any) => (c as any).metadata?.worldGenre === 'avatar')

    if (socialWorlds.length > gameWorlds.length * 2) styles.add('social')
    if (gameWorlds.length > socialWorlds.length * 2) styles.add('gamer')
    if (avatarWorlds.length > 5) styles.add('avatar enthusiast')
    if (content.length > 50) styles.add('explorer')

    return Array.from(styles)
  }

  private analyzeSocialVsSolo(messages: RawContent[]): number {
    const socialKeywords = ['everyone', 'party', 'group', 'meet', 'hangout']
    const soloKeywords = ['alone', 'solo', 'quiet', 'private']

    let social = 0
    let solo = 0

    for (const msg of messages) {
      const text = ((msg as any).content || '').toLowerCase()

      for (const keyword of socialKeywords) {
        if (text.includes(keyword)) {
          social++
          break
        }
      }

      for (const keyword of soloKeywords) {
        if (text.includes(keyword)) {
          solo++
          break
        }
      }
    }

    const total = social + solo
    if (total === 0) return 0.5

    return social / total
  }

  private analyzeChatInitiation(messages: RawContent[]): number {
    // Count messages that start conversations (first 20% of messages are initiations)
    const threshold = Math.max(1, Math.floor(messages.length * 0.2))
    return threshold
  }

  private analyzeWorldPreferences(content: RawContent[]): string[] {
    const genres = new Set<string>()

    for (const item of content) {
      const genre = (item as any).metadata?.worldGenre
      if (genre) {
        genres.add(genre)
      }
    }

    return Array.from(genres)
  }

  private avgMessageLength(messages: RawContent[]): number {
    if (messages.length === 0) return 0

    const total = messages.reduce((sum, m) => sum + ((m as any).content?.length || 0), 0)
    return Math.round(total / messages.length)
  }
}

// ============================================
// Convenience Factory Functions
// ============================================

/**
 * Create a VRChat adapter instance
 */
export function createVRChatAdapter(
  authToken: string,
  options?: { apiKey?: string }
): VRChatAdapter {
  return new VRChatAdapter({
    authToken,
    apiKey: options?.apiKey
  })
}

/**
 * Quick fetch of VRChat user data
 */
export async function fetchVRChatUser(
  authToken: string,
  options?: VRChatFetchOptions & { apiKey?: string }
): Promise<VRChatAdapterOutput> {
  const adapter = createVRChatAdapter(authToken, options)
  return adapter.getStructuredOutput(options)
}
