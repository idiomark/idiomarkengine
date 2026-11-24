// Idiomark Pioneer Badge & Reward System Types
// Zuck/Elin style - fun, status-driven, future-upside

export type BadgeTier = 'diamond' | 'gold' | 'silver'

// Playful achievement titles for each platform
export const PLATFORM_TITLES: Record<string, string> = {
  // P0 - Diamond Tier
  reddit: 'Karma King',
  discord: 'Chaos Architect',
  youtube: 'Viral Legend',
  linkedin: 'Corporate Overlord',
  tiktok: 'Trend Setter',

  // P1 - Gold Tier
  stackoverflow: 'Stack Overflow\'d',
  medium: 'Thought Leader',
  devto: 'DEV Idol',
  hackernews: 'Front Page Legend',
  twitch: 'Stream God',
  wordpress: 'Blog Lord',

  // P2 - Silver Tier
  tumblr: 'Tumblrina',
  pinterest: 'Pin Lord',
  instagram: 'Influencer',
  facebook: 'Boomer',
  slack: 'Slacker',
  telegram: 'Dm Master',
  whatsapp: 'Group Chat Legend',
  mastodon: 'Fediverse Lord',
  bluesky: 'Early Adopter',
  substack: 'Newsroom King',
  vimeo: 'Indie Creator',
  soundcloud: 'Sound Lord',
  discourse: 'Forum Mod',
  phpbb: 'OG Forumer',
  xenforo: 'Community Leader',
  gmail: 'Inbox Zero',
  outlook: 'Email Warrior',
  gitlab: 'Git Master',
  bitbucket: 'Bucketeer',
  codewars: 'Code Warrior',
  leetcode: 'Leet Coder',
  steam: 'Gamer',
  'epic-games': 'Epic Legend',
  goodreads: 'Book Worm',
  letterboxd: 'Cinephile',
  spotify: 'Playlist Curator',
  yelp: 'Reviewer',
  tripadvisor: 'Traveler',
  quora: 'Knowledge Lord',
  askfm: 'Question Master',
} as const

export interface PioneerBadge {
  id: string
  platform: string
  tier: BadgeTier
  title: string
  points: number
  iconUrl?: string
  firstBuilder?: boolean // 2x multiplier
  earnedAt?: Date
}

export interface PioneerContributor {
  username: string
  avatar?: string
  githubUrl?: string
  totalScore: number
  badges: PioneerBadge[]
  rank: number
  achievements: {
    dualPlatform?: boolean
    triPlatform?: boolean
    polyglot?: boolean
    legend?: boolean
  }
  earlyAdopter?: boolean // First 50
  joinedAt?: Date
}

// Point values - no cash, just clout
export const POINT_VALUES = {
  P0: 1000,
  P1: 750,
  P2: 500,
  FIRST_BUILDER_MULTIPLIER: 2,
  EARLY_ADOPTER_BONUS: 500,
} as const

// Platform priority mapping
export const PLATFORM_PRIORITY: Record<string, 'P0' | 'P1' | 'P2'> = {
  // P0
  reddit: 'P0',
  discord: 'P0',
  youtube: 'P0',
  linkedin: 'P0',
  tiktok: 'P0',

  // P1
  stackoverflow: 'P1',
  medium: 'P1',
  devto: 'P1',
  hackernews: 'P1',
  twitch: 'P1',
  wordpress: 'P1',

  // P2
  tumblr: 'P2',
  pinterest: 'P2',
  instagram: 'P2',
  facebook: 'P2',
  slack: 'P2',
  telegram: 'P2',
  whatsapp: 'P2',
  mastodon: 'P2',
  bluesky: 'P2',
  substack: 'P2',
  vimeo: 'P2',
  soundcloud: 'P2',
  discourse: 'P2',
  phpbb: 'P2',
  xenforo: 'P2',
  gmail: 'P2',
  outlook: 'P2',
  gitlab: 'P2',
  bitbucket: 'P2',
  codewars: 'P2',
  leetcode: 'P2',
  steam: 'P2',
  'epic-games': 'P2',
  goodreads: 'P2',
  letterboxd: 'P2',
  spotify: 'P2',
  yelp: 'P2',
  tripadvisor: 'P2',
  quora: 'P2',
  askfm: 'P2',
} as const
