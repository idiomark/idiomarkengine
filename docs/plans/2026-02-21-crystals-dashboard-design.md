# Crystals Dashboard - Design Document

**Date**: 2026-02-21
**Status**: Approved
**Approach**: Crystal Gallery (A)
**Aesthetic**: Ethereal Premium

---

## Purpose

Create the foundational crystal management interface for the PCP ecosystem that:

1. **Delights early adopters** - Makes users feel like founders of something big
2. **Foreshadows future utility** - UI suggests marketplace, rarity, trading potential
3. **Drives daily engagement** - Streaks and earning crystals become habit-forming
4. **Scales gracefully** - New crystal types, event sources, and features plug in without redesign

---

## Vision: Crystals as Ecosystem Foundation

> "Crystals will power the entire PCP Web ecosystem - git commits, community incentives, events, marketplace, API access, Web2-to-Web3 bridge."

**Current Phase**: No monetary value, but building with **extreme caution** and attention to traction. Early community members and contributors will be rewarded favorably (retroactive rewards, airdrops, etc.).

---

## Aesthetic: Ethereal Premium

Stems from the existing Gold Premium landing page, evolves for light and crystal.

```
GOLD PREMIUM (existing)          ETHEREAL (new, same family)
├─ Rich, metallic                ├─ Light, prismatic
├─ Solid, opaque                 ├─ Translucent, layered
├─ Gold/amber tones              ├─ Gold + prism refractions
├─ Blur glows                    ├─ Caustic light patterns
└─ Sophisticated, heavy          └─ Sophisticated, weightless
```

**Key visual elements**:
- Glass morphism with blur
- Caustic light overlays (sunlight through crystal)
- Refraction sheen on hover
- Rarity-based glow colors
- Gold primary with prismatic accents

---

## Architecture: Future-Proof by Design

### Component Abstraction Layers

```
┌─────────────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                            │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │CrystalCard  │  │StreakWidget │  │FeedItem     │             │
│  │(per type)   │  │             │  │(per event)  │             │
│  └─────────────┘  └─────────────┘  └─────────────┘             │
├─────────────────────────────────────────────────────────────────┤
│                    DATA ABSTRACTION LAYER                        │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │ useCrystalBalance() - type-agnostic, works with N types  │    │
│  │ useCrystalTypes() - fetches from schema/registry        │    │
│  │ useEarningEvents() - source-agnostic event feed         │    │
│  └─────────────────────────────────────────────────────────┘    │
├─────────────────────────────────────────────────────────────────┤
│                    API CONTRACT LAYER                            │
│  GET /crystals/balance  → { sparkle, crystal, prism, orb, star } │
│  GET /crystals/streak   → { current, longest, total, ... }      │
│  GET /crystals/ledger   → { events: [], pagination }            │
│  POST /crystals/checkin → { reward, streak, milestone }         │
└─────────────────────────────────────────────────────────────────┘
```

### Backwards Compatibility Strategy

| Future Change | Design Decision | Why It Works |
|--------------|-----------------|--------------|
| New crystal type added | `CrystalCard` renders from config array | Add one entry to registry, card appears automatically |
| New earning source | `FeedItem` uses `eventSourceDisplay` mapping | Add mapping function, new source renders with icon + label |
| Marketplace arrives | `CrystalCard` has hover state + click action | Add modal/panel, no card redesign needed |
| P2P transfers enabled | Balance cards show "Send" button on hover | Button already in spec, just disabled for now |
| API access with crystals | `CrystalCard` shows "locked" badge | Badge system exists, toggle visibility later |

---

## Components

### 1. CrystalCard (Per-Type Display)

```typescript
interface CrystalCardProps {
  type: CrystalTypeName        // 'sparkle' | 'crystal' | 'prism' | 'orb' | 'star'
  balance: bigint              // Raw balance from API
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
  icon: ReactNode              // SVG icon component
  color: string                // CSS color for ethereal glow
  onClick?: () => void         // Future: open detail modal, marketplace, etc.
  disabled?: boolean           // For feature-gated types
}
```

