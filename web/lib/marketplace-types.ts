// ============================================================================
// Marketplace Types - Trading Idiomark Personalities
// ============================================================================
// Badge-gated marketplace where higher Idiomark Score = better trading access
// Following Zuck/Elin philosophy: fun, status-driven, future-upside

import type { Contributor } from './contributor-types';

// ============================================================================
// Personality Asset Types
// ============================================================================

export type PersonalityFormat = 'idiomark' | 'json' | 'binary';
export type PersonalityVersion = '1.0' | '2.0' | 'latest';

export type ListingStatus = 'active' | 'pending' | 'sold' | 'withdrawn' | 'escrow';

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';

// Rarity determines base multiplier for personality value
export const RARITY_MULTIPLIERS: Record<Rarity, number> = {
  common: 1.0,
  rare: 1.5,
  epic: 2.0,
  legendary: 3.0,
  mythic: 5.0,
} as const;

// ============================================================================
// Personality Listing
// ============================================================================

export interface PersonalityListing {
  id: string;                    // Unique listing ID
  seller: string;                 // GitHub username of seller
  sellerId: string;               // Contributor ID

  // Personality Details
  personalityId: string;          // Unique personality identifier
  personalityName: string;         // Display name
  format: PersonalityFormat;
  version: PersonalityVersion;

  // Content
  sources: PersonalitySource[];     // Which platforms data came from
  dataPoints: number;             // Number of data points
  freshness: Date;                // When personality was last updated

  // Valuation
  basePrice: number;              // Base price in Idiomark Score
  currentBid?: number;            // Highest bid (if auction)
  buyoutPrice?: number;           // Instant buyout price
  rarity: Rarity;                 // Calculated from data quality, sources, uniqueness

  // Trading
  type: 'fixed' | 'auction' | 'offer';
  status: ListingStatus;
  listedAt: Date;
  expiresAt?: Date;               // For auctions

  // Stats
  views: number;
  likes: number;
  bidCount: number;

  // Verification
  verified: boolean;              // Verified as authentic by Idiomark team
  verificationScore?: number;     // 0-100 quality score
}

export interface PersonalitySource {
  platform: string;               // e.g., 'github', 'twitter', 'reddit'
  username: string;               // Platform username
  weight: number;                 // How much this source contributes (0-1)
  lastSync: Date;                 // When data was fetched
}

// ============================================================================
// Marketplace Access Tiers (Badge-Gated)
// ============================================================================

export type MarketplaceTier = 'bronze' | 'silver' | 'gold' | 'diamond' | 'legendary';

export interface MarketplacePermissions {
  tier: MarketplaceTier;
  minScore: number;              // Minimum Idiomark Score required

  // Listing Permissions
  maxListings: number;            // Max active listings at once
  canListRare: boolean;          // Can list rare+ personalities
  canUseAuction: boolean;        // Can create auction listings
  listingFeePercent: number;      // Fee charged when listing

  // Trading Permissions
  maxBidAmount: number;          // Max Idiomark Score per single bid
  totalBidLimit: number;         // Max total bids outstanding
  canUseEscrow: boolean;         // Access to escrow service
  canBuyPremium: boolean;        // Can buy legendary/mythic items

  // Features
  featuredSlots: number;          // Featured listing slots
  analytics: boolean;            // Access to marketplace analytics
  apiAccess: boolean;            // API access for trading bots
  earlyAccess: boolean;          // Early access to new features
  reducedFees: boolean;          // Reduced trading fees
}

