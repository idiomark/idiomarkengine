# PCP Activity Stream Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Implement the Activity Stream types, schemas, and PCPG activity processor for Binary Section 11, enabling "living profiles" that evolve from activity events.

**Architecture:** Create TypeScript types in `@idiomark/core`, Zod schemas for validation, and an activity processor that incrementally updates PCPG profiles from events. Follow event sourcing patterns from game AI research.

**Tech Stack:** TypeScript, Zod, UUID v7, existing `@idiomark/core` and `@idiomark/sync` packages

---

## Part A: Core Types & Schemas

### Task 1: Create Activity Stream Types

**Files:**
- Create: `packages/core/src/types-activity.ts`

**Step 1: Write the types file**

Create `packages/core/src/types-activity.ts`:

```typescript
/**
 * PCP Activity Stream Types
 *
 * Event-based activity tracking for "living profiles"
 * Target: Binary Format Section 11
 *
 * @module types-activity
 */

import { z } from 'zod'
import type { GameGenre } from './types-pcpg'

// ============================================================================
// ACTIVITY VERB ENUMS
// ============================================================================

/**
 * Standard activity verbs (extensible via string)
 */
export const ActivityVerbSchema = z.union([
  // Authentication
  z.literal('logged_in'),
  z.literal('logged_out'),

  // Profile management
  z.literal('profile_created'),
  z.literal('profile_updated'),
  z.literal('profile_exported'),

  // Extraction
  z.literal('extraction_started'),
  z.literal('extraction_completed'),
  z.literal('extraction_failed'),

  // Gaming (PCPG)
  z.literal('game_played'),
  z.literal('match_completed'),
  z.literal('achievement_unlocked'),
  z.literal('rank_changed'),
  z.literal('friend_added'),

  // Commerce
  z.literal('purchase_made'),
  z.literal('wishlist_updated'),

  // Custom (application-specific)
  z.string()
])

export type ActivityVerb = z.infer<typeof ActivityVerbSchema>

/**
 * Gaming-specific activity verbs
 */
export const GamingVerbSchema = z.enum([
  'game_played',
  'match_completed',
  'achievement_unlocked',
  'rank_changed',
  'friend_added',
  'guild_joined',
  'guild_left',
  'quest_completed',
  'item_acquired',
  'level_up'
])

export type GamingVerb = z.infer<typeof GamingVerbSchema>

// ============================================================================
// RAW ACTIVITY EVENT
// ============================================================================

/**
 * Raw activity event - immutable event record
 *
 * Uses UUID v7 for time-ordering (sortable by timestamp)
 * Timestamp in microseconds since epoch for high-resolution ordering
 */
export const RawActivityEventSchema = z.object({
  // Core fields (required)
  id: z.string().uuid().describe('UUID v7 for time-ordering'),
  timestamp: z.number().int().positive().describe('Microseconds since epoch'),
  verb: ActivityVerbSchema.describe('Past-tense action'),
  object: z.string().min(1).describe('What was acted on'),

  // Optional context
  actor: z.string().optional().describe('Who caused it (if not self)'),
  context: z.record(z.unknown()).optional().describe('Additional context (keep small)'),
  ttl: z.number().int().positive().optional().describe('Time-to-live in seconds'),

  // Integrity
  checksum: z.string().optional().describe('Optional event checksum')
})

export interface RawActivityEvent extends z.infer<typeof RawActivityEventSchema> {}

// ============================================================================
// GAMING CONTEXT
// ============================================================================

/**
 * Gaming-specific context for PCPG events
 */
export const GamingContextSchema = z.object({
  game_id: z.string().optional(),
  game_name: z.string().optional(),
  match_result: z.enum(['win', 'loss', 'draw']).optional(),
  rank_change: z.object({
    from: z.string().optional(),
    to: z.string()
  }).optional(),
  achievement: z.object({
    id: z.string(),
    name: z.string().optional(),
    rarity: z.number().min(0).max(1).optional()
  }).optional(),
  playtime_minutes: z.number().nonnegative().optional(),
  genre: z.string().optional(),
  platform: z.string().optional(),
  score: z.number().optional(),
  position: z.number().int().nonnegative().optional()
})

export interface GamingContext extends z.infer<typeof GamingContextSchema> {}

/**
 * PCPG-specific activity event with gaming context
 */
export const PCPGActivityEventSchema = RawActivityEventSchema.extend({
  verb: GamingVerbSchema,
  context: GamingContextSchema.optional()
})

export interface PCPGActivityEvent extends RawActivityEvent {
  verb: GamingVerb
  context?: GamingContext
}

// ============================================================================
// AGGREGATED METRICS
// ============================================================================

/**
 * Time window for aggregation
 */
export const AggregationWindowSchema = z.enum(['hourly', 'daily', 'weekly', 'monthly'])
export type AggregationWindow = z.infer<typeof AggregationWindowSchema>

/**
 * General activity summary
 */
export const ActivitySummarySchema = z.object({
  total_events: z.number().int().nonnegative(),
  unique_verbs: z.array(z.string()),
  peak_activity_hour: z.number().int().min(0).max(23),
  most_frequent_verb: z.string(),
  most_frequent_object: z.string(),
  events_per_day: z.number().nonnegative().optional()
})

export interface ActivitySummary extends z.infer<typeof ActivitySummarySchema> {}

/**
 * Rank change record
 */
export const RankChangeSchema = z.object({
  game: z.string(),
  old_rank: z.string().optional(),
  new_rank: z.string(),
  timestamp: z.string().optional()
})

export interface RankChange extends z.infer<typeof RankChangeSchema> {}

/**
 * Gaming-specific aggregated metrics
 */
export const GamingMetricsSchema = z.object({
  sessions_played: z.number().int().nonnegative(),
  games_played: z.array(z.string()),
  genres_played: z.array(z.string()),
  competition_trend: z.number().min(-1).max(1).describe('-1 = less competitive, +1 = more competitive'),
  cooperation_trend: z.number().min(-1).max(1),
  social_interactions: z.number().int().nonnegative(),
  achievements_unlocked: z.number().int().nonnegative(),
  total_playtime_minutes: z.number().nonnegative().optional(),
  rank_changes: z.array(RankChangeSchema).optional(),
  win_rate: z.number().min(0).max(1).optional()
})

export interface GamingMetrics extends z.infer<typeof GamingMetricsSchema> {}

/**
 * Domain confidence delta
 */
export const DomainDeltaSchema = z.object({
  domain: z.string(),
  confidence_delta: z.number().min(-1).max(1),
  evidence: z.array(z.string())
})

export interface DomainDelta extends z.infer<typeof DomainDeltaSchema> {}

/**
 * Personality deltas from activity
 */
export const PersonalityDeltasSchema = z.object({
  competition_delta: z.number().min(-1).max(1).optional(),
  cooperation_delta: z.number().min(-1).max(1).optional(),
  exploration_delta: z.number().min(-1).max(1).optional(),
  domain_changes: z.array(DomainDeltaSchema).optional()
})

export interface PersonalityDeltas extends z.infer<typeof PersonalityDeltasSchema> {}

/**
 * Aggregated metrics for a time window
 */
export const AggregatedMetricsSchema = z.object({
  // Time window
  window: AggregationWindowSchema,

  // Time range covered
  time_range: z.object({
    from: z.string().datetime(),
    to: z.string().datetime()
  }),

  // General summary
  activity_summary: ActivitySummarySchema,

  // Gaming-specific (optional)
  gaming_metrics: GamingMetricsSchema.optional(),

  // Personality changes (optional)
  personality_deltas: PersonalityDeltasSchema.optional(),

  // Metadata
  computed_at: z.string().datetime(),
  computation_version: z.literal('1.0.0')
})

export interface AggregatedMetrics extends z.infer<typeof AggregatedMetricsSchema> {}

// ============================================================================
// ACTIVITY STREAM SECTION
// ============================================================================

/**
 * Raw events container
 */
export const RawEventsContainerSchema = z.object({
  events: z.array(RawActivityEventSchema),
  count: z.number().int().nonnegative(),
  oldest_timestamp: z.number().int().positive(),
  newest_timestamp: z.number().int().positive()
})

export interface RawEventsContainer extends z.infer<typeof RawEventsContainerSchema> {}

/**
 * Aggregated metrics container
 */
export const MetricsContainerSchema = z.object({
  aggregations: z.array(AggregatedMetricsSchema),
  last_computed: z.string().datetime(),
  computation_interval: AggregationWindowSchema
})

export interface MetricsContainer extends z.infer<typeof MetricsContainerSchema> {}

/**
 * Storage mode for activity stream
 */
export const StorageModeSchema = z.enum(['raw_events', 'aggregated_metrics', 'both'])
export type StorageMode = z.infer<typeof StorageModeSchema>

/**
 * Complete Activity Stream Section for Binary Format
 */
export const ActivityStreamSectionSchema = z.object({
  // Storage mode
  storage_mode: StorageModeSchema,

  // Raw events (if included)
  raw_events: RawEventsContainerSchema.optional(),

  // Aggregated metrics (if included)
  metrics: MetricsContainerSchema.optional(),

  // Global time range
  time_range: z.object({
    from: z.string().datetime(),
    to: z.string().datetime()
  }),

  // Section metadata
  generated_at: z.string().datetime(),
  schema_version: z.literal('1.0.0')
})

export interface ActivityStreamSection extends z.infer<typeof ActivityStreamSectionSchema> {}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Create an empty activity summary
 */
export function createEmptyActivitySummary(): ActivitySummary {
  return {
    total_events: 0,
    unique_verbs: [],
    peak_activity_hour: 12, // noon default
    most_frequent_verb: '',
    most_frequent_object: ''
  }
}

/**
 * Create empty gaming metrics
 */
export function createEmptyGamingMetrics(): GamingMetrics {
  return {
    sessions_played: 0,
    games_played: [],
    genres_played: [],
    competition_trend: 0,
    cooperation_trend: 0,
    social_interactions: 0,
    achievements_unlocked: 0
  }
}

/**
 * Create empty aggregated metrics
 */
export function createEmptyAggregatedMetrics(window: AggregationWindow): AggregatedMetrics {
  const now = new Date().toISOString()
  return {
    window,
    time_range: {
      from: now,
      to: now
    },
    activity_summary: createEmptyActivitySummary(),
    computed_at: now,
    computation_version: '1.0.0'
  }
}

/**
 * Create empty activity stream section
 */
export function createEmptyActivityStreamSection(
  mode: StorageMode = 'raw_events'
): ActivityStreamSection {
  const now = new Date().toISOString()
  return {
    storage_mode: mode,
    time_range: {
      from: now,
      to: now
    },
    generated_at: now,
    schema_version: '1.0.0'
  }
}
```

