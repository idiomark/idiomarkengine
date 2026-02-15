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
  totalVolume: 125000,
  totalProfiles: 47,
  totalTransactions: 234,
  avgPrice: 534,
  topCategories: ['social', 'development', 'media'],
  activeTraders: 89,
  premiumListings: 12,
  activeAuctions: 8,
};

export const mockTrendingPersonalities: TrendingPersonality[] = [
  {
    personalityId: 'dev-001',
    name: 'Full-Stack Developer',
    views: 1247,
    bids: 23,
    priceChange: 15.3,
    rank: 1,
  },
  {
    personalityId: 'creator-002',
    name: 'Content Creator',
    views: 892,
    bids: 17,
    priceChange: 8.7,
    rank: 2,
  },
  {
    personalityId: 'gamer-003',
    name: 'Pro Gamer',
    views: 654,
    bids: 12,
    priceChange: -2.1,
    rank: 3,
  },
];

export const mockListings: PersonalityListing[] = [
  {
    id: 'lst-001',
    seller: 'octocat',
    sellerId: 'gh-001',
    personalityId: 'dev-001',
    personalityName: 'Full-Stack Developer',
    format: 'pcp',
    version: '2.0',
    sources: [
      { platform: 'github', username: 'octocat', weight: 0.5, lastSync: new Date('2024-01-15') },
      { platform: 'stackoverflow', username: 'octocat', weight: 0.3, lastSync: new Date('2024-01-15') },
      { platform: 'linkedin', username: 'octocat', weight: 0.2, lastSync: new Date('2024-01-15') },
    ],
    dataPoints: 15420,
    freshness: new Date('2024-01-15'),
    basePrice: 750,
    buyoutPrice: 1200,
    rarity: 'legendary',
    type: 'auction',
    status: 'active',
    listedAt: new Date('2024-01-10'),
    expiresAt: new Date('2024-01-20'),
    views: 1247,
    likes: 89,
    bidCount: 23,
    verified: true,
    verificationScore: 94,
  },
  {
    id: 'lst-002',
    seller: 'contributor42',
    sellerId: 'gh-002',
    personalityId: 'creator-002',
    personalityName: 'Tech Content Creator',
    format: 'pcp',
    version: '2.0',
    sources: [
      { platform: 'youtube', username: 'techcreator', weight: 0.6, lastSync: new Date('2024-01-14') },
      { platform: 'twitter', username: 'techcreator', weight: 0.4, lastSync: new Date('2024-01-14') },
    ],
    dataPoints: 8900,
    freshness: new Date('2024-01-14'),
    basePrice: 500,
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
      reason: `Bid exceeds maximum (${perms.maxBidAmount} PCP). Upgrade your tier to bid higher.`,
    };
  }

  if (perms.totalBidLimit !== -1 && currentBidsTotal + amount > perms.totalBidLimit) {
    return {
      can: false,
      reason: `Total bids would exceed limit (${perms.totalBidLimit} PCP).`,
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
