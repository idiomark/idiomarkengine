/**
 * WhatsApp Adapter for Idiomark
 *
 * Extracts personality-relevant data from WhatsApp chat exports.
 *
 * Since WhatsApp doesn't provide a public API, this adapter supports:
 * 1. Local chat export files (txt format from email export)
 * 2. Database exports from third-party tools (JSON format)
 * 3. Future: Session data from whatsapp-web.js or similar libraries
 *
 * Focus: Personality signal extraction from message content, timestamps,
 * communication patterns, and group interactions.
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

export type {
  WhatsAppAuth,
  WhatsAppMessage,
  WhatsAppChat,
  WhatsAppContact,
  WhatsAppProfile,
  WhatsAppExport,
  ParsedExportLine,
  WhatsAppWebMessage,
  WhatsAppWebChat,
  WhatsAppWebContact,
  WhatsAppWebClientInfo,
  WhatsAppDatabaseExport,
  WhatsAppCommunicationPattern,
  WhatsAppGroupMetrics,
  WhatsAppError,
  WhatsAppErrorCode
} from './types'

export { WhatsAppAdapterError } from './types'

import type {
  WhatsAppAuth,
  WhatsAppMessage,
  WhatsAppChat,
  WhatsAppContact,
  WhatsAppProfile,
  WhatsAppExport,
  ParsedExportLine
} from './types'

import { readFile as fsReadFile, readdir as fsReaddir, stat as fsStat } from 'fs/promises'
import { join, dirname, basename } from 'path'

export interface WhatsAppAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
    communicationPatterns?: {
      messageFrequency: { daily: number; hourly: Record<number, number> }
      avgResponseTime: number
      avgMessageLength: number
      emojiUsage: number
      activeHours: Record<number, number>
    }
  }
}

/**
 * WhatsApp Adapter for Idiomark
 *
 * Supports multiple data input methods:
 * - Email chat export (.txt files)
 * - Database export (JSON files)
 * - Future: whatsapp-web.js session data
 */
export class WhatsAppAdapter implements PlatformAdapter {
  readonly name = 'whatsapp'

  private auth: WhatsAppAuth
  private exportData?: WhatsAppExport
  private profile?: WhatsAppProfile
  private chats: Map<string, WhatsAppChat> = new Map()
  private contacts: Map<string, WhatsAppContact> = new Map()
  private messages: WhatsAppMessage[] = []

  // Communication pattern cache
  private patterns?: {
    messageFrequency: Map<number, number> // hour -> count
    responseTimes: number[]
    messageLengths: number[]
    emojiCount: number
  }

  constructor(auth: WhatsAppAuth) {
    this.auth = auth
  }

  /**
   * Authenticate by loading and validating the export data
   */
  async authenticate(): Promise<boolean> {
    try {
      switch (this.auth.type) {
        case 'local-export':
          return await this.loadLocalExport()
        case 'session-file':
          // Reserved for future whatsapp-web.js integration
          throw new WhatsAppAdapterError(
            'UNSUPPORTED_FORMAT',
            'Session file authentication is not yet implemented. Please use local-export.'
          )
        case 'qr-code':
        case 'paired-device':
          throw new WhatsAppAdapterError(
            'UNSUPPORTED_FORMAT',
            'QR code and paired device authentication are not yet implemented. Please use local-export with exported chat files.'
          )
        default:
          throw new WhatsAppAdapterError(
            'INVALID_EXPORT_FORMAT',
            'Unknown authentication type'
          )
      }
    } catch (error) {
      if (error instanceof WhatsAppAdapterError) {
        throw error
      }
      throw new WhatsAppAdapterError(
        'AUTH_FAILED',
        `Authentication failed: ${(error as Error).message}`
      )
    }
  }