**Step 2: Commit**

```bash
git add packages/core/src/types-activity.ts
git commit -m "feat(core): add activity stream types and schemas

- Define RawActivityEvent with UUID v7 and microsecond timestamps
- Add gaming-specific context for PCPG events
- Define AggregatedMetrics with time windows
- Add helper functions for empty object creation

Refs: 2026-02-18-pcp-activity-stream-research"
```

---

### Task 2: Export Activity Types from Core Package

**Files:**
- Modify: `packages/core/src/index.ts`

**Step 1: Add exports to index.ts**

Add these lines to `packages/core/src/index.ts` (find the exports section and add):

```typescript
// Activity Stream types
export * from './types-activity'
```

**Step 2: Verify exports compile**

Run: `cd packages/core && pnpm build`
Expected: Build succeeds without errors

**Step 3: Commit**

```bash
git add packages/core/src/index.ts
git commit -m "feat(core): export activity stream types from package

Refs: 2026-02-18-pcp-activity-stream-research"
```

---

### Task 3: Write Tests for Activity Types

**Files:**
- Create: `packages/core/src/__tests__/types-activity.test.ts`

**Step 1: Write the test file**

Create `packages/core/src/__tests__/types-activity.test.ts`:

```typescript
import { describe, it, expect } from 'vitest'
import {
  RawActivityEventSchema,
  PCPGActivityEventSchema,
  AggregatedMetricsSchema,
  ActivityStreamSectionSchema,
  createEmptyActivitySummary,
  createEmptyGamingMetrics,
  createEmptyAggregatedMetrics,
  createEmptyActivityStreamSection,
  type RawActivityEvent,
  type PCPGActivityEvent
} from '../types-activity'

describe('RawActivityEventSchema', () => {
  it('validates a valid event', () => {
    const event: RawActivityEvent = {
      id: '018c5c6e-7b4a-7d2e-8f3a-5b6c7d8e9f0a', // UUID v7 format
      timestamp: Date.now() * 1000, // microseconds
      verb: 'logged_in',
      object: 'dashboard'
    }

    const result = RawActivityEventSchema.safeParse(event)
    expect(result.success).toBe(true)
  })

  it('rejects event without required fields', () => {
    const event = {
      id: '018c5c6e-7b4a-7d2e-8f3a-5b6c7d8e9f0a'
    }

    const result = RawActivityEventSchema.safeParse(event)
    expect(result.success).toBe(false)
  })

  it('accepts custom verb strings', () => {
    const event: RawActivityEvent = {
      id: '018c5c6e-7b4a-7d2e-8f3a-5b6c7d8e9f0a',
      timestamp: Date.now() * 1000,
      verb: 'custom_action_xyz',
      object: 'resource'
    }

    const result = RawActivityEventSchema.safeParse(event)
    expect(result.success).toBe(true)
  })

  it('accepts optional context', () => {
    const event: RawActivityEvent = {
      id: '018c5c6e-7b4a-7d2e-8f3a-5b6c7d8e9f0a',
      timestamp: Date.now() * 1000,
      verb: 'game_played',
      object: 'cs2',
      context: {
        match_result: 'win',
        playtime_minutes: 45
      },
      ttl: 86400 // 24 hours
    }

    const result = RawActivityEventSchema.safeParse(event)
    expect(result.success).toBe(true)
  })
})

describe('PCPGActivityEventSchema', () => {
  it('validates gaming event with context', () => {
    const event: PCPGActivityEvent = {
      id: '018c5c6e-7b4a-7d2e-8f3a-5b6c7d8e9f0a',
      timestamp: Date.now() * 1000,
      verb: 'match_completed',
      object: 'valorant',
      context: {
        game_id: 'valorant',
        match_result: 'win',
        platform: 'pc'
      }
    }

    const result = PCPGActivityEventSchema.safeParse(event)
    expect(result.success).toBe(true)
  })

  it('validates achievement event', () => {
    const event: PCPGActivityEvent = {
      id: '018c5c6e-7b4a-7d2e-8f3a-5b6c7d8e9f0a',
      timestamp: Date.now() * 1000,
      verb: 'achievement_unlocked',
      object: 'headshot_master',
      context: {
        game_id: 'cs2',
        achievement: {
          id: 'ach_001',
          name: 'Headshot Master',
          rarity: 0.05 // 5% of players have this
        }
      }
    }

    const result = PCPGActivityEventSchema.safeParse(event)
    expect(result.success).toBe(true)
  })

  it('validates rank change event', () => {
    const event: PCPGActivityEvent = {
      id: '018c5c6e-7b4a-7d2e-8f3a-5b6c7d8e9f0a',
      timestamp: Date.now() * 1000,
      verb: 'rank_changed',
      object: 'competitive',
      context: {
        game_id: 'ow2',
        rank_change: {
          from: 'Gold',
          to: 'Platinum'
        }
      }
    }

    const result = PCPGActivityEventSchema.safeParse(event)
    expect(result.success).toBe(true)
  })
})

describe('AggregatedMetricsSchema', () => {
  it('validates complete metrics', () => {
    const metrics = {
      window: 'daily' as const,
      time_range: {
        from: '2026-02-18T00:00:00Z',
        to: '2026-02-18T23:59:59Z'
      },
      activity_summary: {
        total_events: 42,
        unique_verbs: ['game_played', 'match_completed'],
        peak_activity_hour: 20,
        most_frequent_verb: 'game_played',
        most_frequent_object: 'cs2'
      },
      gaming_metrics: {
        sessions_played: 5,
        games_played: ['cs2', 'valorant'],
        genres_played: ['fps'],
        competition_trend: 0.15,
        cooperation_trend: 0.05,
        social_interactions: 12,
        achievements_unlocked: 2
      },
      computed_at: '2026-02-18T23:59:59Z',
      computation_version: '1.0.0'
    }

    const result = AggregatedMetricsSchema.safeParse(metrics)
    expect(result.success).toBe(true)
  })

  it('validates minimal metrics', () => {
    const metrics = {
      window: 'weekly' as const,
      time_range: {
        from: '2026-02-12T00:00:00Z',
        to: '2026-02-18T23:59:59Z'
      },
      activity_summary: {
        total_events: 0,
        unique_verbs: [],
        peak_activity_hour: 12,
        most_frequent_verb: '',
        most_frequent_object: ''
      },
      computed_at: '2026-02-18T23:59:59Z',
      computation_version: '1.0.0'
    }

    const result = AggregatedMetricsSchema.safeParse(metrics)
    expect(result.success).toBe(true)
  })
})

describe('ActivityStreamSectionSchema', () => {
  it('validates section with raw events only', () => {
    const section = {
      storage_mode: 'raw_events' as const,
      raw_events: {
        events: [
          {
            id: '018c5c6e-7b4a-7d2e-8f3a-5b6c7d8e9f0a',
            timestamp: 1739847600000000,
            verb: 'game_played',
            object: 'cs2'
          }
        ],
        count: 1,
        oldest_timestamp: 1739847600000000,
        newest_timestamp: 1739847600000000
      },
      time_range: {
        from: '2026-02-18T00:00:00Z',
        to: '2026-02-18T23:59:59Z'
      },
      generated_at: '2026-02-18T12:00:00Z',
      schema_version: '1.0.0'
    }

    const result = ActivityStreamSectionSchema.safeParse(section)
    expect(result.success).toBe(true)
  })

  it('validates section with both modes', () => {
    const section = {
      storage_mode: 'both' as const,
      raw_events: {
        events: [],
        count: 0,
        oldest_timestamp: 1739847600000000,
        newest_timestamp: 1739847600000000
      },
      metrics: {
        aggregations: [createEmptyAggregatedMetrics('daily')],
        last_computed: '2026-02-18T12:00:00Z',
        computation_interval: 'daily' as const
      },
      time_range: {
        from: '2026-02-18T00:00:00Z',
        to: '2026-02-18T23:59:59Z'
      },
      generated_at: '2026-02-18T12:00:00Z',
      schema_version: '1.0.0'
    }

    const result = ActivityStreamSectionSchema.safeParse(section)
    expect(result.success).toBe(true)
  })
})

describe('Helper functions', () => {
  it('creates valid empty activity summary', () => {
    const summary = createEmptyActivitySummary()
    expect(summary.total_events).toBe(0)
    expect(summary.unique_verbs).toEqual([])
  })

  it('creates valid empty gaming metrics', () => {
    const metrics = createEmptyGamingMetrics()
    expect(metrics.sessions_played).toBe(0)
    expect(metrics.games_played).toEqual([])
    expect(metrics.competition_trend).toBe(0)
  })

  it('creates valid empty aggregated metrics', () => {
    const metrics = createEmptyAggregatedMetrics('daily')
    expect(metrics.window).toBe('daily')
    expect(metrics.computation_version).toBe('1.0.0')
  })

  it('creates valid empty activity stream section', () => {
    const section = createEmptyActivityStreamSection('raw_events')
    expect(section.storage_mode).toBe('raw_events')
    expect(section.schema_version).toBe('1.0.0')
  })
})
```

