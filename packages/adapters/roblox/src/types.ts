/**
 * Roblox Adapter Types
 *
 * Supports:
 * - User profiles and descriptions
 * - Game history and playtime
 * - Friend interactions
 * - Group activity
 * - Forum posts and comments
 */

export interface RobloxAuth {
  /** Roblox session cookie (.ROBLOSECURITY token) */
  cookie: string
  /** Alternative: API key for some endpoints */
  apiKey?: string
}

export interface RobloxUser {
  id: string
  username: string
  displayName: string
  description?: string
  created: string
  isOnline: boolean
  lastOnline: string
  friendCount: number
  followerCount: number
  followingCount: number
}

export interface RobloxGame {
  id: string
  name: string
  description: string
  creator: {
    id: string
    username: string
  }
  playing: number
  visits: number
  upvotes: number
  downvotes: number
  favorited: number
  created: string
  updated: string
  genre: string
  maxPlayers: number
}

export interface RobloxActivity {
  id: string
  type: 'game_played' | 'friend_added' | 'group_join' | 'forum_post' | 'asset_created'
  timestamp: string
  content: string
  metadata?: {
    gameId?: string
    gameName?: string
    duration?: number
    friendId?: string
    friendName?: string
    groupId?: string
    groupName?: string
    forumId?: string
    assetId?: string
    assetName?: string
  }
}

export interface RobloxChatMessage {
  id: string
  timestamp: string
  content: string
  author: {
    id: string
    username: string
    displayName: string
  }
  metadata?: {
    conversationId?: string
    isSystemMessage?: boolean
  }
}

export interface RobloxFetchOptions {
  /** Maximum number of activities to fetch */
  limit?: number
  /** Include chat history */
  includeChat?: boolean
  /** Include game history */
  includeGames?: boolean
  /** Include friend activity */
  includeFriends?: boolean
  /** Include group activity */
  includeGroups?: boolean
  /** Start date for filtering */
  startDate?: Date
  /** End date for filtering */
  endDate?: Date
}

export interface RobloxAdapterOutput {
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
    totalActivities: number
    gamesPlayed: number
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
      favoriteGenres: string[]
      favoriteGames: string[]
      mentionedCreators: string[]
      groupInterests: string[]
    }
    values: {
      sociability: number
      creativity: number
      leadership: number
      competitiveness: number
      exploration: number
    }
    gaming: {
      playstyle: string[]
      preferredGameTypes: string[]
      timeOfDayPatterns: string[]
      socialVsSolo: number
    }
  }
}

export interface RobloxFriendsResponse {
  data: Array<{
    id: string
    name: string
    displayName: string
    isOnline?: boolean
    lastOnline: string
  }>
}

export interface RobloxGamesResponse {
  data: Array<{
    id: string
    name: string
    rootPlace: {
      id: string
      description: string
      playerCount: number
      votes: {
        upCount: number
        downCount: number
      }
      favorites: number
      visits: number
      created: string
      updated: string
      genre: string
    }
  }>
}
