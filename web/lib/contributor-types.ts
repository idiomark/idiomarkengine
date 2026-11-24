// ============================================================================
// Unified Idiomark Pioneer System
// ============================================================================
// Merges Bounty System + Pioneer Hall of Fame into ONE gamified system
//
// Core Concept: Build an adapter → Complete a bounty → Earn badges + Idiomark Score
// ============================================================================

export type BadgeTier = 'diamond' | 'gold' | 'silver' | 'bronze'

// Point values - no cash, just clout and eternal glory
export const POINT_VALUES = {
  P0: 1000,        // Diamond tier platform
  P1: 750,         // Gold tier platform
  P2: 500,         // Silver tier platform
  P3: 250,         // Bronze tier platform
  FIRST_BUILDER_MULTIPLIER: 2,
  EARLY_ADOPTER_BONUS: 500,
} as const

// Platform priority mapping
export const PLATFORM_PRIORITY: Record<string, 'P0' | 'P1' | 'P2' | 'P3'> = {
  // P0 - High Priority (Diamond)
  reddit: 'P0',
  discord: 'P0',
  youtube: 'P0',
  linkedin: 'P0',
  tiktok: 'P0',
  github: 'P0',
  twitter: 'P0',

  // P1 - Medium Priority (Gold)
  stackoverflow: 'P1',
  medium: 'P1',
  devto: 'P1',
  hackernews: 'P1',
  twitch: 'P1',
  wordpress: 'P1',
  gitlab: 'P1',
  bluesky: 'P1',
  mastodon: 'P1',

  // P2 - Normal Priority (Silver)
  tumblr: 'P2',
  pinterest: 'P2',
  instagram: 'P2',
  slack: 'P2',
  telegram: 'P2',
  whatsapp: 'P2',
  substack: 'P2',
  vimeo: 'P2',
  soundcloud: 'P2',
  spotify: 'P2',
  steam: 'P2',
  goodreads: 'P2',
  letterboxd: 'P2',

  // P3 - Lower Priority (Bronze)
  facebook: 'P3',
  yelp: 'P3',
  tripadvisor: 'P3',
  // Add more as needed
} as const

// Playful achievement titles for each platform
export const PLATFORM_TITLES: Record<string, string> = {
  // P0 - Diamond Tier
  reddit: 'Karma King',
  discord: 'Chaos Architect',
  youtube: 'Viral Legend',
  linkedin: 'Corporate Overlord',
  tiktok: 'Trend Setter',
  github: 'Code Lord',
  twitter: 'Blue Bird',

  // P1 - Gold Tier
  stackoverflow: 'Stack Overflow\'d',
  medium: 'Thought Leader',
  devto: 'DEV Idol',
  hackernews: 'Front Page Legend',
  twitch: 'Stream God',
  wordpress: 'Blog Lord',
  gitlab: 'Git Master',
  bluesky: 'Sky Walker',
  mastodon: 'Fediverse Lord',

  // P2 - Silver Tier
  tumblr: 'Tumblrina',
  pinterest: 'Pin Lord',
  instagram: 'Influencer',
  slack: 'Slacker',
  telegram: 'Dm Master',
  substack: 'Newsroom King',
  vimeo: 'Indie Creator',
  soundcloud: 'Sound Lord',
  spotify: 'Playlist Curator',
  steam: 'Gamer',
  goodreads: 'Book Worm',
  letterboxd: 'Cinephile',

  // P3 - Bronze Tier
  facebook: 'Boomer',
  yelp: 'Reviewer',
  tripadvisor: 'Traveler',
} as const

// ============================================================================
// Unified Contributor Model
// ============================================================================

export interface Contributor {
  // Identity
  id: string                    // GitHub username as canonical ID
  username: string              // GitHub username
  displayName?: string          // Optional display name
  avatar?: string               // Avatar URL
  githubUrl: string             // GitHub profile URL

  // Scoring
  totalScore: number            // Total Idiomark Score (all badges summed)
  rank: number                  // Global ranking

  // Badges (adapter completions)
  badges: Badge[]
  badgeCount: number            // Total badges earned
  tierCounts: TierCounts        // Breakdown by tier

  // Achievements (meta-achievements)
  achievements: Achievements

  // Status
  earlyAdopter: boolean         // First 50 contributors
  joinedAt: Date                // When they first contributed

  // Bounty Tracking (optional, for display)
  completedBounties?: string[]  // Bounty IDs completed
  totalEarned?: number          // Legacy USD amount (if we add cash later)
}

// A single badge = one completed adapter
export interface Badge {
  id: string                    // Unique badge ID
  platform: string              // Platform name (github, twitter, etc.)
  platformName: string          // Display name (GitHub, Twitter)
  tier: BadgeTier               // diamond/gold/silver/bronze
  title: string                 // Playful title ("Karma King", etc.)
  points: number                // Points earned
  iconUrl?: string              // Badge icon URL

