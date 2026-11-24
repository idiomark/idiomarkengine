/**
 * Slack Adapter for Idiomark
 *
 * Fetches user messages, reactions, threads, and channel activity from Slack
 * for personality analysis via the Idiomark protocol.
 *
 * Features:
 * - Web API integration with bot token authentication
 * - Message history from channels and DMs
 * - Thread and reply fetching
 * - Reaction data extraction
 * - File sharing analysis
 * - Tier-based rate limiting handling
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from './core'

import type {
  SlackAuth,
  SlackUser,
  SlackChannel,
  SlackMessage,
  SlackReaction,
  SlackFile,
  SlackThread,
  SlackAPIResponse,
  SlackAuthTestResponse,
  SlackConversationsListResponse,
  SlackConversationsHistoryResponse,
  SlackConversationsRepliesResponse,
  SlackUsersListResponse,
  SlackFilesListResponse,
  SlackAdapterOutput,
  SlackFetchOptions
} from './types'

export { SlackAuth, SlackUser, SlackChannel, SlackMessage, SlackReaction, SlackFile, SlackThread, SlackAdapterOutput, SlackFetchOptions }

/**
 * Slack Web API base URL
 */
const SLACK_API_BASE = 'https://slack.com/api'

/**
 * Rate limit configuration for Slack API
 *
 * Slack uses tiered rate limits:
 * - Tier 1: 1+ requests per minute (e.g., auth.test)
 * - Tier 2: 20+ requests per minute (e.g., conversations.info)
 * - Tier 3: 50+ requests per minute (e.g., conversations.history)
 * - Tier 4: 200+ requests per minute (e.g., conversations.list)
 *
 * See: https://api.slack.com/docs/rate-limits
 */
interface SlackRateLimiter {
  remaining: number
  reset: number
  limit: number
  tier: number
}

export class SlackAdapter implements PlatformAdapter {
  readonly name = 'slack'
  private auth: SlackAuth
  private baseURL = SLACK_API_BASE

  // Rate limiting - Slack uses tier-based rate limits
  private rateLimiter: Map<string, SlackRateLimiter> = new Map()

  // Cached user data
  private userData?: SlackUser
  private teamId?: string
  private botId?: string

  // Fetch options for filtering
  private currentOptions?: SlackFetchOptions

  constructor(auth: SlackAuth) {
    this.auth = auth

    // Initialize rate limiters for different tiers
    this.rateLimiter.set('tier1', { remaining: 1, reset: Date.now() + 60000, limit: 1, tier: 1 })
    this.rateLimiter.set('tier2', { remaining: 20, reset: Date.now() + 60000, limit: 20, tier: 2 })
    this.rateLimiter.set('tier3', { remaining: 50, reset: Date.now() + 60000, limit: 50, tier: 3 })
    this.rateLimiter.set('tier4', { remaining: 200, reset: Date.now() + 60000, limit: 200, tier: 4 })
  }

  /**
   * Authenticate with Slack using bot token
   *
   * Uses the auth.test method to validate the token
   * and retrieve basic workspace information.
   *
   * @returns Promise<boolean> - true if authentication successful
   */
  async authenticate(): Promise<boolean> {
    try {
      const response = await this.makeRequest<SlackAuthTestResponse>('auth.test', 'tier1')

      if (!response.ok || !response.data) {
        console.error('Slack authentication failed:', response.error)
        return false
      }

      // Store team and user info
      this.teamId = response.data.team_id
      if (!this.auth.userId) {
        this.auth.userId = response.data.user_id
      }
      this.botId = response.data.bot_id

      // Fetch full user profile
      if (this.auth.userId) {
        await this.fetchUserProfile()
      }

      return true
    } catch (error) {
      console.error('Slack authentication error:', error)
      return false
    }
  }

