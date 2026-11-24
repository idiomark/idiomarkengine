// ============================================================================
// Real Registry Data for Bounties/Hall of Fame
// ============================================================================
// Fetches from the actual adapter registry API
// No mock data - all data comes from registry.json

import {
  Bounty,
  Contributor,
  Claim,
  Submission,
  ActivityItem,
  BountyStats,
  LeaderboardEntry,
  MyBounties,
  PRIORITY_POINTS,
  PRIORITY_TO_TIER,
} from './bounty-types';
import type { BadgeTier } from './contributor-types';

// ============================================================================
// Registry Types
// ============================================================================

interface RegistryAdapter {
  name: string
  authentication: {
    type: string
  }
  platform: {
    name: string
    category: string
    website: string
  }
  category: string
  status: 'stable' | 'beta' | 'experimental'
  repository?: {
    url: string
  }
  readme: string
}

interface RegistryResponse {
  adapters: RegistryAdapter[]
  version: string
  lastUpdated: string
  statistics: {
    total_adapters: number
    stable_adapters: number
  }
}

// ============================================================================
// Priority/Tier Mappings based on platform category
// ============================================================================

const CATEGORY_PRIORITY: Record<string, 'P0' | 'P1' | 'P2' | 'P3'> = {
  // P0 - Diamond (Major platforms)
  'github': 'P0',
  'twitter': 'P0',
  'reddit': 'P0',
  'discord': 'P0',
  'youtube': 'P0',
  'linkedin': 'P0',
  'instagram': 'P0',
  'facebook': 'P0',

  // P1 - Gold (Important platforms)
  'medium': 'P1',
  'mastodon': 'P1',
  'bluesky': 'P1',
  'slack': 'P1',
  'telegram': 'P1',
  'twitch': 'P1',
  'gitlab': 'P1',
  'threads': 'P1',
  'tumblr': 'P1',
  'pinterest': 'P1',
  'spotify': 'P1',

  // P2 - Silver (Standard platforms)
  'stackexchange': 'P2',
  'vimeo': 'P2',
  'soundcloud': 'P2',
  'bitbucket': 'P2',
  'codeberg': 'P2',
  'strava': 'P1',
  'notion': 'P2',
  'devto': 'P2',
  'wordpress': 'P2',
  'substack': 'P2',
  'steam': 'P1',
  'xbox': 'P1',
  'minecraft': 'P2',
  'roblox': 'P2',
  'vrchat': 'P2',
  'fortnite': 'P2',

  // P3 - Bronze (Niche platforms)
  'signal': 'P3',
  'tiktok': 'P2',
  'whatsapp': 'P3',
  'gmail': 'P2',
  'outlook': 'P2',
  'behance': 'P3',
  'flickr': 'P3',
  'goodreads': 'P3',
  'letterboxd': 'P3',
  'yelp': 'P3',
  'tripadvisor': 'P3',
  'quora': 'P3',
  'askfm': 'P3',
  'hackernews': 'P2',
  'discourse': 'P2',
  'phpbb': 'P3',
  'xenforo': 'P3',
  'codewars': 'P2',
  'leetcode': 'P2',
  'epic-games': 'P2',
  'oura': 'P2',
  'whoop': 'P2',
  'fitbit': 'P2',
};

const PLATFORM_DIFFICULTY: Record<string, Bounty['difficulty']> = {
  'github': 'medium',
  'twitter': 'medium',
  'reddit': 'medium',
  'discord': 'medium',
  'youtube': 'easy',
  'linkedin': 'hard',
  'instagram': 'hard',
  'facebook': 'hard',
  'medium': 'easy',
  'mastodon': 'medium',
  'bluesky': 'medium',
  'slack': 'medium',
  'telegram': 'medium',
  'twitch': 'medium',
  'gitlab': 'medium',
  'threads': 'medium',
  'tumblr': 'easy',
  'pinterest': 'easy',
  'spotify': 'medium',
  'stackexchange': 'medium',
  'vimeo': 'easy',
  'soundcloud': 'easy',
  'bitbucket': 'medium',
  'codeberg': 'medium',
  'strava': 'medium',
  'notion': 'hard',
  'devto': 'easy',
  'wordpress': 'medium',
  'substack': 'easy',
  'steam': 'medium',
  'xbox': 'medium',
  'minecraft': 'easy',
  'roblox': 'easy',
  'vrchat': 'medium',
  'fortnite': 'easy',
  'signal': 'medium',
  'tiktok': 'hard',
  'whatsapp': 'medium',
  'gmail': 'medium',
  'outlook': 'medium',
  'behance': 'medium',
  'flickr': 'easy',
  'goodreads': 'easy',
  'letterboxd': 'easy',
  'yelp': 'medium',
  'tripadvisor': 'medium',
  'quora': 'medium',
  'askfm': 'medium',
  'hackernews': 'easy',
  'discourse': 'medium',
  'phpbb': 'easy',
  'xenforo': 'medium',
  'codewars': 'medium',
  'leetcode': 'medium',
  'epic-games': 'medium',
  'oura': 'medium',
  'whoop': 'medium',
  'fitbit': 'medium',
};