**Step 2: Run tests to verify they pass**

Run: `cd packages/core && pnpm test types-activity`
Expected: All tests pass

**Step 3: Commit**

```bash
git add packages/core/src/__tests__/types-activity.test.ts
git commit -m "test(core): add activity stream type tests

- Test RawActivityEvent validation
- Test PCPGActivityEvent with gaming context
- Test AggregatedMetrics validation
- Test ActivityStreamSection validation
- Test helper functions

Refs: 2026-02-18-pcp-activity-stream-research"
```

---

## Part B: Activity Event Factory

### Task 4: Create Activity Event Factory

**Files:**
- Create: `packages/core/src/activity-factory.ts`

**Step 1: Write the factory file**

Create `packages/core/src/activity-factory.ts`:

```typescript
/**
 * Activity Event Factory
 *
 * Factory functions for creating activity events with proper IDs and timestamps
 *
 * @module activity-factory
 */

import { randomUUID } from 'crypto'
import type {
  RawActivityEvent,
  PCPGActivityEvent,
  GamingContext,
  ActivityVerb
} from './types-activity'

// ============================================================================
// TIMESTAMP UTILITIES
// ============================================================================

/**
 * Get current timestamp in microseconds
 */
export function getMicroseconds(): number {
  return Date.now() * 1000
}

/**
 * Convert Date to microseconds
 */
export function dateToMicroseconds(date: Date): number {
  return date.getTime() * 1000
}

/**
 * Convert microseconds to Date
 */
export function microsecondsToDate(micros: number): Date {
  return new Date(Math.floor(micros / 1000))
}

// ============================================================================
// UUID V7 GENERATION
// ============================================================================

/**
 * Generate a UUID v7 (time-sortable)
 *
 * Note: This is a simplified implementation. For production, use a proper UUID v7 library.
 * Format: tttttttt-tttt-7xxx-yxxx-xxxxxxxxxxxx
 * - t: timestamp (48 bits, milliseconds since epoch)
 * - x: random bits
 * - y: version (4 for random, we use 7 for v7)
 */
export function generateUUIDv7(): string {
  // Get current timestamp in milliseconds
  const timestamp = Date.now()

  // Convert to hex (12 characters for 48 bits)
  const timestampHex = timestamp.toString(16).padStart(12, '0')

  // Generate random bytes for the rest
  const randomBytes = new Uint8Array(10)
  crypto.getRandomValues(randomBytes)

  // Build the UUID
  const hex = [
    timestampHex.slice(0, 8),
    timestampHex.slice(8, 12),
    '7' + Array.from(randomBytes.slice(0, 2))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('').slice(1),
    ((randomBytes[2] & 0x3f) | 0x80).toString(16).padStart(2, '0') +
      randomBytes[3].toString(16).padStart(2, '0'),
    Array.from(randomBytes.slice(4))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')
  ]

  return `${hex[0]}-${hex[1]}-${hex[2]}-${hex[3]}-${hex[4]}`
}

// ============================================================================
// EVENT FACTORY
// ============================================================================

/**
 * Options for creating an activity event
 */
export interface CreateActivityEventOptions {
  verb: ActivityVerb
  object: string
  actor?: string
  context?: Record<string, unknown>
  ttl?: number
  timestamp?: number // microseconds, defaults to now
  id?: string // UUID, defaults to generated
}

/**
 * Create a raw activity event
 */
export function createActivityEvent(options: CreateActivityEventOptions): RawActivityEvent {
  const event: RawActivityEvent = {
    id: options.id ?? generateUUIDv7(),
    timestamp: options.timestamp ?? getMicroseconds(),
    verb: options.verb,
    object: options.object
  }

  if (options.actor !== undefined) {
    event.actor = options.actor
  }

  if (options.context !== undefined) {
    event.context = options.context
  }

  if (options.ttl !== undefined) {
    event.ttl = options.ttl
  }

  return event
}

// ============================================================================
// PCPG GAMING EVENT FACTORY
// ============================================================================

/**
 * Options for creating a gaming activity event
 */
export interface CreateGamingEventOptions {
  verb: PCPGActivityEvent['verb']
  object: string
  context?: GamingContext
  ttl?: number
  timestamp?: number
  id?: string
}

/**
 * Create a PCPG gaming activity event
 */
export function createGamingEvent(options: CreateGamingEventOptions): PCPGActivityEvent {
  const event: PCPGActivityEvent = {
    id: options.id ?? generateUUIDv7(),
    timestamp: options.timestamp ?? getMicroseconds(),
    verb: options.verb,
    object: options.object
  }

  if (options.context !== undefined) {
    event.context = options.context
  }

  if (options.ttl !== undefined) {
    event.ttl = options.ttl
  }

  return event
}

// ============================================================================
// SPECIALIZED GAMING EVENT CREATORS
// ============================================================================

/**
 * Create a "game played" event
 */
export function gamePlayed(
  gameId: string,
  gameName: string,
  options: {
    playtimeMinutes?: number
    genre?: string
    platform?: string
  } = {}
): PCPGActivityEvent {
  return createGamingEvent({
    verb: 'game_played',
    object: gameId,
    context: {
      game_id: gameId,
      game_name: gameName,
      playtime_minutes: options.playtimeMinutes,
      genre: options.genre,
      platform: options.platform
    }
  })
}

/**
 * Create a "match completed" event
 */
export function matchCompleted(
  gameId: string,
  result: 'win' | 'loss' | 'draw',
  options: {
    score?: number
    position?: number
    playtimeMinutes?: number
  } = {}
): PCPGActivityEvent {
  return createGamingEvent({
    verb: 'match_completed',
    object: gameId,
    context: {
      game_id: gameId,
      match_result: result,
      score: options.score,
      position: options.position,
      playtime_minutes: options.playtimeMinutes
    }
  })
}

/**
 * Create an "achievement unlocked" event
 */
export function achievementUnlocked(
  gameId: string,
  achievementId: string,
  options: {
    achievementName?: string
    rarity?: number
  } = {}
): PCPGActivityEvent {
  return createGamingEvent({
    verb: 'achievement_unlocked',
    object: achievementId,
    context: {
      game_id: gameId,
      achievement: {
        id: achievementId,
        name: options.achievementName,
        rarity: options.rarity
      }
    }
  })
}

/**
 * Create a "rank changed" event
 */
export function rankChanged(
  gameId: string,
  newRank: string,
  options: {
    oldRank?: string
  } = {}
): PCPGActivityEvent {
  return createGamingEvent({
    verb: 'rank_changed',
    object: `${gameId}:${newRank}`,
    context: {
      game_id: gameId,
      rank_change: {
        from: options.oldRank,
        to: newRank
      }
    }
  })
}

/**
 * Create a "friend added" event
 */
export function friendAdded(
  platformId: string,
  options: {
    gameId?: string
  } = {}
): PCPGActivityEvent {
  return createGamingEvent({
    verb: 'friend_added',
    object: platformId,
    context: options.gameId ? { game_id: options.gameId } : undefined
  })
}
```