  /**
   * Fetch all relevant data from Slack for personality analysis
   *
   * Collects:
   * 1. User profile information
   * 2. Messages from accessible channels
   * 3. Thread replies (if requested)
   * 4. Reactions to messages (if requested)
   * 5. File sharing activity (if requested)
   *
   * @param options - Fetch options for filtering and limiting results
   * @returns Promise<RawContent[]> - Array of raw content items
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const {
      limit = 100,
      startDate,
      endDate,
      includeReplies = true,
      includeReactions = true
    } = options

    this.currentOptions = {
      ...options,
      includeReplies,
      includeReactions
    }

    // Ensure we're authenticated
    if (!this.userData) {
      const authenticated = await this.authenticate()
      if (!authenticated) {
        throw new Error('Slack authentication failed')
      }
    }

    const allContent: RawContent[] = []
    const sources: string[] = []

    try {
      // 1. Add user profile as content
      if (this.userData) {
        allContent.push(this.profileToRawContent(this.userData))
        sources.push('profile')
      }

      // 2. Fetch accessible channels
      const channels = await this.fetchChannels()
      const channelIds = this.currentOptions?.channelIds || channels.map(c => c.id)

      // 3. Fetch messages from each channel
      const messagesPerChannel = Math.ceil((limit - allContent.length) / Math.max(1, channelIds.length))

      for (const channelId of channelIds) {
        if (allContent.length >= limit) break

        const messages = await this.fetchMessages(channelId, {
          limit: messagesPerChannel,
          startDate,
          endDate,
          includeReplies
        })

        allContent.push(...messages.map(m => this.messageToRawContent(m, channelId)))
        sources.push('messages')
      }

      // 4. Fetch thread replies if requested
      if (includeReplies) {
        const replyLimit = Math.floor((limit - allContent.length) / 2)
        const replies = await this.fetchThreadReplies(replyLimit)
        allContent.push(...replies.map(r => this.messageToRawContent(r.message, r.channelId)))
        sources.push('replies')
      }

      // 5. Fetch reactions if requested
      if (includeReactions) {
        const reactionContent = this.extractReactions(allContent)
        allContent.push(...reactionContent)
        sources.push('reactions')
      }

      // 6. Fetch shared files (limited count)
      const fileLimit = Math.min(10, limit - allContent.length)
      const files = await this.fetchFiles(fileLimit)
      allContent.push(...files.map(f => this.fileToRawContent(f)))
      sources.push('files')

      return allContent.slice(0, limit)
    } catch (error) {
      throw new Error(`Failed to fetch Slack data: ${(error as Error).message}`)
    }
  }

  /**
   * Normalize raw Slack content to standard Idiomark format
   *
   * @param raw - Raw content from Slack
   * @returns NormalizedContent - Normalized content in Idiomark format
   */
  normalize(raw: RawContent): NormalizedContent {
    const normalized: NormalizedContent = {
      id: raw.id,
      platform: this.name,
      type: (raw.type === 'message' || raw.type === 'reply' || raw.type === 'reaction') ? raw.type : 'post',
      text: raw.text,
      timestamp: raw.created_at,
      author: {
        id: raw.author.id,
        username: raw.author.username,
        name: raw.author.name
      },
      raw: raw
    }

    if (raw.metrics) {
      normalized.metrics = raw.metrics
    }

    if (raw.metadata) {
      normalized.metadata = raw.metadata
    }

    return normalized
  }

  /**
   * Fetch list of accessible channels
   *
   * Returns both public and private channels that the bot has access to.
   *
   * @returns Promise<SlackChannel[]> - Array of channel objects
   */
  async fetchChannels(): Promise<SlackChannel[]> {
    const channels: SlackChannel[] = []
    let nextCursor: string | undefined

    do {
      const params: Record<string, string> = {
        types: 'public_channel,private_channel,mpim,im',
        limit: '100',
        exclude_archived: this.currentOptions?.excludeArchivedChannels !== false ? 'true' : 'false'
      }

      if (nextCursor) {
        params.cursor = nextCursor
      }

      const response = await this.makeRequest<SlackConversationsListResponse>(
        'conversations.list',
        'tier4',
        params
      )

      if (response.ok && response.data?.channels) {
        channels.push(...response.data.channels)
        nextCursor = response.data?.response_metadata?.next_cursor || response.response_metadata?.next_cursor
      }
    } while (nextCursor && channels.length < 500)

    return channels
  }