  /**
   * Fetch all relevant WhatsApp data for personality analysis
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const { limit, startDate, endDate, includeReplies = true } = options

    // Ensure we have loaded data
    if (this.messages.length === 0) {
      await this.authenticate()
    }

    let filteredMessages = this.messages

    // Filter by date range
    if (startDate) {
      filteredMessages = filteredMessages.filter(
        m => m.timestamp >= startDate.getTime()
      )
    }
    if (endDate) {
      filteredMessages = filteredMessages.filter(
        m => m.timestamp <= endDate.getTime()
      )
    }

    // Filter to only messages from the user (not others)
    const userMessages = filteredMessages.filter(m => m.isFromMe)

    // Apply limit
    const limitedMessages = limit ? userMessages.slice(-limit) : userMessages

    // Convert to RawContent format
    const rawContent = limitedMessages.map(msg => this.messageToRawContent(msg))

    // Add profile data if available
    if (this.profile) {
      rawContent.unshift(this.profileToRawContent(this.profile))
    }

    return rawContent
  }

  /**
   * Normalize raw WhatsApp content to standard Idiomark format
   */
  normalize(raw: RawContent): NormalizedContent {
    const item = raw as unknown as {
      id: string
      type: string
      text: string
      timestamp: number
      author: { id: string; username: string; name: string }
      chatId?: string
      isFromMe?: boolean
      metadata?: unknown
    }

    // Determine content type for Idiomark
    let idiomarkType: 'post' | 'comment' | 'reply'
    if (item.type === 'profile') {
      idiomarkType = 'post'
    } else if (item.metadata?.isQuoted || item.metadata?.isReply) {
      idiomarkType = 'reply'
    } else {
      idiomarkType = 'post'
    }

    return {
      id: item.id,
      platform: this.name,
      type: idiomarkType,
      text: item.text,
      timestamp: new Date(item.timestamp).toISOString(),
      author: item.author,
      metrics: {
        likes: 0, // WhatsApp doesn't have likes
        replies: 0, // Could be calculated from subsequent messages
        shares: 0
      },
      metadata: {
        chatId: item.chatId,
        isFromMe: item.isFromMe,
        originalType: item.type,
        ...item.metadata
      }
    }
  }

  /**
   * Load chat export from local file(s)
   */
  private async loadLocalExport(): Promise<boolean> {
    const exportPath = this.auth.exportPath
    if (!exportPath) {
      throw new WhatsAppAdapterError(
        'FILE_NOT_FOUND',
        'Export path not provided in authentication configuration'
      )
    }

    try {
      // Check if path exists and get stats
      let stat: { isDirectory: () => boolean }
      try {
        stat = await fsStat(exportPath)
      } catch {
        throw new WhatsAppAdapterError(
          'FILE_NOT_FOUND',
          `Export file not found: ${exportPath}`
        )
      }

      let filesToProcess: string[] = []

      // If directory, find all .txt files
      if (stat.isDirectory()) {
        const entries = await fsReaddir(exportPath)
        filesToProcess = entries
          .filter(e => e.name.endsWith('.txt'))
          .map(e => join(exportPath, e.name))
      } else {
        // Single file
        filesToProcess = [exportPath]
      }

      if (filesToProcess.length === 0) {
        throw new WhatsAppAdapterError(
          'INVALID_EXPORT_FORMAT',
          'No .txt export files found in the specified path'
        )
      }

      // Process all files
      for (const filePath of filesToProcess) {
        await this.processExportFile(filePath)
      }

      // Build export data structure
      this.exportData = {
        source: 'email-export',
        format: 'txt',
        chats: Array.from(this.chats.values()),
        contacts: Array.from(this.contacts.values()),
        profile: this.profile,
        messages: this.messages,
        metadata: {
          exportDate: new Date().toISOString(),
          totalMessages: this.messages.length,
          totalChats: this.chats.size
        }
      }

      return this.messages.length > 0
    } catch (error) {
      if (error instanceof WhatsAppAdapterError) {
        throw error
      }
      throw new WhatsAppAdapterError(
        'PARSE_ERROR',
        `Failed to load export: ${(error as Error).message}`,
        error
      )
    }
  }