**Step 2: Export factory from index**

Add to `packages/core/src/index.ts`:

```typescript
// Activity factory
export * from './activity-factory'
```

**Step 3: Commit**

```bash
git add packages/core/src/activity-factory.ts packages/core/src/index.ts
git commit -m "feat(core): add activity event factory

- UUID v7 generation for time-sortable event IDs
- Microsecond timestamp utilities
- Factory functions for creating events
- Specialized gaming event creators

Refs: 2026-02-18-pcp-activity-stream-research"
```

---

### Task 5: Write Tests for Activity Factory

**Files:**
- Create: `packages/core/src/__tests__/activity-factory.test.ts`

**Step 1: Write the test file**

Create `packages/core/src/__tests__/activity-factory.test.ts`:

```typescript
import { describe, it, expect } from 'vitest'
import {
  getMicroseconds,
  dateToMicroseconds,
  microsecondsToDate,
  generateUUIDv7,
  createActivityEvent,
  createGamingEvent,
  gamePlayed,
  matchCompleted,
  achievementUnlocked,
  rankChanged,
  friendAdded
} from '../activity-factory'

describe('Timestamp utilities', () => {
  it('gets current microseconds', () => {
    const micros = getMicroseconds()
    expect(micros).toBeGreaterThan(0)
    expect(micros).toBeGreaterThan(Date.now() * 1000 - 1000) // within 1ms
  })

  it('converts date to microseconds', () => {
    const date = new Date('2026-02-18T12:00:00Z')
    const micros = dateToMicroseconds(date)
    expect(micros).toBe(1739875200000000)
  })

  it('converts microseconds to date', () => {
    const micros = 1739875200000000
    const date = microsecondsToDate(micros)
    expect(date.toISOString()).toBe('2026-02-18T12:00:00.000Z')
  })

  it('round-trips date conversion', () => {
    const original = new Date()
    const micros = dateToMicroseconds(original)
    const result = microsecondsToDate(micros)
    expect(result.getTime()).toBe(original.getTime())
  })
})

describe('generateUUIDv7', () => {
  it('generates valid UUID format', () => {
    const uuid = generateUUIDv7()
    expect(uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)
  })

  it('generates unique UUIDs', () => {
    const uuids = new Set<string>()
    for (let i = 0; i < 100; i++) {
      uuids.add(generateUUIDv7())
    }
    expect(uuids.size).toBe(100)
  })

  it('generates time-sortable UUIDs', async () => {
    const uuid1 = generateUUIDv7()
    await new Promise(r => setTimeout(r, 2)) // 2ms delay
    const uuid2 = generateUUIDv7()

    // UUID v7 should be sortable - earlier timestamp means lower UUID
    expect(uuid1 < uuid2).toBe(true)
  })
})

describe('createActivityEvent', () => {
  it('creates event with required fields', () => {
    const event = createActivityEvent({
      verb: 'logged_in',
      object: 'dashboard'
    })

    expect(event.verb).toBe('logged_in')
    expect(event.object).toBe('dashboard')
    expect(event.id).toBeDefined()
    expect(event.timestamp).toBeGreaterThan(0)
  })

  it('creates event with all optional fields', () => {
    const event = createActivityEvent({
      verb: 'profile_updated',
      object: 'user_profile',
      actor: 'system',
      context: { changes: ['name', 'email'] },
      ttl: 86400
    })

    expect(event.verb).toBe('profile_updated')
    expect(event.object).toBe('user_profile')
    expect(event.actor).toBe('system')
    expect(event.context).toEqual({ changes: ['name', 'email'] })
    expect(event.ttl).toBe(86400)
  })

  it('allows custom timestamp and id', () => {
    const customId = '018c5c6e-7b4a-7d2e-8f3a-5b6c7d8e9f0a'
    const customTimestamp = 1739847600000000

    const event = createActivityEvent({
      verb: 'extraction_completed',
      object: 'github',
      id: customId,
      timestamp: customTimestamp
    })

    expect(event.id).toBe(customId)
    expect(event.timestamp).toBe(customTimestamp)
  })
})

describe('createGamingEvent', () => {
  it('creates gaming event with context', () => {
    const event = createGamingEvent({
      verb: 'game_played',
      object: 'cs2',
      context: {
        game_id: 'cs2',
        playtime_minutes: 45,
        genre: 'fps'
      }
    })

    expect(event.verb).toBe('game_played')
    expect(event.object).toBe('cs2')
    expect(event.context?.game_id).toBe('cs2')
    expect(event.context?.playtime_minutes).toBe(45)
  })
})

describe('Specialized gaming event creators', () => {
  it('creates gamePlayed event', () => {
    const event = gamePlayed('cs2', 'Counter-Strike 2', {
      playtimeMinutes: 60,
      genre: 'fps',
      platform: 'pc'
    })

    expect(event.verb).toBe('game_played')
    expect(event.object).toBe('cs2')
    expect(event.context?.game_name).toBe('Counter-Strike 2')
    expect(event.context?.playtime_minutes).toBe(60)
    expect(event.context?.genre).toBe('fps')
    expect(event.context?.platform).toBe('pc')
  })

  it('creates matchCompleted event with win', () => {
    const event = matchCompleted('valorant', 'win', {
      score: 13,
      position: 1
    })

    expect(event.verb).toBe('match_completed')
    expect(event.context?.match_result).toBe('win')
    expect(event.context?.score).toBe(13)
    expect(event.context?.position).toBe(1)
  })

  it('creates achievementUnlocked event', () => {
    const event = achievementUnlocked('ow2', 'ach_headshot_master', {
      achievementName: 'Headshot Master',
      rarity: 0.05
    })

    expect(event.verb).toBe('achievement_unlocked')
    expect(event.object).toBe('ach_headshot_master')
    expect(event.context?.achievement?.name).toBe('Headshot Master')
    expect(event.context?.achievement?.rarity).toBe(0.05)
  })

  it('creates rankChanged event', () => {
    const event = rankChanged('ow2', 'Platinum', {
      oldRank: 'Gold'
    })

    expect(event.verb).toBe('rank_changed')
    expect(event.context?.rank_change?.from).toBe('Gold')
    expect(event.context?.rank_change?.to).toBe('Platinum')
  })

  it('creates friendAdded event', () => {
    const event = friendAdded('player_123', {
      gameId: 'valorant'
    })

    expect(event.verb).toBe('friend_added')
    expect(event.object).toBe('player_123')
    expect(event.context?.game_id).toBe('valorant')
  })
})
```

