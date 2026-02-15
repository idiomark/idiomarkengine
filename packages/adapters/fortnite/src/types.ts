/**
 * Fortnite Adapter Types
 *
 * Supports:
 * - Player statistics
 * - Match history
 * - Season stats
 * - Platform data
 * - Third-party tracker integration (FortniteTracker, etc.)
 */

export interface FortniteAuth {
  /** Fortnite API key (Epic Games or third-party tracker) */
  apiKey: string
  /** Player username or Epic account ID */
  accountName: string
  /** Platform for stats */
  platform?: 'epic' | 'psn' | 'xbl' | 'switch'
  /** Third-party tracker (e.g., FortniteTracker API) */
  trackerUrl?: string
}

export interface FortniteUser {
  account: {
    id: string
    name: string
    platform: FortniteAuth['platform']
  }
  stats: {
    all: {
      overallScore: number
      winRate: number
      kd: number
      matchesPlayed: number
      minutesPlayed: number
    }
    solo: {
      score: number
      wins: number
      kills: number
      deaths: number
      kd: number
      top1: number
      top5: number
      top10: number
      top25: number
    }
    duo: {
      score: number
      wins: number
      kills: number
      deaths: number
      kd: number
      top1: number
      top5: number
      top10: number
      top25: number
    }
    squad: {
      score: number
      wins: number
      kills: number
      deaths: number
      kd: number
      top1: number
      top5: number
      top10: number
      top25: number
    }
  }
  battlePass?: {
    level: number
    progress: number
    hasPurchased: boolean
  }
}

export interface FortniteMatch {
  id: string
  mode: 'solo' | 'duo' | 'squad' | 'creative' | 'ltm'
  placement: number
  kills: number
  deaths: number
  assists: number
  damage: number
  damageToPlayers: number
  damageTaken: number
  revives: number
  survived: boolean
  timestamp: string
  minutesPlayed: number
  playlist?: string
  map?: string
  metadata?: {
    weaponUsed?: string
    squadPlacement?: number
    teammates?: string[]
  }
}

export interface FortniteActivity {
  id: string
  type: 'match_played' | 'achievement_unlocked' | 'level_up' | 'item_purchased'
  timestamp: string
  content: string
  metadata?: {
    matchId?: string
    matchMode?: string
    placement?: number
    achievementName?: string
    itemPurchased?: string
  }
}

export interface FortniteFetchOptions {
  /** Maximum number of matches to fetch */
  limit?: number
  /** Include match history */
  includeMatches?: boolean
  /** Include solo stats */
  includeSolo?: boolean
  /** Include duo stats */
  includeDuo?: boolean
  /** Include squad stats */
  includeSquad?: boolean
  /** Include creative mode stats */
  includeCreative?: boolean
  /** Start date for filtering */
  startDate?: Date
  /** End date for filtering */
  endDate?: Date
}

export interface FortniteAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: {
      from: string
      to: string
    }
    sources: string[]
    accountName: string
    platform: string
    totalMatches: number
    totalWins: number
    totalKills: number
    totalDeaths: number
    kd: number
    winRate: number
    playtime: number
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
      voiceChatActivity: number
    }
    interests: {
      favoriteModes: string[]
      favoritePlaylists: string[]
      weaponPreferences: string[]
      mapPreferences: string[]
    }
    values: {
      competitiveness: number
      teamwork: number
      strategicThinking: number
      persistence: number
      creativity: number
    }
    gaming: {
      playstyle: string[]
      performance: {
        killsPerMatch: number
        deathsPerMatch: number
        survivalTime: number
      }
      preferredTimeOfDay: string[]
      improvementRate: number
    }
  }
}

export interface FortniteStatsResponse {
  data: {
    account: FortniteUser['account']
    stats: FortniteUser['stats']
    battlePass?: FortniteUser['battlePass']
  }
  metadata: {
    fetchedAt: string
    season?: string
    platform: FortniteAuth['platform']
  }
}
