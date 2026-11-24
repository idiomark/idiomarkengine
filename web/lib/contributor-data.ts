// ============================================================================
// Unified Idiomark Pioneer Data System
// ============================================================================
// Single source of truth for all contributor/badge/scoring data
//
// Data Sources (in order of priority):
// 1. registry.json - Lists all adapters and their builders
// 2. GitHub API - Pull requests, contributor info
// 3. Manual entries - For special cases/early data
// ============================================================================

import {
  Contributor,
  Badge,
  LeaderboardEntry,
  ContributorsResponse,
  CommunityStats,
  ContributorDetailResponse,
  ActivityItem,
  TierCounts,
  POINT_VALUES,
  PLATFORM_PRIORITY,
  PLATFORM_TITLES,
  bountyToBadge,
  ContributorQuery,
  SortBy,
  BadgeTier,
} from './contributor-types'

// ============================================================================
// Registry Types
// ============================================================================

interface AdapterEntry {
  id: string
  platform: string
  name: string
  author?: string              // GitHub username
  authors?: string[]           // Multiple authors
  status: 'stable' | 'beta' | 'experimental'
  repository?: string          // GitHub repo URL
  prNumber?: number            // Original PR number
  createdAt: string
}

interface RegistryData {
  adapters: AdapterEntry[]
  version: string
  lastUpdated: string
}

// ============================================================================
// In-Memory Contributor Database (cached)
// ============================================================================

let contributorsCache: Map<string, Contributor> = new Map()
let activitiesCache: ActivityItem[] = []
let lastCacheUpdate: Date | null = null

// ============================================================================
// Core Functions
// ============================================================================

/**
 * Get all contributors with full data
 * Computes scores, ranks, badges from registry + GitHub data
 */
export async function getAllContributors(): Promise<Contributor[]> {
  // In production, this would fetch from your database
  // For now, build from registry + mock data
  const registry = await loadRegistry()
  const contributors = buildContributorsFromRegistry(registry)

  // Calculate ranks
  const sorted = contributors.sort((a, b) => b.totalScore - a.totalScore)
  sorted.forEach((c, i) => {
    c.rank = i + 1
  })

  return sorted
}

/**
 * Get contributors with filtering/pagination
 */
export async function getContributors(query: ContributorQuery = {}): Promise<ContributorsResponse> {
  let allContributors = await getAllContributors()

  // Apply filters
  if (query.tier && query.tier !== 'all') {
    const tier = query.tier as Exclude<BadgeTier, 'all'>
    allContributors = allContributors.filter(c =>
      c.tierCounts[tier] > 0
    )
  }

  if (query.search) {
    const search = query.search.toLowerCase()
    allContributors = allContributors.filter(c =>
      c.username.toLowerCase().includes(search) ||
      c.displayName?.toLowerCase().includes(search)
    )
  }

  // Apply sorting
  switch (query.sort) {
    case 'badges':
      allContributors.sort((a, b) => b.badgeCount - a.badgeCount)
      break
    case 'recent':
      allContributors.sort((a, b) => {
        const aLatest = a.badges.length > 0 ? Math.max(...a.badges.map(b => b.earnedAt.getTime())) : 0
        const bLatest = b.badges.length > 0 ? Math.max(...b.badges.map(b => b.earnedAt.getTime())) : 0
        return bLatest - aLatest
      })
      break
    case 'username':
      allContributors.sort((a, b) => a.username.localeCompare(b.username))
      break
    case 'score':
    default:
      allContributors.sort((a, b) => b.totalScore - a.totalScore)
  }

  // Calculate leaderboard
  const leaderboard: LeaderboardEntry[] = allContributors.slice(0, 100).map((c, i) => ({
    rank: i + 1,
    contributor: c,
    thisMonthBadges: c.badges.filter(b => {
      const now = new Date()
      const badgeDate = new Date(b.earnedAt)
      return badgeDate.getMonth() === now.getMonth() && badgeDate.getFullYear() === now.getFullYear()
    }).length,
    thisMonthScore: c.badges.filter(b => {
      const now = new Date()
      const badgeDate = new Date(b.earnedAt)
      return badgeDate.getMonth() === now.getMonth() && badgeDate.getFullYear() === now.getFullYear()
    }).reduce((sum, b) => sum + b.points, 0),
    streak: calculateStreak(c),
  }))

  // Apply pagination
  const offset = query.offset || 0
  const limit = query.limit || 50
  const paginatedContributors = allContributors.slice(offset, offset + limit)

  // Calculate stats
  const stats = calculateStats(allContributors)

  return {
    contributors: paginatedContributors,
    total: allContributors.length,
    leaderboard,
    stats,
  }
}

/**
 * Get a single contributor by username
 */
export async function getContributor(username: string): Promise<Contributor | undefined> {
  const contributors = await getAllContributors()
  return contributors.find(c => c.username.toLowerCase() === username.toLowerCase())
}

/**
 * Get contributor detail page data
 */
