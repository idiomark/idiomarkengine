/**
 * Xbox Adapter for PCP
 *
 * Fetches game library, achievements, clips, and profile data from Xbox Live API
 * Extracts personality signals for PCP analysis
 *
 * Documentation: https://learn.microsoft.com/en-us/gaming/gdk/_content/gc/reference/live/cs
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

import type {
  XboxAuth,
  XboxProfile,
  XboxAchievementsResponse,
  XboxAchievement,
  XboxTitlesResponse,
  XboxTitle,
  XboxActivityResponse,
  XboxActivity,
  XboxClipsResponse,
  XboxClip,
  XboxFriendsResponse,
  XboxFriend,
  XboxFetchOptions,
  XboxAdapterOutput,
  XboxProfileStats,
  PersonalitySignals
} from './types'

export type {
  XboxAuth,
  XboxProfile,
  XboxAchievement,
  XboxTitle,
  XboxActivity,
  XboxClip,
  XboxFetchOptions,
  XboxAdapterOutput
}

// ============================================================
// Error Classes
// ============================================================

export class XboxAdapterError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number
  ) {
    super(message)
    this.name = 'XboxAdapterError'
  }
}

export class XboxAuthError extends XboxAdapterError {
  constructor(message = 'Xbox Live authentication failed') {
    super(message, 'AUTH_FAILED', 401)
    this.name = 'XboxAuthError'
  }
}

export class XboxRateLimitError extends XboxAdapterError {
  constructor() {
    super('Rate limit exceeded. Xbox Live has strict rate limits.', 'RATE_LIMIT_EXCEEDED', 429)
    this.name = 'XboxRateLimitError'
  }
}

export class XboxFetchError extends XboxAdapterError {
  constructor(message: string, statusCode?: number) {
    super(message, 'FETCH_FAILED', statusCode)
    this.name = 'XboxFetchError'
  }
}

// ============================================================
// Rate Limiter
// ============================================================

interface RateLimiterConfig {
  maxRequests: number
  windowDuration: number
}

class XboxRateLimiter {
  private requestTimes: number[] = []
  private config: RateLimiterConfig

  constructor() {
    // Xbox Live API: ~200 requests per minute
    this.config = { maxRequests: 200, windowDuration: 60 * 1000 }
  }

  async acquire(): Promise<void> {
    const now = Date.now()

    // Remove requests outside the current window
    this.requestTimes = this.requestTimes.filter(t => now - t < this.config.windowDuration)

    // Check if we've hit the limit
    if (this.requestTimes.length >= this.config.maxRequests) {
      const oldestRequest = this.requestTimes[0]
      const waitTime = this.config.windowDuration - (now - oldestRequest)
      console.warn(`Xbox rate limit reached. Waiting ${Math.ceil(waitTime / 1000)}s...`)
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

export class XboxAdapter implements PlatformAdapter {
  readonly name = 'xbox'
  private auth: XboxAuth
  private baseURL = 'https://achievements.xboxlive.com'
  private graphBaseURL = 'https://graph.microsoft.com/v1.0'
  private xblBaseURL = 'https://xbl-api.xboxlive.com' // Alternative endpoint
  private rateLimiter: XboxRateLimiter
  private cachedProfile?: XboxProfile
  private userXuid?: string // Xbox User ID

  constructor(auth: XboxAuth) {
    this.auth = auth
    this.rateLimiter = new XboxRateLimiter()
  }

  /**
   * Authenticate with Xbox Live and get user profile
   */
  async authenticate(): Promise<boolean> {
    try {
      if (!this.auth.userId && !this.auth.accessToken) {
        // Need to exchange tokens or authenticate
        await this.performXboxAuthentication()
      }

      const profile = await this.fetchProfile()
      if (!profile) {
        throw new XboxAuthError('Failed to retrieve Xbox profile')
      }

      this.cachedProfile = profile
      this.userXuid = profile.xuid
      this.auth.userId = profile.xuid
      this.auth.gamertag = profile.gamerTag
      return true
    } catch (error) {
      if (error instanceof XboxAdapterError) {
        throw error
      }
      throw new XboxAuthError(`Authentication error: ${(error as Error).message}`)
    }
  }

  /**
   * Perform Xbox Live authentication flow
   * This would typically be handled by OAuth2 callback
   * For now, we assume tokens are provided
   */
  private async performXboxAuthentication(): Promise<void> {
    // Microsoft OAuth2 flow
    // 1. GET: https://login.live.com/oauth20_authorize.srf
    // 2. User logs in and approves
    // 3. Redirect to app with access token
    // This flow requires a web server - tokens should be pre-obtained

    if (!this.auth.accessToken) {
      throw new XboxAuthError('Access token required. Please complete OAuth2 flow.')
    }

    // Exchange access token for Xbox Live tokens
    await this.getUserXuid()
  }

  /**
   * Get Xbox User ID (XUID) from Microsoft access token
   */
  private async getUserXuid(): Promise<void> {
    await this.rateLimiter.acquire()

    try {
      const response = await fetch(
        'https://profile.xboxlive.com/users/xuid',
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${this.auth.accessToken}`,
            'x-xbl-contract-version': '3',
            'User-Agent': 'pcp-protocol-xbox-adapter/1.0'
          }
        }
      )

      if (!response.ok) {
        throw new XboxFetchError(`Failed to get XUID: ${response.statusText}`, response.status)
      }

      // The XUID should be in response or parsed from user hash
      const xuid = response.headers.get('x-xbl-xuid')
      if (xuid) {
        this.userXuid = xuid
        this.auth.userId = xuid
      }
    } catch (error) {
      if (error instanceof XboxAdapterError) {
        throw error
      }
      console.warn(`Failed to get XUID: ${(error as Error).message}`)
    }
  }

  /**
   * Fetch all relevant data from Xbox for personality analysis
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const xboxOptions = options as XboxFetchOptions

    if (!this.userXuid) {
      const authenticated = await this.authenticate()
      if (!authenticated || !this.userXuid) {
        throw new XboxAuthError('Xbox authentication failed')
      }
    }

    const allContent: RawContent[] = []

    // Fetch profile
    const includeProfile = xboxOptions.includeProfile !== false
    if (includeProfile && !this.cachedProfile) {
      this.cachedProfile = await this.fetchProfile()
    }

    if (this.cachedProfile) {
      allContent.push(this.profileToRawContent(this.cachedProfile))
    }

    // Fetch game library
    const includeGames = xboxOptions.includeGames !== false
    if (includeGames) {
      const games = await this.fetchGameLibrary()
      allContent.push(...games.map(g => this.gameToRawContent(g)))
    }

    // Fetch achievements
    const includeAchievements = xboxOptions.includeAchievements !== false
    if (includeAchievements) {
      const achievements = await this.fetchAchievements()
      allContent.push(...achievements.map(a => this.achievementToRawContent(a)))
    }

    // Fetch activity feed
    const includeActivity = xboxOptions.includeActivity !== false
    if (includeActivity) {
      const activities = await this.fetchActivity()
      allContent.push(...activities.map(a => this.activityToRawContent(a)))
    }

    // Fetch clips
    if (xboxOptions.includeClips) {
      const clips = await this.fetchClips()
      allContent.push(...clips.map(c => this.clipToRawContent(c)))
    }

    // Fetch friends
    if (xboxOptions.includeFriends) {
      const friends = await this.fetchFriends()
      allContent.push(...friends.map(f => this.friendToRawContent(f)))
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
   * Normalize raw Xbox content to standard format
   */
  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  /**
   * Fetch Xbox profile
   */
  async fetchProfile(): Promise<XboxProfile | undefined> {
    if (!this.userXuid) {
      return undefined
    }

    await this.rateLimiter.acquire()

    try {
      const response = await fetch(
        `${this.baseURL}/users/xuid(${this.userXuid})/profile`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${this.auth.accessToken}`,
            'x-xbl-contract-version': '3',
            'User-Agent': 'pcp-protocol-xbox-adapter/1.0'
          }
        }
      )

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new XboxAuthError('Invalid access token')
        }
        if (response.status === 429) {
          throw new XboxRateLimitError()
        }
        throw new XboxFetchError(`Failed to fetch profile: ${response.statusText}`, response.status)
      }

      const data = await response.json() as { profileUsers: XboxProfile[] }
      return data.profileUsers?.[0] || undefined
    } catch (error) {
      if (error instanceof XboxAdapterError) {
        throw error
      }
      console.warn(`Failed to fetch profile: ${(error as Error).message}`)
      return undefined
    }
  }

  /**
   * Fetch game library
   */
  async fetchGameLibrary(): Promise<XboxTitle[]> {
    if (!this.userXuid) {
      return []
    }

    await this.rateLimiter.acquire()

    try {
      const response = await fetch(
        `${this.baseURL}/users/xuid(${this.userXuid})/titles/xbox360?ordering=Played`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${this.auth.accessToken}`,
            'x-xbl-contract-version': '3',
            'User-Agent': 'pcp-protocol-xbox-adapter/1.0'
          }
        }
      )

      if (!response.ok) {
        if (response.status === 429) {
          throw new XboxRateLimitError()
        }
        throw new XboxFetchError(`Failed to fetch games: ${response.statusText}`, response.status)
      }

      const data = await response.json() as XboxTitlesResponse
      return data.titles || []
    } catch (error) {
      if (error instanceof XboxAdapterError) {
        throw error
      }
      console.warn(`Failed to fetch game library: ${(error as Error).message}`)
      return []
    }
  }

  /**
   * Fetch achievements
   */
  async fetchAchievements(): Promise<XboxAchievement[]> {
    if (!this.userXuid) {
      return []
    }

    await this.rateLimiter.acquire()

    try {
      // First get titles to get achievement IDs
      const titles = await this.fetchGameLibrary()
      const allAchievements: XboxAchievement[] = []

      // Fetch achievements for top played titles
      const topTitles = titles.slice(0, 10)

      for (const title of topTitles) {
        try {
          const response = await fetch(
            `${this.baseURL}/users/xuid(${this.userXuid})/achievements/titleId(${title.titleId})`,
            {
              method: 'GET',
              headers: {
                'Authorization': `Bearer ${this.auth.accessToken}`,
                'x-xbl-contract-version': '3',
                'User-Agent': 'pcp-protocol-xbox-adapter/1.0'
              }
            }
          )

          if (response.ok) {
            const data = await response.json() as XboxAchievementsResponse
            if (data.achievements) {
              allAchievements.push(...data.achievements)
            }
          }
        } catch (e) {
          console.warn(`Failed to fetch achievements for title ${title.titleId}`)
        }
      }

      return allAchievements
    } catch (error) {
      if (error instanceof XboxAdapterError) {
        throw error
      }
      console.warn(`Failed to fetch achievements: ${(error as Error).message}`)
      return []
    }
  }

  /**
   * Fetch activity feed
   */
  async fetchActivity(): Promise<XboxActivity[]> {
    if (!this.userXuid) {
      return []
    }

    await this.rateLimiter.acquire()

    try {
      const response = await fetch(
        `${this.baseURL}/users/xuid(${this.userXuid})/activity`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${this.auth.accessToken}`,
            'x-xbl-contract-version': '3',
            'User-Agent': 'pcp-protocol-xbox-adapter/1.0'
          }
        }
      )

      if (!response.ok) {
        if (response.status === 429) {
          throw new XboxRateLimitError()
        }
        throw new XboxFetchError(`Failed to fetch activity: ${response.statusText}`, response.status)
      }

      const data = await response.json() as XboxActivityResponse
      return data.activities || []
    } catch (error) {
      if (error instanceof XboxAdapterError) {
        throw error
      }
      console.warn(`Failed to fetch activity: ${(error as Error).message}`)
      return []
    }
  }

  /**
   * Fetch game clips
   */
  async fetchClips(): Promise<XboxClip[]> {
    if (!this.userXuid) {
      return []
    }

    await this.rateLimiter.acquire()

    try {
      const response = await fetch(
        `${this.baseURL}/users/xuid(${this.userXuid})/clips`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${this.auth.accessToken}`,
            'x-xbl-contract-version': '3',
            'User-Agent': 'pcp-protocol-xbox-adapter/1.0'
          }
        }
      )

      if (!response.ok) {
        if (response.status === 429) {
          throw new XboxRateLimitError()
        }
        throw new XboxFetchError(`Failed to fetch clips: ${response.statusText}`, response.status)
      }

      const data = await response.json() as XboxClipsResponse
      return data.clips || []
    } catch (error) {
      if (error instanceof XboxAdapterError) {
        throw error
      }
      console.warn(`Failed to fetch clips: ${(error as Error).message}`)
      return []
    }
  }

  /**
   * Fetch friends list
   */
  async fetchFriends(): Promise<XboxFriend[]> {
    if (!this.userXuid) {
      return []
    }

    await this.rateLimiter.acquire()

    try {
      const response = await fetch(
        `${this.baseURL}/users/xuid(${this.userXuid})/people/social`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${this.auth.accessToken}`,
            'x-xbl-contract-version': '3',
            'User-Agent': 'pcp-protocol-xbox-adapter/1.0'
          }
        }
      )

      if (!response.ok) {
        if (response.status === 429) {
          throw new XboxRateLimitError()
        }
        throw new XboxFetchError(`Failed to fetch friends: ${response.statusText}`, response.status)
      }

      const data = await response.json() as XboxFriendsResponse
      return data.people || []
    } catch (error) {
      if (error instanceof XboxAdapterError) {
        throw error
      }
      console.warn(`Failed to fetch friends: ${(error as Error).message}`)
      return []
    }
  }

  /**
   * Get structured output for PCP analysis
   */
  async getStructuredOutput(options: XboxFetchOptions = {}): Promise<XboxAdapterOutput> {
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
        sources: ['xbox'],
        stats
      },
      personalitySignals
    }
  }

  /**
   * Calculate profile statistics
   */
  async calculateProfileStats(): Promise<XboxProfileStats> {
    const games = await this.fetchGameLibrary()
    const achievements = await this.fetchAchievements()
    const clips = await this.fetchClips()
    const friends = await this.fetchFriends()
    const profile = this.cachedProfile || await this.fetchProfile()

    // Calculate totals
    const totalGamerscore = profile?.gamerscore || 0
    const unlockedAchievements = achievements.filter(a => a.unlocked).length
    const totalAchievements = achievements.length
    const achievementCompletionRate = totalAchievements > 0
      ? unlockedAchievements / totalAchievements
      : 0

    // Account age in days
    const accountAge = profile?.tenureSeconds
      ? Math.floor(profile.tenureSeconds / (24 * 60 * 60))
      : 0

    // Extract genres
    const favoriteGenres = games
      .map(g => g.genre)
      .filter((g): g is string => !!g)
      .slice(0, 10)

    // Activity level based on recent engagement
    const recentClips = clips.slice(0, 10)
    const activityLevel: XboxProfileStats['activityLevel'] =
      recentClips.length > 5 ? 'high' :
      recentClips.length > 2 ? 'medium' :
      'low'

    return {
      totalGames: games.length,
      totalGamerscore,
      totalAchievements: unlockedAchievements,
      achievementCompletionRate,
      clipCount: clips.length,
      screenshotCount: 0, // Xbox API doesn't easily expose screenshots
      friendCount: friends.length,
      accountAge,
      favoriteGenres,
      mostPlayedGames: games.slice(0, 10).map(g => ({
        name: g.name,
        gamerscore: g.gamerscore?.current || 0
      })),
      activityLevel
    }
  }

  /**
   * Extract personality signals from fetched content
   */
  extractPersonalitySignals(content: RawContent[]): PersonalitySignals {
    const games = content.filter(c => c.type === 'game')
    const achievements = content.filter(c => c.type === 'achievement')
    const clips = content.filter(c => c.type === 'clip')
    const activities = content.filter(c => c.type === 'activity')

    // Determine playstyle based on data
    const clipCount = clips.length
    const achievementFocus = achievements.filter(a =>
      a.metadata?.unlocked === true
    ).length

    const playstyle: PersonalitySignals['gaming']['playstyle'] =
      achievementFocus > 20 ? 'achievement-focused' :
      clipCount > 10 ? 'creator' :
      games.some(g => (g.text || '').toLowerCase().includes('multiplayer')) ? 'social' :
      games.some(g => (g.text || '').toLowerCase().includes('competitive')) ? 'competitive' :
      'casual'

    // Genre preferences
    const genrePreferences = content
      .filter(c => c.metadata?.genre)
      .map(c => String(c.metadata.genre))

    // Dedication based on gamerscore and activity
    const profile = this.cachedProfile
    const gamerscorePerDay = profile?.tenureSeconds && profile.tenureSeconds > 0
      ? Math.round((profile.gamerscore || 0) / (profile.tenureSeconds / (24 * 60 * 60)))
      : 0

    const dedication: PersonalitySignals['gaming']['dedication'] =
      gamerscorePerDay > 100 ? 'extreme' :
      gamerscorePerDay > 50 ? 'high' :
      gamerscorePerDay > 10 ? 'medium' :
      'low'

    // Social gaming analysis
    const multiplayerKeywords = ['multiplayer', 'fps', 'competitive', 'online', 'live']
    const isMultiplayerFocused = genrePreferences.some(g =>
      multiplayerKeywords.some(k => g.toLowerCase().includes(k))
    )

    // Party/Community activity
    const partyActivity = clips.length > 0

    // Community engagement
    const communityActivity = achievements.length + clips.length

    // Interest analysis
    const allText = content.map(c => c.text).join(' ').toLowerCase()
    const themes = this.extractThemes(allText)
    const communities = this.extractCommunities(allText)

    // Values assessment
    const valuesDedication = Math.min(1, (profile?.gamerscore || 0) / 100000)
    const valuesCreativity = Math.min(1, clips.length / 50)
    const valuesSocialEngagement = Math.min(1, (content.filter(c =>
      c.metadata?.friends?.length || 0
    ).length) / 100)
    const valuesCompetitiveness = isMultiplayerFocused ? 0.7 : 0.3

    // Voice/communication - extract from bios and clips
    const bioText = profile?.bio || ''
    const clipDescriptions = clips
      .filter(c => c.text)
      .map(c => c.text)

    const communication = [
      ...clipDescriptions.slice(0, 5),
      ...(bioText ? [bioText] : [])
    ]

    return {
      gaming: {
        playstyle,
        genrePreferences: Array.from(new Set(genrePreferences)),
        dedication,
        gamerscorePerDay,
        socialGaming: {
          partyActivity,
          multiplayerFocus: isMultiplayerFocused ? 0.8 : 0.2,
          communityActivity: Math.min(1, communityActivity / 100)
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
        competitiveness: Math.round(valuesCompetitiveness * 100) / 100
      },
      voice: {
        communication,
        shareDescription: clips.find(c => c.text)?.text || '',
        bioContent: bioText
      }
    }
  }

  /**
   * Extract themes from text content
   */
  private extractThemes(text: string): string[] {
    const gamingThemes = [
      'shooter', 'racing', 'sports', 'action', 'rpg',
      'strategy', 'simulation', 'adventure', 'horror',
      'sci-fi', 'fantasy', 'military', 'building',
      'survival', 'competitive', 'casual', 'indie',
      'story', 'multiplayer', 'co-op', 'campaign', 'ranked'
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
      'game pass', 'xbox club', 'live', 'party',
      'clip', 'screenshot', 'achievement hunter',
      'leaderboard', 'ranked', 'competitive'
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
   * Convert profile to raw content
   */
  private profileToRawContent(profile: XboxProfile): RawContent {
    const textParts = [
      profile.gamerTag,
      `Gamerscore: ${profile.gamerscore}`,
      `Level: ${profile.level}`,
      `Tier: ${profile.tier}`,
      profile.bio || '',
      `Color: #${profile.preferredColor.toString(16)}`,
      `Tenure: ${Math.round((profile.tenureSeconds || 0) / (86400))} days`
    ].filter(Boolean).join('\n\n')

    return {
      id: `profile_${profile.xuid}`,
      type: 'profile',
      text: textParts,
      created_at: new Date().toISOString(),
      author: {
        id: profile.xuid,
        username: profile.gamerTag,
        name: profile.gamerTag
      },
      metadata: {
        xuid: profile.xuid,
        gamerscore: profile.gamerscore,
        level: profile.level,
        tier: profile.tier,
        color: profile.color,
        avatar: profile.avatar,
        location: profile.location,
        account_age_days: Math.round((profile.tenureSeconds || 0) / (24 * 60 * 60))
      }
    }
  }

  /**
   * Convert game to raw content
   */
  private gameToRawContent(game: XboxTitle): RawContent {
    const textParts = [
      game.name,
      game.genre || '',
      `Type: ${game.type}`,
      game.market || ''
    ].filter(Boolean).join('\n\n')

    return {
      id: `game_${game.titleId}`,
      type: 'game',
      text: textParts,
      created_at: game.installationTime || new Date().toISOString(),
      author: {
        id: this.userXuid || '',
        username: this.auth.gamertag || '',
        name: this.auth.gamertag || ''
      },
      metadata: {
        title_id: game.titleId,
        name: game.name,
        type: game.type,
        genre: game.genre,
        gamerscore: game.gamerscore?.current || 0,
        market: game.market
      }
    }
  }

  /**
   * Convert achievement to raw content
   */
  private achievementToRawContent(achievement: XboxAchievement): RawContent {
    const textParts = [
      achievement.name,
      achievement.description || '',
      achievement.unlocked ? 'Unlocked' : 'Locked',
      achievement.rarity
        ? `Rarity: ${achievement.rarity.rarePercentage.toFixed(2)}%`
        : '',
      achievement.progress
        ? `Progress: ${achievement.progress.current}/${achievement.progress.maximum}`
        : ''
    ].filter(Boolean).join('\n\n')

    return {
      id: `achievement_${achievement.titleId}_${achievement.achievementId}`,
      type: 'achievement',
      text: textParts,
      created_at: achievement.unlockTime || new Date().toISOString(),
      author: {
        id: this.userXuid || '',
        username: this.auth.gamertag || '',
        name: this.auth.gamertag || ''
      },
      metadata: {
        title_id: achievement.titleId,
        api_name: achievement.achievementId,
        name: achievement.name,
        description: achievement.description,
        unlocked: achievement.unlocked,
        unlock_time: achievement.unlockTime,
        rarity: achievement.rarity?.rarePercentage,
        is_secret: achievement.isSecret,
        reward: achievement.reward
      }
    }
  }

  /**
   * Convert activity to raw content
   */
  private activityToRawContent(activity: XboxActivity): RawContent {
    const textParts = [
      activity.name,
      activity.description || '',
      activity.type,
      activity.externalContent?.caption || ''
    ].filter(Boolean).join('\n\n')

    return {
      id: `activity_${activity.activityId}`,
      type: 'activity',
      text: textParts,
      created_at: activity.timestamp,
      author: {
        id: this.userXuid || '',
        username: this.auth.gamertag || '',
        name: this.auth.gamertag || ''
      },
      metadata: {
        activity_id: activity.activityId,
        activity_type: activity.type,
        title_id: activity.titleId,
        external_url: activity.externalContent?.webUrl,
        media_assets: activity.mediaAssetList
      }
    }
  }

  /**
   * Convert clip to raw content
   */
  private clipToRawContent(clip: XboxClip): RawContent {
    return {
      id: `clip_${clip.clipId}`,
      type: 'clip',
      text: clip.name,
      created_at: clip.recordedTime || new Date().toISOString(),
      author: {
        id: this.userXuid || '',
        username: this.auth.gamertag || '',
        name: this.auth.gamertag || ''
      },
      metrics: {
        likes: clip.likes,
        shares: 0,
        replies: 0
      },
      metadata: {
        clip_id: clip.clipId,
        title_id: clip.titleId,
        state: clip.state,
        views: clip.views,
        duration: clip.durationInSeconds,
        file_size: clip.fileSizeInBytes,
        download_uri: clip.downloadUri,
        thumbnail: clip.thumbnail,
        device_type: clip.deviceType
      }
    }
  }

  /**
   * Convert friend to raw content
   */
  private friendToRawContent(friend: XboxFriend): RawContent {
    return {
      id: `friend_${friend.xuid}`,
      type: 'friend',
      text: `${friend.gamerTag}\n${friend.social?.presence?.state || 'Unknown'}`,
      created_at: new Date().toISOString(),
      author: {
        id: friend.xuid,
        username: friend.gamerTag,
        name: friend.gamerTag
      },
      metadata: {
        is_favorite: friend.isFavorite,
        is_following: friend.isFollowingCaller,
        is_friend: friend.isFriend,
        level: friend.level,
        display_color: friend.displayColor,
        reputation: friend.social?.reputation,
        tenure: friend.tenureSeconds
          ? Math.round(friend.tenureSeconds / (24 * 60 * 60))
          : undefined
      }
    }
  }
}

// ============================================================
// Convenience Factory Functions
// ============================================================

/**
 * Create an Xbox adapter instance
 */
export function createXboxAdapter(
  accessToken: string,
  options?: {
    userId?: string
    gamertag?: string
    clientId?: string
    clientSecret?: string
    redirectUri?: string
  }
): XboxAdapter {
  return new XboxAdapter({
    accessToken,
    userId: options?.userId,
    gamertag: options?.gamertag,
    clientId: options?.clientId || '',
    clientSecret: options?.clientSecret || '',
    redirectUri: options?.redirectUri || ''
  })
}

/**
 * Quick fetch of Xbox profile data
 */
export async function fetchXboxData(
  accessToken: string,
  options?: XboxFetchOptions & {
    userId?: string
    gamertag?: string
  }
): Promise<XboxAdapterOutput> {
  const adapter = createXboxAdapter(accessToken, options)
  return adapter.getStructuredOutput(options)
}
