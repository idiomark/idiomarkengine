/**
 * Snapchat Adapter for Idiomark
 *
 * Processes Snapchat data from Memories export
 * Extracts personality signals for Idiomark analysis
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

import type {
  SnapchatAuth,
  SnapchatMemory,
  SnapchatConversation,
  SnapchatMessage,
  SnapchatStory,
  SnapchatFetchOptions,
  SnapchatAdapterOutput
} from './types'

export type {
  SnapchatAuth,
  SnapchatMemory,
  SnapchatConversation,
  SnapchatMessage,
  SnapchatStory,
  SnapchatFetchOptions,
  SnapchatAdapterOutput
}

// ============================================
// Error Classes
// ============================================

export class SnapchatAdapterError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number
  ) {
    super(message)
    this.name = 'SnapchatAdapterError'
  }
}

export class SnapchatAuthError extends SnapchatAdapterError {
  constructor(message = 'Authentication failed') {
    super(message, 'AUTH_FAILED', 401)
    this.name = 'SnapchatAuthError'
  }
}

// ============================================
// Main Adapter Class
// ============================================

export class SnapchatAdapter implements PlatformAdapter {
  readonly name = 'snapchat'
  private auth: SnapchatAuth
  private memories: SnapchatMemory[] = []
  private conversations: SnapchatConversation[] = []

  constructor(auth: SnapchatAuth) {
    this.auth = auth
  }

  async authenticate(): Promise<boolean> {
    // Snapchat doesn't have traditional API access for third parties
    // This adapter works with exported data from Memories
    if (this.auth.exportPath || this.auth.sessionToken) {
      return true
    }
    return false
  }

  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const snapchatOptions = options as SnapchatFetchOptions
    const {
      includeStories = true,
      includeMemories = true,
      includeConversations = true
    } = snapchatOptions

    const allContent: RawContent[] = []

    try {
      // Load memories from export
      if (includeMemories && this.auth.exportPath) {
        await this.loadMemories()
        allContent.push(...this.memories.map(m => this.memoryToRawContent(m)))
      }

      // Load conversations
      if (includeConversations && this.auth.exportPath) {
        await this.loadConversations()
        for (const conv of this.conversations) {
          allContent.push(...conv.messages.map(m => this.messageToRawContent(m)))
        }
      }

      return allContent
    } catch (error) {
      throw new SnapchatAdapterError(
        `Failed to fetch Snapchat data: ${(error as Error).message}`,
        'FETCH_FAILED'
      )
    }
  }

  /**
   * Load memories from export directory
   */
  private async loadMemories(): Promise<void> {
    // This would typically parse JSON export files
    // For now, return empty array
    this.memories = []
  }

  /**
   * Load conversations from export directory
   */
  private async loadConversations(): Promise<void> {
    // This would typically parse JSON export files
    // For now, return empty array
    this.conversations = []
  }

  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  /**
   * Convert memory to raw content
   */
  private memoryToRawContent(memory: SnapchatMemory): RawContent {
    return {
      id: memory.id,
      type: 'post',
      text: memory.caption || '',
      created_at: memory.date,
      author: {
        id: 'user',
        username: 'user',
        name: 'User'
      },
      metadata: {
        media_type: memory.media_type,
        location: memory.location,
        filters: memory.filters_applied,
        stickers: memory.stickers
      }
    }
  }

  /**
   * Convert message to raw content
   */
  private messageToRawContent(message: SnapchatMessage): RawContent {
    return {
      id: message.id,
      type: message.media_type === 'TEXT' ? 'post' : 'comment',
      text: message.content,
      created_at: message.created_at,
      author: {
        id: message.sender,
        username: message.sender,
        name: message.sender
      },
      metadata: {
        media_type: message.media_type,
        is_saved: message.is_saved,
        reactions: message.reactions?.length || 0
      }
    }
  }

  /**
   * Extract personality signals from content
   */
  extractPersonalitySignals(content: RawContent[]) {
    const messages = content as unknown as SnapchatMessage[]
    const memories = content as unknown as SnapchatMemory[]

    // Voice analysis
    const hashtags = new Map<string, number>()
    const emojiRegex = /\p{Emoji}/gu
    const emojis = new Map<string, number>()

    // Communication patterns
    let totalLength = 0
    let savedCount = 0
    let ephemeralCount = 0

    // Content types
    let imageCount = 0
    let videoCount = 0

    // Interests
    const topics = new Set<string>()
    const locations = new Set<string>()

    for (const item of [...messages, ...memories]) {
      const text = item.content || item.caption || ''
      const isMessage = item.content !== undefined

      // Extract emojis
      const foundEmojis = text.match(emojiRegex)
      foundEmojis?.forEach(emoji => {
        emojis.set(emoji, (emojis.get(emoji) || 0) + 1)
      })

      // Extract hashtags
      const hashtagRegex = /#(\w+)/g
      let match
      while ((match = hashtagRegex.exec(text)) !== null) {
        hashtags.set(match[1], (hashtags.get(match[1]) || 0) + 1)
        topics.add(match[1].toLowerCase())
      }

      // Track content types
      const mediaType = item.media_type || (item as SnapchatMemory).media_type
      if (mediaType === 'IMAGE') imageCount++
      else if (mediaType === 'VIDEO') videoCount++
      else ephemeralCount++

      // Track saved content
      if (item.is_saved) savedCount++

      // Track location
      const location = (item as SnapchatMemory).location
      if (location) {
        locations.add(location)
      }

      totalLength += text.length
    }

    const topHashtags = Array.from(hashtags.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
      .map(([tag]) => tag)

    const topEmojis = Array.from(emojis.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([emoji, count]) => ({ emoji, count }))

    return {
      voice: {
        hashtags: topHashtags,
        emojiUsage: topEmojis,
        commonPhrases: this.extractCommonPhrases([...messages, ...memories])
      },
      communication: {
        messageFrequency: messages.length,
        averageMessageLength: messages.length > 0 ? totalLength / messages.length : 0,
        responseTime: 0,
        storyFrequency: memories.length
      },
      interests: {
        topics: Array.from(topics).slice(0, 20),
        locations: Array.from(locations).slice(0, 10)
      },
      values: {
        contentSharing: imageCount + videoCount,
        privacyPreference: savedCount > (ephemeralCount / 2) ? 'selective' : 'private'
      },
      content: {
        imageCount,
        videoCount,
        ephemeralContentRatio: ephemeralCount / (ephemeralCount + savedCount + 1),
        savedContentRatio: savedCount / (savedCount + ephemeralCount + 1)
      }
    }
  }

  /**
   * Get structured output for Idiomark analysis
   */
  async getStructuredOutput(options: SnapchatFetchOptions = {}): Promise<SnapchatAdapterOutput> {
    const content = await this.fetchData(options)

    const messages = content.filter(c => c.type === 'comment')
    const memories = content.filter(c => c.type === 'post')

    const personalitySignals = this.extractPersonalitySignals(content)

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
        sources: ['snapchat'],
        storyCount: memories.length,
        memoryCount: memories.length,
        messageCount: messages.length
      },
      personalitySignals
    }
  }

  // ============================================
  // Private Helper Methods
  // ============================================

  private extractCommonPhrases(items: (SnapchatMessage | SnapchatMemory)[]): string[] {
    const phrases = new Map<string, number>()

    for (const item of items) {
      const text = (item.content || item.caption || '').toLowerCase()
      const words = text
        .replace(/[^\w\s]/g, '')
        .split(/\s+/)
        .filter(w => w.length > 2)

      for (let i = 0; i < words.length - 1; i++) {
        const phrase = `${words[i]} ${words[i + 1]}`
        phrases.set(phrase, (phrases.get(phrase) || 0) + 1)
      }

      for (let i = 0; i < words.length - 2; i++) {
        const phrase = `${words[i]} ${words[i + 1]} ${words[i + 2]}`
        phrases.set(phrase, (phrases.get(phrase) || 0) + 1)
      }
    }

    return Array.from(phrases.entries())
      .filter(([_, count]) => count >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([phrase]) => phrase)
  }
}

// ============================================
// Convenience Factory Functions
// ============================================

export function createSnapchatAdapter(
  options?: {
    sessionToken?: string
    exportPath?: string
  }
): SnapchatAdapter {
  return new SnapchatAdapter({
    sessionToken: options?.sessionToken,
    exportPath: options?.exportPath
  })
}

export async function fetchUserSnapchat(
  options?: SnapchatFetchOptions & {
    sessionToken?: string
    exportPath?: string
  }
): Promise<SnapchatAdapterOutput> {
  const adapter = createSnapchatAdapter(options)
  return adapter.getStructuredOutput(options)
}