**Step 2: Run tests to verify they pass**

Run: `cd packages/core && pnpm test activity-factory`
Expected: All tests pass

**Step 3: Commit**

```bash
git add packages/core/src/__tests__/activity-factory.test.ts
git commit -m "test(core): add activity factory tests

- Test timestamp utilities
- Test UUID v7 generation and uniqueness
- Test event creation functions
- Test specialized gaming event creators

Refs: 2026-02-18-pcp-activity-stream-research"
```

---

## Part C: PCPG Activity Processor

### Task 6: Create PCPG Activity Processor

**Files:**
- Create: `packages/core/src/activity-processor.ts`

**Step 1: Write the processor file**

Create `packages/core/src/activity-processor.ts`:

```typescript
/**
 * PCPG Activity Processor
 *
 * Processes activity events and incrementally updates PCPG profiles.
 * Inspired by game AI patterns for incremental state updates.
 *
 * @module activity-processor
 */

import type { PCPGGaming, GameGenre } from './types-pcpg'
import type { PCPGActivityEvent } from './types-activity'

// ============================================================================
// GENRE CATEGORIES FOR BEHAVIOR INFERENCE
// ============================================================================

/**
 * Genres considered primarily competitive
 */
const COMPETITIVE_GENRES: ReadonlySet<string> = new Set([
  'fps',
  'moba',
  'battle_royale',
  'sports',
  'racing'
])

/**
 * Genres considered primarily cooperative
 */
const COOPERATIVE_GENRES: ReadonlySet<string> = new Set([
  'mmo',
  'strategy',
  'puzzle'
])

/**
 * Genres associated with exploration
 */
const EXPLORATION_GENRES: ReadonlySet<string> = new Set([
  'rpg',
  'sandbox',
  'mmo'
])

// ============================================================================
// PROCESSOR CONFIGURATION
// ============================================================================

/**
 * Configuration for activity processing
 */
export interface ActivityProcessorConfig {
  /**
   * How much each event affects personality scores (0-1)
   * Lower = slower adaptation, Higher = faster adaptation
   */
  adaptationRate: number

  /**
   * Maximum change per event (capped)
   */
  maxDeltaPerEvent: number

  /**
   * Whether to apply decay to older traits
   */
  enableDecay: boolean

  /**
   * Decay factor per event (0-1)
   * Only applies if enableDecay is true
   */
  decayFactor: number
}

const DEFAULT_CONFIG: ActivityProcessorConfig = {
  adaptationRate: 0.01,
  maxDeltaPerEvent: 0.05,
  enableDecay: false,
  decayFactor: 0.001
}

// ============================================================================
// ACTIVITY PROCESSOR
// ============================================================================

/**
 * Processes PCPG activity events and updates profiles incrementally
 *
 * Inspired by game AI patterns:
 * - Incremental state updates (not full rebuilds)
 * - Event-driven personality evolution
 * - Trend tracking over time
 */
export class PCPGActivityProcessor {
  private config: ActivityProcessorConfig

  constructor(config: Partial<ActivityProcessorConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config }
  }

  /**
   * Process a single activity event and return updated profile
   */
  processEvent(
    event: PCPGActivityEvent,
    currentProfile: PCPGGaming
  ): PCPGGaming {
    // Clone profile to avoid mutations
    const updated = JSON.parse(JSON.stringify(currentProfile)) as PCPGGaming

    switch (event.verb) {
      case 'game_played':
        this.processGamePlayed(event, updated)
        break
      case 'match_completed':
        this.processMatchCompleted(event, updated)
        break
      case 'achievement_unlocked':
        this.processAchievementUnlocked(event, updated)
        break
      case 'rank_changed':
        this.processRankChanged(event, updated)
        break
      case 'friend_added':
        this.processFriendAdded(event, updated)
        break
      default:
        // Unknown event type, no changes
        break
    }

    return updated
  }

  /**
   * Process multiple events in sequence
   */
  processEvents(
    events: PCPGActivityEvent[],
    initialProfile: PCPGGaming
  ): PCPGGaming {
    // Sort by timestamp (oldest first)
    const sorted = [...events].sort((a, b) => a.timestamp - b.timestamp)

    return sorted.reduce(
      (profile, event) => this.processEvent(event, profile),
      initialProfile
    )
  }

  // ============================================================================
  // PRIVATE EVENT PROCESSORS
  // ============================================================================

  private processGamePlayed(event: PCPGActivityEvent, profile: PCPGGaming): void {
    const genre = event.context?.genre as GameGenre | undefined
    if (!genre) return

    // Update competition based on genre
    if (COMPETITIVE_GENRES.has(genre)) {
      const delta = this.calculateDelta(profile.play_style.competition, 0.8)
      profile.play_style.competition = this.clamp(
        profile.play_style.competition + delta
      )
    }

    // Update cooperation based on genre
    if (COOPERATIVE_GENRES.has(genre)) {
      const delta = this.calculateDelta(profile.play_style.cooperation, 0.7)
      profile.play_style.cooperation = this.clamp(
        profile.play_style.cooperation + delta
      )
    }

    // Update exploration based on genre
    if (EXPLORATION_GENRES.has(genre)) {
      const delta = this.calculateDelta(profile.play_style.exploration, 0.6)
      profile.play_style.exploration = this.clamp(
        profile.play_style.exploration + delta
      )
    }
  }

  private processMatchCompleted(event: PCPGActivityEvent, profile: PCPGGaming): void {
    const result = event.context?.match_result
    if (!result) return

    // Win increases competition desire, loss may decrease or increase (grinding)
    if (result === 'win') {
      const delta = this.calculateDelta(profile.play_style.competition, 0.85)
      profile.play_style.competition = this.clamp(
        profile.play_style.competition + delta
      )

      // Also slightly increase win rate
      if (profile.skill_profile.performance) {
        const currentWinRate = profile.skill_profile.performance.win_rate
        profile.skill_profile.performance.win_rate = Math.min(1, currentWinRate + 0.001)
      }
    } else if (result === 'loss') {
      // Loss might decrease competition or increase it (determination)
      // We'll make it neutral to avoid over-correction
    }
  }

  private processAchievementUnlocked(event: PCPGActivityEvent, profile: PCPGGaming): void {
    const achievement = event.context?.achievement
    if (!achievement) return

    // Add to notable achievements if rare enough
    if (achievement.rarity !== undefined && achievement.rarity < 0.1) {
      const newAchievement = {
        platform: 'activity' as const,
        game: event.context?.game_id || 'unknown',
        achievement_id: achievement.id,
        name: achievement.name || achievement.id,
        description: '',
        rarity: achievement.rarity,
        unlocked_at: new Date().toISOString()
      }

      // Avoid duplicates
      const exists = profile.achievements.notable.some(
        a => a.achievement_id === achievement.id
      )

      if (!exists) {
        profile.achievements.notable.push(newAchievement)

        // Keep only top 20 by rarity
        profile.achievements.notable.sort((a, b) => a.rarity - b.rarity)
        if (profile.achievements.notable.length > 20) {
          profile.achievements.notable = profile.achievements.notable.slice(0, 20)
        }
      }
    }

    // Increment achievement count
    profile.achievements.stats.forEach(stat => {
      stat.unlocked += 1
      if (stat.total > 0) {
        stat.completion_rate = Math.min(1, stat.unlocked / stat.total)
      }
    })
  }

  private processRankChanged(event: PCPGActivityEvent, profile: PCPGGaming): void {
    const rankChange = event.context?.rank_change
    if (!rankChange) return

    const gameId = event.context?.game_id || 'unknown'

    // Find or create ranking entry
    let ranking = profile.skill_profile.rankings.find(r => r.game === gameId)

    if (!ranking) {
      ranking = {
        platform: 'activity' as const,
        game: gameId,
        rank: rankChange.to,
        tier: undefined,
        percentile: undefined
      }
      profile.skill_profile.rankings.push(ranking)
    } else {
      ranking.rank = rankChange.to
    }

    // Could infer tier from rank string here if needed
  }

  private processFriendAdded(event: PCPGActivityEvent, profile: PCPGGaming): void {
    // Update social preferences
    const currentFriends = profile.social.friends.reduce(
      (sum, f) => sum + f.friend_count,
      0
    )

    // If user has many friends, they're likely more social
    if (currentFriends > 10) {
      profile.social.preferences.play_with_friends = true
    }
    if (currentFriends > 50) {
      profile.social.preferences.open_to_group_invites = true
    }
  }

  // ============================================================================
  // PRIVATE HELPERS
  // ============================================================================

  /**
   * Calculate the delta to apply based on current value and target
   */
  private calculateDelta(current: number, target: number): number {
    const diff = target - current
    let delta = diff * this.config.adaptationRate

    // Cap the delta
    delta = Math.max(-this.config.maxDeltaPerEvent, Math.min(this.config.maxDeltaPerEvent, delta))

    return delta
  }

  /**
   * Clamp a value to 0-1 range
   */
  private clamp(value: number): number {
    return Math.max(0, Math.min(1, value))
  }
}

// ============================================================================
// SINGLETON EXPORT
// ============================================================================

export const pcpgActivityProcessor = new PCPGActivityProcessor()
```