  /**
   * Fetch messages from a specific channel
   *
   * @param channelId - The channel ID to fetch messages from
   * @param options - Options for filtering messages
   * @returns Promise<SlackMessage[]> - Array of messages
   */
  async fetchMessages(
    channelId: string,
    options: {
      limit?: number
      startDate?: Date
      endDate?: Date
      includeReplies?: boolean
    } = {}
  ): Promise<SlackMessage[]> {
    const { limit = 100, startDate, endDate } = options
    const messages: SlackMessage[] = []
    let nextCursor: string | undefined

    // Calculate oldest timestamp from startDate
    let oldest: string | undefined
    if (startDate) {
      oldest = Math.floor(startDate.getTime() / 1000).toString()
    }

    // Calculate latest timestamp from endDate
    let latest: string | undefined
    if (endDate) {
      latest = Math.floor(endDate.getTime() / 1000).toString()
    }

    do {
      const params: Record<string, string> = {
        channel: channelId,
        limit: Math.min(100, limit - messages.length).toString()
      }

      if (oldest) params.oldest = oldest
      if (latest) params.latest = latest
      if (nextCursor) params.cursor = nextCursor

      const response = await this.makeRequest<SlackConversationsHistoryResponse>(
        'conversations.history',
        'tier3',
        params
      )

      if (response.ok && response.data?.messages) {
        for (const message of response.data.messages) {
          if (message.type === 'message' && (message.user || message.bot_id)) {
            messages.push(message)
            if (messages.length >= limit) break
          }
        }
        nextCursor = response.data?.response_metadata?.next_cursor || response.response_metadata?.next_cursor
      }
    } while (nextCursor && messages.length < limit)

    return messages
  }

  /**
   * Fetch user's profile information
   *
   * @returns Promise<SlackUser | undefined> - User profile or undefined
   */
  private async fetchUserProfile(): Promise<SlackUser | undefined> {
    if (!this.auth.userId) return undefined

    const params = {
      user: this.auth.userId
    }

    const response = await this.makeRequest<{ user: SlackUser }>(
      'users.info',
      'tier2',
      params
    )

    if (response.ok && response.data?.user) {
      this.userData = response.data.user
      return this.userData
    }

    return undefined
  }

  /**
   * Fetch thread replies for messages
   *
   * @param limit - Maximum number of replies to fetch
   * @returns Promise<Array<{message: SlackMessage, channelId: string}>> - Array of replies with channel context
   */
  private async fetchThreadReplies(
    limit: number
  ): Promise<Array<{ message: SlackMessage; channelId: string }>> {
    const replies: Array<{ message: SlackMessage; channelId: string }> = []

    try {
      // Fetch recent channels
      const channels = await this.fetchChannels()
      const channelSample = channels.slice(0, 10) // Limit to 10 channels for efficiency

      for (const channel of channelSample) {
        if (replies.length >= limit) break

        // Fetch recent messages from this channel
        const messages = await this.fetchMessages(channel.id, { limit: 50 })

        // Find messages with threads
        const threadedMessages = messages.filter(m => m.thread_ts && m.reply_count && m.reply_count > 0)

        for (const message of threadedMessages) {
          if (replies.length >= limit) break

          // Fetch thread replies
          const threadReplies = await this.fetchThreadRepliesForMessage(channel.id, message.thread_ts!)

          for (const reply of threadReplies) {
            if (replies.length >= limit) break
            replies.push({ message: reply, channelId: channel.id })
          }
        }
      }
    } catch (error) {
      console.error('Error fetching thread replies:', error)
    }

    return replies
  }

  /**
   * Fetch replies for a specific thread
   *
   * @param channelId - The channel ID
   * @param threadTs - The thread timestamp
   * @returns Promise<SlackMessage[]> - Array of reply messages
   */
  private async fetchThreadRepliesForMessage(
    channelId: string,
    threadTs: string
  ): Promise<SlackMessage[]> {
    const params = {
      channel: channelId,
      ts: threadTs,
      limit: '100'
    }

    const response = await this.makeRequest<SlackConversationsRepliesResponse>(
      'conversations.replies',
      'tier3',
      params
    )

    if (response.ok && response.data?.messages) {
      // Skip the parent message (first one) and return only replies
      return response.data.messages.slice(1)
    }

    return []
  }

