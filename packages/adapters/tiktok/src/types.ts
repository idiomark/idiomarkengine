/**
 * TikTok Adapter Types
 *
 * Type definitions for TikTok web scraping adapter.
 * Note: TikTok does not have a public API, so these types represent
 * data structures extracted from TikTok's web interface.
 */

// ============================================
// Authentication Types
// ============================================

export interface TikTokAuth {
  sessionCookie: string
  apiKey?: string
  userId?: string
  username?: string
  csrfToken?: string
}

// ============================================
// User Profile Types
// ============================================

export interface TikTokUser {
  id: string
  username: string
  displayName: string
  avatarUrl: string
  bio: string
  verified: boolean
  followerCount: number
  followingCount: number
  likesCount: number
  videoCount: number
  isPrivate: boolean
  isBusiness: boolean
  url: string
  langauge?: string
  region?: string
  createdAt?: string
  link?: string
  profileMusic?: TikTokMusic
}

// ============================================
// Video Types
// ============================================

export interface TikTokVideo {
  id: string
  desc: string
  createTime: string
  author: TikTokUser
  music: TikTokMusic
  stats: TikTokVideoStats
  duration: number
  coverUrl: string
  shareUrl: string
  downloadUrl?: string
  hashtags: TikTokHashtag[]
  mentions: string[]
  effects: TikTokEffect[]
  sounds: TikTokSound[]
  location?: TikTokLocation
  duetEnabled: boolean
  stitchEnabled: boolean
  commentEnabled: boolean
  isAd: boolean
  isPinned: boolean
}

export interface TikTokVideoStats {
  playCount: number
  likeCount: number
  commentCount: number
  shareCount: number
  downloadCount: number
  collectedCount: number
  loseCount: number
  loseCommentCount: number
}

export interface TikTokHashtag {
  id: string
  name: string
  title: string
  coverUrl?: string
  isCommerce: boolean
  viewCount?: number
}

export interface TikTokEffect {
  id: string
  name: string
  iconUrl: string
  type: string
  description?: string
}

export interface TikTokSound {
  id: string
  title: string
  authorName: string
  coverUrl: string
  playUrl: string
  duration: number
  isOriginal: boolean
}

export interface TikTokLocation {
  id: string
  name: string
  address: string
  latitude: number
  longitude: number
}

// ============================================
// Comment Types
// ============================================

export interface TikTokComment {
  id: string
  text: string
  user: TikTokUser
  createTime: string
  stats: TikTokCommentStats
  isPinned: boolean
  isReply: boolean
  replyToCommentId?: string
  replies?: TikTokComment[]
  likes: number
  replyCommentTotal?: number
}

export interface TikTokCommentStats {
  likeCount: number
  replyCount: number
}

// ============================================
// Music Types
// ============================================

export interface TikTokMusic {
  id: string
  title: string
  authorName: string
  coverUrl: string
  playUrl: string
  duration: number
  isOriginal: boolean
  album?: string
  releaseDate?: string
}

// ============================================
// Trend Types
// ============================================

export interface TikTokTrend {
  id: string
  name: string
  desc: string
  viewCount: number
  videoCount: number
  coverUrl: string
  type: 'music' | 'hashtag' | 'effect'
}

// ============================================
// Challenge Types
// ============================================

export interface TikTokChallenge {
  id: string
  name: string
  desc: string
  coverUrl: string
  viewCount: number
  participantCount: number
  videos: TikTokVideo[]
  hashtag?: TikTokHashtag
  music?: TikTokMusic
}

// ============================================
// Live Stream Types
// ============================================

export interface TikTokLive {
  id: string
  title: string
  author: TikTokUser
  coverUrl: string
  viewerCount: number
  likeCount: number
  totalViewerCount: number
  startTime: string
  status: 'live' | 'ended' | 'upcoming'
  category?: string
  tags?: string[]
  giftEnabled: boolean
}

// ============================================
// API/Web Response Types
// ============================================

export interface TikTokWebResponse<T> {
  data?: T
  statusCode: number
  statusMsg: string
  extra?: TikTokExtraInfo
}

