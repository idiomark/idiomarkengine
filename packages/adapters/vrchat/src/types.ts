/**
 * VRChat Adapter Types
 *
 * Supports:
 * - User profiles and avatars
 * - Chat history
 * - Friend interactions
 * - Group activity
 * - World visit history
 */

export interface VRChatAuth {
  /** VRChat API auth token */
  authToken: string
  /** Optional: API key for enhanced endpoints */
  apiKey?: string
}

export interface VRChatUser {
  id: string
  username: string
  displayName: string
  bio?: string
  currentAvatar: string
  currentAvatarImageUrl?: string
  status: 'online' | 'offline' | 'active'
  statusDescription?: string
  location?: string
  tags: string[]
  last_login: string
  last_activity: string
  friendCount: number
  followerCount: number
  developerType: string
  isModerator: boolean
  VIPRanking: number
}

export interface VRChatWorld {
  id: string
  name: string
  description: string
  authorId: string
  authorName: string
  capacity: number
  tags: string[]
  releaseGroups: string[]
  visits: number
  favorites: number
  created: string
  updated: string
  occupants: number
  maxOccupants: number
  genre: 'social' | 'game' | 'avatar' | 'utility' | 'music'
  recommended: boolean
  maturity: 'all' | 'teen' | 'adult'
}

export interface VRChatMessage {
  id: string
  timestamp: string
  type: 'text' | 'notification' | 'invitation' | 'system'
  content: string
  from?: {
    id: string
    username: string
    displayName: string
  }
  recipient?: {
    id: string
    username: string
    displayName: string
  }
  worldId?: string
  worldName?: string
  metadata?: {
    messageType?: 'normal' | 'shout' | 'whisper'
    isModified?: boolean
    hasAttachment?: boolean
  }
}

export interface VRChatActivity {
  id: string
  type: 'world_visit' | 'friend_added' | 'group_join' | 'avatar_change' | 'status_change'
  timestamp: string
  content: string
  metadata?: {
    worldId?: string
    worldName?: string
    worldGenre?: string
    friendId?: string
    friendName?: string
    groupId?: string
    groupName?: string
    avatarName?: string
    duration?: number
  }
}

export interface VRChatFetchOptions {
  /** Maximum number of messages to fetch */
  limit?: number
  /** Include chat history */
  includeChat?: boolean
  /** Include world visit history */
  includeWorlds?: boolean
  /** Include friend activity */
  includeFriends?: boolean
  /** Include avatar changes */
  includeAvatars?: boolean
  /** Start date for filtering */
  startDate?: Date
  /** End date for filtering */
  endDate?: Date
}

export interface VRChatAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: {
      from: string
      to: string
    }
    sources: string[]
    userId: string
    username: string
    displayName: string
    totalActivities: number
    worldsVisited: number
    friendsCount: number
    groupsCount: number
  }
  personalitySignals: {
    voice: {
      commonPhrases: string[]
      emojiUsage: Array<{ emoji: string; count: number }>
      slang: string[]
    }
    communication: {
      messageCount: number
      avgMessageLength: number
      chatInitiation: number
      responseTime: number
    }
    interests: {
      favoriteWorlds: string[]
      favoriteGenres: string[]
      mentionedUsers: string[]
      avatarInterests: string[]
    }
    values: {
      sociability: number
      creativity: number
      leadership: number
      exploration: number
      technicalGaming: number
    }
    gaming: {
      playstyle: string[]
      socialVsSolo: number
      preferredTimeOfDay: string[]
      worldPreferences: string[]
    }
  }
}
