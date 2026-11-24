/**
 * Signal Adapter for Idiomark
 *
 * Fetches messages, reactions, and conversations from Signal Desktop local database
 * for personality analysis via the Idiomark protocol.
 *
 * Signal does not provide a public API, so this adapter reads from the local SQLite
 * database used by Signal Desktop.
 *
 * Database locations:
 * - Windows: %AppData%\Signal\sql\db.sqlite
 * - macOS: ~/Library/Application Support/Signal/sql/db.sqlite
 * - Linux: ~/.config/Signal/sql/db.sqlite
 */

import Database from 'better-sqlite3'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

// Import types
export type {
  SignalAuth,
  SignalDbMessage,
  SignalDbConversation,
  SignalDbContact,
  SignalDbGroup,
  SignalReaction,
  SignalAttachment,
  SignalEditState,
  SignalMessage,
  SignalConversation,
  SignalContact,
  SignalFetchOptions,
  SignalMessageStatistics,
  SignalConversationStatistics,
  SignalAdapterOutput,
  SignalAdapterError,
  SignalDatabaseError,
  SignalAuthError,
  SignalParseError,
  SignalConfigError
} from './types'

import {
  SignalAdapterError,
  SignalDatabaseError,
  SignalAuthError,
  SignalParseError,
  SignalConfigError,
  type SignalAuth as AuthType,
  type SignalFetchOptions,
  type SignalAdapterOutput,
  type SignalDbMessage,
  type SignalDbConversation,
  type SignalMessage,
  type SignalConversation,
  type SignalMessageStatistics,
  type SignalConversationStatistics,
  type SignalReaction,
  type SignalAttachment
} from './types'

// ============================================
// Database Schema Constants
// ============================================

const SIGNAL_TABLES = {
  MESSAGES: 'messages',
  CONVERSATIONS: 'conversations',
  THREADS: 'threads'
} as const

// ============================================
// Main Adapter Class
// ============================================

export class SignalAdapter implements PlatformAdapter {
  readonly name = 'signal'
  private auth: AuthType
  private db?: Database.Database
  private dbPath: string
  private cache: Map<string, any> = new Map()

  constructor(auth: AuthType) {
    this.auth = auth
    this.dbPath = auth.databasePath
  }

  /**
   * Authenticate by validating the database file exists and is accessible
   */
  async authenticate(): Promise<boolean> {
    try {
      const resolvedPath = resolve(this.dbPath)

      // Check if file exists
      if (!existsSync(resolvedPath)) {
        throw new SignalAuthError(
          `Signal database not found at ${resolvedPath}. ` +
          `Please ensure Signal Desktop is installed and has been used at least once.`
        )
      }

      // Try to open the database
      const db = new Database(resolvedPath, { readonly: true, fileMustExist: true })

      // Verify it's a valid SQLite database
      const tables = db.prepare(
        "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;"
      ).all() as Array<{ name: string }>

      const tableNames = tables.map(t => t.name)

      // Check for expected Signal tables (table names vary by version)
      const hasExpectedTables = tableNames.some(t =>
        t.includes('message') || t.includes('conversation') || t.includes('thread')
      )

      if (!hasExpectedTables) {
        db.close()
        throw new SignalAuthError(
          'The file does not appear to be a valid Signal database. ' +
          'Expected Signal tables not found.'
        )
      }

      this.db = db
      this.cache.clear()

      return true
    } catch (error) {
      if (error instanceof SignalAdapterError) {
        throw error
      }
      throw new SignalAuthError(
        `Failed to open Signal database: ${(error as Error).message}`
      )
    }
  }