  // Builder recognition
  firstBuilder?: boolean         // Was this person the FIRST to build this adapter?
  earlyBuilder?: boolean         // Among first 5 to build this adapter?

  // Timestamps
  earnedAt: Date                // When badge was earned
  prUrl?: string                // Link to the GitHub PR (proof of work)

  // Adapter metadata
  adapterVerified: boolean      // Has the adapter been code-reviewed?
  adapterQuality?: 'excellent' | 'good' | 'fair'  // Community rating
}

export interface TierCounts {
  diamond: number
  gold: number
  silver: number
  bronze: number
}

export interface Achievements {
  // Badge count achievements
  dualPlatform?: boolean        // 2+ badges
  triPlatform?: boolean         // 3+ badges
  polyglot?: boolean            // 5+ badges (original definition)
  megaglot?: boolean            // 10+ badges
  ultraglot?: boolean           // 20+ badges

  // Special achievements
  firstBuilder?: boolean        // Built any adapter first
  sweep?: boolean               // Built all adapters in a tier
  earlyAdopter?: boolean,        // Early adopter (first 50)
  legend?: boolean              // 50+ badges (ultimate goal)

  // Streak achievements
  weekStreak?: boolean          // Badge in 7 consecutive days
  monthStreak?: boolean         // Badge in 30 consecutive days

  // Quality achievements
  perfectScore?: boolean        // All adapters rated 'excellent'
  mentor?: boolean              // Helped 3+ other contributors
}

// ============================================================================
// Bounty → Badge Mapping
// ============================================================================

// When a bounty is completed, a badge is automatically earned
export interface BountyCompletion {
  bountyId: string              // e.g., 'reddit', 'github'
  platform: string              // Platform name
  contributorId: string         // GitHub username
  prUrl: string                 // GitHub PR URL
  completedAt: Date
  quality?: 'excellent' | 'good' | 'fair'
}

// Convert a bounty completion into a badge
export function bountyToBadge(
  completion: BountyCompletion,
  isFirstBuilder: boolean = false,
  isEarlyAdopter: boolean = false
): Badge {
  const priority = PLATFORM_PRIORITY[completion.platform] || 'P3'
  const basePoints = POINT_VALUES[priority] || POINT_VALUES.P3
  const points = isFirstBuilder
    ? basePoints * POINT_VALUES.FIRST_BUILDER_MULTIPLIER
    : basePoints

  const tier: BadgeTier = priority === 'P0' ? 'diamond'
    : priority === 'P1' ? 'gold'
    : priority === 'P2' ? 'silver'
    : 'bronze'

  return {
    id: `${completion.platform}-${completion.contributorId}`,
    platform: completion.platform,
    platformName: completion.platform.charAt(0).toUpperCase() + completion.platform.slice(1),
    tier,
    title: PLATFORM_TITLES[completion.platform] || `${completion.platform} Builder`,
    points,
    firstBuilder: isFirstBuilder,
    earlyBuilder: isEarlyAdopter,
    earnedAt: completion.completedAt,
    prUrl: completion.prUrl,
    adapterVerified: true,
    adapterQuality: completion.quality,
  }
}

// ============================================================================
// Leaderboard Entry
// ============================================================================

export interface LeaderboardEntry {
  rank: number
  contributor: Contributor
  change?: number               // Rank change from last week (+1, -2, etc.)
  thisMonthBadges: number       // Badges earned this month
  thisMonthScore: number        // Points earned this month
  streak: number                // Current streak of consecutive weeks with badges
}

// ============================================================================
// Filter & Sort Options
// ============================================================================

export type SortBy = 'score' | 'badges' | 'recent' | 'username'
export type FilterTier = 'all' | 'diamond' | 'gold' | 'silver' | 'bronze'
export type FilterTime = 'all' | 'week' | 'month' | 'year'

export interface ContributorQuery {
  sort?: SortBy
  tier?: FilterTier
  time?: FilterTime
  search?: string               // Search by username
  limit?: number
  offset?: number
}

// ============================================================================
// API Response Types
// ============================================================================

export interface ContributorsResponse {
  contributors: Contributor[]
  total: number
  leaderboard: LeaderboardEntry[]
  stats: CommunityStats
}

export interface CommunityStats {
  totalContributors: number
  totalBadges: number
  totalScore: number
  activeThisMonth: number
  platformsRepresented: number
  topPlatform: string
  newestPioneer?: Contributor
}

export interface ContributorDetailResponse {
  contributor: Contributor
  recentActivity: ActivityItem[]
  comparableContributors: Contributor[]  // Similar rank/score
}

export interface ActivityItem {
  id: string
  type: 'badge_earned' | 'adapter_submitted' | 'quality_rating'
  actor: string                // Username
  actorAvatar?: string
  platform: string             // Platform name
  badge?: Badge                // The badge earned
  description: string
  timestamp: Date
}