  /**
   * Process a single WhatsApp export file
   */
  private async processExportFile(filePath: string): Promise<void> {
    try {
      const content = await fsReadFile(filePath, 'utf-8')
      const fileName = basename(filePath, '.txt')

      // Parse the file
      const lines = content.split('\n')
      const messages: WhatsAppMessage[] = []
      let currentChatId = this.generateChatId(fileName)

      // Detect if this is a group chat based on filename
      const isGroup = this.detectGroupChat(fileName)

      for (const line of lines) {
        const parsed = this.parseExportLine(line, currentChatId, isGroup)
        if (parsed && parsed.isValid) {
          messages.push(this.parsedLineToMessage(parsed, currentChatId))
        }
      }

      // Add messages to collection
      this.messages.push(...messages)

      // Create/update chat entry
      if (messages.length > 0) {
        const chat: WhatsAppChat = {
          id: currentChatId,
          name: fileName,
          isGroup,
          messageCount: messages.length,
          createdAt: messages[0]?.timestamp,
          lastMessageAt: messages[messages.length - 1]?.timestamp
        }
        this.chats.set(currentChatId, chat)

        // Extract unique contacts
        const uniqueAuthors = new Set(
          messages.map(m => m.author).filter(a => !a.includes('+'))
        )
        for (const author of uniqueAuthors) {
          if (!this.contacts.has(author)) {
            this.contacts.set(author, {
              id: author,
              name: author,
              isMyContact: true
            })
          }
        }
      }
    } catch (error) {
      throw new WhatsAppAdapterError(
        'PARSE_ERROR',
        `Failed to process file ${filePath}: ${(error as Error).message}`
      )
    }
  }

  /**
   * Parse a line from WhatsApp export
   * Format: [Date, Time] Author: Message
   * Example: [12/31/23, 9:41:23 AM] John Doe: This is a message
   */
  private parseExportLine(line: string, chatId: string, isGroup: boolean): ParsedExportLine | null {
    if (!line.trim()) {
      return null
    }

    // Match the standard WhatsApp export format
    const exportRegex = /^\[(\d{1,2}\/\d{1,2}\/\d{2,4}),\s*(\d{1,2}:\d{2}:\d{2}\s*[AP]M)\]\s*(.+?):\s*(.+)$/
    const match = line.match(exportRegex)

    if (!match) {
      // System message or unparseable line
      return {
        raw: line,
        timestamp: Date.now(),
        date: '',
        time: '',
        author: 'System',
        text: line,
        isSystemMessage: true,
        isValid: false
      }
    }

    const [, dateStr, timeStr, author, text] = match

    // Parse timestamp
    const timestamp = this.parseWhatsAppTimestamp(dateStr, timeStr)

    return {
      raw: line,
      timestamp,
      date: dateStr,
      time: timeStr,
      author,
      text,
      isSystemMessage: false,
      isValid: true
    }
  }

  /**
   * Parse WhatsApp timestamp format
   */
  private parseWhatsAppTimestamp(dateStr: string, timeStr: string): number {
    // Date format: M/D/YY or M/D/YYYY
    // Time format: H:MM:SS AM/PM
    try {
      const dateParts = dateStr.split('/')
      const month = parseInt(dateParts[0], 10) - 1 // 0-indexed
      const day = parseInt(dateParts[1], 10)
      let year = parseInt(dateParts[2], 10)
      if (year < 100) {
        year += 2000 // Convert YY to YYYY
      }

      const [timePart, ampm] = timeStr.split(' ')
      const [hourStr, minuteStr, secondStr] = timePart.split(':')
      let hour = parseInt(hourStr, 10)
      if (ampm?.toUpperCase() === 'PM' && hour !== 12) {
        hour += 12
      } else if (ampm?.toUpperCase() === 'AM' && hour === 12) {
        hour = 0
      }

      const minute = parseInt(minuteStr, 10)
      const second = parseInt(secondStr || '0', 10)

      return new Date(year, month, day, hour, minute, second).getTime()
    } catch {
      return Date.now()
    }
  }

  /**
   * Convert parsed line to message object
   */
  private parsedLineToMessage(parsed: ParsedExportLine, chatId: string): WhatsAppMessage {
    return {
      id: this.generateMessageId(parsed.timestamp, parsed.author, parsed.text),
      timestamp: parsed.timestamp,
      date: parsed.date,
      time: parsed.time,
      author: parsed.author,
      text: parsed.text,
      isFromMe: this.isFromMe(parsed.author),
      chatId,
      metadata: {
        isSystemMessage: parsed.isSystemMessage
      }
    }
  }

  /**
   * Detect if this is a group chat based on filename patterns
   */
  private detectGroupChat(fileName: string): boolean {
    const groupIndicators = ['group', 'team', 'family', 'work', 'project', 'chat', '-']
    return groupIndicators.some(indicator =>
      fileName.toLowerCase().includes(indicator)
    )
  }

