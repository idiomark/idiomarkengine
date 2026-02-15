/**
 * Steam Adapter Types
 *
 * Based on Steam Web API: https://steamcommunity.com/dev
 */

// ============================================================
// Authentication Types
// ============================================================

export interface SteamAuth {
  apiKey: string
  steamId?: string
  username?: string
}

// ============================================================
// Player Profile Types
// ============================================================

export interface SteamPlayer {
  steamid: string
  personaname: string
  profileurl?: string
  avatar?: string
  avatarfull?: string
  loccountrycode?: string
  locstatecode?: string
  timecreated?: number
  realname?: string
  primaryclanid?: string
  gameid?: string
  gameserverip?: string
  gameextrainfo?: SteamGameExtraInfo
  personastate: number // 0-Offline, 1-Online, 2-Busy, 3-Away, 4-Snooze, 5-Looking to trade, 6-Looking to play
  commentpermission?: number
}

export interface SteamGameExtraInfo {
  gameid: string
  ipaddress?: string
  gameport?: number
  port?: number
  landing_url?: string
  hostname?: string
}

// ============================================================
// Owned Games Types
// ============================================================

export interface SteamOwnedGamesResponse {
  response: {
    game_count: number
    games: SteamGame[]
  }
}

export interface SteamGame {
  appid: number
  name: string
  playtime_forever: number // Minutes
  playtime_windows_forever?: number // Minutes
  playtime_mac_forever?: number // Minutes
  playtime_linux_forever?: number // Minutes
  playtime_2weeks?: number
  img_icon_url: string
  img_logo_url: string
  has_community_visible_stats?: boolean
  has_leaderboard?: boolean
  playtime_total?: number
  has_marketplace?: boolean
  happy_hours?: number
  dlcs?: SteamGame[]
  developer?: string
  publisher?: string
  background?: string
  header_image?: string
  short_description?: string
  genres?: SteamGameGenre[]
}

export interface SteamGameGenre {
  id?: string
  description?: string
}

// ============================================================
// Achievements Types
// ============================================================

export interface SteamPlayerAchievementsResponse {
  playerstats: {
    steamID: string
    gameName: string
    achievements: SteamAchievement[]
    success: boolean
  }
}

export interface SteamAchievement {
  apiname: string
  achieved: number
  name: string
  description: string
  icon: string
  icongray: string
  hidden?: number
  unlocktime?: number
  global_achieved_rate?: number
}

export interface SteamGlobalAchievementResponse {
  achievementpercentages: {
    achievements: SteamGlobalAchievement[]
  }
}

export interface SteamGlobalAchievement {
  name: string
  percent: number
}

export interface SteamSchemaForGameResponse {
  game: {
    gameName: string
    gameVersion: string
    availableGameStats: SteamGameStats[]
    achievements: SteamSchemaAchievement[]
  }
}

export interface SteamGameStats {
    name: string
    defaultvalue?: number
    displayName?: string
    stat_type?: 'int' | 'float'
}

export interface SteamSchemaAchievement {
  name: string
  defaultvalue?: number
  displayName: string
  hidden?: number
  description: string
  icon: string
  icongray: string
}

// ============================================================
// Reviews Types
// ============================================================

export interface SteamReview {
  recommendationid: string
  author: {
    steamid: string
    num_games_owned: number
    num_reviews: number
    playtime_forever: number
    playtime_last_two_weeks: number
    playtime_at_review: number
    last_played: number
  }
  language: string
  review: string
  timestamp_created: number
  timestamp_updated: number
  voted_up: number
  voted_down: number
  comment_count: number
  steam_purchase: boolean
  received_for_free: boolean
  written_during_early_access: boolean
  developer_responses: SteamDeveloperResponse[]
}

export interface SteamDeveloperResponse {
  author: {
    steamid: string
    num_games_owned: number
    num_reviews: number
    playtime_forever: number
    playtime_last_two_weeks: number
    playtime_at_review: number
    last_played: number
  }
  timestamp: number
  content: string
}

export interface SteamReviewsResponse {
  reviews?: SteamReview[]
  success?: boolean
  query_summary?: SteamReviewSummary
}

export interface SteamReviewSummary {
  total_reviews: number
  review_score: number
  total_positive: number
  total_negative: number
}

// ============================================================
// Workshop Types
// ============================================================

export interface SteamWorkshopItem {
  publishedfileid: string
  result: number
  creator: string
  creator_appid: number
  consumer_appid: number
  filename: string
  file_size: number
  file_url: string
  hcontent_file: string
  preview_url: string
  hcontent_preview_url: string
  title: string
  description: string
  time_created: number
  time_updated: number
  subscriptions: number
  favorites: number
  views: number
  tags: SteamWorkshopTag[]
}

export interface SteamWorkshopTag {
  tag: string
  display_value: string
}

export interface SteamWorkshopResponse {
  result: number
    totalresults: number
    publishedfiledetails: SteamWorkshopItem[]
}

// ============================================================
// Friend List Types
// ============================================================

export interface SteamFriendListResponse {
  friendslist: {
    friends: SteamFriend[]
  }
}

export interface SteamFriend {
  steamid: string
  relationship: string
  friend_since: number
}

// ============================================================
// Profile Stats Types (for personality analysis)
// ============================================================

export interface SteamProfileStats {
  totalGames: number
  totalPlaytime: number // Hours
  favoriteGenres: string[]
  achievementCount: number
  achievementCompletionRate: number
  reviewCount: number
  workshopContributions: number
  friendCount: number
  accountAge: number // Days
  mostPlayedGames: {
    name: string
    playtime: number // Hours
  }[]
  genrePreferences: {
    genre: string
    totalPlaytime: number
    gameCount: number
  }[]
}

// ============================================================
// Adapter Output Types
// ============================================================

export interface SteamAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: {
      from: string
      to: string
    }
    sources: string[]
    stats: SteamProfileStats
  }
  personalitySignals: PersonalitySignals
}

export interface PersonalitySignals {
  gaming: {
    playstyle: 'completionist' | 'explorer' | 'competitive' | 'casual' | 'social'
    genrePreferences: string[]
    dedication: 'low' | 'medium' | 'high' | 'extreme'
    achievementRate: number
    socialGaming: {
      isMultiplayerFocused: boolean
      coopHours: number
      competitiveHours: number
    }
  }
  interests: {
    genres: string[]
    themes: string[]
    communities: string[]
  }
  values: {
    dedication: number
    creativity: number
    socialEngagement: number
    completionism: number
  }
  voice: {
    communication: string[]
    reviewSentiment: 'positive' | 'negative' | 'balanced' | 'critical'
    selfDescription?: string
  }
}

// ============================================================
// Fetch Options Types
// ============================================================

export interface SteamFetchOptions {
  includeLibrary?: boolean
  includeAchievements?: boolean
  includeReviews?: boolean
  includeWorkshop?: boolean
  includeFriends?: boolean
  appId?: number // For game-specific data
  limit?: number
  startDate?: Date
  endDate?: Date
}
