// ============================================================================
// Marketplace Data Layer
// ============================================================================
// Connects marketplace with contributor system for badge-gated access

import type {
  PersonalityListing,
  MarketplaceStats,
  MarketplaceTier,
  MarketplacePermissions,
  TrendingPersonality,
  Bid,
  Transaction,
  PersonalitySource,
  Rarity,
} from './marketplace-types';
import { MARKETPLACE_TIERS } from './marketplace-types';
import type { Contributor } from './contributor-types';

// ============================================================================
// Determine Marketplace Tier from Contributor
// ============================================================================

export function getMarketplaceTier(contributor: Contributor): MarketplaceTier {
  const { totalScore, earlyAdopter, achievements } = contributor;

  // Early adopters get legendary tier permanently (Zuck move: create FOMO)
  if (earlyAdopter || achievements?.earlyAdopter) {
    return 'legendary';
  }

  // Diamond tier: 10,000+ points OR 5+ diamond badges
  if (totalScore >= 10000 || contributor.badges.filter(b => b.tier === 'diamond').length >= 5) {
    return 'diamond';
  }

  // Gold tier: 3,000+ points OR 3+ gold badges
  if (totalScore >= 3000 || contributor.badges.filter(b => b.tier === 'gold').length >= 3) {
    return 'gold';
  }

  // Silver tier: 1,000+ points OR 2+ silver badges
  if (totalScore >= 1000 || contributor.badges.filter(b => b.tier === 'silver').length >= 2) {
    return 'silver';
  }

  // Bronze tier: 250+ points (1 bronze badge)
  return 'bronze';
}

export function getMarketplacePermissions(contributor: Contributor): MarketplacePermissions {
  const tier = getMarketplaceTier(contributor);
  const perms = MARKETPLACE_TIERS[tier];

  // Early adopters get legendary perks
  if (contributor.earlyAdopter || contributor.achievements?.earlyAdopter) {
    return {
      ...perms,
      tier: 'legendary',
      listingFeePercent: 0,
      maxListings: -1,
      maxBidAmount: -1,
      totalBidLimit: -1,
      reducedFees: true,
    };
  }

  return perms;
}

// ============================================================================
// Calculate Rarity from Data Quality
// ============================================================================

export function calculateRarity(
  sources: PersonalitySource[],
  dataPoints: number,
  verificationScore?: number
): Rarity {
  let score = 0;

  // Number of sources (more sources = rarer)
  if (sources.length >= 5) score += 3;
  else if (sources.length >= 3) score += 2;
  else if (sources.length >= 2) score += 1;

  // Data points
  if (dataPoints >= 10000) score += 3;
  else if (dataPoints >= 5000) score += 2;
  else if (dataPoints >= 1000) score += 1;

  // Verification score
  if (verificationScore && verificationScore >= 90) score += 2;
  else if (verificationScore && verificationScore >= 75) score += 1;

  // Platform diversity (different categories)
  const categories = new Set(sources.map(s => {
    // Simple category mapping (could be enhanced)
    const socialPlatforms = ['twitter', 'reddit', 'facebook', 'instagram', 'linkedin'];
    const devPlatforms = ['github', 'gitlab', 'bitbucket', 'stackexchange'];
    const mediaPlatforms = ['youtube', 'vimeo', 'soundcloud', 'spotify'];

    if (socialPlatforms.includes(s.platform)) return 'social';
    if (devPlatforms.includes(s.platform)) return 'dev';
    if (mediaPlatforms.includes(s.platform)) return 'media';
    return 'other';
  }));

  if (categories.size >= 3) score += 2;
  else if (categories.size >= 2) score += 1;

  // Determine rarity from score
  if (score >= 10) return 'mythic';
  if (score >= 8) return 'legendary';
  if (score >= 5) return 'epic';
  if (score >= 3) return 'rare';
  return 'common';
}

// ============================================================================
// Marketplace API Functions
// ============================================================================

const API_BASE = '/api/marketplace';

// Helper to transform raw JSON to PersonalityListing with proper Date objects
function transformListing(listing: Record<string, unknown>): PersonalityListing {
  const rawListing = listing as unknown as PersonalityListing;
  return {
    ...rawListing,
    freshness: new Date(listing.freshness as string),
    listedAt: new Date(listing.listedAt as string),
    expiresAt: listing.expiresAt ? new Date(listing.expiresAt as string) : undefined,
    sources: (listing.sources as unknown[])?.map((s) => {
      const source = s as Record<string, unknown>;
      return {
        ...(source as unknown as PersonalitySource),
        lastSync: new Date(source.lastSync as string)
      };
    }) as PersonalitySource[]
  };
}