**Step 2: Export from index**

Add to `packages/core/src/index.ts`:

```typescript
// Activity processor
export * from './activity-processor'
```

**Step 3: Commit**

```bash
git add packages/core/src/activity-processor.ts packages/core/src/index.ts
git commit -m "feat(core): add PCPG activity processor

- Process gaming events incrementally
- Update play style based on game genres
- Handle achievements, rank changes, friends
- Configurable adaptation rate and delta caps

Refs: 2026-02-18-pcp-activity-stream-research"
```

---

### Task 7: Write Tests for Activity Processor

**Files:**
- Create: `packages/core/src/__tests__/activity-processor.test.ts`

**Step 1: Write the test file**

Create `packages/core/src/__tests__/activity-processor.test.ts`:

```typescript
import { describe, it, expect } from 'vitest'
import {
  PCPGActivityProcessor,
  pcpgActivityProcessor
} from '../activity-processor'
import {
  gamePlayed,
  matchCompleted,
  achievementUnlocked,
  rankChanged,
  friendAdded
} from '../activity-factory'
import { createEmptyPlayStyle, createEmptyPCPGGaming } from '../types-pcpg'
import type { PCPGGaming } from '../types-pcpg'

// Helper to create a minimal PCPG profile for testing
function createTestProfile(): PCPGGaming {
  return {
    play_style: createEmptyPlayStyle(),
    platforms: {
      linked: [],
      primary: '',
      aggregate: {
        total_playtime_hours: 0,
        total_games_owned: 0,
        total_achievements: 0
      }
    },
    achievements: {
      notable: [],
      stats: [],
      trophy_summary: { bronze: 0, silver: 0, gold: 0, platinum: 0 }
    },
    social: {
      friends: [],
      affiliations: [],
      preferences: {
        play_with_friends: true,
        open_to_group_invites: true,
        voice_chat: 'friends_only'
      }
    },
    skill_profile: {
      by_genre: [],
      rankings: [],
      performance: {
        total_matches: 0,
        win_rate: 0
      }
    }
  }
}

describe('PCPGActivityProcessor', () => {
  describe('processEvent', () => {
    it('returns unchanged profile for unknown event types', () => {
      const processor = new PCPGActivityProcessor()
      const profile = createTestProfile()

      const event = {
        id: 'test',
        timestamp: Date.now() * 1000,
        verb: 'level_up' as const,
        object: 'character'
      }

      const result = processor.processEvent(event, profile)
      expect(result).toEqual(profile)
    })
  })

  describe('gamePlayed processing', () => {
    it('increases competition for competitive games', () => {
      const processor = new PCPGActivityProcessor({ adaptationRate: 0.1 })
      const profile = createTestProfile()
      const initialCompetition = profile.play_style.competition

      const event = gamePlayed('cs2', 'Counter-Strike 2', {
        genre: 'fps',
        playtimeMinutes: 60
      })

      const result = processor.processEvent(event, profile)

      expect(result.play_style.competition).toBeGreaterThan(initialCompetition)
    })

    it('increases cooperation for cooperative games', () => {
      const processor = new PCPGActivityProcessor({ adaptationRate: 0.1 })
      const profile = createTestProfile()
      const initialCooperation = profile.play_style.cooperation

      const event = gamePlayed('wow', 'World of Warcraft', {
        genre: 'mmo',
        playtimeMinutes: 120
      })

      const result = processor.processEvent(event, profile)

      expect(result.play_style.cooperation).toBeGreaterThan(initialCooperation)
    })

    it('does not modify profile without genre', () => {
      const processor = new PCPGActivityProcessor()
      const profile = createTestProfile()

      const event = gamePlayed('unknown-game', 'Unknown Game', {})

      const result = processor.processEvent(event, profile)

      expect(result.play_style).toEqual(profile.play_style)
    })
  })

  describe('matchCompleted processing', () => {
    it('increases competition on win', () => {
      const processor = new PCPGActivityProcessor({ adaptationRate: 0.1 })
      const profile = createTestProfile()
      const initialCompetition = profile.play_style.competition

      const event = matchCompleted('valorant', 'win', { score: 13 })

      const result = processor.processEvent(event, profile)

      expect(result.play_style.competition).toBeGreaterThan(initialCompetition)
    })

    it('updates win rate on win', () => {
      const processor = new PCPGActivityProcessor()
      const profile = createTestProfile()

      const event = matchCompleted('valorant', 'win')

      const result = processor.processEvent(event, profile)

      expect(result.skill_profile.performance.win_rate).toBeGreaterThan(0)
    })
  })

  describe('achievementUnlocked processing', () => {
    it('adds rare achievements to notable list', () => {
      const processor = new PCPGActivityProcessor()
      const profile = createTestProfile()

      const event = achievementUnlocked('ow2', 'ach_rare', {
        achievementName: 'Rare Achievement',
        rarity: 0.05 // 5% of players
      })

      const result = processor.processEvent(event, profile)

      expect(result.achievements.notable).toHaveLength(1)
      expect(result.achievements.notable[0].achievement_id).toBe('ach_rare')
    })

    it('ignores common achievements', () => {
      const processor = new PCPGActivityProcessor()
      const profile = createTestProfile()

      const event = achievementUnlocked('ow2', 'ach_common', {
        achievementName: 'Common Achievement',
        rarity: 0.8 // 80% of players
      })

      const result = processor.processEvent(event, profile)

      expect(result.achievements.notable).toHaveLength(0)
    })

    it('does not add duplicate achievements', () => {
      const processor = new PCPGActivityProcessor()
      const profile = createTestProfile()

      const event = achievementUnlocked('ow2', 'ach_rare', {
        rarity: 0.05
      })

      // Process same event twice
      let result = processor.processEvent(event, profile)
      result = processor.processEvent(event, result)

      expect(result.achievements.notable).toHaveLength(1)
    })
  })

  describe('rankChanged processing', () => {
    it('updates existing ranking', () => {
      const processor = new PCPGActivityProcessor()
      const profile = createTestProfile()
      profile.skill_profile.rankings.push({
        platform: 'activity',
        game: 'valorant',
        rank: 'Gold'
      })

      const event = rankChanged('valorant', 'Platinum', { oldRank: 'Gold' })

      const result = processor.processEvent(event, profile)

      expect(result.skill_profile.rankings[0].rank).toBe('Platinum')
    })

    it('creates new ranking if not exists', () => {
      const processor = new PCPGActivityProcessor()
      const profile = createTestProfile()

      const event = rankChanged('cs2', 'Global Elite')

      const result = processor.processEvent(event, profile)

      expect(result.skill_profile.rankings).toHaveLength(1)
      expect(result.skill_profile.rankings[0].game).toBe('cs2')
      expect(result.skill_profile.rankings[0].rank).toBe('Global Elite')
    })
  })

  describe('friendAdded processing', () => {
    it('updates social preferences for active social users', () => {
      const processor = new PCPGActivityProcessor()
      const profile = createTestProfile()

      // Add friends first
      profile.social.friends = [
        { platform: 'steam', friend_count: 20 }
      ]

      const event = friendAdded('player_new')

      const result = processor.processEvent(event, profile)

      expect(result.social.preferences.play_with_friends).toBe(true)
    })
  })

  describe('processEvents (batch)', () => {
    it('processes multiple events in sequence', () => {
      const processor = new PCPGActivityProcessor({ adaptationRate: 0.1 })
      const profile = createTestProfile()

      const events = [
        gamePlayed('cs2', 'CS2', { genre: 'fps' }),
        matchCompleted('cs2', 'win'),
        achievementUnlocked('cs2', 'ach_1', { rarity: 0.05 })
      ]

      const result = processor.processEvents(events, profile)

      // Competition should have increased from both game and match
      expect(result.play_style.competition).toBeGreaterThan(0.5)

      // Achievement should be added
      expect(result.achievements.notable).toHaveLength(1)
    })

    it('processes events in timestamp order', () => {
      const processor = new PCPGActivityProcessor({ adaptationRate: 0.1 })
      const profile = createTestProfile()

      // Events out of order
      const events = [
        { ...matchCompleted('cs2', 'win'), timestamp: 3000000 },
        { ...gamePlayed('cs2', 'CS2', { genre: 'fps' }), timestamp: 1000000 },
        { ...achievementUnlocked('cs2', 'ach', { rarity: 0.05 }), timestamp: 2000000 }
      ]

      // Should process in timestamp order: game -> achievement -> match
      const result = processor.processEvents(events, profile)

      // Should still work correctly
      expect(result.play_style.competition).toBeGreaterThan(0)
      expect(result.achievements.notable).toHaveLength(1)
    })
  })

  describe('configuration', () => {
    it('respects adaptation rate', () => {
      const slowProcessor = new PCPGActivityProcessor({ adaptationRate: 0.01 })
      const fastProcessor = new PCPGActivityProcessor({ adaptationRate: 0.1 })

      const event = gamePlayed('cs2', 'CS2', { genre: 'fps' })

      const slowResult = slowProcessor.processEvent(event, createTestProfile())
      const fastResult = fastProcessor.processEvent(event, createTestProfile())

      // Faster adaptation should result in larger change
      expect(fastResult.play_style.competition)
        .toBeGreaterThan(slowResult.play_style.competition)
    })

    it('respects max delta cap', () => {
      const processor = new PCPGActivityProcessor({
        adaptationRate: 1.0,
        maxDeltaPerEvent: 0.02
      })

      const profile = createTestProfile()
      const event = gamePlayed('cs2', 'CS2', { genre: 'fps' })

      const result = processor.processEvent(event, profile)

      // Should be capped at 0.02 even with high adaptation rate
      const delta = result.play_style.competition - profile.play_style.competition
      expect(delta).toBeLessThanOrEqual(0.02)
    })
  })
})
```

