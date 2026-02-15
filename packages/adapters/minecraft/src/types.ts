/**
 * Minecraft Adapter Types
 *
 * Supports:
 * - Server chat logs parsing
 * - Player statistics
 * - Multiple log formats (vanilla, Bukkit, Spigot, Paper)
 */

export interface MinecraftAuth {
  /** Path to Minecraft server logs or player logs */
  logPath: string
  /** Optional: Player username to filter logs */
  username?: string
  /** Optional: Server type for log format detection */
  serverType?: 'vanilla' | 'bukkit' | 'spigot' | 'paper' | 'forge'
}

export interface MinecraftChatMessage {
  id: string
  timestamp: string
  type: 'chat' | 'death' | 'join' | 'leave' | 'achievement' | 'command' | 'system'
  content: string
  author?: {
    id: string
    username: string
    displayName?: string
  }
  metadata?: {
    server?: string
    world?: string
    coordinates?: { x: number; y: number; z: number }
    dimension?: string
  }
}

export interface MinecraftPlayerStats {
  username: string
  uuid?: string
  playtime: number
  firstJoined: string
  lastSeen: string
  blocksBroken: number
  blocksPlaced: number
  deaths: number
  kills: number
  achievements: string[]
}

export interface MinecraftFetchOptions {
  /** Maximum number of messages to fetch */
  limit?: number
  /** Filter by message type */
  messageType?: MinecraftChatMessage['type'][]
  /** Start date for filtering */
  startDate?: Date
  /** End date for filtering */
  endDate?: Date
  /** Include system messages (joins, leaves, deaths) */
  includeSystemMessages?: boolean
  /** Filter by specific player */
  playerFilter?: string
}

export interface MinecraftAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: {
      from: string
      to: string
    }
    sources: string[]
    messageTypes: string[]
    playersSeen: string[]
    totalMessages: number
    systemMessages: number
    playerMessages: number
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
      commandUsage: Record<string, number>
      responseTime: number
    }
    interests: {
      favoriteActivities: string[]
      mentionedItems: string[]
      mentionedMobs: string[]
      mentionedPlayers: string[]
    }
    values: {
      cooperation: number
      leadership: number
      creativity: number
      exploration: number
      pvpTendency: number
    }
    gaming: {
      playstyle: string[]
      preferredTimeOfDay: string[]
      mostPlayedWorlds: string[]
      achievementFocus: string[]
    }
  }
}

export interface MinecraftLogEntry {
  timestamp: Date
  level: string
  message: string
  logger?: string
  thread?: string
  exception?: string
}