  /**
   * Fetch all relevant data from Signal for personality analysis
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const signalOptions = options as SignalFetchOptions

    if (!this.db) {
      const authenticated = await this.authenticate()
      if (!authenticated) {
        throw new SignalAuthError('Signal authentication failed')
      }
    }

    const allContent: RawContent[] = []

    try {
      // 1. Fetch messages from conversations
      const messages = await this.fetchMessages(signalOptions)
      allContent.push(...messages)

      // 2. Fetch conversation metadata
      const conversations = await this.fetchConversations(signalOptions)
      allContent.push(...conversations)

      // 3. Fetch profile information
      const profile = await this.fetchProfile()
      if (profile) {
        allContent.push(profile)
      }

      return allContent.slice(0, signalOptions.maxMessagesPerConversation || 1000)
    } catch (error) {
      if (error instanceof SignalAdapterError) {
        throw error
      }
      throw new SignalDatabaseError(
        `Failed to fetch Signal data: ${(error as Error).message}`,
        error
      )
    }
  }

  /**
   * Normalize raw Signal content to standard format
   */
  normalize(raw: RawContent): NormalizedContent {
    const metadata = raw.metadata as {
      type?: string
      conversationType?: string
      conversationName?: string
      reactions?: SignalReaction[]
      edited?: boolean
      editedAt?: number
      quote?: {
        text: string
        author: string
      }
      hasAttachments?: boolean
      hasMentions?: boolean
      isGroupMessage?: boolean
      callType?: string
    }

    // Determine content type
    let type: 'post' | 'comment' | 'reply' = 'post'
    if (metadata.quote) {
      type = 'reply'
    } else if (metadata.type === 'group') {
      type = 'comment'
    }

    return {
      id: raw.id,
      platform: this.name,
      type,
      text: raw.text,
      timestamp: raw.created_at,
      author: raw.author,
      metrics: raw.metrics ? {
        likes: metadata.reactions?.length || 0,
        shares: 0,
        replies: metadata.quote ? 1 : 0
      } : undefined,
      metadata: {
        conversation_type: metadata.conversationType,
        conversation_name: metadata.conversationName,
        reactions: metadata.reactions?.map(r => r.emoji),
        is_edited: metadata.edited,
        edited_at: metadata.editedAt,
        has_attachments: metadata.hasAttachments,
        has_mentions: metadata.hasMentions,
        is_group_message: metadata.isGroupMessage,
        call_type: metadata.callType,
        quote: metadata.quote
      },
      raw: raw
    }
  }

