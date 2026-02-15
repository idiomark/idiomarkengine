/**
 * Discord Adapter for PCP
 *
 * Fetches user data, messages, reactions, presence, and guild activity from Discord
 * for personality analysis via the PCP protocol.
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@pcp/core'

export interface DiscordAuth {
  botToken: string
  userId?: string
}

export interface DiscordUser {
  id: string
  username: string
  discriminator: string
  avatar: string | null
  bot: boolean
  system: boolean
  mfa_enabled: boolean
  locale: string
  verified: boolean
  email: string | null
  flags: number
  premium_type: number
  public_flags: number
}

export interface DiscordMessage {
  id: string
  channel_id: string
  author: DiscordUser
  content: string
  timestamp: string
  edited_timestamp: string | null
  tts: boolean
  mention_everyone: boolean
  mentions: string[]
  mention_roles: string[]
  attachments: any[]
  embeds: any[]
  reactions: DiscordReaction[]
  pinned: boolean
  type: number
}

export interface DiscordReaction {
  emoji: any
  count: number
  me: boolean
}

export interface DiscordGuild {
  id: string
  name: string
  icon: string | null
  owner_id: string
  permissions: string
  features: string[]
}

export interface DiscordChannel {
  id: string
  type: number
  guild_id: string
  name: string
  topic: string | null
  nsfw: boolean
  last_message_id: string | null
}

export interface DiscordAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
}

export class DiscordAdapter implements PlatformAdapter {
  readonly name = 'discord'
  private auth: DiscordAuth
  private baseURL = 'https://discord.com/api/v10'
  private version = 10

  // Rate limiting (Discord: 50 requests per second global)
  private rateLimiter = {
    remaining: 50,
    reset: Date.now() + 1000,
    limit: 50
  }

  // Cached user data
  private userData?: DiscordUser

  constructor(auth: DiscordAuth) {
    this.auth = auth
  }

  /**
   * Authenticate with Discord and optionally fetch user profile
   */
  async authenticate(): Promise<boolean> {
    try {
      const response = await this.makeRequest<DiscordUser>('/users/@me')

      if (!response.ok || !response.data) {
        return false
      }

      this.userData = response.data
      this.auth.userId = this.userData.id
      return true
    } catch (error) {
      console.error('Discord authentication error:', error)
      return false
    }
  }

  /**
   * Fetch all relevant data from Discord for personality analysis
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const { limit = 100, startDate, endDate, includeReplies = true } = options

    // Ensure we're authenticated
    if (!this.auth.userId) {
      const authenticated = await this.authenticate()
      if (!authenticated || !this.auth.userId) {
        throw new Error('Discord authentication failed')
      }
    }

    const allContent: RawContent[] = []
    const sources: string[] = []

    try {
      // 1. Fetch user profile
      const userProfile = await this.fetchUserProfile()
      if (userProfile) {
        allContent.push(this.profileToRawContent(userProfile))
        sources.push('profile')
      }

      // 2. Fetch user's guilds
      const guilds = await this.fetchGuilds()
      for (const guild of guilds.slice(0, 10)) {
        allContent.push(this.guildToRawContent(guild))
      }
      sources.push('guilds')

      // 3. Fetch messages from guilds
      if (includeReplies) {
        const messages = await this.fetchMessages({ limit, startDate, endDate })
        allContent.push(...messages.map(m => this.messageToRawContent(m)))
        sources.push('messages')
      }

      return allContent
    } catch (error) {
      throw new Error(`Failed to fetch Discord data: ${(error as Error).message}`)
    }
  }

  /**
   * Normalize raw Discord content to standard format
   */
  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  /**
   * Fetch user profile data
   */
  async fetchUserProfile(): Promise<DiscordUser | null> {
    try {
      const response = await this.makeRequest<DiscordUser>('/users/@me')

      if (!response.ok || !response.data) {
        return null
      }

      return response.data
    } catch {
      return null
    }
  }

  /**
   * Fetch user's guilds
   */
  async fetchGuilds(): Promise<DiscordGuild[]> {
    try {
      const response = await this.makeRequest<DiscordGuild[]>('/users/@me/guilds')

      if (response.ok && response.data) {
        return response.data
      }

      return []
    } catch {
      return []
    }
  }

  /**
   * Fetch messages from user's guilds
   */
  async fetchMessages(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<DiscordMessage[]> {
    const { limit = 100 } = options
    const messages: DiscordMessage[] = []

    const guilds = await this.fetchGuilds()

    for (const guild of guilds.slice(0, 5)) {
      if (messages.length >= limit) break

      try {
        // Get channels for this guild
        const channelsResponse = await this.makeRequest<DiscordChannel[]>(`/guilds/${guild.id}/channels`)

        if (channelsResponse.ok && channelsResponse.data) {
          const textChannels = channelsResponse.data.filter(c => c.type === 0)

          for (const channel of textChannels.slice(0, 5)) {
            if (messages.length >= limit) break

            try {
              // Get messages from this channel
              const messagesResponse = await this.makeRequest<DiscordMessage[]>(
                `/channels/${channel.id}/messages?limit=${Math.min(50, limit - messages.length)}`
              )

              if (messagesResponse.ok && messagesResponse.data) {
                // Filter by author
                const userMessages = messagesResponse.data.filter(
                  m => m.author.id === this.auth.userId
                )
                messages.push(...userMessages)
              }
            } catch {
              // Skip channels we can't access
            }
          }
        }
      } catch {
        // Skip guilds we can't access
      }
    }

    return messages.slice(0, limit)
  }

  /**
   * Convert user profile to raw content
   */
  private profileToRawContent(user: DiscordUser): RawContent {
    const textParts = [
      user.username,
      user.discriminator ? `#${user.discriminator}` : '',
      user.bot ? 'Bot Account' : 'User Account'
    ].filter(Boolean).join(' ')

    return {
      id: `profile_${user.id}`,
      type: 'profile',
      text: textParts,
      created_at: new Date().toISOString(),
      author: {
        id: user.id,
        username: user.username,
        name: user.username
      },
      metadata: {
        profile: {
          discriminator: user.discriminator,
          bot: user.bot,
          verified: user.verified,
          premium_type: user.premium_type
        }
      }
    }
  }

  /**
   * Convert guild to raw content
   */
  private guildToRawContent(guild: DiscordGuild): RawContent {
    return {
      id: `guild_${guild.id}`,
      type: 'guild',
      text: guild.name,
      created_at: new Date().toISOString(),
      author: {
        id: 'discord',
        username: 'Discord',
        name: 'Discord'
      },
      metadata: {
        guild: {
          name: guild.name,
          owner_id: guild.owner_id,
          features: guild.features
        }
      }
    }
  }

  /**
   * Convert message to raw content
   */
  private messageToRawContent(message: DiscordMessage): RawContent {
    // Count reactions
    const reactionCount = message.reactions?.reduce((sum, r) => sum + r.count, 0) || 0

    return {
      id: `message_${message.id}`,
      type: 'message',
      text: message.content,
      created_at: message.timestamp,
      author: {
        id: message.author.id,
        username: message.author.username,
        name: message.author.username
      },
      metrics: {
        likes: reactionCount,
        replies: 0 // Discord doesn't track reply count
      },
      metadata: {
        channel_id: message.channel_id,
        edited: message.edited_timestamp,
        pinned: message.pinned,
        tts: message.tts,
        mention_everyone: message.mention_everyone
      }
    }
  }

  /**
   * Extract raw text content from Discord data for personality analysis
   */
  async extractRawText(options: FetchOptions = {}): Promise<DiscordAdapterOutput> {
    const content = await this.fetchData(options)
    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate || new Date()

    const rawContent = content.map(item => item.text).filter(Boolean)

    const sources = Array.from(new Set(content.map(item => item.type)))

    return {
      rawContent,
      metadata: {
        sampleSize: rawContent.length,
        timeframe: {
          from: startDate.toISOString(),
          to: endDate.toISOString()
        },
        sources
      }
    }
  }

  /**
   * Make an authenticated request to Discord API
   */
  private async makeRequest<T>(
    endpoint: string
  ): Promise<{ ok: boolean; data?: T; status: number }> {
    await this.checkRateLimit()

    const headers: Record<string, string> = {
      'Authorization': `Bot ${this.auth.botToken}`,
      'User-Agent': 'pcp-protocol-discord-adapter/1.0',
      'Content-Type': 'application/json'
    }

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, { headers })

      // Update rate limit from headers
      const remaining = response.headers.get('x-ratelimit-remaining')
      const reset = response.headers.get('x-ratelimit-reset')

      if (remaining !== null) {
        this.rateLimiter.remaining = parseInt(remaining, 10)
      }
      if (reset !== null) {
        this.rateLimiter.reset = parseInt(reset, 10) * 1000
      }

      if (response.status === 401) {
        throw new Error('Discord authentication failed - token may be invalid')
      }

      if (response.status === 429) {
        await this.waitForRateLimitReset()
        return this.makeRequest(endpoint)
      }

      if (!response.ok) {
        return { ok: false, status: response.status }
      }

      const data = await response.json() as T
      return { ok: true, data, status: response.status }
    } catch (error) {
      console.error('Discord API request error:', error)
      return { ok: false, status: 0 }
    }
  }

  /**
   * Check if we're approaching rate limits
   */
  private async checkRateLimit(): Promise<void> {
    if (this.rateLimiter.remaining <= 2) {
      await this.waitForRateLimitReset()
    }
  }

  /**
   * Wait for rate limit to reset
   */
  private async waitForRateLimitReset(): Promise<void> {
    const now = Date.now()
    const waitTime = Math.max(0, this.rateLimiter.reset - now + 1000)

    if (waitTime > 0) {
      console.log(`Discord rate limit exceeded. Waiting ${Math.ceil(waitTime / 1000)}s for reset...`)
      await new Promise(resolve => setTimeout(resolve, waitTime))
    }
  }
}
