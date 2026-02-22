# Crystals Dashboard - Implementation Plan

**Date**: 2026-02-21
**Status**: Ready for implementation
**Design**: [crystals-dashboard-design.md](./2026-02-21-crystals-dashboard-design.md)

---

## Overview

This plan breaks down the Crystal Dashboard implementation into parallelizable work streams. Tasks are ordered by dependency and can be assigned to multiple agents.

---

## Phase 1: Foundation (No dependencies)

### 1.1 Crystal Types Registry
**File**: `web/components/crystals/crystal-types.ts`
**Estimate**: 30 min

```typescript
// Define all crystal type metadata
export const CRYSTAL_TYPES: Record<CrystalTypeName, {
  name: string
  multiplier: number
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
  icon: ReactNode
  color: string
  glowColor: string
}> = {
  sparkle: { name: 'Sparkle', multiplier: 1, rarity: 'base', ... },
  crystal: { name: 'Crystal', multiplier: 1000, rarity: 'common', ... },
  prism: { name: 'Prism', multiplier: 10000, rarity: 'rare', ... },
  orb: { name: 'Orb', multiplier: 100000, rarity: 'epic', ... },
  star: { name: 'Star', multiplier: 1000000, rarity: 'legendary', ... },
}
```

**Acceptance**:
- [ ] All 5 crystal types defined with correct multipliers
- [ ] Each type has icon, color, glowColor, rarity
- [ ] Exported as `CRYSTAL_TYPES` constant
- [ ] TypeScript types are correct

---

### 1.2 API Client Functions
**File**: `web/lib/crystals/api.ts`
**Estimate**: 45 min

```typescript
// Fetch crystal balance
export async function getCrystalBalance(userId: string): Promise<CrystalBalance>

// Fetch streak info
export async function getCrystalStreak(userId: string): Promise<StreakInfo>

// Perform daily check-in
export async function performDailyCheckin(userId: string): Promise<CheckinResult>

// Fetch earnings ledger
export async function getEarningsLedger(
  userId: string,
  limit: number = 10,
  offset: number = 0
): Promise<{ events: CrystalEvent[]; hasMore: boolean }>
```

**Acceptance**:
- [ ] All 4 API functions implemented
- [ ] Proper error handling with try/catch
- [ ] BigInt conversions handled correctly
- [ ] TypeScript types match API contracts
- [ ] Functions work with existing auth middleware

---

### 1.3 Formatting Utilities
**File**: `web/lib/crystals/formatting.ts`
**Estimate**: 30 min

```typescript
// Format BigInt to human-readable
export function formatCrystalAmount(amount: bigint, type: CrystalTypeName): string

// Calculate rarity from crystal type
export function getCrystalRarity(type: CrystalTypeName): RarityTier

// Format relative time
export function formatRelativeTime(date: Date): string

// Get event display metadata
export function getEventDisplay(eventType: string): {
  icon: ReactNode
  label: string
  color: string
}
```

**Acceptance**:
- [ ] `formatCrystalAmount` handles edge cases (zero, large numbers)
- [ ] `getCrystalRarity` returns correct tier for each type
- [ ] `formatRelativeTime` shows "just now", "2h ago", "1d ago", etc.
- [ ] `getEventDisplay` maps all known event types

---

### 1.4 Crystal Types Theme
**File**: `web/app/crystals/crystals-theme.css`
**Estimate**: 45 min

Create the Ethereal Premium CSS system:
- Color variables (gold, refractions, caustics, rarity glows)
- `.crystal-card` base styles with glass morphism
- Hover effects (caustic overlay, refraction sheen)
- Typography styles (numbers, rarity badge)
- Animation keyframes

**Acceptance**:
- [ ] All CSS variables defined
- [ ] Crystal card styles match design
- [ ] Hover animations are smooth (0.3-0.8s transitions)
- [ ] Rarity glow colors work for all 4 tiers
- [ ] Styles don't conflict with existing themes

---

## Phase 2: Core Components (Depends on Phase 1)

### 2.1 CrystalCard Component
**File**: `web/components/crystals/crystal-card.tsx`
**Estimate**: 1 hour

```typescript
interface CrystalCardProps {
  type: CrystalTypeName
  balance: bigint
  onClick?: () => void
  disabled?: boolean
}

export function CrystalCard({ type, balance, onClick, disabled }: CrystalCardProps)
```