export interface TikTokExtraInfo {
  now: number
  logid: string
  requestId?: string
  errorCode?: number
}

export interface TikTokPageInfo {
  cursor: string
  hasMore: boolean
  total: number
}

export interface TikTokPaginatedResponse<T> {
  items: T[]
  pageInfo: TikTokPageInfo
}

// ============================================
// Error Types
// ============================================

export interface TikTokError {
  code: string
  message: string
  statusCode: number
  retryAfter?: number
  details?: unknown
}

// ============================================
// Rate Limit Types
// ============================================

export interface TikTokRateLimitInfo {
  requestsRemaining: number
  limitResetTime: Date
  windowDuration: number
}

// ============================================
// Adapter-specific Types
// ============================================

export interface TikTokAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: {
      from: string
      to: string
    }
    sources: string[]
    videoCount: number
    commentCount: number
    likeCount: number
    shareCount: number
    musicCount: number
    hashtagCount: number
  }
  personalitySignals?: TikTokPersonalitySignals
}

export interface TikTokPersonalitySignals {
  voice: {
    emojis: Array<{ emoji: string; count: number }>
    commonPhrases: string[]
    slang: string[]
    captionStyle: 'humorous' | 'inspirational' | 'informative' | 'challenging' | 'trending'
  }
  communication: {
    postingFrequency: number
    commentStyle: 'engaging' | 'minimal' | 'responsive' | 'provocative'
    interactionLevel: 'low' | 'medium' | 'high'
  }
  interests: {
    musicGenres: string[]
    hashtags: Array<{ tag: string; frequency: number }>
    effects: Array<{ effect: string; usage: number }>
    topics: string[]
  }
  values: {
    creativityScore: number
    authenticityScore: number
    communityEngagement: number
    collaborationLevel: number
    topics: string[]
  }
  humor: {
    emojiUsage: Array<{ emoji: string; count: number }>
    trendParticipation: number
    challengeParticipation: string[]
    jokePatterns: string[]
  }
  behavior: {
    postingSchedule: TikTokPostingSchedule
    duetFrequency: number
    stitchFrequency: number
    responseTimeToComments: number
    useOfEffects: number
    consistencyScore: number
  }
}

export interface TikTokPostingSchedule {
  peakHours: number[]
  peakDays: number[]
  averagePostsPerDay: number
  mostActiveDay: string
}

// ============================================
// Fetch Options
// ============================================

export interface TikTokFetchOptions {
  limit?: number
  startDate?: Date
  endDate?: Date
  includeVideos?: boolean
  includeComments?: boolean
  includeReplies?: boolean
  includeMusic?: boolean
  includeHashtags?: boolean
  includeEffects?: boolean
  includeDuets?: boolean
  includeStitches?: boolean
  videoLimit?: number
  commentLimit?: number
  scrapeLikes?: boolean
  scrapeShares?: boolean
}

// ============================================
// User Activity Types
// ============================================

export interface TikTokUserActivity {
  userId: string
  videos: TikTokVideo[]
  likedVideos?: TikTokVideo[]
  comments: TikTokComment[]
  sharedVideos?: TikTokVideo[]
  duets?: TikTokVideo[]
  stitches?: TikTokVideo[]
}

// ============================================
// Analytics Types
// ============================================

export interface TikTokAnalytics {
  profileViews: number
  videoViews: number
  likesReceived: number
  commentsReceived: number
  sharesReceived: number
  followerGrowth: number[]
  topVideos: TikTokVideo[]
  engagementRate: number
  averageViewDuration: number
}

// ============================================
// Discovery Types
// ============================================

export interface TikTokDiscovery {
  forYou?: TikTokVideo[]
  following?: TikTokVideo[]
  trending?: TikTokTrend[]
  suggestions?: TikTokUser[]
}

// ============================================
// Search Types
// ============================================

export interface TikTokSearchResult {
  id: string
  type: 'user' | 'video' | 'hashtag' | 'sound'
  title: string
  desc?: string
  coverUrl?: string
  stats?: {
    viewCount: number
    likeCount: number
    userCount?: number
  }
}
