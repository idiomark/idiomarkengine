# Marketplace Architecture - Badge-Gated Trading

> **Scope note (2026-11-25):** The marketplace is NOT part of the locked product surface (format + engine only). What exists in the repo is the frontend layer only — type definitions, a mock data layer, and page UI (see "Key Files" and "Implementation Status" below). The backend API endpoints, database schema, escrow, payments, and badge/tier enforcement described here have never been implemented. This document is a design artifact, not a description of working software.

## Overview

The Idiomark Marketplace is a badge-gated trading platform where users buy and sell Idiomark personalities. Access to marketplace features is determined by the user's contribution level (Idiomark Score and badges earned from building adapters).

## The Flywheel

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    THE Idiomark FLYWHEEL                                 │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────┐    ┌──────────┐    ┌────────────┐            │
│  │  BUILD  │ -> │   EARN   │ -> │   UNLOCK   │            │
│  │ ADAPTERS│    │   BADGES │    │   TIERS    │            │
│  └────┬────┘    └─────┬────┘    └──────┬─────┘            │
│       │                │                  │                      │
│       v                v                  v                      │
│  ┌─────────┐    ┌──────────┐    ┌────────────┐            │
│  │   GAIN  │    │   LIST   │    │    TRADE   │            │
│  │  ACCESS  │ <- │PERSONALITY│ <- │   MORE     │            │
│  └─────────┘    └──────────┘    └────────────┘            │
│       ^                ^                  ^                      │
│       └────────────────┴──────────────────┘                      │
│                                                                   │
└─────────────────────────────────────────────────────────────────────────┘
```

## Marketplace Tiers

| Tier     | Min Score | Listings | Auction | Fee    | Max Bid  |
|----------|-----------|-----------|---------|---------|----------|
| Bronze   | 250       | 3         | ❌      | 5%      | 500      |
| Silver   | 1,000     | 10        | ✅      | 3%      | 2,000    |
| Gold     | 3,000     | 25        | ✅      | 2%      | 10,000   |
| Diamond  | 10,000    | ∞         | ✅      | 1%      | ∞        |
| Legendary| Invite    | ∞         | ✅      | 0%      | ∞        |

**Legendary Tier** is reserved for:
- Early Adopters (first 50 contributors)
- Top 10 contributors by Idiomark Score
- Special achievements

## Personality Rarity

Rarity is calculated from:
1. **Number of Sources** (more sources = rarer)
2. **Data Point Count** (more data = rarer)
3. **Verification Score** (higher quality = rarer)
4. **Platform Diversity** (different categories = rarer)

| Rarity   | Score Threshold | Multiplier |
|----------|----------------|-------------|
| Common   | 0-2            | 1.0x        |
| Rare     | 3-4            | 1.5x        |
| Epic     | 5-7            | 2.0x        |
| Legendary | 8-9            | 3.0x        |
| Mythic   | 10+            | 5.0x        |

## Zuck/Elin Design Principles

### Fun
- Rarity system creates collection game
- Auctions add excitement
- Live activity feed shows what's happening

### Status-Driven
- Higher tiers = visible badges on profile
- Legendary tier gets special border effects
- Top contributors shown on homepage
- "Verified" badge on high-quality listings

### Future-Upside
- Early adopters get **permanent** Legendary tier
- First 50 contributors earn:
  - 0% trading fees forever
  - 2% revenue share from marketplace
  - 5 governance votes each
  - Exclusive drops access

## Key Files

### Types
- `web/lib/marketplace-types.ts` - All marketplace type definitions
- `web/lib/marketplace-data.ts` - Data layer and API functions
- `web/lib/contributor-types.ts` - Shared contributor/badge types
- `web/lib/bounty-types.ts` - Idiomark Score and bounty types

### Pages
- `web/app/marketplace/page.tsx` - Main marketplace page
- `web/app/bounties/page.tsx` - Adapter bounties
- `web/app/hall-of-fame/page.tsx` - Leaderboard

## API Endpoints (To Implement)

```
GET  /api/marketplace/stats          - Marketplace statistics
GET  /api/marketplace/listings       - Get all listings
GET  /api/marketplace/listings/:id    - Get single listing
GET  /api/marketplace/trending        - Trending personalities
POST /api/marketplace/listings       - Create listing (badge-gated)
POST /api/marketplace/bids          - Place bid (badge-gated)
POST /api/marketplace/buy           - Buy now (fixed price)
GET  /api/marketplace/transactions/:userId - User transactions
GET  /api/marketplace/bids/:userId  - User active bids
```

## Badge-Gated Access Control

Before allowing marketplace actions, check:

```typescript
// Can user create a listing?
const perms = getMarketplacePermissions(contributor)
if (perms.maxListings !== -1 && currentListings >= perms.maxListings) {
  return { error: 'Listing limit reached. Upgrade your tier!' }
}

// Can user place this bid?
if (perms.maxBidAmount !== -1 && bidAmount > perms.maxBidAmount) {
  return { error: 'Bid exceeds maximum. Upgrade your tier!' }
}
```

## Early Adopter Perks (The "FOMO" Move)

First 50 contributors get permanent perks:

1. **Legendary Tier Access** - Unlimited everything
2. **Zero Fees Forever** - 0% on all trades
3. **Revenue Share** - 2% of marketplace fees
4. **Governance Votes** - 5 votes on proposals
5. **Verified Badge** - Special badge on all listings
6. **Priority API** - Higher rate limits
7. **Exclusive Drops** - Early access to new features

This creates urgency: "Join now or miss out forever."

## Implementation Status

✅ Type definitions created
✅ Marketplace tier system designed
✅ Rarity calculation system designed
✅ Badge-gated permission system designed
✅ Data layer with mock data
✅ Marketplace page UI updated
⏳ Backend API endpoints (pending)
⏳ Database schema (pending)
⏳ Authentication integration (pending)

## Next Steps

1. Implement `/api/marketplace/*` endpoints
2. Add database tables for listings, bids, transactions
3. Integrate with auth system for user tier detection
4. Add real-time updates for auctions
5. Implement escrow system for high-value trades
6. Add governance system for Legendary tier voters