**Features**:
- Display crystal icon from registry
- Show balance in human-readable format
- Show multiplier subtitle
- Rarity badge with glow
- Hover effects (glass sheen, scale)
- Disabled state for feature-gated types

**Acceptance**:
- [ ] Renders correctly for all 5 crystal types
- [ ] Balance formats correctly (e.g., "12.5K" for sparkles)
- [ ] Hover effects match design (caustic + refraction)
- [ ] Disabled state shows "Coming Soon" badge
- [ ] onClick callback works
- [ ] Responsive (mobile friendly)

---

### 2.2 CrystalGallery Component
**File**: `web/components/crystals/crystal-gallery.tsx`
**Estimate**: 45 min

```typescript
interface CrystalGalleryProps {
  balances: CrystalBalance
  onCrystalClick?: (type: CrystalTypeName) => void
}

export function CrystalGallery({ balances, onCrystalClick }: CrystalGalleryProps)
```

**Features**:
- Grid layout (3 top, 2 bottom)
- Renders `CrystalCard` for each type
- Empty state for new users
- Responsive (stack on mobile)

**Acceptance**:
- [ ] 5 cards rendered in correct layout
- [ ] Balances passed correctly to each card
- [ ] Empty state shows helpful message
- [ ] Responsive breakpoint at 768px
- [ ] Loading skeleton state

---

### 2.3 StatusBanner Component
**File**: `web/components/crystals/status-banner.tsx`
**Estimate**: 30 min

```typescript
interface StatusBannerProps {
  streak: number
  rank: string
  totalBalance: bigint
}

export function StatusBanner({ streak, rank, totalBalance }: StatusBannerProps)
```

**Features**:
- Three metrics in one bar
- Fire emoji for streak
- Trophy emoji for rank
- Total balance formatted
- Ethereal styling

**Acceptance**:
- [ ] All three metrics display correctly
- [ ] Total balance uses BigInt formatting
- [ ] Streak shows fire emoji
- [ ] Rank badge shows "Early Adopter" for first 100 users
- [ ] Responsive (stacks on mobile)

---

### 2.4 StreakWidget Component
**File**: `web/components/crystals/streak-widget.tsx`
**Estimate**: 1 hour

```typescript
interface StreakWidgetProps {
  currentStreak: number
  longestStreak: number
  totalCheckins: number
  canCheckIn: boolean
  lastCheckinAt: Date | null
  onCheckIn: () => Promise<void>
  nextReward: { type: CrystalTypeName; amount: bigint; daysAway: number }
}

export function StreakWidget({ ... }: StreakWidgetProps)
```

**Features**:
- Current streak with fire animation
- Best streak record
- Total check-ins
- Check-in button (disabled if claimed)
- Next reward preview
- Loading state during check-in
- Celebration animation on milestone

**Acceptance**:
- [ ] All streak info displays correctly
- [ ] Check-in button enables/disables based on `canCheckIn`
- [ ] Button shows loading state during API call
- [ ] Success message shows reward earned
- [ ] "Already claimed" state shows time until tomorrow
- [ ] Next reward preview shows correct milestone

---

### 2.5 EarningsFeed Component
**File**: `web/components/crystals/earnings-feed.tsx`
**Estimate**: 1 hour

```typescript
interface EarningsFeedProps {
  events: CrystalEvent[]
  loading: boolean
  hasMore: boolean
  onLoadMore: () => void
}

export function EarningsFeed({ events, loading, hasMore, onLoadMore }: EarningsFeedProps)
```

**Features**:
- List of recent earnings
- Icon + label per event type
- Amount with crystal type
- Relative timestamp
- "Load more" button
- Empty state
- Loading skeleton

**Acceptance**:
- [ ] Events render in reverse chronological order
- [ ] Event type icons display correctly
- [ ] Amounts show crystal type icon
- [ ] Relative timestamps are accurate
- [ ] "Load more" button shows when `hasMore` is true
- [ ] Empty state for new users
- [ ] Loading skeleton during fetch

---

## Phase 3: Page Integration (Depends on Phase 2)

### 3.1 Server Component Page
**File**: `web/app/crystals/page.tsx`
**Estimate**: 45 min

```typescript
// Server component - fetch initial data
export default async function CrystalsPage() {
  const userId = await getCurrentUserId() // From auth
  const [balance, streak, events] = await Promise.all([
    getCrystalBalance(userId),
    getCrystalStreak(userId),
    getEarningsLedger(userId, 10, 0)
  ])

  return <CrystalsDashboardClient balance={balance} streak={streak} events={events} />
}
```