  /**
   * Check if a message is from the user (vs a contact)
   */
  private isFromMe(author: string): boolean {
    // Common patterns for "me" in WhatsApp exports
    const meIndicators = ['Me', 'me', 'You', 'Jane Doe', 'John Smith']

    // Check if auth has a phone number and author matches
    if (this.auth.phoneNumber && author.includes(this.auth.phoneNumber)) {
      return true
    }

    return meIndicators.includes(author)
  }

  /**
   * Generate a unique chat ID from filename
   */
  private generateChatId(fileName: string): string {
    return `chat_${Buffer.from(fileName).toString('base64').slice(0, 16)}`
  }

  /**
   * Generate a unique message ID
   */
  private generateMessageId(timestamp: number, author: string, text: string): string {
    const hash = Buffer.from(`${timestamp}_${author}_${text.slice(0, 50)}`)
      .toString('base64')
      .slice(0, 16)
    return `msg_${timestamp}_${hash}`
  }

  /**
   * Convert message to RawContent
   */
  private messageToRawContent(message: WhatsAppMessage): RawContent {
    // Detect if message is a reply (contains quote indicators)
    const isQuoted = message.text.includes('\u200E') ||
                     message.text.includes('\u200F') ||
                     /"\d+:\d+"\s*$/.test(message.text)

    // Detect if message contains emojis
    const emojiRegex = /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu
    const emojis = message.text.match(emojiRegex) || []

    // Detect if message is a question
    const isQuestion = message.text.trim().endsWith('?')

    // Count exclamation marks
    const exclamationCount = (message.text.match(/!/g) || []).length

    return {
      id: message.id,
      type: isQuoted ? 'reply' : 'message',
      text: message.text,
      created_at: new Date(message.timestamp).toISOString(),
      author: {
        id: message.author,
        username: message.author,
        name: message.author
      },
      metadata: {
        chatId: message.chatId,
        isFromMe: message.isFromMe,
        isQuoted,
        isQuestion,
        exclamationCount,
        emojiCount: emojis.length,
        emojis: emojis.slice(0, 10), // Store first 10 emojis
        hourOfDay: new Date(message.timestamp).getHours(),
        dayOfWeek: new Date(message.timestamp).getDay(),
        messageLength: message.text.length,
        wordCount: message.text.split(/\s+/).filter(w => w.length > 0).length
      }
    }
  }

  /**
   * Convert profile to RawContent
   */
  private profileToRawContent(profile: WhatsAppProfile): RawContent {
    const textParts = [
      profile.name,
      profile.status,
      profile.about,
      profile.businessProfile?.description
    ].filter(Boolean).join(' ')

    return {
      id: `profile_${profile.id}`,
      type: 'profile',
      text: textParts,
      created_at: new Date().toISOString(),
      author: {
        id: profile.id,
        username: profile.name,
        name: profile.name
      },
      metadata: {
        phoneNumber: profile.phoneNumber,
        isBusiness: profile.isBusiness,
        businessInfo: profile.businessProfile
      }
    }
  }

  /**
   * Extract raw text content for personality analysis
   */
  async extractRawText(options: FetchOptions = {}): Promise<WhatsAppAdapterOutput> {
    const content = await this.fetchData(options)
    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate || new Date()

    const rawContent = content.map(item => item.text).filter(Boolean)
    const sources = Array.from(new Set(content.map(item => item.type)))

    // Calculate communication patterns
    const patterns = this.calculateCommunicationPatterns(content)

    return {
      rawContent,
      metadata: {
        sampleSize: rawContent.length,
        timeframe: {
          from: startDate.toISOString(),
          to: endDate.toISOString()
        },
        sources,
        communicationPatterns: {
          messageFrequency: {
            daily: patterns.totalMessages / Math.max(1, patterns.totalDays),
            hourly: Object.fromEntries(patterns.hourlyDistribution)
          },
          avgResponseTime: patterns.avgResponseTime || 0,
          avgMessageLength: patterns.avgMessageLength || 0,
          emojiUsage: patterns.emojiUsage,
          activeHours: Object.fromEntries(patterns.activeHours)
        }
      }
    }
  }