**Display**:
- Balance in human-readable format (not raw bigint)
- Subtitle shows multiplier (1 Star = 1M Sparkle)
- Hover: glass morphism sheen + subtle scale
- Rarity badge with glow color

**Rarity tiers**:
- **Common** (Sparkle): Gold glow
- **Rare** (Crystal): Blue sheen
- **Epic** (Prism): Purple sheen
- **Legendary** (Orb, Star): Gold + white

### 2. StreakWidget (Daily Check-in)

```typescript
interface StreakWidgetProps {
  currentStreak: number
  longestStreak: number
  totalCheckins: number
  canCheckIn: boolean
  lastCheckinAt: Date | null
  onCheckIn: () => Promise<CheckinResult>
  nextReward: { type: CrystalTypeName; amount: bigint; daysAway: number }
}
```

**Features**:
- Current streak with fire emoji
- "Best streak" record
- Check-in button (disabled if already claimed)
- Next reward preview (foreshadows milestones)
- Celebration animation slot

### 3. EarningsFeed (Activity Ledger)

```typescript
interface EarningsFeedProps {
  events: CrystalEvent[]
  loading: boolean
  loadMore: () => void
  hasMore: boolean
}

interface CrystalEvent {
  id: string
  type: string                // 'user.daily_checkin', 'pcp.created', etc.
  crystalType: CrystalTypeName
  amount: bigint
  timestamp: Date
  metadata?: Record<string, unknown>  // Extensible for future event types
}
```

**Display**:
- Icon + label per event source
- Amount with crystal type
- Relative timestamp
- Pagination (infinite scroll)

### 4. StatusBanner (Streak + Rank + Total)

```typescript
interface StatusBannerProps {
  streak: number
  rank: string                // 'Early Adopter', 'Contributor', etc.
  totalBalance: bigint        // Sum of all crystals in base units
  tier: string                // Calculated from total
}
```

**Display**:
- Three key metrics in one bar
- Tier badge (e.g., "Crystal Holder I")
- Early adopter badge (first 100 users)

---

## Page Layout: Crystal Gallery

```
┌──────────────────────────────────────────────────────────────────────────┐
│                         YOUR CRYSTAL VAULT                                │
│  ──────────────────────────────────────────────────────────────────────  │
│                                                                           │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐      │
│  │  ⭐ STAR         │  │  🔮 ORB          │  │  💎 PRISM        │      │
│  │  ═══════════     │  │  ═══════════     │  │  ═══════════     │      │
│  │  1,000,000      │  │  100,000        │  │  10,000         │      │
│  │  Balance: 0.5   │  │  Balance: 3     │  │  Balance: 12    │      │
│  │                 │  │                 │  │                 │      │
│  │  "Legendary"    │  │  "Epic"         │  │  "Rare"         │      │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘      │
│                                                                           │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐      │
│  │  💎 CRYSTAL      │  │  ✨ SPARKLE      │                           │
│  │  ═══════════     │  │  ═══════════     │                           │
│  │  1,000          │  │  1              │                           │
│  │  Balance: 847   │  │  Balance: 12.5K │                           │
│  │                 │  │                 │                           │
│  │  "Common"       │  │  "Base Unit"    │                           │
│  └──────────────────┘  └──────────────────┘                           │
│                                                                           │
│  ─────────────────────────────────────────────────────────────────────  │
│  🔥 STREAK: 14 days │ 🏆 RANK: Early Adopter │ 💰 TOTAL: 859,347       │
│  ─────────────────────────────────────────────────────────────────────  │
│                                                                           │
│  ┌─────────────────────┐                                                │
│  │ 🔥 14 DAY STREAK    │  [✓ CLAIM DAILY REWARD]                        │
│  │ Best: 14 days       │                                                │
│  │ Total: 14 check-ins │                                                │
│  └─────────────────────┘                                                │
│  Next: +1 Prism in 7 days                                               │
│  ─────────────────────────────────────────────────────────────────────  │
│                                                                           │
│  ─── RECENT EARNINGS ────────────────────────────────────────────────   │
│  │ Today  │ PCP Created  │ +50 Crystal  │ 2h ago                       │
│  │ Today  │ Daily Check-in │ +10 Sparkle │ Just now                     │
│  │ Yesterday │ Git Commit │ +15 Sparkle │ 1d ago                       │
│  └─────────────────────────────────────────────────────────────────────┘
│                                                                           │
│  [VIEW FULL LEDGER →]                                                    │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## Data Flow

```
┌──────────────┐     ┌──────────────┐     ┌─────────────────────────────┐
│   USER       │     │  NEXT.JS     │     │        API                  │
│  INTERACTION │────▶│   PAGE       │────▶│  /crystals/balance          │
├──────────────┤     ├──────────────┤     ├─────────────────────────────┤
│ Click "Claim │     │ useEffect()  │     │ Returns:                    │
│  Reward"     │     │ fetches:     │     │ { sparkle: "12547",          │
│              │     │ • balance    │     │   crystal: "847",           │
│              │     │ • streak     │     │   prism: "12",              │
│              │     │ • recent     │     │   orb: "3",                 │
│              │     │   events     │     │   star: "05" }              │
└──────────────┘     └──────────────┘     └─────────────────────────────┘
                           │
                           ▼
                    ┌──────────────┐
                    │   REACT     │
                    │   STATE     │
                    ├──────────────┤
                    │ balance      │
                    │ streak       │
                    │ events       │
                    │ loading      │
                    └──────────────┘
                           │
                           ▼
                    ┌──────────────┐
                    │  RENDER     │
                    │  5x Crystal  │
                    │  Cards       │
                    │  + Streak    │
                    │  + Feed      │
                    └──────────────┘