const AUTH_METHOD_LABELS: Record<string, string> = {
  'oauth2': 'OAuth 2.0',
  'bot_token': 'Bot Token',
  'api_key': 'API Key',
  'personal_token': 'Personal Token',
  'basic_auth': 'Basic Auth',
  'local-export': 'Local Export',
  'session_cookie': 'Session Cookie',
  'session_token': 'Session Token',
  'cookie': 'Cookie Auth',
  'auth_token': 'Auth Token',
  'log_file': 'Log File',
  'none': 'None',
};

// ============================================================================
// Data Fetching
// ============================================================================

let registryCache: RegistryResponse | null = null;
let cacheTimestamp: number | null = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

async function fetchRegistry(): Promise<RegistryResponse> {
  const now = Date.now();

  // Return cached data if fresh
  if (registryCache && cacheTimestamp && (now - cacheTimestamp) < CACHE_DURATION) {
    return registryCache;
  }

  try {
    const response = await fetch('/api/platforms/registry');
    if (!response.ok) {
      throw new Error('Failed to fetch registry');
    }
    const data = await response.json();

    registryCache = data;
    cacheTimestamp = now;
    return data;
  } catch (error) {
    console.error('Error fetching registry:', error);
    // Return empty state on error
    return {
      adapters: [],
      version: '1.0.0',
      lastUpdated: new Date().toISOString(),
      statistics: {
        total_adapters: 0,
        stable_adapters: 0,
      },
    };
  }
}

// ============================================================================
// Export Functions - Converting Registry Data to Bounty Format
// ============================================================================

export async function getAllBounties(): Promise<Bounty[]> {
  const registry = await fetchRegistry();

  // Convert registry adapters to bounty format
  return registry.adapters.map((adapter) => {
    const priority = CATEGORY_PRIORITY[adapter.name] || 'P3';
    const points = PRIORITY_POINTS[priority];
    const tier = PRIORITY_TO_TIER[priority];

    return {
      id: adapter.name,
      platform: adapter.name,
      displayName: adapter.platform?.name || adapter.name,
      category: adapter.category as Bounty['category'],
      priority,
      points,
      tier,
      status: 'completed', // All adapters in registry are completed
      difficulty: PLATFORM_DIFFICULTY[adapter.name] || 'medium',
      estimatedHours: Math.floor(points / 100),
      tags: [
        adapter.authentication?.type || 'N/A',
        adapter.platform?.category || 'general',
      ],
      description: `Extract personality data from ${adapter.platform?.name || adapter.name}.`,
      apiDocs: `https://docs.idiomark.org/adapters/${adapter.name}`,
      authMethod: AUTH_METHOD_LABELS[adapter.authentication?.type] || adapter.authentication?.type || 'N/A',
      dataTypes: [],
      createdAt: new Date(registry.lastUpdated),
      updatedAt: new Date(registry.lastUpdated),
      completedBy: '@idiomark-team',
      completedAt: new Date(registry.lastUpdated),
    } as Bounty;
  });
}

export async function getBountyStats(): Promise<BountyStats> {
  const registry = await fetchRegistry();

  const totalAdapters = registry.adapters.length;
  const totalPointsPool = registry.adapters.reduce((sum, adapter) => {
    const priority = CATEGORY_PRIORITY[adapter.name] || 'P3';
    return sum + PRIORITY_POINTS[priority];
  }, 0);

  // Calculate unique categories
  const categories = new Set(registry.adapters.map(a => a.category));

  return {
    totalPointsPool,
    pointsRemaining: 0, // All bounties completed
    activeBounties: 0, // No open bounties
    completedAdapters: totalAdapters,
    totalContributors: 1, // Currently @idiomark-team
    claimedBounties: 0,
    avgCompletionTime: 0,
  };
}

export function getAllCategories(): string[] {
  return [
    'social',
    'chat',
    'video',
    'blogging',
    'content',
    'forum',
    'development',
    'professional',
    'gaming',
    'fitness',
    'email',
    'health',
    'productivity',
  ];
}

export function getAllTags(): string[] {
  return [
    'oauth2',
    'rest-api',
    'graphql',
    'web-scraper',
    'python',
    'typescript',
    'rate-limiting',
    'testing',
    'bot-token',
    'api-key',
  ];
}

export async function getBountyById(id: string): Promise<Bounty | undefined> {
  const bounties = await getAllBounties();
  return bounties.find(b => b.id === id);
}

export function getMyBounties(): MyBounties {
  return {
    claimed: [],
    submitted: [],
    completed: [],
    totalPoints: 0,
  };
}

// ============================================================================
// Activity Feed (Real data from contributor system)
// ============================================================================

export async function getActivityFeed(): Promise<ActivityItem[]> {
  // This should use the contributor activity system
  // For now, return empty since all adapters are team-built
  return [];
}

// ============================================================================
// Stats for Frontend (Backwards compatibility)
// ============================================================================

export const mockBounties: Bounty[] = []; // No mock data

export const mockStats: BountyStats = {
  totalPointsPool: 0,
  pointsRemaining: 0,
  activeBounties: 0,
  completedAdapters: 60, // From registry
  totalContributors: 1,
  claimedBounties: 0,
  avgCompletionTime: 0,
};

export const mockContributors: Contributor[] = [];

export const mockLeaderboard: LeaderboardEntry[] = [];

export const mockActivity: ActivityItem[] = [];

export const mockMyBounties: MyBounties = {
  claimed: [],
  submitted: [],
  completed: [],
  totalPoints: 0,
};