  /**
   * Fetch shared files from the workspace
   *
   * @param limit - Maximum number of files to fetch
   * @returns Promise<SlackFile[]> - Array of file objects
   */
  private async fetchFiles(limit: number): Promise<SlackFile[]> {
    const files: SlackFile[] = []
    let page = 1

    try {
      const params = {
        types: 'all',
        count: limit.toString(),
        page: page.toString()
      }

      const response = await this.makeRequest<SlackFilesListResponse>(
        'files.list',
        'tier3',
        params
      )

      if (response.ok && response.data?.files) {
        files.push(...response.data.files)
      }
    } catch (error) {
      console.error('Error fetching files:', error)
    }

    return files.slice(0, limit)
  }

  /**
   * Extract reactions from messages
   *
   * @param messages - Array of messages to extract reactions from
   * @returns RawContent[] - Array of reaction content items
   */
  private extractReactions(messages: RawContent[]): RawContent[] {
    const reactions: RawContent[] = []

    for (const message of messages) {
      const messageReactions = message.metadata?.reactions as SlackReaction[] | undefined
      if (messageReactions && messageReactions.length > 0) {
        for (const reaction of messageReactions) {
          reactions.push({
            id: `reaction_${message.id}_${reaction.name}`,
            type: 'reaction',
            text: `:${reaction.name}:`,
            created_at: message.created_at,
            author: message.author,
            metrics: {
              reactions: reaction.count
            },
            metadata: {
              reaction: {
                emoji: reaction.name,
                users: reaction.users,
                parent_message_id: message.id
              }
            }
          })
        }
      }
    }

    return reactions
  }

  /**
   * Convert user profile to raw content
   *
   * @param profile - Slack user profile
   * @returns RawContent - Raw content item
   */
  private profileToRawContent(profile: SlackUser): RawContent {
    const textParts = [
      profile.real_name || profile.name,
      profile.profile.title || '',
      profile.profile.status_text || '',
      profile.profile.status_emoji || '',
      profile.profile.email || ''
    ].filter(Boolean).join('\n\n')

    return {
      id: `profile_${profile.id}`,
      type: 'profile',
      text: textParts,
      created_at: new Date(profile.updated * 1000).toISOString(),
      author: {
        id: profile.id,
        username: profile.name,
        name: profile.real_name || profile.name
      },
      metadata: {
        profile: {
          title: profile.profile.title,
          status_text: profile.profile.status_text,
          status_emoji: profile.profile.status_emoji,
          email: profile.profile.email,
          is_bot: profile.is_bot,
          is_admin: profile.is_admin
        }
      }
    }
  }