```

**Key decision**: **Server Components** for initial data, **Client Components** for interactivity.

---

## Ethereal Premium: CSS System

### Color Variables

```css
/* Base - extends existing gold primary */
--crystal-gold: #C9A86C;

/* Refractions - prism effect on hover */
--crystal-refraction-1: rgba(201, 168, 108, 0.3);
--crystal-refraction-2: rgba(201, 168, 108, 0.1);

/* Caustic light patterns */
--crystal-caustic: radial-gradient(
  ellipse at 30% 20%,
  rgba(255, 255, 255, 0.15) 0%,
  transparent 50%
);

/* Rarity glows */
--crystal-common: rgba(201, 168, 108, 0.4);
--crystal-rare: rgba(147, 197, 253, 0.5);      /* blue sheen */
--crystal-epic: rgba(192, 132, 252, 0.5);      /* purple sheen */
--crystal-legendary: rgba(251, 191, 36, 0.6);  /* gold + white */
```

### Card Styling

```css
.crystal-card {
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.05) 0%,
    rgba(255, 255, 255, 0.02) 50%,
    rgba(0, 0, 0, 0.02) 100%
  );
  backdrop-filter: blur(20px);
  border: 1px solid rgba(201, 168, 108, 0.2);
  border-radius: 16px;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
}

.crystal-card:hover {
  border-color: rgba(201, 168, 108, 0.4);
  transform: translateY(-2px);
  box-shadow: 0 8px 32px rgba(201, 168, 108, 0.2);
}

/* Caustic light overlay */
.crystal-card::before {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--crystal-caustic);
  opacity: 0;
  transition: opacity 0.5s ease;
  pointer-events: none;
}

.crystal-card:hover::before {
  opacity: 1;
}

/* Refraction sheen on hover */
.crystal-card::after {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: linear-gradient(
    45deg,
    transparent 40%,
    rgba(255, 255, 255, 0.1) 50%,
    transparent 60%
  );
  transform: translateX(-100%);
  transition: transform 0.8s ease;
}