export const MARKETPLACE_TIERS: Record<MarketplaceTier, MarketplacePermissions> = {
  bronze: {
    tier: 'bronze',
    minScore: 250,              // 1 Bronze badge
    maxListings: 3,
    canListRare: false,
    canUseAuction: false,
    listingFeePercent: 0.05,     // 5% fee
    maxBidAmount: 500,
    totalBidLimit: 1000,
    canUseEscrow: false,
    canBuyPremium: false,
    featuredSlots: 0,
    analytics: false,
    apiAccess: false,
    earlyAccess: false,
    reducedFees: false,
  },
  silver: {
    tier: 'silver',
    minScore: 1000,             // 2 Silver badges OR 1 Gold
    maxListings: 10,
    canListRare: true,
    canUseAuction: true,
    listingFeePercent: 0.03,     // 3% fee
    maxBidAmount: 2000,
    totalBidLimit: 5000,
    canUseEscrow: true,
    canBuyPremium: false,
    featuredSlots: 1,
    analytics: true,
    apiAccess: false,
    earlyAccess: false,
    reducedFees: false,
  },
  gold: {
    tier: 'gold',
    minScore: 3000,             // 4 Gold badges OR 1 Diamond
    maxListings: 25,
    canListRare: true,
    canUseAuction: true,
    listingFeePercent: 0.02,     // 2% fee
    maxBidAmount: 10000,
    totalBidLimit: 25000,
    canUseEscrow: true,
    canBuyPremium: true,
    featuredSlots: 3,
    analytics: true,
    apiAccess: true,
    earlyAccess: true,
    reducedFees: false,
  },
  diamond: {
    tier: 'diamond',
    minScore: 10000,            // 10 Diamond badges OR special achievement
    maxListings: -1,            // Unlimited
    canListRare: true,
    canUseAuction: true,
    listingFeePercent: 0.01,     // 1% fee
    maxBidAmount: -1,           // Unlimited
    totalBidLimit: -1,          // Unlimited
    canUseEscrow: true,
    canBuyPremium: true,
    featuredSlots: 5,
    analytics: true,
    apiAccess: true,
    earlyAccess: true,
    reducedFees: true,         // 50% off all fees
  },
  legendary: {
    tier: 'legendary',
    minScore: -1,               // Invite-only (Early Adopters, top 10)
    maxListings: -1,            // Unlimited
    canListRare: true,
    canUseAuction: true,
    listingFeePercent: 0,       // 0% fee
    maxBidAmount: -1,           // Unlimited
    totalBidLimit: -1,          // Unlimited
    canUseEscrow: true,
    canBuyPremium: true,
    featuredSlots: 10,
    analytics: true,
    apiAccess: true,
    earlyAccess: true,
    reducedFees: true,
  },
} as const;

// ============================================================================
// Trading & Bidding
// ============================================================================

export interface Bid {
  id: string;
  listingId: string;
  bidder: string;               // GitHub username
  bidderId: string;             // Contributor ID
  amount: number;               // Idiomark Score bid
  placedAt: Date;
  status: 'active' | 'outbid' | 'won' | 'refunded';
  autoBid: boolean;             // Auto-bid up to max
  maxAmount?: number;           // For auto-bids
}

export interface Transaction {
  id: string;
  listingId: string;
  from: string;                 // Seller ID
  to: string;                   // Buyer ID
  amount: number;               // Final Idiomark Score transferred
  fee: number;                  // Platform fee
  netAmount: number;            // Amount seller receives
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  createdAt: Date;
  completedAt?: Date;
  personalityUrl: string;        // Where to download personality
}

// ============================================================================
// Marketplace Stats
// ============================================================================

export interface MarketplaceStats {
  totalVolume: number;           // Total Idiomark Score traded
  totalProfiles: number;         // Active listings
  totalTransactions: number;     // Completed trades
  avgPrice: number;             // Average personality price
  topCategories: string[];       // Most traded categories
  activeTraders: number;         // Unique users this week
  premiumListings: number;       // Rare+ listings
  activeAuctions: number;        // Current active auctions
}

export interface TrendingPersonality {
  personalityId: string;
  name: string;
  views: number;
  bids: number;
  priceChange: number;          // % change in last 24h
  rank: number;
}

// ============================================================================
// Notifications
// ============================================================================

export type MarketplaceNotificationType =
  | 'bid_received'
  | 'outbid'
  | 'auction_won'
  | 'listing_sold'
  | 'listing_expiring'
  | 'price_alert'
  | 'new_listing_match';

export interface MarketplaceNotification {
  id: string;
  userId: string;
  type: MarketplaceNotificationType;
  title: string;
  message: string;
  link?: string;                // Link to listing/transaction
  read: boolean;
  createdAt: Date;
}

// ============================================================================
// Early Adopter Perks (Marketplace-specific)
// ============================================================================

export interface EarlyAdopterMarketplacePerks {
  legendaryTier: boolean;        // Permanent legendary access
  zeroFees: boolean;            // 0% trading fees forever
  verifiedBadge: boolean;        // "Verified Pioneer" badge on listings
  apiPriority: boolean;          // Priority API rate limits
  exclusiveDrops: boolean;       // Access to exclusive personality drops
  revenueShare: number;         // % of marketplace fees earned (0-5%)
  advisoryVotes: number;         // Votes on marketplace governance
}

// Early adopters (first 50 contributors) get these permanent perks
export const EARLY_ADOPTER_PERKS: EarlyAdopterMarketplacePerks = {
  legendaryTier: true,
  zeroFees: true,
  verifiedBadge: true,
  apiPriority: true,
  exclusiveDrops: true,
  revenueShare: 0.02,          // 2% of marketplace fees
  advisoryVotes: 5,             // 5 governance votes
};