// Get marketplace stats
export async function getMarketplaceStats(): Promise<MarketplaceStats> {
  try {
    const response = await fetch(`${API_BASE}/stats`);
    if (!response.ok) {
      console.warn('Marketplace stats API failed, using mock data');
      return mockMarketplaceStats;
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching marketplace stats, using mock data:', error);
    return mockMarketplaceStats;
  }
}

// Get all listings with filters
export async function getListings(filters?: {
  category?: string;
  rarity?: Rarity;
  minPrice?: number;
  maxPrice?: number;
  seller?: string;
  search?: string;
  sort?: 'recent' | 'price_asc' | 'price_desc' | 'popular';
  limit?: number;
}): Promise<PersonalityListing[]> {
  try {
    const params = new URLSearchParams();
    if (filters?.category) params.set('category', filters.category);
    if (filters?.rarity) params.set('rarity', filters.rarity);
    if (filters?.minPrice) params.set('minPrice', filters.minPrice.toString());
    if (filters?.maxPrice) params.set('maxPrice', filters.maxPrice.toString());
    if (filters?.seller) params.set('seller', filters.seller);
    if (filters?.search) params.set('search', filters.search);
    if (filters?.sort) params.set('sort', filters.sort);
    if (filters?.limit) params.set('limit', filters.limit.toString());

    const response = await fetch(`${API_BASE}/listings?${params}`);
    if (!response.ok) {
      console.warn('Marketplace listings API failed, using mock data');
      return mockListings;
    }
    const data = await response.json();
    return Array.isArray(data) ? data.map(transformListing) : [];
  } catch (error) {
    console.error('Error fetching listings, using mock data:', error);
    return mockListings;
  }
}

// Get single listing
export async function getListing(id: string): Promise<PersonalityListing | null> {
  try {
    const response = await fetch(`${API_BASE}/listings/${id}`);
    if (!response.ok) return null;
    const data = await response.json();
    return transformListing(data);
  } catch (error) {
    console.error('Error fetching listing:', error);
    return null;
  }
}

// Get trending personalities
export async function getTrendingPersonalities(): Promise<TrendingPersonality[]> {
  try {
    const response = await fetch(`${API_BASE}/trending`);
    if (!response.ok) throw new Error('Failed to fetch trending');
    return await response.json();
  } catch (error) {
    console.error('Error fetching trending:', error);
    return [];
  }
}

// Place a bid
export async function placeBid(
  listingId: string,
  amount: number,
  autoBid = false,
  maxAmount?: number
): Promise<Bid | null> {
  try {
    const response = await fetch(`${API_BASE}/bids`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ listingId, amount, autoBid, maxAmount }),
    });
    if (!response.ok) throw new Error('Failed to place bid');
    return await response.json();
  } catch (error) {
    console.error('Error placing bid:', error);
    return null;
  }
}