**Acceptance**:
- [ ] Fetches all data in parallel
- [ ] Handles auth check (redirect if not logged in)
- [ ] Error boundary for API failures
- [ ] Passes data to client component
- [ ] Loading page works

---

### 3.2 Client Component Dashboard
**File**: `web/components/crystals/crystals-dashboard.tsx`
**Estimate**: 45 min

```typescript
'use client'

interface CrystalsDashboardProps {
  initialBalance: CrystalBalance
  initialStreak: StreakInfo
  initialEvents: CrystalEvent[]
}

export function CrystalsDashboard({ initialBalance, initialStreak, initialEvents }: CrystalsDashboardProps)
```

**Features**:
- State management for balance, streak, events
- Real-time updates after check-in
- Compose all sub-components
- Error handling

**Acceptance**:
- [ ] All components rendered correctly
- [ ] State updates after check-in
- [ ] Error messages display on API failure
- [ ] Optimistic UI updates
- [ ] Refresh functionality

---

### 3.3 Loading State
**File**: `web/app/crystals/loading.tsx`
**Estimate**: 30 min

Skeleton loading state matching the page layout.

**Acceptance**:
- [ ] Matches page structure
- [ ] Shimmer animation
- [ ] Accessible (aria-busy)

---

### 3.4 Navigation Integration
**File**: Update existing nav components
**Estimate**: 15 min

Add "Crystals" link to main navigation.

**Acceptance**:
- [ ] Link added to nav
- [ ] Icon/label matches design
- [ ] Works on mobile

---

## Phase 4: Polish & Testing

### 4.1 Animations
**Estimate**: 1 hour

- Check-in celebration animation
- Milestone unlock animation
- Card hover refinements
- Streak fire pulse

**Acceptance**:
- [ ] Celebration triggers on check-in
- [ ] Milestone animation at 7/30/100 days
- [ ] Smooth transitions (no jank)
- [ ] Animations respect `prefers-reduced-motion`

---

### 4.2 Error Handling
**Estimate**: 45 min

- Error boundaries
- Toast notifications
- Retry mechanisms
- Graceful degradation

**Acceptance**:
- [ ] Error boundary catches component errors
- [ ] API errors show user-friendly messages
- [ ] Retry button on failure
- [ ] Cached data displays during error

---

### 4.3 Testing
**Estimate**: 2 hours

- Unit tests for utilities
- Component tests with React Testing Library
- E2E test for check-in flow
- Visual regression tests

**Acceptance**:
- [ ] Formatting utilities have 100% coverage
- [ ] Components have snapshot tests
- [ ] E2E test covers full check-in flow
- [ ] Screenshots for each rarity tier

---

## Work Stream Assignment

### Stream A: Foundation (Agent 1)
- 1.1 Crystal Types Registry
- 1.4 Crystal Types Theme

### Stream B: API & Utilities (Agent 2)
- 1.2 API Client Functions
- 1.3 Formatting Utilities

### Stream C: Core Components (Agent 3)
- 2.1 CrystalCard Component
- 2.2 CrystalGallery Component
- 2.3 StatusBanner Component

### Stream D: Interactive Components (Agent 4)
- 2.4 StreakWidget Component
- 2.5 EarningsFeed Component

### Stream E: Integration (Agent 5)
- 3.1 Server Component Page
- 3.2 Client Component Dashboard
- 3.3 Loading State
- 3.4 Navigation Integration

---

## Total Estimate

| Phase | Tasks | Estimate |
|-------|-------|----------|
| Foundation | 4 | 2h 45m |
| Core Components | 5 | 4h |
| Integration | 4 | 2h 30m |
| Polish & Testing | 3 | 3h 45m |
| **Total** | **16** | **~13 hours** |

---

## Definition of Done

A task is complete when:
- [ ] Code is written
- [ ] TypeScript compiles without errors
- [ ] Component renders visually as designed
- [ ] Acceptance criteria are met
- [ ] Code follows project conventions
- [ ] No console errors or warnings

---

## Next Steps

1. ✅ Design approved
2. ✅ Implementation plan created
3. ⏳ Assign work streams to agents
4. ⏳ Execute in parallel
5. ⏳ Integration & testing
6. ⏳ Deploy

---

**Plan created**: 2026-02-21
**Ready for agent assignment**: Yes
