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
} from '@pcp/core'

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

## API Reference

### Factory Functions

| Function | Description |
|----------|-------------|
| `createActivityEvent(options)` | Create a raw activity event |
| `createGamingEvent(options)` | Create a PCPG gaming event |
| `gamePlayed(id, name, opts)` | Create game played event |
| `matchCompleted(id, result, opts)` | Create match completed event |
| `achievementUnlocked(gameId, achId, opts)` | Create achievement event |
| `rankChanged(gameId, newRank, opts)` | Create rank change event |
| `friendAdded(platformId, opts)` | Create friend added event |

### Timestamp Utilities

| Function | Description |
|----------|-------------|
| `getMicroseconds()` | Get current timestamp in microseconds |
| `dateToMicroseconds(date)` | Convert Date to microseconds |
| `microsecondsToDate(micros)` | Convert microseconds to Date |
| `generateUUIDv7()` | Generate time-sortable UUID |

### Processor

| Method | Description |
|--------|-------------|
| `processor.processEvent(event, profile)` | Process single event |
| `processor.processEvents(events, profile)` | Process batch (sorted by timestamp) |

## References

- [Design Doc](../../docs/plans/2026-02-18-pcp-activity-stream-research.md)
- [Implementation Plan](../../docs/plans/2026-02-18-pcp-activity-stream-implementation.md)
- [Binary Spec](../../docs/plans/2026-02-13-pcp-binary-format-specification.md)
- [PCPG Types](../src/types-pcpg.ts)