**Step 2: Run tests**

Run: `cd packages/core && pnpm test activity-processor`
Expected: All tests pass

**Step 3: Commit**

```bash
git add packages/core/src/__tests__/activity-processor.test.ts
git commit -m "test(core): add activity processor tests

- Test individual event processing
- Test batch event processing
- Test configuration options
- Test genre-based personality updates

Refs: 2026-02-18-pcp-activity-stream-research"
```

---

## Part D: Final Integration

### Task 8: Build and Verify All Tests Pass

**Files:**
- N/A (verification only)

**Step 1: Run all core package tests**

Run: `cd packages/core && pnpm test`
Expected: All tests pass

**Step 2: Build the package**

Run: `cd packages/core && pnpm build`
Expected: Build succeeds

**Step 3: Run type checking**

Run: `cd packages/core && pnpm typecheck` (or `tsc --noEmit`)
Expected: No type errors

---

### Task 9: Update Documentation

**Files:**
- Create: `packages/core/docs/ACTIVITY_STREAM.md`

**Step 1: Create documentation**

Create `packages/core/docs/ACTIVITY_STREAM.md`:

```markdown
# PCP Activity Stream

**Status:** Experimental
**Since:** v2.0.0
**Binary Section:** 11

## Overview

The Activity Stream enables "living profiles" - personalities that evolve in real-time based on user activity. Inspired by game AI patterns from titles like Red Dead Redemption 2 and Baldur's Gate 3.

## Quick Start

```typescript
import {
  createGamingEvent,
  gamePlayed,
  matchCompleted,
  PCPGActivityProcessor
} from '@idiomark/core'