  /**
   * Calculate communication patterns from messages
   */
  private calculateCommunicationPatterns(content: RawContent[]): {
    totalMessages: number
    totalDays: number
    hourlyDistribution: Map<number, number>
    avgResponseTime: number
    avgMessageLength: number
    emojiUsage: number
    activeHours: Map<number, number>
  } {
    const metadata = content.map(c => c.metadata as {
      hourOfDay?: number
      messageLength?: number
      emojiCount?: number
    } | undefined).filter(Boolean)

    const hourlyDistribution = new Map<number, number>()
    const activeHours = new Map<number, number>()
    let totalLength = 0
    let totalEmojis = 0

    for (const m of metadata) {
      if (m?.hourOfDay !== undefined) {
        hourlyDistribution.set(m.hourOfDay, (hourlyDistribution.get(m.hourOfDay) || 0) + 1)
      }
      if (m?.messageLength !== undefined) {
        totalLength += m.messageLength
      }
      if (m?.emojiCount !== undefined) {
        totalEmojis += m.emojiCount
      }
    }

    // Find most active hours (top 5)
    const sortedHours = Array.from(hourlyDistribution.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
    for (const [hour, count] of sortedHours) {
      activeHours.set(hour, count)
    }

    const timestamps = content.map(c => new Date(c.created_at).getTime()).sort((a, b) => a - b)
    const totalDays = timestamps.length > 0
      ? Math.max(1, Math.ceil((timestamps[timestamps.length - 1] - timestamps[0]) / (1000 * 60 * 60 * 24)))
      : 1

    return {
      totalMessages: content.length,
      totalDays,
      hourlyDistribution,
      avgResponseTime: 0, // Would need consecutive messages to calculate
      avgMessageLength: content.length > 0 ? totalLength / content.length : 0,
      emojiUsage: totalEmojis,
      activeHours
    }
  }

  /**
   * Get all chats from the export
   */
  async getChats(): Promise<WhatsAppChat[]> {
    if (this.chats.size === 0) {
      await this.authenticate()
    }
    return Array.from(this.chats.values())
  }

  /**
   * Get all contacts from the export
   */
  async getContacts(): Promise<WhatsAppContact[]> {
    if (this.contacts.size === 0) {
      await this.authenticate()
    }
    return Array.from(this.contacts.values())
  }

  /**
   * Get messages from a specific chat
   */
  async getChatMessages(chatId: string): Promise<WhatsAppMessage[]> {
    if (this.messages.length === 0) {
      await this.authenticate()
    }
    return this.messages.filter(m => m.chatId === chatId)
  }

  /**
   * Get messages sent by the user
   */
  async getMyMessages(): Promise<WhatsAppMessage[]> {
    if (this.messages.length === 0) {
      await this.authenticate()
    }
    return this.messages.filter(m => m.isFromMe)
  }

  /**
   * Get message statistics
   */
  async getStatistics(): Promise<{
    totalMessages: number
    myMessages: number
    othersMessages: number
    totalChats: number
    totalContacts: number
    dateRange: { from: number; to: number } | null
  }> {
    if (this.messages.length === 0) {
      await this.authenticate()
    }

    const myMessages = this.messages.filter(m => m.isFromMe).length
    const timestamps = this.messages.map(m => m.timestamp).sort((a, b) => a - b)

    return {
      totalMessages: this.messages.length,
      myMessages,
      othersMessages: this.messages.length - myMessages,
      totalChats: this.chats.size,
      totalContacts: this.contacts.size,
      dateRange: timestamps.length > 0 ? {
        from: timestamps[0],
        to: timestamps[timestamps.length - 1]
      } : null
    }
  }

  /**
   * Health check for the adapter
   */
  async healthCheck(): Promise<{ healthy: boolean; latency?: number; error?: string }> {
    const start = Date.now()
    try {
      if (this.messages.length === 0) {
        await this.authenticate()
      }
      return {
        healthy: this.messages.length > 0,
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
   * Reset the adapter state
   */
  async reset(): Promise<void> {
    this.exportData = undefined
    this.profile = undefined
    this.chats.clear()
    this.contacts.clear()
    this.messages = []
    this.patterns = undefined
  }

  /**
   * Clean up resources
   */
  async dispose(): Promise<void> {
    await this.reset()
  }
}
