/**
 * Xbox Adapter Types
 *
 * Based on Xbox Live API (XSAPI) and Microsoft Graph API
 * Documentation: https://learn.microsoft.com/en-us/gaming/gdk/_content/gc/reference/live/cs
 */

// ============================================================
// Authentication Types
// ============================================================

export interface XboxAuth {
  accessToken: string
  refreshToken?: string
  userId?: string
  gamertag?: string
  clientId: string
  clientSecret: string
  redirectUri: string
}

export interface XboxTokenResponse {
  access_token: string
  refresh_token: string
  expires_in: number
  token_type: string
}

export interface XboxUserHashResponse {
  DisplayUserXuid: string // Xbox User ID (xuid)
  Users: XboxUserInfo[]
}

export interface XboxUserInfo {
  xuid: string
  gamerTag: string
  ageGroup: string
  accessRestrictions: string[]
  settings: XboxUserSettings[]
}

export interface XboxUserSettings {
  id: string
  value: string
}

// ============================================================
// Profile Types
// ============================================================

export interface XboxProfile {
  xuid: string
  gamerTag: string
  gamerscore: number
  tier: string
  color: string
  tenureSeconds: number // Account age in seconds
  preferredColor: number
  bio?: string
  location?: string
  avatar?: string
  level: number
  presence?: XboxPresence
}

export interface XboxPresence {
    state: 'Online' | 'Offline' | 'Away' | 'Busy'
    devices?: string[]
    lastSeen: string
    title?: string // Current game/activity
}

// ============================================================
// Achievements Types
// ============================================================

export interface XboxAchievementsResponse {
  achievements: XboxAchievement[]
  pagingInfo?: XboxPagingInfo
}

export interface XboxAchievement {
  titleId: string
  achievementId: string
  name: string
  description: string
  unlocked: boolean
  unlockTime?: string
  rarity?: {
    currentCategory: string
    rarePercentage: number
  }
  progress?: {
    current: number
    maximum: number
  }
  reward?: {
    value: number
    type: string
    imageAssetUrl?: string
  }
  mediaAssets?: XboxMediaAsset[]
  isSecret?: boolean
}

export interface XboxMediaAsset {
  name: string
  type: string
  url: string
}

export interface XboxPagingInfo {
  continuationToken?: string
  totalRecords?: number
}

// ============================================================
// Game Library Types
// ============================================================

export interface XboxTitlesResponse {
  titles: XboxTitle[]
  pagingInfo?: XboxPagingInfo
}

export interface XboxTitle {
  titleId: string
  name: string
  type: 'Game' | 'App' | 'Device'
  deviceId: string
  installationTime?: string
  lastModifiedTime?: string
  gamerscore?: {
    current: number
    maximum: number
  }
  stats?: XboxGameStats
  displayImage?: string
  market?: string
  genre?: string
}

export interface XboxGameStats {
    field: string
    value?: number
}

// ============================================================
// Activity / Clips Types
// ============================================================

export interface XboxActivityResponse {
  activities: XboxActivity[]
  pagingInfo?: XboxPagingInfo
}

export interface XboxActivity {
  activityId: string
  timestamp: string
    type: 'achievement' | 'video' | 'screenshot' | 'gameclip'
  xuid: string
    gamerTag: string
    name: string
    description?: string
    mediaAssetList?: XboxMediaAsset[]
    titleId?: string
    achievements?: XboxAchievement[]
    externalContent?: XboxExternalContent
}

export interface XboxExternalContent {
  webUrl?: string
  hostUrl?: string
  embeddedVideoUrl?: string
  caption?: string
}

export interface XboxClipsResponse {
  clips: XboxClip[]
  pagingInfo?: XboxPagingInfo
}

export interface XboxClip {
  clipId: string
  titleId: string
  name: string
  thumbnail?: string
  state: 'Uploaded' | 'Published' | 'Processing' | 'Failed'
  downloadUri?: string
  views: number
  likes: number
  durationInSeconds?: number
  recordedTime?: string
  fileSizeInBytes?: number
  deviceType?: string
  gameClipId?: string
}

// ============================================================
// Social Types
// ============================================================

export interface XboxFriendsResponse {
  people: XboxFriend[]
  pagingInfo?: XboxPagingInfo
}

export interface XboxFriend {
  xuid: string
    gamerTag: string
  isFollowingCaller: boolean
    isFavorite: boolean
    isFriend: boolean
    social?: {
      presence?: XboxPresence
      recentPlayers?: string[]
      reputation?: string
    }
    profilePicture?: string
    displayColor?: number
    level?: number
    tenureSeconds?: number
}

export interface XboxCommunityResponse {
  community: {
    id: string
    name: string
    type: string
    description?: string
    imageUrl?: string
    owner?: XboxUserInfo
    members?: string[]
    memberCount?: number
  }
}

// ============================================================
// Profile Stats Types (for personality analysis)
// ============================================================

export interface XboxProfileStats {
  totalGames: number
  totalGamerscore: number
  totalAchievements: number
  achievementCompletionRate: number
  clipCount: number
  screenshotCount: number
  friendCount: number
  accountAge: number // Days
  favoriteGenres: string[]
  mostPlayedGames?: Array<{
    name: string
    gamerscore: number
    playtime?: number
  }>
  activityLevel: 'low' | 'medium' | 'high'
}

// ============================================================
// Adapter Output Types
// ============================================================

export interface XboxAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: {
      from: string
      to: string
    }
    sources: string[]
    stats: XboxProfileStats
  }
  personalitySignals: PersonalitySignals
}

export interface PersonalitySignals {
  gaming: {
    playstyle: 'achievement-focused' | 'social' | 'competitive' | 'casual' | 'creator'
    genrePreferences: string[]
    dedication: 'low' | 'medium' | 'high' | 'extreme'
    gamerscorePerDay: number
    socialGaming: {
      partyActivity: boolean
      multiplayerFocus: number
      communityActivity: number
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
    competitiveness: number
  }
  voice: {
    communication: string[]
    shareDescription?: string
    bioContent?: string
  }
}

// ============================================================
// Fetch Options Types
// ============================================================

export interface XboxFetchOptions {
  includeProfile?: boolean
  includeAchievements?: boolean
  includeGames?: boolean
  includeClips?: boolean
  includeActivity?: boolean
  includeFriends?: boolean
  limit?: number
  startDate?: Date
  endDate?: Date
  titleId?: string // For game-specific data
}

// ============================================================
// Error Types
// ============================================================

export interface XboxErrorResponse {
  code: string
  message?: string
  target?: string
  details?: string[]
}