// Create a gaming event
const event = gamePlayed('cs2', 'Counter-Strike 2', {
  genre: 'fps',
  playtimeMinutes: 60
})

// Process events into profile updates
const processor = new PCPGActivityProcessor()
const updatedProfile = processor.processEvent(event, currentProfile)
```

## Event Types

### RawActivityEvent

Base event type for all activity:

```typescript
interface RawActivityEvent {
  id: string          // UUID v7 (time-sortable)
  timestamp: number   // Microseconds since epoch
  verb: string        // Action (e.g., 'game_played')
  object: string      // What was acted on
  context?: object    // Additional context
  ttl?: number        // Optional expiration
}
```

### Gaming Events

Specialized events for PCPG:

```typescript
// Game played
gamePlayed('cs2', 'Counter-Strike 2', {
  genre: 'fps',
  playtimeMinutes: 60,
  platform: 'pc'
})

// Match completed
matchCompleted('valorant', 'win', {
  score: 13,
  position: 1
})

// Achievement unlocked
achievementUnlocked('ow2', 'headshot_master', {
  achievementName: 'Headshot Master',
  rarity: 0.05
})

// Rank changed
rankChanged('ow2', 'Platinum', { oldRank: 'Gold' })
```

## Activity Processor

The `PCPGActivityProcessor` incrementally updates profiles:

```typescript
const processor = new PCPGActivityProcessor({
  adaptationRate: 0.01,     // How fast personality changes
  maxDeltaPerEvent: 0.05,   // Max change per event
  enableDecay: false       // Whether old traits decay
})

// Single event
const updated = processor.processEvent(event, profile)

// Batch events (processed in timestamp order)
const updated = processor.processEvents(events, profile)
```

## Personality Evolution

Events affect personality dimensions based on game characteristics:

| Genre | Increases |
|-------|-----------|
| FPS, MOBA, Battle Royale | Competition |
| MMO, Strategy | Cooperation |
| RPG, Sandbox, MMO | Exploration |

## Binary Format

Activity Stream uses **Section 11** in the binary format:

```typescript
interface ActivityStreamSection {
  storage_mode: 'raw_events' | 'aggregated_metrics' | 'both'
  raw_events?: RawEventsContainer
  metrics?: MetricsContainer
  time_range: { from: string, to: string }
  generated_at: string
  schema_version: '1.0.0'
}
```

## References

- [Design Doc](../../docs/plans/2026-02-18-pcp-activity-stream-research.md)
- [Binary Spec](../../docs/plans/2026-02-13-pcp-binary-format-specification.md)
- [PCPG Types](./types-pcpg.ts)
```

**Step 2: Commit**

```bash
git add packages/core/docs/ACTIVITY_STREAM.md
git commit -m "docs(core): add activity stream documentation

- Quick start guide
- Event types reference
- Activity processor usage
- Personality evolution mapping

Refs: 2026-02-18-pcp-activity-stream-research"
```

---

## Summary

This implementation plan creates:

1. **types-activity.ts** - Core types and Zod schemas for activity events
2. **activity-factory.ts** - Factory functions for creating events with proper IDs/timestamps
3. **activity-processor.ts** - Incremental profile updates from events
4. **Tests** - Comprehensive test coverage for all components
5. **Documentation** - Usage guide for developers

**Estimated Time:** 2-3 hours for implementation + testing

**Next Steps After This Plan:**
- Phase 3: Binary Section Implementation (parser/writer)
- Phase 4: Aggregation Engine
- Phase 5: Sync & Privacy Integration
- Phase 6: SDK & Documentation

---

**Plan complete and saved to `docs/plans/2026-02-18-pcp-activity-stream-implementation.md`.**

**Two execution options:**

1. **Subagent-Driven (this session)** - I dispatch fresh subagent per task, review between tasks, fast iteration

2. **Parallel Session (separate)** - Open new session with executing-plans, batch execution with checkpoints

**Which approach?**
