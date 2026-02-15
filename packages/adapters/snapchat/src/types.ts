/**
 * Snapchat Adapter Types
 *
 * Type definitions for Snapchat data (via Memories export)
 */

export interface SnapchatAuth {
  sessionToken?: string
  exportPath?: string
}

export interface SnapchatStory {
  id: string
  timestamp: number
  media_type: 'IMAGE' | 'VIDEO'
  media_url?: string
  duration?: number
  caption?: string
  is_saved: boolean
}

export interface SnapchatMemory {
  id: string
  date: string
  media_type: 'IMAGE' | 'VIDEO'
  media_url: string
  thumbnail_url?: string
  caption?: string
  duration?: number
  location?: string
  filters_applied?: string[]
  stickers?: string[]
}

export interface SnapchatConversation {
  id: string
  participants: Array<{
    username: string
    display_name?: string
  }>
  messages: SnapchatMessage[]
  created_at: string
  updated_at: string
}

export interface SnapchatMessage {
  id: string
  sender: string
  content: string
  created_at: string
  media_type?: 'TEXT' | 'IMAGE' | 'VIDEO' | 'AUDIO' | 'NOTE' | 'STICKER'
  media_url?: string
  is_saved?: boolean
  reactions?: Array<{
    user: string
    reaction: string
  }>
}

export interface SnapchatSpotlight {
  id: string
  caption: string
  media_url: string
  thumbnail_url: string
  duration: number
  created_at: string
  views: number
  likes: number
  comments: number
  shares: number
  location?: string
  hashtags?: string[]
  mentions?: string[]
}

export interface SnapchatMap {
  id: string
  created_at: string
  location: {
    latitude: number
    longitude: number
    name?: string
  }
  participants: string[]
  duration?: number
}

export interface SnapchatFetchOptions {
  limit?: number
  startDate?: Date
  endDate?: Date
  includeStories?: boolean
  includeMemories?: boolean
  includeConversations?: boolean
  includeSpotlight?: boolean
}

export interface SnapchatAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
    storyCount: number
    memoryCount: number
    messageCount: number
  }
  personalitySignals?: {
    voice: {
      hashtags: string[]
      emojiUsage: Array<{ emoji: string; count: number }>
      commonPhrases: string[]
    }
    communication: {
      messageFrequency: number
      averageMessageLength: number
      responseTime: number
      storyFrequency: number
    }
    interests: {
      topics: string[]
      locations: string[]
    }
    values: {
      contentSharing: number
      privacyPreference: 'private' | 'selective' | 'public'
    }
    content: {
      imageCount: number
      videoCount: number
      ephemeralContentRatio: number
      savedContentRatio: number
    }
  }
}