// Create a listing (badge-gated)
export async function createListing(
  personalityId: string,
  personalityName: string,
  format: string,
  version: string,
  sources: PersonalitySource[],
  dataPoints: number,
  basePrice: number,
  type: 'fixed' | 'auction',
  buyoutPrice?: number,
  expiresAt?: Date
): Promise<PersonalityListing | null> {
  try {
    const response = await fetch(`${API_BASE}/listings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        personalityId,
        personalityName,
        format,
        version,
        sources,
        dataPoints,
        basePrice,
        type,
        buyoutPrice,
        expiresAt,
      }),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create listing');
    }
    return await response.json();
  } catch (error) {
    console.error('Error creating listing:', error);
    return null;
  }
}

// Buy now (fixed price)
export async function buyNow(listingId: string): Promise<Transaction | null> {
  try {
    const response = await fetch(`${API_BASE}/buy`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ listingId }),
    });
    if (!response.ok) throw new Error('Failed to buy');
    return await response.json();
  } catch (error) {
    console.error('Error buying:', error);
    return null;
  }
}

// Get user's transactions
export async function getUserTransactions(userId: string): Promise<Transaction[]> {
  try {
    const response = await fetch(`${API_BASE}/transactions/${userId}`);
    if (!response.ok) throw new Error('Failed to fetch transactions');
    return await response.json();
  } catch (error) {
    console.error('Error fetching transactions:', error);
    return [];
  }
}

// Get user's active bids
export async function getUserBids(userId: string): Promise<Bid[]> {
  try {
    const response = await fetch(`${API_BASE}/bids/${userId}`);
    if (!response.ok) throw new Error('Failed to fetch bids');
    return await response.json();
  } catch (error) {
    console.error('Error fetching bids:', error);
    return [];
  }
}

// ============================================================================
// Mock Data for Development
// ============================================================================

export const mockMarketplaceStats: MarketplaceStats = {
  totalVolume: 487500,
  totalProfiles: 24,
  totalTransactions: 156,
  avgPrice: 5.21,
  topCategories: ['Dev', 'Social', 'Media', 'Gaming'],
  activeTraders: 142,
  premiumListings: 8,
  activeAuctions: 5,
};

export const mockTrendingPersonalities: TrendingPersonality[] = [
  {
    personalityId: 'gaming-001',
    name: 'Esports Champion',
    views: 3421,
    bids: 67,
    priceChange: 22.4,
    rank: 1,
  },
  {
    personalityId: 'media-001',
    name: 'Tech Podcast Host',
    views: 2876,
    bids: 52,
    priceChange: 18.7,
    rank: 2,
  },
  {
    personalityId: 'social-001',
    name: 'Community Builder',
    views: 2341,
    bids: 47,
    priceChange: 15.3,
    rank: 3,
  },
  {
    personalityId: 'finance-001',
    name: 'DeFi Analyst',
    views: 1876,
    bids: 31,
    priceChange: 12.1,
    rank: 4,
  },
  {
    personalityId: 'dev-001',
    name: 'Full-Stack Developer',
    views: 1247,
    bids: 23,
    priceChange: 8.9,
    rank: 5,
  },
];

export const mockListings: PersonalityListing[] = [
  // ============================================================================
  // Dev Category
  // ============================================================================
  {
    id: 'lst-001',
    seller: 'octocat',
    sellerId: 'gh-001',
    personalityId: 'dev-001',
    personalityName: 'Full-Stack Developer',
    format: 'idiomark',
    version: '2.0',
    sources: [
      { platform: 'GitHub', username: 'octocat', weight: 0.5, lastSync: new Date('2024-01-15') },
      { platform: 'StackOverflow', username: 'octocat', weight: 0.3, lastSync: new Date('2024-01-15') },
      { platform: 'LinkedIn', username: 'octocat', weight: 0.2, lastSync: new Date('2024-01-15') },
    ],
    dataPoints: 15420,
    freshness: new Date('2024-01-15'),
    basePrice: 750,
    currentBid: 920,
    buyoutPrice: 1200,
    rarity: 'legendary',
    type: 'auction',
    status: 'active',
    listedAt: new Date('2024-01-10'),
    expiresAt: new Date(Date.now() + 36 * 60 * 60 * 1000), // 36 hours from now
    views: 1247,
    likes: 89,
    bidCount: 23,
    verified: true,
    verificationScore: 94,
  },
  {
    id: 'lst-002',
    seller: 'rustacean',
    sellerId: 'gh-002',
    personalityId: 'dev-002',
    personalityName: 'Rust Systems Engineer',
    format: 'idiomark',
    version: '2.0',
    sources: [
      { platform: 'GitHub', username: 'rustacean', weight: 0.6, lastSync: new Date('2024-01-14') },
      { platform: 'Reddit', username: 'rustacean', weight: 0.4, lastSync: new Date('2024-01-14') },
    ],
    dataPoints: 12300,
    freshness: new Date('2024-01-14'),
    basePrice: 680,
    type: 'fixed',
    status: 'active',
    listedAt: new Date('2024-01-12'),
    views: 892,
    likes: 67,
    bidCount: 0,
    verified: true,
    verificationScore: 87,
    rarity: 'epic',
  },
  {
    id: 'lst-003',
    seller: 'mlhacker',
    sellerId: 'gh-003',
    personalityId: 'dev-003',
    personalityName: 'ML Research Engineer',
    format: 'idiomark',
    version: 'latest',
    sources: [
      { platform: 'GitHub', username: 'mlhacker', weight: 0.4, lastSync: new Date('2024-01-13') },
      { platform: 'Twitter', username: 'mlhacker', weight: 0.3, lastSync: new Date('2024-01-13') },
      { platform: 'ArXiv', username: 'mlhacker', weight: 0.3, lastSync: new Date('2024-01-13') },
    ],
    dataPoints: 8900,
    freshness: new Date('2024-01-13'),
    basePrice: 420,
    type: 'fixed',
    status: 'active',
    listedAt: new Date('2024-01-11'),
    views: 534,
    likes: 42,
    bidCount: 0,
    verified: false,
    verificationScore: 72,
    rarity: 'rare',
  },
  {
    id: 'lst-004',
    seller: 'frontendninja',
    sellerId: 'gh-004',
    personalityId: 'dev-004',
    personalityName: 'React UI Specialist',
    format: 'idiomark',
    version: '2.0',
    sources: [
      { platform: 'GitHub', username: 'frontendninja', weight: 0.5, lastSync: new Date('2024-01-16') },
      { platform: 'CodePen', username: 'frontendninja', weight: 0.3, lastSync: new Date('2024-01-16') },
      { platform: 'Dribbble', username: 'frontendninja', weight: 0.2, lastSync: new Date('2024-01-16') },
    ],
    dataPoints: 6700,
    freshness: new Date('2024-01-16'),
    basePrice: 280,
    type: 'fixed',
    status: 'active',
    listedAt: new Date('2024-01-14'),
    views: 321,
    likes: 28,
    bidCount: 0,
    verified: true,
    verificationScore: 81,
    rarity: 'common',
  },

  // ============================================================================
  // Social Category
  // ============================================================================
  {
    id: 'lst-005',
    seller: 'socialguru',
    sellerId: 'gh-005',
    personalityId: 'social-001',
    personalityName: 'Community Builder',
    format: 'idiomark',
    version: '2.0',
    sources: [
      { platform: 'Twitter', username: 'socialguru', weight: 0.4, lastSync: new Date('2024-01-15') },
      { platform: 'Discord', username: 'socialguru', weight: 0.3, lastSync: new Date('2024-01-15') },
      { platform: 'LinkedIn', username: 'socialguru', weight: 0.3, lastSync: new Date('2024-01-15') },
    ],
    dataPoints: 18500,
    freshness: new Date('2024-01-15'),
    basePrice: 850,
    currentBid: 1100,
    buyoutPrice: 1500,
    rarity: 'mythic',
    type: 'auction',
    status: 'active',
    listedAt: new Date('2024-01-09'),
    expiresAt: new Date(Date.now() + 18 * 60 * 60 * 1000), // 18 hours from now
    views: 2341,
    likes: 189,
    bidCount: 47,
    verified: true,
    verificationScore: 98,
  },
  {
    id: 'lst-006',
    seller: 'influencer_x',
    sellerId: 'gh-006',
    personalityId: 'social-002',
    personalityName: 'Tech Influencer',
    format: 'idiomark',
    version: '1.0',
    sources: [
      { platform: 'Twitter', username: 'influencer_x', weight: 0.7, lastSync: new Date('2024-01-14') },
      { platform: 'Instagram', username: 'influencer_x', weight: 0.3, lastSync: new Date('2024-01-14') },
    ],
    dataPoints: 22100,
    freshness: new Date('2024-01-14'),
    basePrice: 620,
    type: 'fixed',
    status: 'active',
    listedAt: new Date('2024-01-10'),
    views: 1567,
    likes: 134,
    bidCount: 0,
    verified: true,
    verificationScore: 91,
    rarity: 'epic',
  },
  {
    id: 'lst-007',
    seller: 'threadwriter',
    sellerId: 'gh-007',
    personalityId: 'social-003',
    personalityName: 'Viral Thread Writer',
    format: 'json',
    version: 'latest',
    sources: [
      { platform: 'Twitter', username: 'threadwriter', weight: 0.8, lastSync: new Date('2024-01-15') },
      { platform: 'Medium', username: 'threadwriter', weight: 0.2, lastSync: new Date('2024-01-15') },
    ],
    dataPoints: 7800,
    freshness: new Date('2024-01-15'),
    basePrice: 340,
    type: 'fixed',
    status: 'active',
    listedAt: new Date('2024-01-13'),
    views: 654,
    likes: 51,
    bidCount: 0,
    verified: false,
    verificationScore: 68,
    rarity: 'rare',
  },

  // ============================================================================
  // Finance Category
  // ============================================================================
  {
    id: 'lst-008',
    seller: 'cryptowhale',
    sellerId: 'gh-008',
    personalityId: 'finance-001',
    personalityName: 'DeFi Analyst',
    format: 'idiomark',
    version: '2.0',
    sources: [
      { platform: 'Twitter', username: 'cryptowhale', weight: 0.4, lastSync: new Date('2024-01-15') },
      { platform: 'Discord', username: 'cryptowhale', weight: 0.3, lastSync: new Date('2024-01-15') },
      { platform: 'GitHub', username: 'cryptowhale', weight: 0.3, lastSync: new Date('2024-01-15') },
    ],
    dataPoints: 14200,
    freshness: new Date('2024-01-15'),
    basePrice: 920,
    currentBid: 1150,
    buyoutPrice: 1800,
    rarity: 'legendary',
    type: 'auction',
    status: 'active',
    listedAt: new Date('2024-01-08'),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
    views: 1876,
    likes: 143,
    bidCount: 31,
    verified: true,
    verificationScore: 96,
  },
  {
    id: 'lst-009',
    seller: 'quanttrader',
    sellerId: 'gh-009',
    personalityId: 'finance-002',
    personalityName: 'Quant Trading Bot',
    format: 'binary',
    version: 'latest',
    sources: [
      { platform: 'GitHub', username: 'quanttrader', weight: 0.6, lastSync: new Date('2024-01-14') },
      { platform: 'Reddit', username: 'quanttrader', weight: 0.4, lastSync: new Date('2024-01-14') },
    ],
    dataPoints: 9800,
    freshness: new Date('2024-01-14'),
    basePrice: 580,
    type: 'fixed',
    status: 'active',
    listedAt: new Date('2024-01-11'),
    views: 723,
    likes: 58,
    bidCount: 0,
    verified: true,
    verificationScore: 84,
    rarity: 'epic',
  },
  {
    id: 'lst-010',
    seller: 'tradfi_expert',
    sellerId: 'gh-010',
    personalityId: 'finance-003',
    personalityName: 'Traditional Finance Analyst',
    format: 'idiomark',
    version: '1.0',
    sources: [
      { platform: 'LinkedIn', username: 'tradfi_expert', weight: 0.5, lastSync: new Date('2024-01-13') },
      { platform: 'Twitter', username: 'tradfi_expert', weight: 0.5, lastSync: new Date('2024-01-13') },
    ],
    dataPoints: 5400,
    freshness: new Date('2024-01-13'),
    basePrice: 290,
    type: 'fixed',
    status: 'active',
    listedAt: new Date('2024-01-12'),
    views: 412,
    likes: 34,
    bidCount: 0,
    verified: false,
    verificationScore: 71,
    rarity: 'common',
  },

  // ============================================================================
  // Design Category
  // ============================================================================
  {
    id: 'lst-011',
    seller: 'uxmaster',
    sellerId: 'gh-011',
    personalityId: 'design-001',
    personalityName: 'Senior UX Designer',
    format: 'idiomark',
    version: '2.0',
    sources: [
      { platform: 'Figma', username: 'uxmaster', weight: 0.4, lastSync: new Date('2024-01-15') },
      { platform: 'Dribbble', username: 'uxmaster', weight: 0.3, lastSync: new Date('2024-01-15') },
      { platform: 'Behance', username: 'uxmaster', weight: 0.3, lastSync: new Date('2024-01-15') },
    ],
    dataPoints: 11200,
    freshness: new Date('2024-01-15'),
    basePrice: 720,
    currentBid: 680,
    buyoutPrice: 950,
    rarity: 'legendary',
    type: 'auction',
    status: 'active',
    listedAt: new Date('2024-01-10'),
    expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000), // 48 hours from now
    views: 1432,
    likes: 112,
    bidCount: 19,
    verified: true,
    verificationScore: 93,
  },
  {
    id: 'lst-012',
    seller: 'brandartist',
    sellerId: 'gh-012',
    personalityId: 'design-002',
    personalityName: 'Brand Identity Designer',
    format: 'idiomark',
    version: 'latest',
    sources: [
      { platform: 'Behance', username: 'brandartist', weight: 0.5, lastSync: new Date('2024-01-14') },
      { platform: 'Instagram', username: 'brandartist', weight: 0.3, lastSync: new Date('2024-01-14') },
      { platform: 'Dribbble', username: 'brandartist', weight: 0.2, lastSync: new Date('2024-01-14') },
    ],
    dataPoints: 8600,
    freshness: new Date('2024-01-14'),
    basePrice: 450,
    type: 'fixed',
    status: 'active',
    listedAt: new Date('2024-01-11'),
    views: 567,
    likes: 47,
    bidCount: 0,
    verified: true,
    verificationScore: 86,
    rarity: 'epic',
  },
  {
    id: 'lst-013',
    seller: 'motionmaker',
    sellerId: 'gh-013',
    personalityId: 'design-003',
    personalityName: 'Motion Graphics Creator',
    format: 'json',
    version: '1.0',
    sources: [
      { platform: 'AfterEffects', username: 'motionmaker', weight: 0.6, lastSync: new Date('2024-01-13') },
      { platform: 'Vimeo', username: 'motionmaker', weight: 0.4, lastSync: new Date('2024-01-13') },
    ],
    dataPoints: 6100,
    freshness: new Date('2024-01-13'),
    basePrice: 320,
    type: 'fixed',
    status: 'active',
    listedAt: new Date('2024-01-12'),
    views: 389,
    likes: 31,
    bidCount: 0,
    verified: false,
    verificationScore: 74,
    rarity: 'rare',
  },
  {
    id: 'lst-014',
    seller: '3dartist_jane',
    sellerId: 'gh-014',
    personalityId: 'design-004',
    personalityName: '3D Environment Artist',
    format: 'idiomark',
    version: '2.0',
    sources: [
      { platform: 'ArtStation', username: '3dartist_jane', weight: 0.5, lastSync: new Date('2024-01-15') },
      { platform: 'Sketchfab', username: '3dartist_jane', weight: 0.3, lastSync: new Date('2024-01-15') },
      { platform: 'Blender', username: '3dartist_jane', weight: 0.2, lastSync: new Date('2024-01-15') },
    ],
    dataPoints: 7800,
    freshness: new Date('2024-01-15'),
    basePrice: 380,
    type: 'fixed',
    status: 'active',
    listedAt: new Date('2024-01-13'),
    views: 445,
    likes: 38,
    bidCount: 0,
    verified: true,
    verificationScore: 79,
    rarity: 'rare',
  },

  // ============================================================================
  // Media Category
  // ============================================================================
  {
    id: 'lst-015',
    seller: 'podcastpro',
    sellerId: 'gh-015',
    personalityId: 'media-001',
    personalityName: 'Tech Podcast Host',
    format: 'idiomark',
    version: '2.0',
    sources: [
      { platform: 'Spotify', username: 'podcastpro', weight: 0.4, lastSync: new Date('2024-01-15') },
      { platform: 'YouTube', username: 'podcastpro', weight: 0.3, lastSync: new Date('2024-01-15') },
      { platform: 'Twitter', username: 'podcastpro', weight: 0.3, lastSync: new Date('2024-01-15') },
    ],
    dataPoints: 19800,
    freshness: new Date('2024-01-15'),
    basePrice: 880,
    currentBid: 1050,
    buyoutPrice: 1400,
    rarity: 'mythic',
    type: 'auction',
    status: 'active',
    listedAt: new Date('2024-01-07'),
    expiresAt: new Date(Date.now() + 12 * 60 * 60 * 1000), // 12 hours from now
    views: 2876,
    likes: 234,
    bidCount: 52,
    verified: true,
    verificationScore: 97,
  },
  {
    id: 'lst-016',
    seller: 'youtuber_tech',
    sellerId: 'gh-016',
    personalityId: 'media-002',
    personalityName: 'YouTube Tech Reviewer',
    format: 'idiomark',
    version: 'latest',
    sources: [
      { platform: 'YouTube', username: 'youtuber_tech', weight: 0.7, lastSync: new Date('2024-01-14') },
      { platform: 'Twitter', username: 'youtuber_tech', weight: 0.3, lastSync: new Date('2024-01-14') },
    ],
    dataPoints: 24300,
    freshness: new Date('2024-01-14'),
    basePrice: 750,
    type: 'fixed',
    status: 'active',
    listedAt: new Date('2024-01-09'),
    views: 1823,
    likes: 156,
    bidCount: 0,
    verified: true,
    verificationScore: 92,
    rarity: 'epic',
  },
  {
    id: 'lst-017',
    seller: 'streamerz',
    sellerId: 'gh-017',
    personalityId: 'media-003',
    personalityName: 'Live Stream Producer',
    format: 'json',
    version: '1.0',
    sources: [
      { platform: 'Twitch', username: 'streamerz', weight: 0.6, lastSync: new Date('2024-01-13') },
      { platform: 'Discord', username: 'streamerz', weight: 0.4, lastSync: new Date('2024-01-13') },
    ],
    dataPoints: 11200,
    freshness: new Date('2024-01-13'),
    basePrice: 410,
    type: 'fixed',
    status: 'active',
    listedAt: new Date('2024-01-11'),
    views: 623,
    likes: 49,
    bidCount: 0,
    verified: false,
    verificationScore: 76,
    rarity: 'rare',
  },
  {
    id: 'lst-018',
    seller: 'musicalcoder',
    sellerId: 'gh-018',
    personalityId: 'media-004',
    personalityName: 'Music Producer AI',
    format: 'binary',
    version: 'latest',
    sources: [
      { platform: 'Spotify', username: 'musicalcoder', weight: 0.5, lastSync: new Date('2024-01-14') },
      { platform: 'SoundCloud', username: 'musicalcoder', weight: 0.3, lastSync: new Date('2024-01-14') },
      { platform: 'GitHub', username: 'musicalcoder', weight: 0.2, lastSync: new Date('2024-01-14') },
    ],
    dataPoints: 9400,
    freshness: new Date('2024-01-14'),
    basePrice: 350,
    type: 'fixed',
    status: 'active',
    listedAt: new Date('2024-01-12'),
    views: 487,
    likes: 41,
    bidCount: 0,
    verified: true,
    verificationScore: 82,
    rarity: 'rare',
  },

  // ============================================================================
  // Gaming Category
  // ============================================================================
  {
    id: 'lst-019',
    seller: 'pro_gamer_x',
    sellerId: 'gh-019',
    personalityId: 'gaming-001',
    personalityName: 'Esports Champion',
    format: 'idiomark',
    version: '2.0',
    sources: [
      { platform: 'Twitch', username: 'pro_gamer_x', weight: 0.4, lastSync: new Date('2024-01-15') },
      { platform: 'Discord', username: 'pro_gamer_x', weight: 0.3, lastSync: new Date('2024-01-15') },
      { platform: 'YouTube', username: 'pro_gamer_x', weight: 0.3, lastSync: new Date('2024-01-15') },
    ],
    dataPoints: 16500,
    freshness: new Date('2024-01-15'),
    basePrice: 920,
    currentBid: 1080,
    buyoutPrice: 1600,
    rarity: 'mythic',
    type: 'auction',
    status: 'active',
    listedAt: new Date('2024-01-08'),
    expiresAt: new Date(Date.now() + 6 * 60 * 60 * 1000), // 6 hours from now
    views: 3421,
    likes: 287,
    bidCount: 67,
    verified: true,
    verificationScore: 99,
  },
  {
    id: 'lst-020',
    seller: 'speedrunner99',
    sellerId: 'gh-020',
    personalityId: 'gaming-002',
    personalityName: 'Speedrun Strategist',
    format: 'idiomark',
    version: 'latest',
    sources: [
      { platform: 'Twitch', username: 'speedrunner99', weight: 0.5, lastSync: new Date('2024-01-14') },
      { platform: 'YouTube', username: 'speedrunner99', weight: 0.3, lastSync: new Date('2024-01-14') },
      { platform: 'Speedrun.com', username: 'speedrunner99', weight: 0.2, lastSync: new Date('2024-01-14') },
    ],
    dataPoints: 8700,
    freshness: new Date('2024-01-14'),
    basePrice: 520,
    type: 'fixed',
    status: 'active',
    listedAt: new Date('2024-01-10'),
    views: 912,
    likes: 78,
    bidCount: 0,
    verified: true,
    verificationScore: 88,
    rarity: 'epic',
  },
  {
    id: 'lst-021',
    seller: 'gamedev_mike',
    sellerId: 'gh-021',
    personalityId: 'gaming-003',
    personalityName: 'Indie Game Developer',
    format: 'idiomark',
    version: '2.0',
    sources: [
      { platform: 'GitHub', username: 'gamedev_mike', weight: 0.5, lastSync: new Date('2024-01-13') },
      { platform: 'Steam', username: 'gamedev_mike', weight: 0.3, lastSync: new Date('2024-01-13') },
      { platform: 'Itch.io', username: 'gamedev_mike', weight: 0.2, lastSync: new Date('2024-01-13') },
    ],
    dataPoints: 7200,
    freshness: new Date('2024-01-13'),
    basePrice: 380,
    type: 'fixed',
    status: 'active',
    listedAt: new Date('2024-01-11'),
    views: 534,
    likes: 43,
    bidCount: 0,
    verified: false,
    verificationScore: 75,
    rarity: 'rare',
  },
  {
    id: 'lst-022',
    seller: 'rpgmaster',
    sellerId: 'gh-022',
    personalityId: 'gaming-004',
    personalityName: 'RPG World Builder',
    format: 'json',
    version: '1.0',
    sources: [
      { platform: 'Discord', username: 'rpgmaster', weight: 0.5, lastSync: new Date('2024-01-12') },
      { platform: 'Reddit', username: 'rpgmaster', weight: 0.5, lastSync: new Date('2024-01-12') },
    ],
    dataPoints: 5800,
    freshness: new Date('2024-01-12'),
    basePrice: 260,
    type: 'fixed',
    status: 'active',
    listedAt: new Date('2024-01-13'),
    views: 378,
    likes: 29,
    bidCount: 0,
    verified: false,
    verificationScore: 69,
    rarity: 'common',
  },

  // ============================================================================
  // More Common Listings (Entry Level)
  // ============================================================================
  {
    id: 'lst-023',
    seller: 'newbie_coder',
    sellerId: 'gh-023',
    personalityId: 'dev-005',
    personalityName: 'Junior Developer',
    format: 'idiomark',
    version: '1.0',
    sources: [
      { platform: 'GitHub', username: 'newbie_coder', weight: 0.7, lastSync: new Date('2024-01-14') },
      { platform: 'StackOverflow', username: 'newbie_coder', weight: 0.3, lastSync: new Date('2024-01-14') },
    ],
    dataPoints: 2800,
    freshness: new Date('2024-01-14'),
    basePrice: 120,
    type: 'fixed',
    status: 'active',
    listedAt: new Date('2024-01-15'),
    views: 156,
    likes: 12,
    bidCount: 0,
    verified: false,
    verificationScore: 54,
    rarity: 'common',
  },
  {
    id: 'lst-024',
    seller: 'casual_social',
    sellerId: 'gh-024',
    personalityId: 'social-004',
    personalityName: 'Casual Networker',
    format: 'json',
    version: '1.0',
    sources: [
      { platform: 'LinkedIn', username: 'casual_social', weight: 0.6, lastSync: new Date('2024-01-13') },
      { platform: 'Twitter', username: 'casual_social', weight: 0.4, lastSync: new Date('2024-01-13') },
    ],
    dataPoints: 3100,
    freshness: new Date('2024-01-13'),
    basePrice: 150,
    type: 'fixed',
    status: 'active',
    listedAt: new Date('2024-01-14'),
    views: 203,
    likes: 17,
    bidCount: 0,
    verified: false,
    verificationScore: 58,
    rarity: 'common',
  },
];

// ============================================================================
// Helper: Check if user can perform marketplace action
// ============================================================================

export function canCreateListing(contributor: Contributor, currentListings: number): {
  can: boolean;
  reason?: string;
} {
  const perms = getMarketplacePermissions(contributor);

  if (perms.maxListings !== -1 && currentListings >= perms.maxListings) {
    return {
      can: false,
      reason: `Listing limit reached (${currentListings}/${perms.maxListings}). Upgrade your tier to list more.`,
    };
  }

  return { can: true };
}

export function canPlaceBid(
  contributor: Contributor,
  amount: number,
  currentBidsTotal: number
): { can: boolean; reason?: string } {
  const perms = getMarketplacePermissions(contributor);

  if (perms.maxBidAmount !== -1 && amount > perms.maxBidAmount) {
    return {
      can: false,
      reason: `Bid exceeds maximum (${perms.maxBidAmount} Idiomark). Upgrade your tier to bid higher.`,
    };
  }

  if (perms.totalBidLimit !== -1 && currentBidsTotal + amount > perms.totalBidLimit) {
    return {
      can: false,
      reason: `Total bids would exceed limit (${perms.totalBidLimit} Idiomark).`,
    };
  }

  return { can: true };
}

export function calculateListingFee(
  contributor: Contributor,
  salePrice: number
): number {
  const perms = getMarketplacePermissions(contributor);

  // Early adopters pay 0% fees
  if (contributor.earlyAdopter || contributor.achievements?.earlyAdopter) {
    return 0;
  }

  // Reduced fees for diamond tier
  const feePercent = perms.reducedFees ? perms.listingFeePercent / 2 : perms.listingFeePercent;

  return Math.floor(salePrice * feePercent);
}