  /**
   * Convert Slack message to raw content
   *
   * @param message - Slack message
   * @param channelId - Channel ID for context
   * @returns RawContent - Raw content item
   */
  private messageToRawContent(message: SlackMessage, channelId: string): RawContent {
    // Extract text from blocks if present
    let text = message.text || ''
    if (message.blocks && message.blocks.length > 0) {
      const blockTexts = message.blocks
        .map(block => block.text?.text || '')
        .filter(Boolean)
      if (blockTexts.length > 0) {
        text = blockTexts.join('\n\n')
      }
    }

    // Extract mentions
    const mentions = text.match(/<@[\w]+>/g) || []

    // Extract channels
    const channelMentions = text.match(/<#[\w]+\|[\w]+>/g) || []

    // Extract links
    const links = text.match(/<https?:\/\/[^\s|>]+(?:\|[^\s>]+)?>/g) || []

    const rawContent: RawContent = {
      id: message.ts,
      type: message.thread_ts ? 'reply' : 'message',
      text,
      created_at: new Date(parseFloat(message.ts) * 1000).toISOString(),
      author: {
        id: message.user || message.bot_id || 'unknown',
        username: message.username || 'bot',
        name: message.username || 'Bot'
      },
      metadata: {
        channel_id: channelId,
        thread_ts: message.thread_ts,
        reply_count: message.reply_count,
        reactions: message.reactions || [],
        mentions: mentions.map(m => m.replace(/<@|>/g, '')),
        channel_mentions: channelMentions.map(c => c.replace(/<#|>.*>/g, '')),
        links: links.map(l => l.replace(/<|>|.*\|/g, '')),
        has_attachments: message.attachments && message.attachments.length > 0,
        has_files: message.files && message.files.length > 0
      }
    }

    // Add metrics if available
    if (message.reactions && message.reactions.length > 0) {
      rawContent.metrics = {
        reactions: message.reactions.reduce((sum, r) => sum + r.count, 0)
      }
    }

    return rawContent
  }

  /**
   * Convert Slack file to raw content
   *
   * @param file - Slack file object
   * @returns RawContent - Raw content item
   */
  private fileToRawContent(file: SlackFile): RawContent {
    return {
      id: `file_${file.id}`,
      type: 'file',
      text: `[Shared file: ${file.name} (${file.pretty_type || file.filetype})]`,
      created_at: new Date(file.timestamp * 1000).toISOString(),
      author: {
        id: file.user,
        username: 'user',
        name: 'User'
      },
      metadata: {
        file: {
          name: file.name,
          title: file.title,
          mimetype: file.mimetype,
          filetype: file.filetype,
          size: file.size,
          is_public: file.is_public,
          is_external: file.is_external,
          pretty_type: file.pretty_type
        }
      }
    }
  }

  /**
   * Extract raw text content from Slack data for personality analysis
   *
   * @param options - Fetch options
   * @returns Promise<SlackAdapterOutput> - Extracted content with metadata
   */
  async extractRawText(options: FetchOptions = {}): Promise<SlackAdapterOutput> {
    const content = await this.fetchData(options)
    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 1000)
    const endDate = options.endDate || new Date()

    const rawContent = content.map(item => item.text).filter(Boolean)

    const sources = Array.from(new Set(content.map(item => item.type)))

    // Calculate personality signals
    const messageCount = content.filter(m => m.type === 'message').length
    const reactionCount = content.filter(m => m.type === 'reaction').length
    const replyCount = content.filter(m => m.type === 'reply').length
    const fileCount = content.filter(m => m.type === 'file').length
    const channelIds = Array.from(new Set(
      content
        .filter(m => m.metadata?.channel_id)
        .map(m => m.metadata?.channel_id)
    ))

    // Extract emoji usage
    const emojiUsage = this.extractEmojiUsage(content)

    // Extract common phrases (simple n-gram analysis)
    const commonPhrases = this.extractCommonPhrases(content)

    // Extract mentions
    const mentions = this.extractMentions(content)

    // Extract domains from links
    const domains = this.extractDomains(content)

    return {
      rawContent,
      metadata: {
        sampleSize: rawContent.length,
        timeframe: {
          from: startDate.toISOString(),
          to: endDate.toISOString()
        },
        sources,
        messageCount,
        channelCount: channelIds.length,
        reactionCount,
        threadCount: replyCount,
        fileCount
      },
      personalitySignals: {
        voice: {
          emojiUsage,
          commonPhrases
        },
        communication: {
          threadCount: replyCount,
          replyCount,
          reactionCount
        },
        interests: {
          channels: channelIds,
          mentions,
          domains
        },
        collaboration: {
          sharedFiles: fileCount,
          channelsParticipated: channelIds.length
        }
      }
    }
  }

  /**
   * Extract emoji usage statistics
   *
   * @param content - Array of raw content
   * @returns Array of emoji usage counts
   */
  private extractEmojiUsage(content: RawContent[]): Array<{ emoji: string; count: number }> {
    const emojiMap = new Map<string, number>()

    // Count emoji from reactions
    for (const item of content) {
      const reactions = item.metadata?.reactions as SlackReaction[] | undefined
      if (reactions) {
        for (const reaction of reactions) {
          const emoji = `:${reaction.name}:`
          emojiMap.set(emoji, (emojiMap.get(emoji) || 0) + reaction.count)
        }
      }

      // Count emoji from text
      const textEmojis = item.text.match(/:\w+:/g) || []
      for (const emoji of textEmojis) {
        emojiMap.set(emoji, (emojiMap.get(emoji) || 0) + 1)
      }
    }

    // Convert to array and sort by count
    return Array.from(emojiMap.entries())
      .map(([emoji, count]) => ({ emoji, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 20)
  }

  /**
   * Extract common phrases from content
   *
   * @param content - Array of raw content
   * @returns Array of common phrases
   */
  private extractCommonPhrases(content: RawContent[]): string[] {
    const phrases = new Map<string, number>()

    for (const item of content) {
      const text = item.text.toLowerCase()
      // Simple word frequency (1-grams)
      const words = text.match(/\b[a-z]{3,}\b/g) || []
      for (const word of words) {
        if (word.length > 3) {
          phrases.set(word, (phrases.get(word) || 0) + 1)
        }
      }
    }

    // Return top 10 most common words
    return Array.from(phrases.entries())
      .filter(([_, count]) => count >= 3)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([phrase]) => phrase)
  }

  /**
   * Extract user mentions from content
   *
   * @param content - Array of raw content
   * @returns Array of mentioned user IDs
   */
  private extractMentions(content: RawContent[]): string[] {
    const mentions = new Set<string>()

    for (const item of content) {
      const itemMentions = item.metadata?.mentions as string[] | undefined
      if (itemMentions) {
        for (const mention of itemMentions) {
          mentions.add(mention)
        }
      }
    }

    return Array.from(mentions)
  }

  /**
   * Extract domains from links in content
   *
   * @param content - Array of raw content
   * @returns Array of domain names
   */
  private extractDomains(content: RawContent[]): string[] {
    const domains = new Set<string>()

    for (const item of content) {
      const links = item.metadata?.links as string[] | undefined
      if (links) {
        for (const link of links) {
          try {
            const url = new URL(link)
            domains.add(url.hostname)
          } catch {
            // Invalid URL, skip
          }
        }
      }
    }

    return Array.from(domains)
  }

  /**
   * Make an authenticated request to Slack API
   *
   * @param method - API method name
   * @param tier - Rate limit tier for this endpoint
   * @param params - Request parameters
   * @returns Promise with API response
   */
  private async makeRequest<T>(
    method: string,
    tier: string,
    params: Record<string, string> = {}
  ): Promise<{ ok: boolean; data?: T; error?: string; status: number; response_metadata?: { next_cursor?: string } }> {
    await this.checkRateLimit(tier)

    const body = new URLSearchParams()
    for (const [key, value] of Object.entries(params)) {
      body.append(key, value)
    }

    const headers: Record<string, string> = {
      'Authorization': `Bearer ${this.auth.botToken}`,
      'Content-Type': 'application/x-www-form-urlencoded',
      'User-Agent': 'idiomark-slack-adapter/1.0'
    }

    try {
      const response = await fetch(`${this.baseURL}/${method}`, {
        method: 'POST',
        headers,
        body: body.toString()
      })

      const data = await response.json() as SlackAPIResponse<T>

      // Update rate limit from response headers
      this.updateRateLimit(response.headers, tier)

      if (!response.ok || !data.ok) {
        return {
          ok: false,
          error: data.error || 'Unknown error',
          status: response.status,
          response_metadata: data.response_metadata
        }
      }

      return { ok: true, data: data as T, status: response.status, response_metadata: data.response_metadata }
    } catch (error) {
      console.error('Slack API request error:', error)
      return { ok: false, error: String(error), status: 0 }
    }
  }

  /**
   * Check rate limits and handle wait
   *
   * @param tier - Rate limit tier key
   */
  private async checkRateLimit(tier: string): Promise<void> {
    const limiter = this.rateLimiter.get(tier)
    if (!limiter) return

    const now = Date.now()

    // Reset if window has expired
    if (now > limiter.reset) {
      limiter.remaining = limiter.limit
      limiter.reset = now + 60000
    }

    // Wait if we've hit the limit
    if (limiter.remaining <= 0) {
      const waitTime = limiter.reset - now + 100
      if (waitTime > 0) {
        console.log(`Slack rate limit exceeded for tier ${tier}. Waiting ${Math.ceil(waitTime / 1000)}s...`)
        await new Promise(resolve => setTimeout(resolve, waitTime))
      }
    }

    // Decrease remaining count
    limiter.remaining--
  }

  /**
   * Update rate limit from response headers
   *
   * @param headers - Response headers
   * @param tier - Rate limit tier key
   */
  private updateRateLimit(headers: Headers, tier: string): void {
    const retryAfter = headers.get('retry-after')
    const limiter = this.rateLimiter.get(tier)

    if (retryAfter && limiter) {
      const retrySeconds = parseInt(retryAfter, 10)
      limiter.reset = Date.now() + retrySeconds * 1000
      limiter.remaining = 0
    }
  }
}