  /**
   * Fetch messages from Signal database
   */
  private async fetchMessages(
    options: SignalFetchOptions = {}
  ): Promise<RawContent[]> {
    const {
      conversationIds,
      startDate,
      endDate,
      minMessageLength = 1,
      includeExpiredMessages = false
    } = options

    const messages: RawContent[] = []

    try {
      if (!this.db) {
        return messages
      }

      // Signal Desktop schema varies by version
      // Try to detect schema and query appropriately
      const query = this.buildMessagesQuery(options)

      const startTime = startDate?.getTime() || 0
      const endTime = endDate?.getTime() || Date.now()

      const rows = this.db.prepare(query).all({
        startTime,
        endTime
      }) as SignalDbMessage[]

      for (const row of rows) {
        try {
          const message = this.parseMessage(row)

          // Filter by conversation IDs if specified
          if (conversationIds && conversationIds.length > 0) {
            if (!conversationIds.includes(message.conversationId)) {
              continue
            }
          }

          // Filter by message length
          if (message.text.length < minMessageLength) {
            continue
          }

          // Filter expired messages if not requested
          if (!includeExpiredMessages && message.expiresAt && message.expiresAt < Date.now()) {
            continue
          }

          messages.push(this.messageToRawContent(message))
        } catch (error) {
          // Skip messages that fail to parse
          console.warn(`Failed to parse message ${row.id}:`, error)
        }
      }

      // Sort by timestamp descending
      messages.sort((a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )

      return messages
    } catch (error) {
      console.error('Error fetching messages:', error)
      return messages
    }
  }

  /**
   * Build SQL query for fetching messages based on schema detection
   */
  private buildMessagesQuery(options: SignalFetchOptions): string {
    // Detect schema version by checking for tables
    const tables = this.db!.prepare(
      "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;"
    ).all() as Array<{ name: string }>

    const tableNames = tables.map(t => t.name.toLowerCase())

    // Signal Desktop uses different table structures across versions
    // We'll use a flexible approach

    if (tableNames.includes('messages')) {
      // Newer schema
      return `
        SELECT
          id,
          json,
          body,
          conversationId,
          type,
          sent_at,
          received_at,
          expires_at,
          read_status,
          schemaVersion
        FROM messages
        WHERE sent_at >= :startTime AND sent_at <= :endTime
        ORDER BY sent_at DESC
        LIMIT 1000
      `
    } else if (tableNames.includes('threads')) {
      // Older schema
      return `
        SELECT
          id,
          body,
          conversationId,
          type,
          sent_at,
          received_at,
          expires_at
        FROM threads
        WHERE sent_at >= :startTime AND sent_at <= :endTime
        ORDER BY sent_at DESC
        LIMIT 1000
      `
    }

    // Fallback - try common patterns
    return `
      SELECT
        id,
        json,
        body,
        conversationId,
        type,
        sent_at,
        received_at,
        expires_at
      FROM (
        SELECT * FROM messages
        UNION ALL
        SELECT * FROM threads
      )
      WHERE sent_at >= :startTime AND sent_at <= :endTime
      ORDER BY sent_at DESC
      LIMIT 1000
    `
  }

  /**
   * Parse a raw database message into a normalized SignalMessage
   */
  private parseMessage(row: SignalDbMessage): SignalMessage {
    let messageData = row

    // If message has JSON field, parse it (Signal stores some data as JSON)
    if (row.json) {
      try {
        const parsed = JSON.parse(row.json) as Partial<SignalDbMessage>
        messageData = { ...row, ...parsed }
      } catch (error) {
        // If JSON parse fails, use the raw data
      }
    }

    const text = messageData.body || ''

    // Parse reactions
    const reactions: SignalReaction[] = (messageData.reactions || []).map(r => ({
      emoji: r.emoji,
      removed: r.removed,
      authorId: r.from.id,
      authorName: r.from.name,
      timestamp: r.timestamp
    }))

    // Parse attachments
    const attachments: SignalAttachment[] = (messageData.attachments || []).map(a => ({
      contentType: a.contentType,
      fileName: a.fileName,
      fileSize: a.fileSize,
      width: a.thumbnail?.width,
      height: a.thumbnail?.height
    }))

    // Parse quote/reply
    const quote = messageData.quote ? {
      text: messageData.quote.text || '',
      author: messageData.quote.author
    } : undefined

    // Parse edit state
    const editedAt = messageData.editState?.targetSentTimestamp || undefined

    // Parse call information
    const callType = messageData.call?.type || undefined
    const callDirection = messageData.call?.direction || undefined

    // Get author information
    let author: { id: string; name?: string; phoneNumber?: string } | undefined
    if (messageData.type === 'incoming') {
      author = {
        id: messageData.conversationId,
        name: messageData.contact?.name,
        phoneNumber: messageData.contact?.number
      }
    }

    // Determine if group message
    const isGroupMessage = !!messageData.group_v2

    return {
      id: messageData.id,
      conversationId: messageData.conversationId,
      type: messageData.type,
      text,
      timestamp: messageData.sent_at || messageData.received_at || Date.now(),
      editedAt,
      expiresAt: messageData.expires_at || undefined,
      read: messageData.read_status === 1,
      author,
      quote,
      reactions,
      attachments,
      hasMentions: (messageData.bodyRanges?.length || 0) > 0,
      hasSticker: !!messageData.sticker,
      isGroupMessage,
      isEdited: !!editedAt,
      callType,
      callDirection
    }
  }

  /**
   * Convert a SignalMessage to RawContent
   */
  private messageToRawContent(message: SignalMessage): RawContent {
    // Format text with context
    let text = message.text

    // Add quote context if present
    if (message.quote) {
      text = `[Replying to: "${message.quote.text}"]\n${text}`
    }

    // Add call context if present
    if (message.callType) {
      const direction = message.callDirection === 'incoming' ? 'from' : 'to'
      text = `[${message.callType.charAt(0).toUpperCase() + message.callType.slice(1)} call ${direction} ${message.type === 'incoming' ? 'received' : 'made'}]`
      if (message.text) {
        text += `\n${message.text}`
      }
    }

    return {
      id: `signal_${message.conversationId}_${message.id}`,
      type: 'message',
      text,
      created_at: new Date(message.timestamp).toISOString(),
      author: message.author || {
        id: 'me',
        username: 'me',
        name: 'Me'
      },
      metrics: {
        likes: message.reactions.filter(r => !r.removed).length,
        replies: message.quote ? 1 : 0
      },
      metadata: {
        conversation_type: message.isGroupMessage ? 'group' : 'direct',
        conversationId: message.conversationId,
        type: message.type,
        reactions: message.reactions,
        edited: message.isEdited,
        editedAt: message.editedAt,
        expiresAt: message.expiresAt,
        quote: message.quote,
        hasAttachments: message.attachments.length > 0,
        hasMentions: message.hasMentions,
        hasSticker: message.hasSticker,
        isGroupMessage: message.isGroupMessage,
        callType: message.callType,
        callDirection: message.callDirection,
        attachments: message.attachments,
        read: message.read
      }
    }
  }

  /**
   * Fetch conversations from Signal database
   */
  private async fetchConversations(
    options: SignalFetchOptions = {}
  ): Promise<RawContent[]> {
    const { includeDirectMessages = true, includeGroupMessages = true } = options

    const conversations: RawContent[] = []

    try {
      if (!this.db) {
        return conversations
      }

      // Try to fetch conversations
      const query = `
        SELECT
          id,
          activeAt,
          type,
          e164,
          username,
          serviceId,
          groupId,
          name,
          profileName,
          avatarPath,
          groupVersion,
          isArchived,
          unreadCount
        FROM conversations
        WHERE activeAt > 0
        ORDER BY activeAt DESC
        LIMIT 100
      `

      const rows = this.db.prepare(query).all() as SignalDbConversation[]

      for (const row of rows) {
        try {
          const conversation = this.parseConversation(row)

          // Filter by conversation type
          if (conversation.isGroup && !includeGroupMessages) {
            continue
          }
          if (!conversation.isGroup && !includeDirectMessages) {
            continue
          }

          conversations.push(this.conversationToRawContent(conversation))
        } catch (error) {
          console.warn(`Failed to parse conversation ${row.id}:`, error)
        }
      }

      return conversations
    } catch (error) {
      console.error('Error fetching conversations:', error)
      return conversations
    }
  }

  /**
   * Parse a raw database conversation
   */
  private parseConversation(row: SignalDbConversation): SignalConversation {
    const isGroup = row.type === 'group' || !!row.groupId

    return {
      id: row.id,
      type: row.type,
      name: row.name || row.profileName,
      phoneNumber: row.e164,
      username: row.username,
      memberCount: isGroup ? undefined : 1,
      isGroup,
      isActive: row.activeAt > 0,
      lastActivity: row.activeAt,
      unreadCount: row.unreadCount,
      isArchived: !!row.isArchived,
      isPinned: false
    }
  }

  /**
   * Convert a SignalConversation to RawContent
   */
  private conversationToRawContent(conversation: SignalConversation): RawContent {
    const text = [
      conversation.type === 'group' ? '[Group Conversation]' : '[Direct Message]',
      conversation.name || 'Unknown',
      conversation.phoneNumber || conversation.username || '',
      conversation.isGroup ? `(Group ID: ${conversation.id})` : ''
    ].filter(Boolean).join(' - ')

    return {
      id: `conversation_${conversation.id}`,
      type: 'conversation',
      text,
      created_at: new Date(conversation.lastActivity || Date.now()).toISOString(),
      author: {
        id: 'signal',
        username: 'signal',
        name: 'Signal'
      },
      metadata: {
        conversation_type: conversation.type,
        conversationId: conversation.id,
        isGroup: conversation.isGroup,
        memberCount: conversation.memberCount,
        isActive: conversation.isActive,
        isArchived: conversation.isArchived,
        isPinned: conversation.isPinned,
        unreadCount: conversation.unreadCount
      }
    }
  }

  /**
   * Fetch user profile from Signal database
   */
  private async fetchProfile(): Promise<RawContent | null> {
    try {
      if (!this.db || !this.auth.phoneNumber) {
        return null
      }

      // Try to find user's own profile
      const query = `
        SELECT
          id,
          profileName,
          e164,
          username
        FROM conversations
        WHERE e164 = :phoneNumber
        LIMIT 1
      `

      const row = this.db.prepare(query).get({
        phoneNumber: this.auth.phoneNumber
      }) as SignalDbConversation | undefined

      if (row) {
        const text = [
          '[Signal Profile]',
          row.profileName || '',
          row.e164 || '',
          row.username || ''
        ].filter(Boolean).join(' - ')

        return {
          id: 'profile_self',
          type: 'profile',
          text,
          created_at: new Date().toISOString(),
          author: {
            id: 'self',
            username: row.username || row.e164 || '',
            name: row.profileName || 'Me'
          },
          metadata: {
            profileName: row.profileName,
            phoneNumber: row.e164,
            username: row.username
          }
        }
      }

      return null
    } catch (error) {
      console.error('Error fetching profile:', error)
      return null
    }
  }

  /**
   * Extract personality signals from fetched content
   */
  extractPersonalitySignals(content: RawContent[]): {
    voice: {
      hashtags: string[]
      emojiUsage: Array<{ emoji: string; count: number }>
      commonPhrases: string[]
    }
    communication: {
      messageCount: number
      replyCount: number
      editedCount: number
      reactionCount: number
    }
    interests: {
      topics: string[]
      contacts: string[]
    }
  } {
    const emojiRegex = /\p{Emoji}/gu
    const emojis = new Map<string, number>()
    const phrases = new Map<string, number>()
    const contacts = new Set<string>()

    let messageCount = 0
    let replyCount = 0
    let editedCount = 0
    let reactionCount = 0

    for (const item of content) {
      const metadata = item.metadata as {
        quote?: { text: string; author: string }
        reactions?: SignalReaction[]
        edited?: boolean
        conversationName?: string
      }

      // Count messages (excluding conversations and profiles)
      if (item.type === 'message') {
        messageCount++

        // Count replies
        if (metadata.quote) {
          replyCount++
        }

        // Count edited messages
        if (metadata.edited) {
          editedCount++
        }

        // Count reactions
        if (metadata.reactions) {
          reactionCount += metadata.reactions.filter(r => !r.removed).length
        }

        // Extract emojis
        const foundEmojis = item.text.match(emojiRegex)
        foundEmojis?.forEach((emoji: string) => {
          emojis.set(emoji, (emojis.get(emoji) || 0) + 1)
        })

        // Extract common phrases (2-3 word phrases)
        const words = item.text
          .toLowerCase()
          .replace(/[^\w\s]/g, '')
          .split(/\s+/)
          .filter((w: string) => w.length > 2)

        // 2-grams
        for (let i = 0; i < words.length - 1; i++) {
          const phrase = `${words[i]} ${words[i + 1]}`
          phrases.set(phrase, (phrases.get(phrase) || 0) + 1)
        }

        // 3-grams
        for (let i = 0; i < words.length - 2; i++) {
          const phrase = `${words[i]} ${words[i + 1]} ${words[i + 2]}`
          phrases.set(phrase, (phrases.get(phrase) || 0) + 1)
        }

        // Extract conversation names as contacts
        if (metadata.conversationName) {
          contacts.add(metadata.conversationName)
        }
      }
    }

    // Sort emojis by frequency
    const topEmojis = Array.from(emojis.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([emoji, count]) => ({ emoji, count }))

    // Extract common phrases
    const commonPhrases = Array.from(phrases.entries())
      .filter(([_, count]) => count >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([phrase]) => phrase)

    return {
      voice: {
        hashtags: [], // Signal doesn't use hashtags
        emojiUsage: topEmojis,
        commonPhrases
      },
      communication: {
        messageCount,
        replyCount,
        editedCount,
        reactionCount
      },
      interests: {
        topics: commonPhrases.slice(0, 5),
        contacts: Array.from(contacts).slice(0, 20)
      }
    }
  }

  /**
   * Get structured output for Idiomark analysis
   */
  async getStructuredOutput(options: SignalFetchOptions = {}): Promise<SignalAdapterOutput> {
    const content = await this.fetchData(options)

    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate || new Date()

    // Calculate statistics
    const messages = content.filter(c => c.type === 'message')
    const conversations = content.filter(c => c.type === 'conversation')

    const messageStats: SignalMessageStatistics = {
      totalMessages: messages.length,
      incomingMessages: messages.filter(m => (m.metadata as any).type === 'incoming').length,
      outgoingMessages: messages.filter(m => (m.metadata as any).type === 'outgoing').length,
      editedMessages: messages.filter(m => (m.metadata as any).edited).length,
      messagesWithReactions: messages.filter(m => ((m.metadata as any).reactions?.length || 0) > 0).length,
      messagesWithAttachments: messages.filter(m => (m.metadata as any).hasAttachments).length,
      messagesWithQuotes: messages.filter(m => (m.metadata as any).quote).length,
      directMessages: messages.filter(m => !(m.metadata as any).isGroupMessage).length,
      groupMessages: messages.filter(m => (m.metadata as any).isGroupMessage).length,
      averageMessageLength: messages.reduce((sum, m) => sum + m.text.length, 0) / messages.length || 0,
      mostActiveConversations: this.getMostActiveConversations(messages),
      hourlyDistribution: this.getHourlyDistribution(messages),
      dailyDistribution: this.getDailyDistribution(messages)
    }

    const conversationStats: SignalConversationStatistics = {
      totalConversations: conversations.length,
      directConversations: conversations.filter(c => !(c.metadata as any).isGroup).length,
      groupConversations: conversations.filter(c => (c.metadata as any).isGroup).length,
      activeConversations: conversations.filter(c => (c.metadata as any).isActive).length,
      archivedConversations: conversations.filter(c => (c.metadata as any).isArchived).length,
      pinnedConversations: 0, // Signal doesn't expose this in the DB
      totalUnreadMessages: conversations.reduce((sum, c) => sum + ((c.metadata as any).unreadCount || 0), 0)
    }

    return {
      rawContent: content.map(c => c.text).filter(Boolean),
      metadata: {
        sampleSize: content.length,
        timeframe: {
          from: startDate.toISOString(),
          to: endDate.toISOString()
        },
        sources: ['signal'],
        statistics: {
          messages: messageStats,
          conversations: conversationStats
        }
      }
    }
  }

  /**
   * Get most active conversations
   */
  private getMostActiveConversations(messages: RawContent[]): Array<{
    conversationId: string
    name?: string
    messageCount: number
  }> {
    const counts = new Map<string, { name?: string; count: number }>()

    for (const msg of messages) {
      const metadata = msg.metadata as {
        conversationId: string
        conversationName?: string
      }

      const existing = counts.get(metadata.conversationId) || {
        name: metadata.conversationName,
        count: 0
      }

      counts.set(metadata.conversationId, {
        name: existing.name,
        count: existing.count + 1
      })
    }

    return Array.from(counts.entries())
      .map(([conversationId, data]) => ({
        conversationId,
        name: data.name,
        messageCount: data.count
      }))
      .sort((a, b) => b.messageCount - a.messageCount)
      .slice(0, 5)
  }

  /**
   * Get hourly message distribution
   */
  private getHourlyDistribution(messages: RawContent[]): Array<{ hour: number; count: number }> {
    const distribution = new Array(24).fill(0)

    for (const msg of messages) {
      const hour = new Date(msg.created_at).getHours()
      distribution[hour]++
    }

    return distribution.map((count, hour) => ({ hour, count }))
  }

  /**
   * Get daily message distribution
   */
  private getDailyDistribution(messages: RawContent[]): Array<{ day: number; count: number }> {
    const distribution = new Array(7).fill(0)

    for (const msg of messages) {
      const day = new Date(msg.created_at).getDay()
      distribution[day]++
    }

    return distribution.map((count, day) => ({ day, count }))
  }

  /**
   * Health check for the adapter
   */
  async healthCheck(): Promise<{ healthy: boolean; latency?: number; error?: string }> {
    const start = Date.now()

    try {
      if (!this.db) {
        await this.authenticate()
      }

      // Test query
      this.db!.prepare('SELECT 1').get()

      return {
        healthy: true,
        latency: Date.now() - start
      }
    } catch (error) {
      return {
        healthy: false,
        latency: Date.now() - start,
        error: (error as Error).message
      }
    }
  }

  /**
   * Reset the adapter connection
   */
  async reset(): Promise<void> {
    this.cache.clear()

    if (this.db) {
      try {
        this.db.close()
      } catch (error) {
        // Ignore close errors
      }
      this.db = undefined
    }
  }

  /**
   * Dispose of resources
   */
  async dispose(): Promise<void> {
    await this.reset()
  }

  /**
   * Get metrics about the adapter
   */
  getMetrics() {
    return {
      requests: 0,
      cacheHits: this.cache.size,
      cacheMisses: 0,
      retries: 0,
      errors: 0,
      avgLatency: 0
    }
  }
}

// ============================================
// Convenience Factory Functions
// ============================================

/**
 * Create a Signal adapter instance
 */
export function createSignalAdapter(options: {
  databasePath: string
  phoneNumber?: string
  profileName?: string
}): SignalAdapter {
  return new SignalAdapter(options)
}

/**
 * Quick fetch of Signal messages
 */
export async function fetchSignalMessages(
  databasePath: string,
  options?: SignalFetchOptions & {
    phoneNumber?: string
    profileName?: string
  }
): Promise<SignalAdapterOutput> {
  const adapter = createSignalAdapter({
    databasePath,
    phoneNumber: options?.phoneNumber,
    profileName: options?.profileName
  })

  try {
    return adapter.getStructuredOutput(options)
  } finally {
    await adapter.dispose()
  }
}

/**
 * Find the default Signal database path for the current platform
 */
export function findSignalDatabasePath(): string | null {
  const platform = process.platform
  const homeDir = process.env.HOME || process.env.USERPROFILE

  if (!homeDir) {
    return null
  }

  const paths: Record<string, string> = {
    win32: `${process.env.APPDATA || `${homeDir}\\AppData\\Roaming`}\\Signal\\sql\\db.sqlite`,
    darwin: `${homeDir}/Library/Application Support/Signal/sql/db.sqlite`,
    linux: `${homeDir}/.config/Signal/sql/db.sqlite`
  }

  const dbPath = paths[platform]

  if (dbPath && existsSync(dbPath)) {
    return dbPath
  }

  return null
}

/**
 * Get information about the Signal database
 */
export interface SignalDatabaseInfo {
  path: string
  exists: boolean
  size?: number
  messageCount?: number
  conversationCount?: number
}

export function getSignalDatabaseInfo(databasePath?: string): SignalDatabaseInfo {
  const path = databasePath || findSignalDatabasePath()

  if (!path) {
    return {
      path: databasePath || 'unknown',
      exists: false
    }
  }

  const exists = existsSync(path)

  if (!exists) {
    return {
      path,
      exists: false
    }
  }

  try {
    const stats = readFileSync(path)
    const size = stats.length

    // Try to get message count
    let messageCount = 0
    let conversationCount = 0

    try {
      const db = new Database(path, { readonly: true })

      // Try different queries based on schema
      try {
        messageCount = db.prepare('SELECT COUNT(*) as count FROM messages').get() as { count: number }
        messageCount = (messageCount as unknown as { count: number }).count
      } catch {
        // Table might not exist
      }

      try {
        conversationCount = db.prepare('SELECT COUNT(*) as count FROM conversations').get() as { count: number }
        conversationCount = (conversationCount as unknown as { count: number }).count
      } catch {
        // Table might not exist
      }

      db.close()
    } catch {
      // Database might be locked or invalid
    }

    return {
      path,
      exists: true,
      size,
      messageCount,
      conversationCount
    }
  } catch (error) {
    return {
      path,
      exists: true
    }
  }
}