export async function getContributorDetail(username: string): Promise<ContributorDetailResponse | undefined> {
  const contributor = await getContributor(username)
  if (!contributor) return undefined

  // Get recent activity for this contributor
  const recentActivity = activitiesCache.filter(a => a.actor === username).slice(0, 10)

  // Find comparable contributors (nearby rank)
  const allContributors = await getAllContributors()
  const comparable = allContributors
    .filter(c => Math.abs(c.rank - contributor.rank) <= 5 && c.id !== contributor.id)
    .slice(0, 6)

  return {
    contributor,
    recentActivity,
    comparableContributors: comparable,
  }
}

/**
 * Get community stats
 */
export function calculateStats(contributors: Contributor[]): CommunityStats {
  const totalScore = contributors.reduce((sum, c) => sum + c.totalScore, 0)
  const now = new Date()
  const activeThisMonth = contributors.filter(c =>
    c.badges.some(b => {
      const badgeDate = new Date(b.earnedAt)
      return badgeDate.getMonth() === now.getMonth() && badgeDate.getFullYear() === now.getFullYear()
    })
  ).length

  // Count unique platforms
  const platforms = new Set<string>()
  contributors.forEach(c => {
    c.badges.forEach(b => platforms.add(b.platform))
  })

  // Find top platform
  const platformCounts: Record<string, number> = {}
  contributors.forEach(c => {
    c.badges.forEach(b => {
      platformCounts[b.platform] = (platformCounts[b.platform] || 0) + 1
    })
  })
  const topPlatform = Object.entries(platformCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'github'

  return {
    totalContributors: contributors.length,
    totalBadges: contributors.reduce((sum, c) => sum + c.badgeCount, 0),
    totalScore,
    activeThisMonth,
    platformsRepresented: platforms.size,
    topPlatform,
    newestPioneer: contributors[contributors.length - 1],
  }
}

// ============================================================================
// Registry Integration
// ============================================================================

/**
 * Load the adapter registry
 * In production, this fetches from packages/adapters/registry.json or an API
 */
async function loadRegistry(): Promise<RegistryData> {
  try {
    // Try to fetch from the actual registry file
    const response = await fetch('/api/platforms/registry')
    if (!response.ok) throw new Error('Failed to load registry')

    const data = await response.json()
    return data
  } catch {
    // Fallback to mock data for development
    return getMockRegistry()
  }
}

/**
 * Build contributors from registry data
 */
function buildContributorsFromRegistry(registry: RegistryData): Contributor[] {
  const contributorMap = new Map<string, Contributor>()

  // Process each adapter
  registry.adapters.forEach(adapter => {
    const authors = adapter.authors || (adapter.author ? [adapter.author] : [])

    authors.forEach(authorUsername => {
      if (!authorUsername) return

      const existing = contributorMap.get(authorUsername)
      const badge = adapterToBadge(adapter, authorUsername)

      if (existing) {
        // Add badge to existing contributor
        existing.badges.push(badge)
        existing.totalScore += badge.points
        existing.badgeCount++
        updateTierCounts(existing)
        updateAchievements(existing)
      } else {
        // Create new contributor
        contributorMap.set(authorUsername, {
          id: authorUsername,
          username: authorUsername,
          githubUrl: `https://github.com/${authorUsername}`,
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${authorUsername}`,
          totalScore: badge.points,
          rank: 0,
          badges: [badge],
          badgeCount: 1,
          tierCounts: getInitialTierCounts(badge.tier),
          achievements: getInitialAchievements(badge),
          earlyAdopter: false,
          joinedAt: new Date(adapter.createdAt),
        })
      }
    })
  })

  return Array.from(contributorMap.values())
}

/**
 * Convert an adapter entry to a badge
 */
function adapterToBadge(adapter: AdapterEntry, authorUsername: string): Badge {
  const priority = PLATFORM_PRIORITY[adapter.platform] || 'P3'
  const tier: BadgeTier = priority === 'P0' ? 'diamond'
    : priority === 'P1' ? 'gold'
    : priority === 'P2' ? 'silver'
    : 'bronze'

  const basePoints = POINT_VALUES[priority] || POINT_VALUES.P3

  return {
    id: `${adapter.platform}-${authorUsername}`,
    platform: adapter.platform,
    platformName: adapter.platform.charAt(0).toUpperCase() + adapter.platform.slice(1),
    tier,
    title: PLATFORM_TITLES[adapter.platform] || `${adapter.platform} Builder`,
    points: basePoints,
    earnedAt: new Date(adapter.createdAt),
    prUrl: adapter.repository
      ? `${adapter.repository}/pull/${adapter.prNumber || ''}`
      : undefined,
    adapterVerified: adapter.status === 'stable',
  }
}

// ============================================================================
// Helper Functions
// ============================================================================

function getInitialTierCounts(tier: BadgeTier): TierCounts {
  return {
    diamond: tier === 'diamond' ? 1 : 0,
    gold: tier === 'gold' ? 1 : 0,
    silver: tier === 'silver' ? 1 : 0,
    bronze: tier === 'bronze' ? 1 : 0,
  }
}

function updateTierCounts(contributor: Contributor) {
  const counts: TierCounts = { diamond: 0, gold: 0, silver: 0, bronze: 0 }
  contributor.badges.forEach(badge => {
    counts[badge.tier]++
  })
  contributor.tierCounts = counts
}

function getInitialAchievements(badge: Badge) {
  return {
    dualPlatform: true, // First badge = dual platform
  }
}

function updateAchievements(contributor: Contributor) {
  const achievements = contributor.achievements

  // Badge count achievements
  if (contributor.badgeCount >= 2) {
    achievements.dualPlatform = true
  }
  if (contributor.badgeCount >= 3) {
    achievements.triPlatform = true
  }
  if (contributor.badgeCount >= 5) {
    achievements.polyglot = true
  }
  if (contributor.badgeCount >= 10) {
    achievements.megaglot = true
  }
  if (contributor.badgeCount >= 20) {
    achievements.ultraglot = true
  }
  if (contributor.badgeCount >= 50) {
    achievements.legend = true
  }

  // First builder check
  if (contributor.badges.some(b => b.firstBuilder)) {
    achievements.firstBuilder = true
  }

  // Sweep check (all badges in a tier)
  const hasAllDiamond = contributor.tierCounts.diamond >= getAllPlatformsForTier('P0').length
  const hasAllGold = contributor.tierCounts.gold >= getAllPlatformsForTier('P1').length
  if (hasAllDiamond || hasAllGold) {
    achievements.sweep = true
  }
}

function getAllPlatformsForTier(priority: 'P0' | 'P1' | 'P2' | 'P3'): string[] {
  return Object.entries(PLATFORM_PRIORITY)
    .filter(([, p]) => p === priority)
    .map(([platform]) => platform)
}

/**
 * Calculate contributor's current streak (consecutive weeks with badges)
 */
function calculateStreak(contributor: Contributor): number {
  const badges = [...contributor.badges].sort((a, b) => b.earnedAt.getTime() - a.earnedAt.getTime())
  if (badges.length === 0) return 0

  const now = new Date()
  let streak = 0
  let currentWeek = getWeekNumber(now)

  for (let i = 0; i < 52; i++) { // Check up to 52 weeks back
    const weekBadges = badges.filter(b => getWeekNumber(b.earnedAt) === currentWeek)
    if (weekBadges.length > 0) {
      streak++
      currentWeek--
    } else {
      break
    }
  }

  return streak
}

function getWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7)
}

// ============================================================================
// Mock Data (for development)
// ============================================================================

function getMockRegistry(): RegistryData {
  return {
    version: '1.0.0',
    lastUpdated: new Date().toISOString(),
    adapters: [
      {
        id: 'github',
        platform: 'github',
        name: 'GitHub',
        author: 'an0n',
        status: 'stable',
        repository: 'https://github.com/idiomark/idiomarkengine',
        createdAt: '2024-01-15T00:00:00Z',
      },
      {
        id: 'twitter',
        platform: 'twitter',
        name: 'Twitter',
        author: 'an0n',
        status: 'stable',
        createdAt: '2024-01-18T00:00:00Z',
      },
      {
        id: 'reddit',
        platform: 'reddit',
        name: 'Reddit',
        author: 'idiomark_builder',
        status: 'beta',
        createdAt: '2024-01-20T00:00:00Z',
      },
      {
        id: 'discord',
        platform: 'discord',
        name: 'Discord',
        author: 'code_warrior',
        status: 'stable',
        createdAt: '2024-02-01T00:00:00Z',
      },
      {
        id: 'youtube',
        platform: 'youtube',
        name: 'YouTube',
        author: 'adapter_king',
        status: 'beta',
        createdAt: '2024-02-10T00:00:00Z',
      },
    ],
  }
}

// ============================================================================
// Activity Feed (mock for now)
// ============================================================================

export function getRecentActivity(limit: number = 20): ActivityItem[] {
  // Return cached activity sorted by timestamp
  return activitiesCache
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
    .slice(0, limit)
}

/**
 * Record a badge earned event
 */
export function recordBadgeEarned(contributor: Contributor, badge: Badge): void {
  const activity: ActivityItem = {
    id: `badge-${badge.id}-${Date.now()}`,
    type: 'badge_earned',
    actor: contributor.username,
    actorAvatar: contributor.avatar,
    platform: badge.platform,
    badge,
    description: `earned ${badge.title} badge for ${badge.platformName}`,
    timestamp: new Date(),
  }

  activitiesCache.push(activity)

  // Keep cache size manageable
  if (activitiesCache.length > 1000) {
    activitiesCache = activitiesCache.slice(-500)
  }
}

// ============================================================================
// Revalidate cache
// ============================================================================

export function clearCache(): void {
  contributorsCache.clear()
  activitiesCache = []
  lastCacheUpdate = null
}

export function getLastCacheUpdate(): Date | null {
  return lastCacheUpdate
}
