# PCP Activity Stream Research Initiative

**Status:** DESIGN APPROVED
**Date:** 2026-02-18
**Version:** 1.0.0
**Target:** Binary Format V3.0.0 (Section 11)

---

## Executive Summary

This document defines the research initiative to design PCP's Activity Stream (Binary Section 11), informed by patterns from immersive game AI systems. The research will produce concrete schemas for `RawActivityEvent` and `AggregatedMetrics` that enable "living profiles" - personalities that evolve in real-time based on user activity.

**Key Insight:** Games like Red Dead Redemption 2, Baldur's Gate 3, and MMOs have solved the problem of creating "living, breathing" characters that remember, evolve, and respond. PCP can apply these patterns to create activity-driven personality profiles.

---

## Table of Contents

1. [Context & Motivation](#context--motivation)
2. [Research Domains](#research-domains)
3. [Alignment with Binary Spec](#alignment-with-binary-spec)
4. [Game AI Patterns](#game-ai-patterns)
5. [Schema Definitions](#schema-definitions)
6. [PCPG Integration](#pcpg-integration)
7. [Implementation Roadmap](#implementation-roadmap)
8. [Success Criteria](#success-criteria)

---

## Context & Motivation

### Current State (V1)

PCPG (PCP for Gaming) currently uses **extraction-based** profiles:

```
Platform APIs → Static Extraction → PCPG Profile (snapshot)
```

- Periodic pulls from Steam, Xbox, Epic, etc.
- Profiles are snapshots, not living entities
- No real-time updates or activity tracking

### Desired State (V2)

Activity Stream enables **event-based** living profiles:

```
User Actions → Activity Events → Real-time Profile Evolution
                    ↓
              Aggregated Metrics
                    ↓
              Updated PCPG Profile
```

- Events stream in real-time
- Profiles evolve incrementally
- Games/NPCs can respond to recent activity

### Why Research Game AI?

| Game | What It Demonstrates | PCP Application |
|------|---------------------|-----------------|
| Red Dead Redemption 2 | NPC memory of player actions | Activity event schemas |
| Baldur's Gate 3 | Relationship evolution | Aggregated metrics |
| MMOs (WoW, FFXIV) | Cross-server state sync | Conflict resolution |
| GTA RP (FiveM) | Open ecosystem identity | Cross-platform profiles |
| The Sims | Personality-driven behavior | NPC personalization |

---

## Research Domains

### Domain 1: NPC Memory Systems

**Research Questions:**
- How do games store/recall player interactions?
- What's the retention policy for different event types?
- How is memory decay implemented?

**Hypothesis:** Games use event sourcing with configurable TTLs and importance weighting.

### Domain 2: Relationship Engines

**Research Questions:**
- How do affinity/reputation scores change over time?
- What events trigger relationship state changes?
- How are relationship deltas computed?

**Hypothesis:** Relationships are derived state from event streams, recomputed periodically.

### Domain 3: Event Sourcing

**Research Questions:**
- What's the event schema used by games?
- How do games handle event conflicts?
- What's the balance between raw events and aggregated metrics?

**Hypothesis:** Games store both raw events (for replay) and aggregations (for performance).

### Domain 4: State Synchronization

**Research Questions:**
- How do MMOs keep profiles consistent across servers?
- What conflict resolution strategies work best?
- How is eventual consistency implemented?

**Hypothesis:** Last-write-wins with merkle tree verification for sync.

---

## Alignment with Binary Spec

### Existing Binary Specification

From `2026-02-13-pcp-binary-format-specification.md`:

```typescript
// Section 11: Activity Stream (already defined)
interface ActivityStreamSection {
  storage_mode: 'raw_events' | 'aggregated_metrics' | 'both',
  raw_events?: RawActivityEvent[],      // TO BE DEFINED
  metrics?: AggregatedMetrics[],         // TO BE DEFINED
  time_range: {
    from: string,
    to: string
  },
  generated_at: string
}

// Section flag already reserved
const HAS_ACTIVITY_STREAM = 0x00000020
```

### Research Deliverables

| Placeholder | Research Output |
|-------------|-----------------|
| `RawActivityEvent[]` | Event schema definition |
| `AggregatedMetrics[]` | Metrics schema definition |
| Transformation logic | Raw → Aggregated algorithms |
| PCPG integration | How activity updates profiles |

---

## Game AI Patterns

### Pattern 1: Event Sourcing vs State Snapshots

**What Games Do:**
- Store events (player killed X, talked to Y, chose option Z)
- Derive state from replaying events
- Keep event logs for replay/debugging

**Application to PCP:**

```typescript
// Current: State snapshot only
{
  "play_style": { "competition": 0.85 },
  "achievements": [...]
}

// V2: Event stream + derived state
{
  "events": [
    { "verb": "game_played", "game": "cs2", "result": "win", "ts": 1739847600000000 },
    { "verb": "achievement_unlocked", "achievement": "headshot_master", "ts": 1739847612000000 }
  ],
  "derived_state": {
    "play_style": { "competition": 0.87 },  // Incremented from event
    "recent_trend": "more_competitive"
  }
}
```

### Pattern 2: NPC Memory Systems

**What Games Do:**
- Short-term memory: Recent interactions (last N events)
- Long-term memory: Significant events (killed their friend)
- Relationship state: Affinity score (-100 to +100)
- Memory decay: Older events have less impact

**Application to PCP:**
- Track interactions with platforms/services
- Derive relationship scores from interaction patterns
- Implement memory decay for stale data

### Pattern 3: Behavior Trees with Personality

**What Games Do:**

```
Selector (What should NPC do?)
├── Sequence (Is player competitive?)
│   ├── Condition: profile.competition > 0.7
│   └── Action: ChallengeMode()
├── Sequence (Is player explorative?)
│   ├── Condition: profile.exploration > 0.6
│   └── Action: OfferSideQuest()
└── Action: DefaultResponse()
```

**Application to PCP:**
- PCP profiles drive NPC behavior trees
- Personality traits become condition weights
- Enables "any NPC responds to my personality"

### Pattern 4: Cross-Server State Sync

**What MMOs Do:**
- Authoritative server: One source of truth
- Conflict resolution: Last-write-wins or merge
- Eventual consistency: Accept temporary divergence
- Merkle trees: Efficient sync verification

**Application to PCP:**
- Existing `@idiomark/sync` package handles this
- Activity stream needs similar conflict resolution
- Event sourcing with unique IDs

---

## Schema Definitions

### RawActivityEvent Schema

```typescript
interface RawActivityEvent {
  // Core fields (required)
  id: string                    // UUID v7 for time-ordering
  timestamp: number             // Microseconds since epoch
  verb: string                  // Past-tense action
  object: string                // What was acted on

  // Optional context
  actor?: string                // Who caused it (if not self)
  context?: Record<string, unknown>  // Additional context (keep small)
  ttl?: number                  // Time-to-live in seconds

  // Integrity
  checksum?: string             // Optional event checksum
}

// Standard verbs (extensible)
type ActivityVerb =
  // Authentication
  | 'logged_in'
  | 'logged_out'

  // Profile management
  | 'profile_created'
  | 'profile_updated'
  | 'profile_exported'

  // Extraction
  | 'extraction_started'
  | 'extraction_completed'
  | 'extraction_failed'

  // Gaming (PCPG)
  | 'game_played'
  | 'match_completed'
  | 'achievement_unlocked'
  | 'rank_changed'
  | 'friend_added'

  // Commerce
  | 'purchase_made'
  | 'wishlist_updated'

  // Custom (application-specific)
  | string
```

### AggregatedMetrics Schema

```typescript
interface AggregatedMetrics {
  // Time window for this aggregation
  window: 'hourly' | 'daily' | 'weekly' | 'monthly'

  // Time range covered
  time_range: {
    from: string    // ISO timestamp
    to: string      // ISO timestamp
  }

  // General activity summary
  activity_summary: {
    total_events: number
    unique_verbs: string[]
    peak_activity_hour: number    // 0-23
    most_frequent_verb: string
    most_frequent_object: string
  }

  // PCPG-specific metrics (optional)
  gaming_metrics?: {
    sessions_played: number
    games_played: string[]
    genres_played: GameGenre[]
    competition_trend: number     // -1 to 1 (more/less competitive)
    cooperation_trend: number     // -1 to 1
    social_interactions: number
    achievements_unlocked: number
    rank_changes: Array<{
      game: string
      old_rank?: string
      new_rank: string
    }>
  }

  // Computed personality deltas (optional)
  personality_deltas?: {
    voice_changes?: Partial<Voice>
    pattern_changes?: Partial<WritingPatterns>
    domain_changes?: DomainDelta[]
  }

  // Metadata
  computed_at: string            // When this was computed
  computation_version: string    // Schema version used
}

interface DomainDelta {
  domain: string
  confidence_delta: number       // Change in confidence
  evidence: string[]             // What triggered the change
}
```

### ActivityStreamSection (Complete)

```typescript
interface ActivityStreamSection {
  // Storage mode
  storage_mode: 'raw_events' | 'aggregated_metrics' | 'both'

  // Raw events (if included)
  raw_events?: {
    events: RawActivityEvent[]
    count: number
    oldest_timestamp: number
    newest_timestamp: number
  }

  // Aggregated metrics (if included)
  metrics?: {
    aggregations: AggregatedMetrics[]
    last_computed: string
    computation_interval: 'hourly' | 'daily' | 'weekly'
  }

  // Global time range
  time_range: {
    from: string
    to: string
  }

  // Section metadata
  generated_at: string
  schema_version: string

  // Privacy settings (per binary spec)
  sharing_permissions: SectionPermissions
}
```

---

## PCPG Integration

### Current PCPG Normalizer (V1)

```typescript
// From pcpg-normalizer.ts
normalize(aggregated: AggregatedPlatformData): PCPGGaming {
  return {
    play_style: this.inferPlayStyle(aggregated),
    platforms: this.normalizePlatforms(aggregated),
    achievements: this.normalizeAchievements(aggregated),
    social: this.normalizeSocial(aggregated),
    skill_profile: this.inferSkillProfile(aggregated)
  }
}
```

### V2 Activity-Driven Updates

```typescript
// Activity events can incrementally update PCPG profile
interface PCPGActivityEvent extends RawActivityEvent {
  verb: ActivityVerb

  // Gaming-specific context
  gaming_context?: {
    game_id?: string
    match_result?: 'win' | 'loss' | 'draw'
    rank_change?: { from?: string; to: string }
    achievement?: { id: string; rarity: number }
    playtime_minutes?: number
    genre?: GameGenre
  }
}

// Incremental profile updater
class PCPGActivityProcessor {
  processEvent(event: PCPGActivityEvent, current: PCPGGaming): PCPGGaming {
    switch (event.verb) {
      case 'match_completed':
        return this.updateSkillProfile(current, event)
      case 'achievement_unlocked':
        return this.addAchievement(current, event)
      case 'game_played':
        return this.updatePlayStyle(current, event)
      default:
        return current
    }
  }

  private updatePlayStyle(profile: PCPGGaming, event: PCPGActivityEvent): PCPGGaming {
    const genre = event.gaming_context?.genre
    if (!genre) return profile

    // Incrementally adjust competition score based on competitive games
    if (COMPETITIVE_GENRES.has(genre)) {
      profile.play_style.competition = Math.min(1,
        profile.play_style.competition + 0.01
      )
    }

    return profile
  }
}
```

### Activity → Profile Evolution

```
┌─────────────────────────────────────────────────────────────────┐
│  Activity Stream Section 11                                     │
│  ├── Raw Events (append-only log)                               │
│  │   ├── game_played: CS2, win                                 │
│  │   ├── achievement_unlocked: headshot_master                  │
│  │   └── rank_changed: Gold → Platinum                          │
│  │                                                              │
│  └── Aggregated Metrics (computed periodically)                  │
│      ├── competition_trend: +0.05                               │
│      ├── sessions_this_week: 12                                 │
│      └── personality_deltas: { competition: +0.02 }             │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  PCPG Extension (updated from activity)                          │
│  ├── play_style.competition: 0.85 → 0.87                        │
│  ├── skill_profile.rankings: [..., {rank: "Platinum"}]         │
│  └── achievements.notable: [..., headshot_master]              │
└─────────────────────────────────────────────────────────────────┘
```

---

## Implementation Roadmap

### Phase 1: Research & Validation (Weeks 1-2)

- [ ] Deep-dive into Red Dead RDR2 NPC systems (public docs, GDC talks)
- [ ] Analyze Baldur's Gate 3 relationship tracking
- [ ] Study MMO state synchronization patterns
- [ ] Validate event schema against real use cases
- [ ] Document findings in research appendix

### Phase 2: Schema Finalization (Weeks 3-4)

- [ ] Finalize `RawActivityEvent` schema
- [ ] Finalize `AggregatedMetrics` schema
- [ ] Define standard verb taxonomy
- [ ] Create TypeScript interfaces in `@idiomark/core`
- [ ] Write JSON Schema for validation

### Phase 3: Binary Section Implementation (Weeks 5-8)

- [ ] Implement Activity Stream section parser
- [ ] Implement Activity Stream section writer
- [ ] Add compression support (zstd for activity data)
- [ ] Add to binary format validation
- [ ] Update section index handling

### Phase 4: Aggregation Engine (Weeks 9-12)

- [ ] Build raw → aggregated transformation
- [ ] Implement time-window aggregations
- [ ] Build PCPG activity processor
- [ ] Add incremental profile updates
- [ ] Performance testing at scale

### Phase 5: Sync & Privacy (Weeks 13-14)

- [ ] Integrate with `@idiomark/sync` for real-time updates
- [ ] Implement event conflict resolution
- [ ] Add privacy controls per binary spec
- [ ] User dashboard for activity visibility

### Phase 6: Documentation & SDK (Weeks 15-16)

- [ ] Update binary format spec with final schemas
- [ ] Write activity stream developer guide
- [ ] Add SDK methods for activity logging
- [ ] Create example implementations

---

## Success Criteria

### Research Success

- [ ] Event schema validated against 3+ game AI patterns
- [ ] Aggregation logic tested with real activity data
- [ ] PCPG integration produces measurable profile evolution
- [ ] Conflict resolution handles concurrent updates

### Technical Success

- [ ] Activity Stream Section 11 passes binary validation
- [ ] Raw events compress to < 50% of original size
- [ ] Aggregation computation completes in < 100ms for 10K events
- [ ] Sync resolves conflicts without data loss

### Product Success

- [ ] Gaming profiles update in response to activity
- [ ] NPCs can query recent activity for personalization
- [ ] Users can control activity visibility
- [ ] Activity stream adds value without overwhelming storage

---

## References

- Binary Format Spec: `docs/plans/2026-02-13-pcp-binary-format-specification.md`
- PCPG Design: `docs/plans/2026-02-15-pcpg-design.md`
- PCPG Types: `packages/core/src/types-pcpg.ts`
- PCPG Normalizer: `packages/core/src/pcpg-normalizer.ts`
- Sync Package: `packages/sync/`

---

## Appendix: Game AI Research Sources

### Primary Sources (To Be Studied)

1. **Red Dead Redemption 2**
   - GDC talks on NPC AI
   - Public documentation on memory systems
   - Modding community insights

2. **Baldur's Gate 3**
   - Larian dev blogs on relationship systems
   - GDC presentations on consequence tracking
   - Community analysis of flag systems

3. **MMO Architecture**
   - WoW server architecture papers
   - FFXIV world server documentation
   - EVE Online scalability talks

4. **Open Platforms**
   - FiveM (GTA RP) identity systems
   - Minecraft server player data
   - Roblox cross-game identity

### Research Questions to Answer

1. What's the average event size in game activity logs?
2. How long do games retain activity history?
3. What's the typical aggregation interval?
4. How do games handle privacy in activity feeds?
5. What conflict resolution works best for distributed activity?

---

**Document Version:** 1.0.0
**Status:** Approved for Implementation Planning
**Last Updated:** 2026-02-18
**Next Step:** Invoke writing-plans skill for detailed implementation plan
