/**
 * Steam Adapter for Idiomark
 *
 * Fetches game library, achievements, reviews, and profile data from Steam Web API
 * Extracts personality signals for Idiomark analysis
 *
 * Documentation: https://steamcommunity.com/dev
 * API Reference: https://steamcommunity.com/dev/doc/
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

import type {
  SteamAuth,
  SteamPlayer,
  SteamOwnedGamesResponse,
  SteamGame,
  SteamPlayerAchievementsResponse,
  SteamAchievement,
  SteamGlobalAchievementResponse,
  SteamSchemaForGameResponse,
  SteamReviewsResponse,
  SteamReview,
  SteamWorkshopResponse,
  SteamWorkshopItem,
  SteamFriendListResponse,
  SteamFetchOptions,
  SteamAdapterOutput,
  SteamProfileStats,
  PersonalitySignals
} from './types'

export type {
  SteamAuth,
  SteamPlayer,
  SteamGame,
  SteamAchievement,
  SteamReview,
  SteamWorkshopItem,
  SteamFetchOptions,
  SteamAdapterOutput,
  SteamProfileStats
}

// ============================================================
// Error Classes
// ============================================================

export class SteamAdapterError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number
  ) {
    super(message)
    this.name = 'SteamAdapterError'
  }
}

export class SteamAuthError extends SteamAdapterError {
  constructor(message = 'Steam API key authentication failed') {
    super(message, 'AUTH_FAILED', 403)
    this.name = 'SteamAuthError'
  }
}

export class SteamRateLimitError extends SteamAdapterError {
  constructor() {
    super('Rate limit exceeded. Steam API allows ~100k calls/day.', 'RATE_LIMIT_EXCEEDED', 429)
    this.name = 'SteamRateLimitError'
  }
}

export class SteamFetchError extends SteamAdapterError {
  constructor(message: string, statusCode?: number) {
    super(message, 'FETCH_FAILED', statusCode)
    this.name = 'SteamFetchError'
  }
}

// ============================================================
// Rate Limiter
// ============================================================

interface RateLimiterConfig {
  maxRequests: number
  windowDuration: number
}

class SteamRateLimiter {
  private requestTimes: number[] = []
  private config: RateLimiterConfig

  constructor() {
    // Steam Web API: ~100,000 calls per day
    // But we'll be more conservative: ~300 per minute
    this.config = { maxRequests: 300, windowDuration: 60 * 1000 }
  }

  async acquire(): Promise<void> {
    const now = Date.now()

    // Remove requests outside the current window
    this.requestTimes = this.requestTimes.filter(t => now - t < this.config.windowDuration)

    // Check if we've hit the limit
    if (this.requestTimes.length >= this.config.maxRequests) {
      const oldestRequest = this.requestTimes[0]
      const waitTime = this.config.windowDuration - (now - oldestRequest)
      console.warn(`Steam rate limit reached. Waiting ${Math.ceil(waitTime / 1000)}s...`)
      await new Promise(resolve => setTimeout(resolve, waitTime))
      this.requestTimes = []
    }

    this.requestTimes.push(now)
  }

  getStats() {
    return {
      requestsInWindow: this.requestTimes.length,
      maxRequests: this.config.maxRequests,
      windowDuration: this.config.windowDuration
    }
  }
}

// ============================================================
// Main Adapter Class
// ============================================================

export class SteamAdapter implements PlatformAdapter {
  readonly name = 'steam'
  private auth: SteamAuth
  private baseURL = 'https://api.steampowered.com'
  private rateLimiter: SteamRateLimiter
  private cachedPlayer?: SteamPlayer | undefined
  private cachedProfileStats?: SteamProfileStats

  constructor(auth: SteamAuth) {
    this.auth = auth
    this.rateLimiter = new SteamRateLimiter()
  }

  /**
   * Validate Steam API key and get user profile
   */
  async authenticate(): Promise<boolean> {
    try {
      if (!this.auth.steamId) {
        // Need to resolve vanity URL to steam ID
        await this.resolveSteamId()
      }

      const player = await this.fetchPlayerSummary()
      if (!player) {
        throw new SteamAuthError('Invalid Steam ID or API key')
      }

      this.cachedPlayer = player
      this.auth.steamId = player.steamid
      this.auth.username = player.personaname
      return true
    } catch (error) {
      if (error instanceof SteamAdapterError) {
        throw error
      }
      throw new SteamAuthError(`Authentication error: ${(error as Error).message}`)
    }
  }

  /**
   * Fetch all relevant data from Steam for personality analysis
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const steamOptions = options as SteamFetchOptions

    if (!this.auth.steamId) {
      const authenticated = await this.authenticate()
      if (!authenticated || !this.auth.steamId) {
        throw new SteamAuthError('Steam authentication failed')
      }
    }

    const allContent: RawContent[] = []

    // Fetch player profile
    if (!this.cachedPlayer) {
      this.cachedPlayer = await this.fetchPlayerSummary()
    }

    if (this.cachedPlayer) {
      allContent.push(this.playerToRawContent(this.cachedPlayer))
    }

    // Fetch game library
    const includeLibrary = steamOptions.includeLibrary !== false
    if (includeLibrary) {
      const games = await this.fetchOwnedGames()
      allContent.push(...games.map(g => this.gameToRawContent(g)))
    }

    // Fetch achievements for top games
    const includeAchievements = steamOptions.includeAchievements !== false
    if (includeAchievements) {
      const achievements = await this.fetchTopGameAchievements()
      allContent.push(...achievements.map(a => this.achievementToRawContent(a)))
    }

    // Fetch user reviews (rich text content for personality)
    if (steamOptions.includeReviews) {
      const reviews = await this.fetchUserReviews()
      allContent.push(...reviews.map(r => this.reviewToRawContent(r)))
    }

    // Fetch workshop items
    if (steamOptions.includeWorkshop) {
      const workshopItems = await this.fetchWorkshopItems()
      allContent.push(...workshopItems.map(w => this.workshopToRawContent(w)))
    }

    return allContent
  }

  /**
   * Adapter interface: Fetch content (alias for fetchData)
   */
  async fetchContent(options?: FetchOptions): Promise<NormalizedContent[]> {
    const raw = await this.fetchData(options || {})
    return raw.map(r => this.normalize(r))
  }

  /**
   * Normalize raw Steam content to standard format
   */
  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  /**
   * Fetch player summary
   */
  async fetchPlayerSummary(): Promise<SteamPlayer | undefined> {
    if (!this.auth.steamId) {
      return undefined
    }

    await this.rateLimiter.acquire()

    try {
      const params = new URLSearchParams({
        key: this.auth.apiKey,
        steamids: this.auth.steamId
      })

      const response = await fetch(
        `${this.baseURL}/ISteamUser/GetPlayerSummaries/v0002/?${params.toString()}`
      )

      if (!response.ok) {
        if (response.status === 403) {
          throw new SteamAuthError('Invalid API key')
        }
        throw new SteamFetchError(`Failed to fetch player: ${response.statusText}`, response.status)
      }

      const data = await response.json() as { response: { players: (SteamPlayer | undefined)[] } }
      return data.response.players?.[0] || undefined
    } catch (error) {
      if (error instanceof SteamAdapterError) {
        throw error
      }
      console.warn(`Failed to fetch player summary: ${(error as Error).message}`)
      return undefined
    }
  }

  /**
   * Fetch owned games with playtime
   */
  async fetchOwnedGames(): Promise<SteamGame[]> {
    if (!this.auth.steamId) {
      return []
    }

    await this.rateLimiter.acquire()

    try {
      const params = new URLSearchParams({
        key: this.auth.apiKey,
        steamid: this.auth.steamId,
        format: 'json',
        include_appinfo: 'true',
        include_played_free_games: 'true'
      })

      const response = await fetch(
        `${this.baseURL}/IPlayerService/GetOwnedGames/v0001/?${params.toString()}`
      )

      if (!response.ok) {
        if (response.status === 429) {
          throw new SteamRateLimitError()
        }
        throw new SteamFetchError(`Failed to fetch games: ${response.statusText}`, response.status)
      }

      const data = await response.json() as SteamOwnedGamesResponse
      return data.response.games || []
    } catch (error) {
      if (error instanceof SteamAdapterError) {
        throw error
      }
      console.warn(`Failed to fetch owned games: ${(error as Error).message}`)
      return []
    }
  }

  /**
   * Fetch achievements for specific game
   */
  async fetchGameAchievements(appId: number): Promise<SteamAchievement[]> {
    if (!this.auth.steamId) {
      return []
    }

    await this.rateLimiter.acquire()

    try {
      const params = new URLSearchParams({
        key: this.auth.apiKey,
        steamid: this.auth.steamId,
        appid: String(appId),
        l: 'english'
      })

      const response = await fetch(
        `${this.baseURL}/ISteamUserStats/GetPlayerAchievements/v0001/?${params.toString()}`
      )

      if (!response.ok) {
        throw new SteamFetchError(`Failed to fetch achievements: ${response.statusText}`, response.status)
      }

      const data = await response.json() as SteamPlayerAchievementsResponse
      return data.playerstats?.achievements || []
    } catch (error) {
      if (error instanceof SteamAdapterError) {
        throw error
      }
      console.warn(`Failed to fetch achievements for app ${appId}: ${(error as Error).message}`)
      return []
    }
  }

  /**
   * Fetch achievements for top played games
   */
  async fetchTopGameAchievements(): Promise<SteamAchievement[]> {
    const games = await this.fetchOwnedGames()

    // Get top 5 most played games
    const topGames = games
      .sort((a, b) => (b.playtime_forever || 0) - (a.playtime_forever || 0))
      .slice(0, 5)

    const allAchievements: SteamAchievement[] = []

    for (const game of topGames) {
      if (game.has_community_visible_stats) {
        const achievements = await this.fetchGameAchievements(game.appid)
        allAchievements.push(...achievements)
      }
    }

    return allAchievements
  }

  /**
   * Fetch reviews written by the user
   * Note: This requires the user's Steam ID and queries the review database
   */
  async fetchUserReviews(): Promise<SteamReview[]> {
    if (!this.auth.steamId) {
      return []
    }

    await this.rateLimiter.acquire()

    try {
      const params = new URLSearchParams({
        key: this.auth.apiKey,
        filter: 'all',
        language: 'english',
        day_range: '365' // Last year of reviews
      })

      const response = await fetch(
        `${this.baseURL}/ISteamUser/GetReviews/v1/?${params.toString()}`
      )

      if (!response.ok) {
        throw new SteamFetchError(`Failed to fetch reviews: ${response.statusText}`, response.status)
      }

      const data = await response.json() as SteamReviewsResponse

      // Filter reviews by this user
      return (data.reviews || []).filter(
        r => r.author?.steamid === this.auth.steamId
      )
    } catch (error) {
      if (error instanceof SteamAdapterError) {
        throw error
      }
      console.warn(`Failed to fetch user reviews: ${(error as Error).message}`)
      return []
    }
  }

  /**
   * Fetch workshop items created by user
   */
  async fetchWorkshopItems(): Promise<SteamWorkshopItem[]> {
    if (!this.auth.steamId) {
      return []
    }

    await this.rateLimiter.acquire()

    try {
      const params = new URLSearchParams({
        key: this.auth.apiKey,
        numperpage: '50',
        page: '1'
      })

      const response = await fetch(
        `${this.baseURL}/ISteamRemoteStorage/GetPublishedFileDetails/v1/?${params.toString()}`
      )

      if (!response.ok) {
        throw new SteamFetchError(`Failed to fetch workshop items: ${response.statusText}`, response.status)
      }

      const data = await response.json() as SteamWorkshopResponse

      // Filter items by this user
      return (data.publishedfiledetails || []).filter(
        item => item.creator === this.auth.steamId
      )
    } catch (error) {
      if (error instanceof SteamAdapterError) {
        throw error
      }
      console.warn(`Failed to fetch workshop items: ${(error as Error).message}`)
      return []
    }
  }

  /**
   * Fetch friend list
   */
  async fetchFriends(): Promise<string[]> {
    if (!this.auth.steamId) {
      return []
    }

    await this.rateLimiter.acquire()

    try {
      const params = new URLSearchParams({
        key: this.auth.apiKey,
        steamid: this.auth.steamId,
        relationship: 'friend'
      })

      const response = await fetch(
        `${this.baseURL}/ISteamUser/GetFriendList/v0001/?${params.toString()}`
      )

      if (!response.ok) {
        throw new SteamFetchError(`Failed to fetch friends: ${response.statusText}`, response.status)
      }

      const data = await response.json() as SteamFriendListResponse
      const friends = data.friendslist?.friends || []

      return friends.map(f => f.steamid)
    } catch (error) {
      if (error instanceof SteamAdapterError) {
        throw error
      }
      console.warn(`Failed to fetch friends: ${(error as Error).message}`)
      return []
    }
  }

  /**
   * Resolve vanity URL (custom username) to Steam ID
   */
  private async resolveSteamId(): Promise<void> {
    if (!this.auth.username) {
      throw new SteamAuthError('Username required to resolve Steam ID')
    }

    await this.rateLimiter.acquire()

    try {
      const params = new URLSearchParams({
        key: this.auth.apiKey,
        vanityurl: this.auth.username
      })

      const response = await fetch(
        `${this.baseURL}/ISteamUser/ResolveVanityURL/v0001/?${params.toString()}`
      )

      if (!response.ok) {
        throw new SteamFetchError(`Failed to resolve Steam ID: ${response.statusText}`, response.status)
      }

      const data = await response.json() as {
        response: { steamid: string }
      }

      if (!data.response?.steamid) {
        throw new SteamAuthError('Username not found')
      }

      this.auth.steamId = data.response.steamid
    } catch (error) {
      if (error instanceof SteamAdapterError) {
        throw error
      }
      throw new SteamAuthError(`Failed to resolve Steam ID: ${(error as Error).message}`)
    }
  }

  /**
   * Get structured output for Idiomark analysis
   */
  async getStructuredOutput(options: SteamFetchOptions = {}): Promise<SteamAdapterOutput> {
    const content = await this.fetchData(options)
    const personalitySignals = this.extractPersonalitySignals(content)

    // Calculate profile stats
    const stats = await this.calculateProfileStats()

    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate || new Date()

    return {
      rawContent: content.map(c => c.text),
      metadata: {
        sampleSize: content.length,
        timeframe: {
          from: startDate.toISOString(),
          to: endDate.toISOString()
        },
        sources: ['steam'],
        stats
      },
      personalitySignals
    }
  }

  /**
   * Calculate profile statistics
   */
  async calculateProfileStats(): Promise<SteamProfileStats> {
    if (this.cachedProfileStats) {
      return this.cachedProfileStats
    }

    const games = await this.fetchOwnedGames()
    const reviews = await this.fetchUserReviews()
    const workshopItems = await this.fetchWorkshopItems()
    const friends = await this.fetchFriends()

    // Calculate total playtime in hours
    const totalPlaytime = games.reduce((sum, game) => {
      return sum + (game.playtime_forever || 0)
    }, 0) / 60 // Convert to hours

    // Get top games
    const mostPlayedGames = games
      .sort((a, b) => (b.playtime_forever || 0) - (a.playtime_forever || 0))
      .slice(0, 10)
      .map(g => ({
        name: g.name,
        playtime: Math.round((g.playtime_forever || 0) / 60) // Hours
      }))

    // Calculate achievement stats
    let achievementCount = 0
    let achievementsUnlocked = 0

    const topGames = mostPlayedGames.slice(0, 5)
    for (const game of topGames) {
      const gameData = games.find(g => g.appid === parseInt(game.name))
      if (gameData?.has_community_visible_stats) {
        const achievements = await this.fetchGameAchievements(gameData.appid)
        achievementCount += achievements.length
        achievementsUnlocked += achievements.filter(a => a.achieved === 1).length
      }
    }

    const achievementCompletionRate = achievementCount > 0
      ? achievementsUnlocked / achievementCount
      : 0

    // Account age in days
    const player = this.cachedPlayer || await this.fetchPlayerSummary()
    const accountAge = player?.timecreated
      ? Math.floor((Date.now() / 1000 - player.timecreated) / (24 * 60 * 60))
      : 0

    this.cachedProfileStats = {
      totalGames: games.length,
      totalPlaytime: Math.round(totalPlaytime),
      favoriteGenres: this.extractGenres(games),
      achievementCount,
      achievementCompletionRate,
      reviewCount: reviews.length,
      workshopContributions: workshopItems.length,
      friendCount: friends.length,
      accountAge,
      mostPlayedGames,
      genrePreferences: this.calculateGenrePreferences(games)
    }

    return this.cachedProfileStats
  }

  /**
   * Extract genres from games
   */
  private extractGenres(games: SteamGame[]): string[] {
    const genreSet = new Set<string>()

    for (const game of games) {
      if (game.genres) {
        for (const genre of game.genres) {
          if (genre.description) {
            genreSet.add(genre.description)
          }
        }
      }
    }

    return Array.from(genreSet)
  }

  /**
   * Calculate genre preferences based on playtime
   */
  private calculateGenrePreferences(games: SteamGame[]): Array<{
    genre: string
    totalPlaytime: number
    gameCount: number
  }> {
    const genreMap = new Map<string, { totalPlaytime: number; gameCount: number }>()

    for (const game of games) {
      if (game.genres) {
        const playtime = game.playtime_forever || 0
        for (const genre of game.genres) {
          const genreName = genre.description || 'Unknown'
          const current = genreMap.get(genreName) || { totalPlaytime: 0, gameCount: 0 }
          current.totalPlaytime += playtime
          current.gameCount += 1
          genreMap.set(genreName, current)
        }
      }
    }

    return Array.from(genreMap.entries())
      .map(([genre, stats]) => ({
        genre,
        totalPlaytime: Math.round(stats.totalPlaytime / 60), // Hours
        gameCount: stats.gameCount
      }))
      .sort((a, b) => b.totalPlaytime - a.totalPlaytime)
      .slice(0, 10)
  }

  /**
   * Extract personality signals from fetched content
   */
  extractPersonalitySignals(content: RawContent[]): PersonalitySignals {
    const games = content.filter(c => c.type === 'game')
    const reviews = content.filter(c => c.type === 'review')
    const achievements = content.filter(c => c.type === 'achievement')
    const workshop = content.filter(c => c.type === 'workshop')

    // Determine playstyle
    const totalPlaytime = games.reduce((sum, g) => {
      return sum + (parseFloat(g.metadata?.playtime || '0'))
    }, 0)

    const completionistAchievements = achievements.filter(a =>
      a.metadata?.achieved === true
    ).length

    const playstyle: PersonalitySignals['gaming']['playstyle'] =
      completionistAchievements > 20 ? 'completionist' :
      games.length > 50 ? 'explorer' :
      reviews.some(r => (r.text || '').toLowerCase().includes('competitive')) ? 'competitive' :
      reviews.some(r => (r.text || '').toLowerCase().includes('coop') || (r.text || '').toLowerCase().includes('co-op')) ? 'social' :
      'casual'

    // Genre preferences
    const genrePreferences = content
      .filter(c => c.metadata?.genre)
      .map(c => String(c.metadata.genre))

    // Dedication level
    const avgPlaytime = totalPlaytime / Math.max(1, games.length)
    const dedication: PersonalitySignals['gaming']['dedication'] =
      avgPlaytime > 100 ? 'extreme' :
      avgPlaytime > 50 ? 'high' :
      avgPlaytime > 10 ? 'medium' :
      'low'

    // Achievement rate
    const achievementRate = achievements.length > 0
      ? achievements.filter(a => a.metadata?.achieved === true).length / achievements.length
      : 0

    // Social gaming analysis
    const multiplayerKeywords = ['multiplayer', 'mmo', 'fps', 'competitive', 'pvp', 'ranked']
    const coopKeywords = ['co-op', 'cooperative', 'team', 'squad']
    const isMultiplayerFocused = genrePreferences.some(g =>
      multiplayerKeywords.some(k => g.toLowerCase().includes(k))
    )

    let coopHours = 0
    let competitiveHours = 0

    for (const game of games) {
      const title = (game.text || '').toLowerCase()
      const playtime = parseFloat(game.metadata?.playtime || '0')

      if (coopKeywords.some(k => title.includes(k))) {
        coopHours += playtime
      }
      if (multiplayerKeywords.some(k => title.includes(k))) {
        competitiveHours += playtime
      }
    }

    // Interest analysis
    const allText = content.map(c => c.text).join(' ').toLowerCase()

    const themes = this.extractThemes(allText)
    const communities = this.extractCommunities(allText)

    // Values assessment
    const valuesDedication = Math.min(1, totalPlaytime / 1000)
    const valuesCreativity = Math.min(1, workshop.length / 10)
    const valuesSocialEngagement = Math.min(1, (content.filter(c =>
      c.metadata?.friends?.length || 0
    ).length) / 50)
    const valuesCompletionism = Math.min(1, achievementRate)

    // Voice/communication analysis from reviews
    const reviewTexts = reviews.map(r => r.text || '')
    const positiveWords = ['good', 'great', 'excellent', 'amazing', 'recommend', 'fun', 'love']
    const negativeWords = ['bad', 'terrible', 'boring', 'hate', 'disappoint', 'waste']

    let positiveCount = 0
    let negativeCount = 0

    for (const text of reviewTexts) {
      const lower = text.toLowerCase()
      positiveWords.forEach(w => { if (lower.includes(w)) positiveCount++ })
      negativeWords.forEach(w => { if (lower.includes(w)) negativeCount++ })
    }

    const reviewSentiment: PersonalitySignals['voice']['reviewSentiment'] =
      positiveCount > negativeCount * 2 ? 'positive' :
      negativeCount > positiveCount * 2 ? 'negative' :
      'balanced'

    const communication = reviewTexts.slice(0, 10)

    return {
      gaming: {
        playstyle,
        genrePreferences: Array.from(new Set(genrePreferences)),
        dedication,
        achievementRate: Math.round(achievementRate * 100) / 100,
        socialGaming: {
          isMultiplayerFocused,
          coopHours: Math.round(coopHours),
          competitiveHours: Math.round(competitiveHours)
        }
      },
      interests: {
        genres: genrePreferences,
        themes,
        communities
      },
      values: {
        dedication: Math.round(valuesDedication * 100) / 100,
        creativity: Math.round(valuesCreativity * 100) / 100,
        socialEngagement: Math.round(valuesSocialEngagement * 100) / 100,
        completionism: Math.round(valuesCompletionism * 100) / 100
      },
      voice: {
        communication,
        reviewSentiment
      }
    }
  }

  /**
   * Extract themes from text content
   */
  private extractThemes(text: string): string[] {
    const gamingThemes = [
      'strategy', 'action', 'rpg', 'simulation', 'puzzle',
      'adventure', 'horror', 'sci-fi', 'fantasy', 'military',
      'racing', 'sports', 'building', 'survival', 'horde',
      'competitive', 'casual', 'indie', 'story', 'exploration'
    ]

    const foundThemes: string[] = []
    const lowerText = text.toLowerCase()

    for (const theme of gamingThemes) {
      if (lowerText.includes(theme)) {
        foundThemes.push(theme)
      }
    }

    return foundThemes
  }

  /**
   * Extract communities/keywords from text
   */
  private extractCommunities(text: string): string[] {
    const communityKeywords = [
      'modding', 'speedrun', 'achievement hunter', 'collector',
      'completionist', 'trader', 'crafter', 'pvp', 'leaderboard'
    ]

    const found: string[] = []
    const lowerText = text.toLowerCase()

    for (const keyword of communityKeywords) {
      if (lowerText.includes(keyword)) {
        found.push(keyword)
      }
    }

    return found
  }

  /**
   * Get rate limiter stats
   */
  getRateLimitStats() {
    return this.rateLimiter.getStats()
  }

  // ============================================================
  // Conversion Methods
  // ============================================================

  /**
   * Convert player to raw content
   */
  private playerToRawContent(player: SteamPlayer): RawContent {
    const textParts = [
      player.personaname,
      player.realname || '',
      player.loccountrycode || '',
      `Account created: ${player.timecreated ? new Date(player.timecreated * 1000).toISOString() : 'Unknown'}`,
      `Status: ${this.getPlayerStatus(player.personastate)}`
    ].filter(Boolean).join('\n\n')

    return {
      id: `player_${player.steamid}`,
      type: 'profile',
      text: textParts,
      created_at: player.timecreated
        ? new Date(player.timecreated * 1000).toISOString()
        : new Date().toISOString(),
      author: {
        id: player.steamid,
        username: player.personaname,
        name: player.realname || player.personaname
      },
      metadata: {
        country: player.loccountrycode,
        state: player.locstatecode,
        avatar: player.avatarfull,
        profile_url: player.profileurl,
        status: player.personastate,
        current_game: player.gameextrainfo?.gameid
      }
    }
  }

  /**
   * Get player status description
   */
  private getPlayerStatus(status: number): string {
    const statuses = [
      'Offline', 'Online', 'Busy', 'Away', 'Snooze',
      'Looking to Trade', 'Looking to Play'
    ]
    return statuses[status] || 'Unknown'
  }

  /**
   * Convert game to raw content
   */
  private gameToRawContent(game: SteamGame): RawContent {
    const textParts = [
      game.name,
      game.short_description || '',
      game.developer || '',
      game.publisher || '',
      `Playtime: ${Math.round((game.playtime_forever || 0) / 60)} hours`
    ].filter(Boolean).join('\n\n')

    return {
      id: `game_${game.appid}`,
      type: 'game',
      text: textParts,
      created_at: new Date().toISOString(),
      author: {
        id: this.auth.steamId || '',
        username: this.auth.username || '',
        name: this.auth.username || ''
      },
      metadata: {
        appid: game.appid,
        name: game.name,
        developer: game.developer,
        publisher: game.publisher,
        playtime: Math.round((game.playtime_forever || 0) / 60),
        genres: game.genres?.map(g => g.description || '').filter(Boolean) || [],
        has_achievements: game.has_community_visible_stats,
        has_leaderboards: game.has_leaderboard
      }
    }
  }

  /**
   * Convert achievement to raw content
   */
  private achievementToRawContent(achievement: SteamAchievement): RawContent {
    const achieved = achievement.achieved === 1
    const textParts = [
      achievement.name,
      achievement.description || '',
      achieved ? 'Achieved' : 'Not achieved',
      achievement.unlocktime
        ? `Unlocked: ${new Date(achievement.unlocktime * 1000).toISOString()}`
        : ''
    ].filter(Boolean).join('\n\n')

    return {
      id: `achievement_${achievement.apiname}`,
      type: 'achievement',
      text: textParts,
      created_at: achievement.unlocktime
        ? new Date(achievement.unlocktime * 1000).toISOString()
        : new Date().toISOString(),
      author: {
        id: this.auth.steamId || '',
        username: this.auth.username || '',
        name: this.auth.username || ''
      },
      metadata: {
        api_name: achievement.apiname,
        name: achievement.name,
        achieved,
        unlock_time: achievement.unlocktime
          ? new Date(achievement.unlocktime * 1000).toISOString()
          : undefined,
        hidden: achievement.hidden === 1,
        global_unlock_rate: achievement.global_achieved_rate
          ? Math.round(achievement.global_achieved_rate)
          : undefined
      }
    }
  }

  /**
   * Convert review to raw content
   */
  private reviewToRawContent(review: SteamReview): RawContent {
    const textParts = [
      review.review,
      `Hours played: ${Math.round((review.author.playtime_at_review || 0) / 60)}`
    ].filter(Boolean).join('\n\n')

    return {
      id: `review_${review.recommendationid}`,
      type: 'review',
      text: textParts,
      created_at: new Date(review.timestamp_created * 1000).toISOString(),
      author: {
        id: review.author.steamid,
        username: '', // Not included in review author data
        name: ''
      },
      metrics: {
        likes: review.voted_up,
        shares: 0,
        replies: review.comment_count
      },
      metadata: {
        recommendation_id: review.recommendationid,
        language: review.language,
        voted_up: review.voted_up,
        voted_down: review.voted_down,
        steam_purchase: review.steam_purchase,
        received_for_free: review.received_for_free,
        early_access: review.written_during_early_access,
        developer_responses_count: review.developer_responses?.length || 0
      }
    }
  }

  /**
   * Convert workshop item to raw content
   */
  private workshopToRawContent(item: SteamWorkshopItem): RawContent {
    return {
      id: `workshop_${item.publishedfileid}`,
      type: 'workshop',
      text: `${item.title}\n\n${item.description || ''}`,
      created_at: new Date(item.time_created * 1000).toISOString(),
      author: {
        id: item.creator,
        username: '',
        name: ''
      },
      metrics: {
        likes: item.favorites,
        shares: 0,
        replies: 0
      },
      metadata: {
        file_id: item.publishedfileid,
        title: item.title,
        description: item.description,
        subscriptions: item.subscriptions,
        favorites: item.favorites,
        views: item.views,
        tags: item.tags?.map(t => t.display_value || t.tag || '').filter(Boolean) || [],
        file_size: item.file_size,
        app_id: item.consumer_appid
      }
    }
  }
}

// ============================================================
// Convenience Factory Functions
// ============================================================

/**
 * Create a Steam adapter instance
 */
export function createSteamAdapter(
  apiKey: string,
  options?: {
    steamId?: string
    username?: string
  }
): SteamAdapter {
  return new SteamAdapter({
    apiKey,
    steamId: options?.steamId,
    username: options?.username
  })
}

/**
 * Quick fetch of Steam profile data
 */
export async function fetchSteamData(
  apiKey: string,
  options?: SteamFetchOptions & {
    steamId?: string
    username?: string
  }
): Promise<SteamAdapterOutput> {
  const adapter = createSteamAdapter(apiKey, options)
  return adapter.getStructuredOutput(options)
}