.crystal-card:hover::after {
  transform: translateX(100%);
}
```

### Typography

```css
/* Numbers - display font */
.crystal-balance {
  font-family: 'Syne', sans-serif;
  font-weight: 700;
  font-size: 2rem;
  background: linear-gradient(135deg, #C9A86C 0%, #E8D5B7 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

/* Rarity badge */
.crystal-rarity {
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.625rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}
```

---

## File Structure

```
web/app/crystals/
├── page.tsx                 # Server component, data fetching
├── layout.tsx               # Crystals-specific layout (optional)
└── loading.tsx              # Skeleton loading state

web/components/crystals/
├── crystal-card.tsx         # Per-type crystal display
├── crystal-gallery.tsx      # Grid of 5 crystal cards
├── streak-widget.tsx        # Daily check-in + streak display
├── earnings-feed.tsx        # Event ledger
├── status-banner.tsx        # Streak + rank + total
└── crystal-types.ts         # Registry: icon, rarity, color per type

web/lib/crystals/
├── api.ts                   # Fetch functions
├── formatting.ts            # BigInt → human-readable, rarity
└── crystal-types.ts         # Shared type definitions

web/app/crystals/crystals-theme.css
└── Ethereal premium styles
```

---

## Edge Cases

| Case | Handling |
|------|----------|
| User has no crystals yet | Show onboarding state: "Complete your first check-in to start earning" |
| Check-in already done today | Button shows "✓ Claimed" with disabled state, shows time until tomorrow |
| API timeout/failure | Error boundary with retry, preserve cached balance |
| New crystal type deployed | Card renders with "New" badge for 7 days |
| Negative balance | Show red tint, hide "Send" button |

---

## Testing Strategy

1. **Unit**: Each component with mock data (different crystal types, zero balance, milestone streak)
2. **Integration**: Check-in flow → balance updates → feed updates → celebration
3. **E2E**: New user → first check-in → balance shows → streak increments
4. **Visual regression**: Screenshots for each rarity tier, hover states
5. **Future-proof test**: Add mock crystal type "nebula" → verify it renders without code change

---

## Phased Rollout

### Phase 1 (This build)
- Crystal cards (all 5 types)
- Daily check-in
- Streak display
- Earnings feed (last 10 events)

### Phase 2 (Next)
- Celebration animations on milestones
- Streak freeze UI
- Full ledger pagination

### Phase 3 (When ready)
- P2P transfer modal
- Leaderboard/rankings
- Marketplace preview (coming soon badges)

---

## Crystal Types Reference

| Type | Multiplier | Rarity | Icon | Use Case |
|------|-----------|--------|------|----------|
| Sparkle | 1× | Base Unit | ✨ | Smallest reward, forum posts, git commits |
| Crystal | 1,000× | Common | 💎 | Standard reward, daily check-in |
| Prism | 10,000× | Rare | 💎 | Milestone rewards (7-day streak) |
| Orb | 100,000× | Epic | 🔮 | Major achievements (30-day streak) |
| Star | 1,000,000× | Legendary | ⭐ | Elite status (100-day streak) |

---

## API Contracts

### GET /crystals/balance

```typescript
Response: {
  sparkle: string   // "12547"
  crystal: string   // "847"
  prism: string     // "12"
  orb: string       // "3"
  star: string      // "05"
}
```

### GET /crystals/streak

```typescript
Response: {
  currentStreak: number
  longestStreak: number
  totalCheckins: number
  lastCheckinAt: string | null  // ISO date
  streakFreezeAvailable: boolean
}
```

### POST /crystals/checkin

```typescript
Response: {
  success: boolean
  currentStreak: number
  longestStreak: number
  crystalType: CrystalTypeName
  amount: string  // BigInt as string
  isMilestone: boolean
  alreadyCheckedIn?: boolean
}
```

### GET /crystals/ledger

```typescript
Response: {
  events: Array<{
    id: string
    type: string
    crystalType: CrystalTypeName
    amount: string
    timestamp: string
    metadata?: Record<string, unknown>
  }>
  hasMore: boolean
}
```

---

## Next Steps

1. ✅ Design approved
2. ⏳ Create implementation plan
3. ⏳ Build Phase 1 components
4. ⏳ Implement API integration
5. ⏳ Test and deploy

---

**Design signed off**: 2026-02-21
**Ready for implementation**: Yes
