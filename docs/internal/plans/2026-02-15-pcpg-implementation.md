# PCPG (PEP-4) Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Implement PCPG (PCP for Gaming) as PEP-4, extending PCP with gaming-specific identity types and normalizer.

**Architecture:** PCPG adds a `extensions.pcpg` namespace with 5 data classes (PlayStyle, PlatformPresence, AchievementRecord, SocialGraph, SkillProfile). TypeScript types with Zod schemas for validation, following the patterns established in types-dev.ts (PCPD).

**Tech Stack:** TypeScript, Zod, Vitest

---

## Phase 1: PEP-4 Specification Document

### Task 1: Create PEP-4 Document

**Files:**
- Create: `peps-site/peps/pep-0004.md`

**Step 1: Create the PEP-4 document with frontmatter**

```markdown
---
pep: 4
title: PCPG - Gaming Extension
status: Draft
type: Standards Track
created: 2026-02-15
requires: PCP v1.0+
---

# Abstract

PCPG (PCP for Gaming) is a protocol extension specifically designed for the gaming industry. It extends the base PCP specification with gaming-specific traits, play style patterns, achievement tracking, and social graph data for creating portable gaming identities.

**Key features:**

- Gaming personality traits (play style, competition level, cooperation preferences)
- Cross-platform achievement and stats tracking
- Portable social graph (friends, guilds, clans)
- AI-readable profiles for NPC personalization
- Skill-based matchmaking data
- Optional age verification layer (ZK-proof ready)

# Motivation

## The Problem

Gamers have fragmented identities across platforms:
- Steam achievements don't show on Xbox
- PlayStation trophies don't transfer to Epic Games
- No unified way to express gaming personality
- NPCs can't adapt to player preferences
- Matchmaking uses limited signals

## The Opportunity

By creating a gaming-focused extension, we enable:

- **Cross-platform identity** - One profile, all platforms
- **NPC personalization** - Games that adapt to play style
- **Better matchmaking** - Personality + skill matching
- **Social discovery** - Like-minded gamers finding each other
- **Age verification** - Regulatory compliance with privacy

# Specification

## Extended Schema

PCPG extends the core PCP schema with a `pcpg` namespace under `extensions`:

\`\`\`json
{
  "pcp": "1.0.0",
  "personality": {
    // Core PCP fields
  },
  "extensions": {
    "pcpg": {
      "version": "1.0.0",
      "gaming": {
        "play_style": {},
        "platforms": {},
        "achievements": {},
        "social": {},
        "skill_profile": {}
      }
    }
  }
}
\`\`\`

## PlayStyle

How a gamer approaches games.

\`\`\`typescript
interface PlayStyle {
  archetype: ("builder" | "fighter" | "explorer" | "social" | "creator")[];
  competition: number;  // 0-1
  cooperation: number;  // 0-1
  exploration: number;  // 0-1
  preferred_modes: ("competitive" | "cooperative" | "solo" | "casual")[];
  session: {
    avg_duration_minutes: number;
    preferred_time: "morning" | "afternoon" | "evening" | "night" | "variable";
    frequency: "daily" | "weekly" | "casual";
  };
}
\`\`\`

## PlatformPresence

Where a gamer plays.

\`\`\`typescript
interface PlatformPresence {
  linked: {
    platform: GamingPlatform;
    account_id: string;
    display_name: string;
    verified: boolean;
    last_sync: string;
  }[];
  primary: string;
  aggregate: {
    total_playtime_hours: number;
    total_games_owned: number;
    total_achievements: number;
  };
}

type GamingPlatform = "steam" | "xbox" | "playstation" | "epic" | "nintendo" | "discord" | "roblox" | "mobile";
\`\`\`

## AchievementRecord

What a gamer has accomplished.

\`\`\`typescript
interface AchievementRecord {
  notable: {
    platform: string;
    game: string;
    achievement_id: string;
    name: string;
    description: string;
    rarity: number;
    unlocked_at: string;
  }[];
  stats: {
    platform: string;
    total: number;
    unlocked: number;
    completion_rate: number;
  }[];
  trophy_summary?: {
    bronze: number;
    silver: number;
    gold: number;
    platinum: number;
  };
}
\`\`\`

## SocialGraph

Who a gamer plays with.

\`\`\`typescript
interface SocialGraph {
  friends: {
    platform: string;
    friend_count: number;
  }[];
  affiliations: {
    name: string;
    platform: string;
    game?: string;
    role: "member" | "officer" | "leader";
    joined_at: string;
  }[];
  preferences: {
    play_with_friends: number;
    open_to_group_invites: boolean;
    voice_chat: "always" | "sometimes" | "never";
  };
}
\`\`\`

## SkillProfile

How good a gamer is.

\`\`\`typescript
interface SkillProfile {
  by_genre: {
    genre: GameGenre[];
    estimated_mmr?: number;
    skill_level: "beginner" | "intermediate" | "advanced" | "expert";
    hours_played: number;
  }[];
  rankings: {
    platform: string;
    game: string;
    rank?: string;
    tier?: string;
    percentile?: number;
  }[];
  performance: {
    total_matches: number;
    win_rate: number;
    kda_ratio?: number;
  };
}

type GameGenre = "fps" | "moba" | "rpg" | "strategy" | "sports" | "racing" | "puzzle" | "sandbox";
\`\`\`

# Rationale

## Why a Separate Extension?

1. **Separation of concerns** - Not all PCP users are gamers
2. **Extensibility** - Gaming has unique data needs
3. **Versioning independence** - PCPG can evolve without changing core PCP
4. **Optional adoption** - Tools can support core PCP without PCPG

## Why These Specific Fields?

Based on:
- Gaming platform API capabilities
- Matchmaking algorithm needs
- NPC personalization requirements
- Player identity portability goals

# Backwards Compatibility

PCPG is **fully backwards-compatible** with PCP v1.0:

- Core PCP parsers can ignore the `extensions.pcpg` field
- PCPG profiles are valid PCP v1.0 files
- No breaking changes to the base schema

# Reference Implementation

**Repository:** pcp-protocol/pcpg
**npm Package:** @idiomark/pcpg
**Status:** In Development

# Security Considerations

## Privacy Concerns

- Gaming data could reveal personal patterns
- Platform account IDs need protection
- Social graph is sensitive

**Mitigation:**
- Friend counts only, no friend lists
- Optional field visibility controls
- Verification without exposing credentials

## Data Integrity

- Fake gaming profiles for manipulation
- Boosted stats for matchmaking abuse

**Mitigation:**
- Platform verification requirements
- Anomaly detection for suspicious patterns
- Cryptographic signing of profiles

# Test Cases

## Valid PCPG Profile

\`\`\`json
{
  "pcp": "1.0.0",
  "personality": {},
  "extensions": {
    "pcpg": {
      "version": "1.0.0",
      "gaming": {
        "play_style": {
          "archetype": ["explorer", "social"],
          "competition": 0.3,
          "cooperation": 0.8,
          "exploration": 0.9,
          "preferred_modes": ["cooperative", "casual"],
          "session": {
            "avg_duration_minutes": 120,
            "preferred_time": "evening",
            "frequency": "daily"
          }
        }
      }
    }
  }
}
\`\`\`

# Open Issues

- [ ] Finalize platform verification flow
- [ ] Define age verification integration
- [ ] Establish rarity thresholds for notable achievements

# Changelog

- **2026-02-15**: Initial PEP-4 specification

# Copyright

This PEP is licensed under [MIT License](https://opensource.org/licenses/MIT).

---

**Authors:** PCP Protocol Core Team
**Status:** Draft
**Type:** Standards Track
```

**Step 2: Verify file was created**

Run: `ls peps-site/peps/pep-0004.md`
Expected: File exists

**Step 3: Commit**

```bash
git add peps-site/peps/pep-0004.md
git commit -m "$(cat <<'EOF'
docs: add PEP-4 (PCPG) specification

Add Protocol Extension Proposal for gaming identity.
Includes play style, platforms, achievements, social graph, and skill profile.

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>
EOF
)"
```

---

## Phase 2: TypeScript Types and Zod Schemas

### Task 2: Create PCPG Types File

**Files:**
- Create: `packages/core/src/types-pcpg.ts`

**Step 1: Write the types file with Zod schemas and TypeScript interfaces**

```typescript
/**
 * PCPG (PCP for Gaming) Types
 *
 * Gaming personality and identity types for PCP Protocol
 * Following PCP principles: quantified, constrained, optional
 */

import { z } from 'zod'

// ============================================================
// Gaming Platform Types
// ============================================================

export const GamingPlatformSchema = z.enum([
  'steam',
  'xbox',
  'playstation',
  'epic',
  'nintendo',
  'discord',
  'roblox',
  'mobile',
  'riot',
  'battlenet'
])

export type GamingPlatform = z.infer<typeof GamingPlatformSchema>

export const GameGenreSchema = z.enum([
  'fps',
  'moba',
  'rpg',
  'strategy',
  'sports',
  'racing',
  'puzzle',
  'sandbox',
  'mmo',
  'battle_royale'
])

export type GameGenre = z.infer<typeof GameGenreSchema>

// ============================================================
// PlayStyle Schema and Types
// ============================================================

export const PlayStyleSchema = z.object({
  archetype: z.array(z.enum([
    'builder',
    'fighter',
    'explorer',
    'social',
    'creator'
  ])),

  competition: z.number().min(0).max(1),
  cooperation: z.number().min(0).max(1),
  exploration: z.number().min(0).max(1),

  preferred_modes: z.array(z.enum([
    'competitive',
    'cooperative',
    'solo',
    'casual'
  ])),

  session: z.object({
    avg_duration_minutes: z.number().positive(),
    preferred_time: z.enum([
      'morning',
      'afternoon',
      'evening',
      'night',
      'variable'
    ]),
    frequency: z.enum([
      'daily',
      'weekly',
      'casual'
    ])
  })
})

export interface PlayStyle extends z.infer<typeof PlayStyleSchema> {}

// ============================================================
// PlatformPresence Schema and Types
// ============================================================

export const LinkedPlatformSchema = z.object({
  platform: GamingPlatformSchema,
  account_id: z.string(),
  display_name: z.string(),
  verified: z.boolean(),
  last_sync: z.string().datetime()
})

export const PlatformPresenceSchema = z.object({
  linked: z.array(LinkedPlatformSchema),
  primary: z.string(),
  aggregate: z.object({
    total_playtime_hours: z.number().nonnegative(),
    total_games_owned: z.number().nonnegative(),
    total_achievements: z.number().nonnegative()
  })
})

export interface LinkedPlatform extends z.infer<typeof LinkedPlatformSchema> {}
export interface PlatformPresence extends z.infer<typeof PlatformPresenceSchema> {}

// ============================================================
// AchievementRecord Schema and Types
// ============================================================

export const NotableAchievementSchema = z.object({
  platform: z.string(),
  game: z.string(),
  achievement_id: z.string(),
  name: z.string(),
  description: z.string(),
  rarity: z.number().min(0).max(1),
  unlocked_at: z.string().datetime()
})

export const AchievementStatsSchema = z.object({
  platform: z.string(),
  total: z.number().nonnegative(),
  unlocked: z.number().nonnegative(),
  completion_rate: z.number().min(0).max(1)
})

export const TrophySummarySchema = z.object({
  bronze: z.number().nonnegative(),
  silver: z.number().nonnegative(),
  gold: z.number().nonnegative(),
  platinum: z.number().nonnegative()
})

export const AchievementRecordSchema = z.object({
  notable: z.array(NotableAchievementSchema),
  stats: z.array(AchievementStatsSchema),
  trophy_summary: TrophySummarySchema.optional()
})

export interface NotableAchievement extends z.infer<typeof NotableAchievementSchema> {}
export interface AchievementStats extends z.infer<typeof AchievementStatsSchema> {}
export interface TrophySummary extends z.infer<typeof TrophySummarySchema> {}
export interface AchievementRecord extends z.infer<typeof AchievementRecordSchema> {}

// ============================================================
// SocialGraph Schema and Types
// ============================================================

export const FriendsMetadataSchema = z.object({
  platform: z.string(),
  friend_count: z.number().nonnegative()
})

export const AffiliationSchema = z.object({
  name: z.string(),
  platform: z.string(),
  game: z.string().optional(),
  role: z.enum(['member', 'officer', 'leader']),
  joined_at: z.string().datetime()
})

export const SocialPreferencesSchema = z.object({
  play_with_friends: z.number().min(0).max(1),
  open_to_group_invites: z.boolean(),
  voice_chat: z.enum(['always', 'sometimes', 'never'])
})

export const SocialGraphSchema = z.object({
  friends: z.array(FriendsMetadataSchema),
  affiliations: z.array(AffiliationSchema),
  preferences: SocialPreferencesSchema
})

export interface FriendsMetadata extends z.infer<typeof FriendsMetadataSchema> {}
export interface Affiliation extends z.infer<typeof AffiliationSchema> {}
export interface SocialPreferences extends z.infer<typeof SocialPreferencesSchema> {}
export interface SocialGraph extends z.infer<typeof SocialGraphSchema> {}

// ============================================================
// SkillProfile Schema and Types
// ============================================================

export const GenreSkillSchema = z.object({
  genre: z.array(GameGenreSchema),
  estimated_mmr: z.number().positive().optional(),
  skill_level: z.enum(['beginner', 'intermediate', 'advanced', 'expert']),
  hours_played: z.number().nonnegative()
})

export const GameRankingSchema = z.object({
  platform: z.string(),
  game: z.string(),
  rank: z.string().optional(),
  tier: z.string().optional(),
  percentile: z.number().min(0).max(100).optional()
})

export const PerformanceStatsSchema = z.object({
  total_matches: z.number().nonnegative(),
  win_rate: z.number().min(0).max(1),
  kda_ratio: z.number().nonnegative().optional()
})

export const SkillProfileSchema = z.object({
  by_genre: z.array(GenreSkillSchema),
  rankings: z.array(GameRankingSchema),
  performance: PerformanceStatsSchema
})

export interface GenreSkill extends z.infer<typeof GenreSkillSchema> {}
export interface GameRanking extends z.infer<typeof GameRankingSchema> {}
export interface PerformanceStats extends z.infer<typeof PerformanceStatsSchema> {}
export interface SkillProfile extends z.infer<typeof SkillProfileSchema> {}

// ============================================================
// PCPG Gaming Extension Schema
// ============================================================

export const PCPGGamingSchema = z.object({
  play_style: PlayStyleSchema,
  platforms: PlatformPresenceSchema,
  achievements: AchievementRecordSchema,
  social: SocialGraphSchema,
  skill_profile: SkillProfileSchema
})

export const PCPGExtensionSchema = z.object({
  version: z.literal('1.0.0'),
  gaming: PCPGGamingSchema
})

export interface PCPGGaming extends z.infer<typeof PCPGGamingSchema> {}
export interface PCPGExtension extends z.infer<typeof PCPGExtensionSchema> {}

// ============================================================
// PCPG File Structure
// ============================================================

export const PCPGFileSchema = z.object({
  pcp: z.literal('1.0.0'),
  personality: z.record(z.any()), // Core PCP personality
  extensions: z.object({
    pcpg: PCPGExtensionSchema
  })
})

export interface PCPGFile extends z.infer<typeof PCPGFileSchema> {}

// ============================================================
// Validation Functions
// ============================================================

export function validatePlayStyle(data: unknown): { valid: boolean; errors?: Record<string, string> } {
  const result = PlayStyleSchema.safeParse(data)
  if (result.success) {
    return { valid: true }
  }
  const errors: Record<string, string> = {}
  for (const issue of result.error.issues) {
    const path = issue.path.join('.')
    errors[path] = issue.message
  }
  return { valid: false, errors }
}

export function validatePlatformPresence(data: unknown): { valid: boolean; errors?: Record<string, string> } {
  const result = PlatformPresenceSchema.safeParse(data)
  if (result.success) {
    return { valid: true }
  }
  const errors: Record<string, string> = {}
  for (const issue of result.error.issues) {
    const path = issue.path.join('.')
    errors[path] = issue.message
  }
  return { valid: false, errors }
}

export function validateAchievementRecord(data: unknown): { valid: boolean; errors?: Record<string, string> } {
  const result = AchievementRecordSchema.safeParse(data)
  if (result.success) {
    return { valid: true }
  }
  const errors: Record<string, string> = {}
  for (const issue of result.error.issues) {
    const path = issue.path.join('.')
    errors[path] = issue.message
  }
  return { valid: false, errors }
}

export function validateSocialGraph(data: unknown): { valid: boolean; errors?: Record<string, string> } {
  const result = SocialGraphSchema.safeParse(data)
  if (result.success) {
    return { valid: true }
  }
  const errors: Record<string, string> = {}
  for (const issue of result.error.issues) {
    const path = issue.path.join('.')
    errors[path] = issue.message
  }
  return { valid: false, errors }
}

export function validateSkillProfile(data: unknown): { valid: boolean; errors?: Record<string, string> } {
  const result = SkillProfileSchema.safeParse(data)
  if (result.success) {
    return { valid: true }
  }
  const errors: Record<string, string> = {}
  for (const issue of result.error.issues) {
    const path = issue.path.join('.')
    errors[path] = issue.message
  }
  return { valid: false, errors }
}

export function validatePCPGFile(data: unknown): { valid: boolean; errors?: Record<string, string> } {
  const result = PCPGFileSchema.safeParse(data)
  if (result.success) {
    return { valid: true }
  }
  const errors: Record<string, string> = {}
  for (const issue of result.error.issues) {
    const path = issue.path.join('.')
    errors[path] = issue.message
  }
  return { valid: false, errors }
}

// ============================================================
// Helper Functions
// ============================================================

/**
 * Create an empty PlayStyle with default values
 */
export function createEmptyPlayStyle(): PlayStyle {
  return {
    archetype: [],
    competition: 0.5,
    cooperation: 0.5,
    exploration: 0.5,
    preferred_modes: [],
    session: {
      avg_duration_minutes: 60,
      preferred_time: 'variable',
      frequency: 'casual'
    }
  }
}

/**
 * Create an empty PlatformPresence
 */
export function createEmptyPlatformPresence(): PlatformPresence {
  return {
    linked: [],
    primary: '',
    aggregate: {
      total_playtime_hours: 0,
      total_games_owned: 0,
      total_achievements: 0
    }
  }
}

/**
 * Create an empty AchievementRecord
 */
export function createEmptyAchievementRecord(): AchievementRecord {
  return {
    notable: [],
    stats: []
  }
}

/**
 * Create an empty SocialGraph
 */
export function createEmptySocialGraph(): SocialGraph {
  return {
    friends: [],
    affiliations: [],
    preferences: {
      play_with_friends: 0.5,
      open_to_group_invites: true,
      voice_chat: 'sometimes'
    }
  }
}

/**
 * Create an empty SkillProfile
 */
export function createEmptySkillProfile(): SkillProfile {
  return {
    by_genre: [],
    rankings: [],
    performance: {
      total_matches: 0,
      win_rate: 0
    }
  }
}

/**
 * Calculate skill level from MMR
 */
export function mmrToSkillLevel(mmr: number): 'beginner' | 'intermediate' | 'advanced' | 'expert' {
  if (mmr < 1000) return 'beginner'
  if (mmr < 2000) return 'intermediate'
  if (mmr < 3000) return 'advanced'
  return 'expert'
}

/**
 * Calculate win rate from wins and losses
 */
export function calculateWinRate(wins: number, losses: number): number {
  const total = wins + losses
  if (total === 0) return 0
  return wins / total
}
```

**Step 2: Verify file compiles**

Run: `cd packages/core && npx tsc --noEmit src/types-pcpg.ts`
Expected: No errors

**Step 3: Commit**

```bash
git add packages/core/src/types-pcpg.ts
git commit -m "$(cat <<'EOF'
feat(core): add PCPG types and Zod schemas

Add TypeScript types and Zod validation schemas for:
- PlayStyle (gaming personality)
- PlatformPresence (linked platforms)
- AchievementRecord (notable achievements)
- SocialGraph (friends, affiliations)
- SkillProfile (rankings, performance)

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>
EOF
)"
```

---

### Task 3: Write PCPG Types Tests

**Files:**
- Create: `packages/core/src/__tests__/types-pcpg.test.ts`

**Step 1: Write the test file**

```typescript
import { describe, it, expect } from 'vitest'
import {
  PlayStyle,
  PlatformPresence,
  AchievementRecord,
  SocialGraph,
  SkillProfile,
  PCPGFile,
  validatePlayStyle,
  validatePlatformPresence,
  validateAchievementRecord,
  validateSocialGraph,
  validateSkillProfile,
  validatePCPGFile,
  createEmptyPlayStyle,
  createEmptyPlatformPresence,
  createEmptyAchievementRecord,
  createEmptySocialGraph,
  createEmptySkillProfile,
  mmrToSkillLevel,
  calculateWinRate,
  PlayStyleSchema,
  PlatformPresenceSchema
} from '../types-pcpg'

describe('PCPG Types', () => {
  describe('PlayStyle', () => {
    it('should validate a complete play style', () => {
      const playStyle = {
        archetype: ['explorer', 'social'],
        competition: 0.3,
        cooperation: 0.8,
        exploration: 0.9,
        preferred_modes: ['cooperative', 'casual'],
        session: {
          avg_duration_minutes: 120,
          preferred_time: 'evening' as const,
          frequency: 'daily' as const
        }
      }

      const result = validatePlayStyle(playStyle)
      expect(result.valid).toBe(true)
    })

    it('should reject invalid archetype', () => {
      const playStyle = {
        archetype: ['invalid_archetype'],
        competition: 0.5,
        cooperation: 0.5,
        exploration: 0.5,
        preferred_modes: [],
        session: {
          avg_duration_minutes: 60,
          preferred_time: 'variable' as const,
          frequency: 'casual' as const
        }
      }

      const result = validatePlayStyle(playStyle)
      expect(result.valid).toBe(false)
    })

    it('should reject competition outside 0-1 range', () => {
      const playStyle = {
        archetype: ['fighter'],
        competition: 1.5, // Invalid
        cooperation: 0.5,
        exploration: 0.5,
        preferred_modes: ['competitive'],
        session: {
          avg_duration_minutes: 60,
          preferred_time: 'evening' as const,
          frequency: 'daily' as const
        }
      }

      const result = validatePlayStyle(playStyle)
      expect(result.valid).toBe(false)
    })

    it('should create empty play style with defaults', () => {
      const empty = createEmptyPlayStyle()
      expect(empty.archetype).toEqual([])
      expect(empty.competition).toBe(0.5)
      expect(empty.session.avg_duration_minutes).toBe(60)
    })
  })

  describe('PlatformPresence', () => {
    it('should validate a complete platform presence', () => {
      const presence = {
        linked: [
          {
            platform: 'steam' as const,
            account_id: '76561198000000000',
            display_name: 'TestPlayer',
            verified: true,
            last_sync: new Date().toISOString()
          }
        ],
        primary: 'steam',
        aggregate: {
          total_playtime_hours: 1000,
          total_games_owned: 50,
          total_achievements: 200
        }
      }

      const result = validatePlatformPresence(presence)
      expect(result.valid).toBe(true)
    })

    it('should reject invalid platform', () => {
      const presence = {
        linked: [
          {
            platform: 'invalid_platform',
            account_id: '123',
            display_name: 'Test',
            verified: true,
            last_sync: new Date().toISOString()
          }
        ],
        primary: 'invalid',
        aggregate: {
          total_playtime_hours: 0,
          total_games_owned: 0,
          total_achievements: 0
        }
      }

      const result = validatePlatformPresence(presence)
      expect(result.valid).toBe(false)
    })

    it('should create empty platform presence', () => {
      const empty = createEmptyPlatformPresence()
      expect(empty.linked).toEqual([])
      expect(empty.aggregate.total_playtime_hours).toBe(0)
    })
  })

  describe('AchievementRecord', () => {
    it('should validate a complete achievement record', () => {
      const record = {
        notable: [
          {
            platform: 'steam',
            game: 'Portal 2',
            achievement_id: 'ach_001',
            name: 'Completionist',
            description: 'Complete all chambers',
            rarity: 0.01,
            unlocked_at: new Date().toISOString()
          }
        ],
        stats: [
          {
            platform: 'steam',
            total: 100,
            unlocked: 75,
            completion_rate: 0.75
          }
        ],
        trophy_summary: {
          bronze: 50,
          silver: 25,
          gold: 10,
          platinum: 1
        }
      }

      const result = validateAchievementRecord(record)
      expect(result.valid).toBe(true)
    })

    it('should work without optional trophy_summary', () => {
      const record = {
        notable: [],
        stats: [
          {
            platform: 'epic',
            total: 50,
            unlocked: 10,
            completion_rate: 0.2
          }
        ]
      }

      const result = validateAchievementRecord(record)
      expect(result.valid).toBe(true)
    })

    it('should create empty achievement record', () => {
      const empty = createEmptyAchievementRecord()
      expect(empty.notable).toEqual([])
      expect(empty.stats).toEqual([])
    })
  })

  describe('SocialGraph', () => {
    it('should validate a complete social graph', () => {
      const graph = {
        friends: [
          { platform: 'steam', friend_count: 100 },
          { platform: 'xbox', friend_count: 50 }
        ],
        affiliations: [
          {
            name: 'Elite Gamers',
            platform: 'discord',
            game: 'Valorant',
            role: 'officer' as const,
            joined_at: new Date().toISOString()
          }
        ],
        preferences: {
          play_with_friends: 0.8,
          open_to_group_invites: true,
          voice_chat: 'always' as const
        }
      }

      const result = validateSocialGraph(graph)
      expect(result.valid).toBe(true)
    })

    it('should create empty social graph', () => {
      const empty = createEmptySocialGraph()
      expect(empty.friends).toEqual([])
      expect(empty.preferences.voice_chat).toBe('sometimes')
    })
  })

  describe('SkillProfile', () => {
    it('should validate a complete skill profile', () => {
      const profile = {
        by_genre: [
          {
            genre: ['fps', 'battle_royale'] as const,
            estimated_mmr: 2500,
            skill_level: 'advanced' as const,
            hours_played: 500
          }
        ],
        rankings: [
          {
            platform: 'riot',
            game: 'Valorant',
            rank: 'Diamond',
            tier: '2',
            percentile: 85
          }
        ],
        performance: {
          total_matches: 1000,
          win_rate: 0.55,
          kda_ratio: 1.2
        }
      }

      const result = validateSkillProfile(profile)
      expect(result.valid).toBe(true)
    })

    it('should create empty skill profile', () => {
      const empty = createEmptySkillProfile()
      expect(empty.by_genre).toEqual([])
      expect(empty.performance.win_rate).toBe(0)
    })
  })

  describe('PCPGFile', () => {
    it('should validate a complete PCPG file', () => {
      const file = {
        pcp: '1.0.0',
        personality: {
          voice: { tone: 'casual' }
        },
        extensions: {
          pcpg: {
            version: '1.0.0',
            gaming: {
              play_style: createEmptyPlayStyle(),
              platforms: createEmptyPlatformPresence(),
              achievements: createEmptyAchievementRecord(),
              social: createEmptySocialGraph(),
              skill_profile: createEmptySkillProfile()
            }
          }
        }
      }

      const result = validatePCPGFile(file)
      expect(result.valid).toBe(true)
    })

    it('should reject wrong version', () => {
      const file = {
        pcp: '2.0.0', // Wrong version
        personality: {},
        extensions: {
          pcpg: {
            version: '1.0.0',
            gaming: {
              play_style: createEmptyPlayStyle(),
              platforms: createEmptyPlatformPresence(),
              achievements: createEmptyAchievementRecord(),
              social: createEmptySocialGraph(),
              skill_profile: createEmptySkillProfile()
            }
          }
        }
      }

      const result = validatePCPGFile(file)
      expect(result.valid).toBe(false)
    })
  })

  describe('Helper Functions', () => {
    it('should convert MMR to skill level', () => {
      expect(mmrToSkillLevel(500)).toBe('beginner')
      expect(mmrToSkillLevel(1500)).toBe('intermediate')
      expect(mmrToSkillLevel(2500)).toBe('advanced')
      expect(mmrToSkillLevel(3500)).toBe('expert')
    })

    it('should calculate win rate', () => {
      expect(calculateWinRate(50, 50)).toBe(0.5)
      expect(calculateWinRate(75, 25)).toBe(0.75)
      expect(calculateWinRate(0, 0)).toBe(0)
    })
  })
})
```

**Step 2: Run tests to verify they pass**

Run: `cd packages/core && npx vitest run src/__tests__/types-pcpg.test.ts`
Expected: All tests pass

**Step 3: Commit**

```bash
git add packages/core/src/__tests__/types-pcpg.test.ts
git commit -m "$(cat <<'EOF'
test(core): add PCPG types tests

Add comprehensive tests for PCPG type validation:
- PlayStyle validation
- PlatformPresence validation
- AchievementRecord validation
- SocialGraph validation
- SkillProfile validation
- PCPGFile validation
- Helper function tests

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>
EOF
)"
```

---

### Task 4: Export PCPG Types from Core Package

**Files:**
- Modify: `packages/core/src/index.ts`

**Step 1: Add PCPG exports to index.ts**

Add these lines to `packages/core/src/index.ts`:

```typescript
// PCPG Types
export * from './types-pcpg'
```

**Step 2: Verify build succeeds**

Run: `cd packages/core && npm run build`
Expected: Build succeeds

**Step 3: Commit**

```bash
git add packages/core/src/index.ts
git commit -m "$(cat <<'EOF'
feat(core): export PCPG types from package

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>
EOF
)"
```

---

## Phase 3: PCPG Normalizer

### Task 5: Create PCPG Normalizer

**Files:**
- Create: `packages/core/src/pcpg-normalizer.ts`

**Step 1: Write the normalizer file**

```typescript
/**
 * PCPG Normalizer
 *
 * Normalizes data from various gaming platform adapters
 * into unified PCPG schema format.
 */

import {
  PlayStyle,
  PlatformPresence,
  AchievementRecord,
  SocialGraph,
  SkillProfile,
  PCPGGaming,
  PCPGExtension,
  PCPGFile,
  createEmptyPlayStyle,
  createEmptyPlatformPresence,
  createEmptyAchievementRecord,
  createEmptySocialGraph,
  createEmptySkillProfile,
  mmrToSkillLevel,
  calculateWinRate,
  GamingPlatform,
  GameGenre
} from './types-pcpg'

// ============================================================
// Raw Platform Data Types
// ============================================================

/**
 * Raw data from a gaming platform adapter
 */
export interface RawPlatformData {
  platform: GamingPlatform
  account_id: string
  display_name: string
  verified: boolean

  // Games and playtime
  games?: {
    app_id: string
    name: string
    playtime_minutes: number
    genres?: string[]
  }[]

  // Achievements
  achievements?: {
    app_id: string
    achievement_id: string
    name: string
    description?: string
    rarity?: number
    unlocked_at?: string
  }[]

  // Stats
  stats?: {
    total_achievements: number
    total_games: number
    total_playtime_minutes: number
    trophy_counts?: {
      bronze: number
      silver: number
      gold: number
      platinum: number
    }
  }

  // Friends (metadata only)
  friends?: {
    count: number
  }

  // Competitive rankings
  rankings?: {
    game: string
    rank?: string
    tier?: string
    mmr?: number
    percentile?: number
  }[]

  // Performance
  performance?: {
    wins?: number
    losses?: number
    kills?: number
    deaths?: number
    assists?: number
  }
}

/**
 * Aggregated data from multiple platforms
 */
export interface AggregatedPlatformData {
  platforms: RawPlatformData[]
}

// ============================================================
// Normalizer Class
// ============================================================

export class PCPGNormalizer {
  /**
   * Normalize aggregated platform data into PCPG gaming schema
   */
  normalize(aggregated: AggregatedPlatformData): PCPGGaming {
    return {
      play_style: this.inferPlayStyle(aggregated),
      platforms: this.normalizePlatforms(aggregated),
      achievements: this.normalizeAchievements(aggregated),
      social: this.normalizeSocial(aggregated),
      skill_profile: this.inferSkillProfile(aggregated)
    }
  }

  /**
   * Create a complete PCPG file from aggregated data
   */
  createPCPGFile(
    aggregated: AggregatedPlatformData,
    personality: Record<string, unknown> = {}
  ): PCPGFile {
    const gaming = this.normalize(aggregated)

    return {
      pcp: '1.0.0',
      personality,
      extensions: {
        pcpg: {
          version: '1.0.0',
          gaming
        }
      }
    }
  }

  // ============================================================
  // Play Style Inference
  // ============================================================

  /**
   * Infer play style from gaming data
   */
  private inferPlayStyle(aggregated: AggregatedPlatformData): PlayStyle {
    const playStyle = createEmptyPlayStyle()

    // Analyze games to infer archetype
    const genreCounts = new Map<GameGenre, number>()
    let totalPlaytime = 0
    let competitivePlaytime = 0
    let cooperativePlaytime = 0

    for (const platform of aggregated.platforms) {
      if (!platform.games) continue

      for (const game of platform.games) {
        const playtime = game.playtime_minutes
        totalPlaytime += playtime

        // Map game genres
        if (game.genres) {
          for (const genre of game.genres) {
            const normalizedGenre = this.normalizeGenre(genre)
            if (normalizedGenre) {
              genreCounts.set(
                normalizedGenre,
                (genreCounts.get(normalizedGenre) || 0) + playtime
              )
            }

            // Competitive vs cooperative
            if (this.isCompetitiveGenre(genre)) {
              competitivePlaytime += playtime
            }
            if (this.isCooperativeGenre(genre)) {
              cooperativePlaytime += playtime
            }
          }
        }
      }
    }

    // Infer archetypes from play patterns
    playStyle.archetype = this.inferArchetypes(genreCounts, totalPlaytime)

    // Calculate competition/cooperation scores
    if (totalPlaytime > 0) {
      playStyle.competition = competitivePlaytime / totalPlaytime
      playStyle.cooperation = cooperativePlaytime / totalPlaytime
    }

    // Infer exploration from game variety
    playStyle.exploration = Math.min(1, genreCounts.size / 5)

    // Infer preferred modes
    playStyle.preferred_modes = this.inferPreferredModes(
      playStyle.competition,
      playStyle.cooperation
    )

    // Infer session patterns (default estimates)
    playStyle.session.avg_duration_minutes = this.estimateSessionDuration(aggregated)

    return playStyle
  }

  private inferArchetypes(
    genreCounts: Map<GameGenre, number>,
    totalPlaytime: number
  ): PlayStyle['archetype'] {
    const archetypes: PlayStyle['archetype'] = []
    const thresholds = totalPlaytime * 0.15 // 15% of playtime

    // Builder: sandbox, strategy
    const builderTime = (genreCounts.get('sandbox') || 0) +
                        (genreCounts.get('strategy') || 0)
    if (builderTime > thresholds) archetypes.push('builder')

    // Fighter: fps, battle_royale, sports, racing
    const fighterTime = (genreCounts.get('fps') || 0) +
                        (genreCounts.get('battle_royale') || 0) +
                        (genreCounts.get('sports') || 0) +
                        (genreCounts.get('racing') || 0)
    if (fighterTime > thresholds) archetypes.push('fighter')

    // Explorer: rpg, puzzle
    const explorerTime = (genreCounts.get('rpg') || 0) +
                         (genreCounts.get('puzzle') || 0)
    if (explorerTime > thresholds) archetypes.push('explorer')

    // Social: mmo
    const socialTime = (genreCounts.get('mmo') || 0) +
                       (genreCounts.get('moba') || 0)
    if (socialTime > thresholds) archetypes.push('social')

    // Default to explorer if no clear archetype
    if (archetypes.length === 0) archetypes.push('explorer')

    return archetypes
  }

  private inferPreferredModes(
    competition: number,
    cooperation: number
  ): PlayStyle['preferred_modes'] {
    const modes: PlayStyle['preferred_modes'] = []

    if (competition > 0.3) modes.push('competitive')
    if (cooperation > 0.3) modes.push('cooperative')
    if (competition < 0.3 && cooperation < 0.3) modes.push('solo')
    if (competition < 0.5 && cooperation < 0.5) modes.push('casual')

    return modes.length > 0 ? modes : ['casual']
  }

  private estimateSessionDuration(aggregated: AggregatedPlatformData): number {
    // Default to 90 minutes if no data
    let totalGames = 0
    for (const platform of aggregated.platforms) {
      if (platform.games) totalGames += platform.games.length
    }

    // Estimate based on game count
    if (totalGames > 50) return 60 // Many games = shorter sessions
    if (totalGames > 20) return 90
    return 120 // Few games = longer sessions
  }

  // ============================================================
  // Platform Normalization
  // ============================================================

  private normalizePlatforms(aggregated: AggregatedPlatformData): PlatformPresence {
    const presence = createEmptyPlatformPresence()

    let primaryPlaytime = 0

    for (const platform of aggregated.platforms) {
      const stats = platform.stats
      const playtimeHours = stats?.total_playtime_minutes
        ? stats.total_playtime_minutes / 60
        : 0

      presence.linked.push({
        platform: platform.platform,
        account_id: platform.account_id,
        display_name: platform.display_name,
        verified: platform.verified,
        last_sync: new Date().toISOString()
      })

      // Track primary platform
      if (playtimeHours > primaryPlaytime) {
        primaryPlaytime = playtimeHours
        presence.primary = platform.platform
      }

      // Aggregate totals
      presence.aggregate.total_playtime_hours += playtimeHours
      presence.aggregate.total_games_owned += stats?.total_games || 0
      presence.aggregate.total_achievements += stats?.total_achievements || 0
    }

    return presence
  }

  // ============================================================
  // Achievement Normalization
  // ============================================================

  private normalizeAchievements(aggregated: AggregatedPlatformData): AchievementRecord {
    const record = createEmptyAchievementRecord()

    for (const platform of aggregated.platforms) {
      // Add notable achievements (rare < 10%)
      if (platform.achievements) {
        for (const ach of platform.achievements) {
          if (ach.rarity && ach.rarity < 0.1 && ach.unlocked_at) {
            record.notable.push({
              platform: platform.platform,
              game: ach.app_id,
              achievement_id: ach.achievement_id,
              name: ach.name,
              description: ach.description || '',
              rarity: ach.rarity,
              unlocked_at: ach.unlocked_at
            })
          }
        }
      }

      // Add stats
      if (platform.stats) {
        record.stats.push({
          platform: platform.platform,
          total: platform.stats.total_achievements,
          unlocked: platform.achievements?.length || 0,
          completion_rate: platform.stats.total_achievements > 0
            ? (platform.achievements?.length || 0) / platform.stats.total_achievements
            : 0
        })

        // Add trophy summary if available
        if (platform.stats.trophy_counts && !record.trophy_summary) {
          record.trophy_summary = platform.stats.trophy_counts
        }
      }
    }

    // Limit notable achievements to top 20
    record.notable.sort((a, b) => a.rarity - b.rarity)
    record.notable = record.notable.slice(0, 20)

    return record
  }

  // ============================================================
  // Social Normalization
  // ============================================================

  private normalizeSocial(aggregated: AggregatedPlatformData): SocialGraph {
    const graph = createEmptySocialGraph()

    for (const platform of aggregated.platforms) {
      if (platform.friends) {
        graph.friends.push({
          platform: platform.platform,
          friend_count: platform.friends.count
        })
      }
    }

    return graph
  }

  // ============================================================
  // Skill Profile Inference
  // ============================================================

  private inferSkillProfile(aggregated: AggregatedPlatformData): SkillProfile {
    const profile = createEmptySkillProfile()
    const genreHours = new Map<GameGenre, number>()
    const genreMMR = new Map<GameGenre, number[]>()

    for (const platform of aggregated.platforms) {
      // Add rankings
      if (platform.rankings) {
        for (const ranking of platform.rankings) {
          profile.rankings.push({
            platform: platform.platform,
            game: ranking.game,
            rank: ranking.rank,
            tier: ranking.tier,
            percentile: ranking.percentile
          })

          // Track MMR by genre
          if (ranking.mmr) {
            const genre = this.inferGameGenre(ranking.game)
            if (genre) {
              genreMMR.set(genre, [...(genreMMR.get(genre) || []), ranking.mmr])
            }
          }
        }
      }

      // Aggregate performance
      if (platform.performance) {
        profile.performance.total_matches +=
          (platform.performance.wins || 0) + (platform.performance.losses || 0)

        // Calculate KDA
        if (platform.performance.kills && platform.performance.deaths) {
          const kda = (platform.performance.kills +
                       (platform.performance.assists || 0)) /
                      Math.max(1, platform.performance.deaths)
          profile.performance.kda_ratio = profile.performance.kda_ratio
            ? (profile.performance.kda_ratio + kda) / 2
            : kda
        }
      }

      // Track hours by genre
      if (platform.games) {
        for (const game of platform.games) {
          if (game.genres) {
            for (const genre of game.genres) {
              const normalized = this.normalizeGenre(genre)
              if (normalized) {
                genreHours.set(
                  normalized,
                  (genreHours.get(normalized) || 0) + game.playtime_minutes / 60
                )
              }
            }
          }
        }
      }
    }

    // Build skill by genre
    for (const [genre, hours] of genreHours) {
      const mmrs = genreMMR.get(genre) || []
      const avgMMR = mmrs.length > 0
        ? mmrs.reduce((a, b) => a + b, 0) / mmrs.length
        : undefined

      profile.by_genre.push({
        genre: [genre],
        estimated_mmr: avgMMR,
        skill_level: avgMMR ? mmrToSkillLevel(avgMMR) : this.inferSkillLevel(hours),
        hours_played: hours
      })
    }

    // Calculate overall win rate
    const totalWins = aggregated.platforms.reduce(
      (sum, p) => sum + (p.performance?.wins || 0), 0
    )
    const totalLosses = aggregated.platforms.reduce(
      (sum, p) => sum + (p.performance?.losses || 0), 0
    )
    profile.performance.win_rate = calculateWinRate(totalWins, totalLosses)

    return profile
  }

  private inferSkillLevel(hours: number): 'beginner' | 'intermediate' | 'advanced' | 'expert' {
    if (hours < 50) return 'beginner'
    if (hours < 200) return 'intermediate'
    if (hours < 1000) return 'advanced'
    return 'expert'
  }

  // ============================================================
  // Genre Helpers
  // ============================================================

  private normalizeGenre(genre: string): GameGenre | null {
    const normalized = genre.toLowerCase()

    const genreMap: Record<string, GameGenre> = {
      'fps': 'fps',
      'first-person shooter': 'fps',
      'first person shooter': 'fps',
      'moba': 'moba',
      'multiplayer online battle arena': 'moba',
      'rpg': 'rpg',
      'role-playing': 'rpg',
      'role playing': 'rpg',
      'mmorpg': 'mmo',
      'mmo': 'mmo',
      'massively multiplayer': 'mmo',
      'strategy': 'strategy',
      'real-time strategy': 'strategy',
      'rts': 'strategy',
      'turn-based strategy': 'strategy',
      'sports': 'sports',
      'racing': 'racing',
      'puzzle': 'puzzle',
      'sandbox': 'sandbox',
      'open world': 'sandbox',
      'survival': 'sandbox',
      'battle royale': 'battle_royale',
      'battle_royale': 'battle_royale'
    }

    return genreMap[normalized] || null
  }

  private inferGameGenre(gameName: string): GameGenre | null {
    const name = gameName.toLowerCase()

    if (name.includes('counter') || name.includes('call of duty') ||
        name.includes('valorant') || name.includes('overwatch')) {
      return 'fps'
    }
    if (name.includes('league') || name.includes('dota')) {
      return 'moba'
    }
    if (name.includes('fortnite') || name.includes('pubg') || name.includes('apex')) {
      return 'battle_royale'
    }
    if (name.includes('minecraft') || name.includes('terraria') || name.includes('ark')) {
      return 'sandbox'
    }
    if (name.includes('fifa') || name.includes('nba') || name.includes('madden')) {
      return 'sports'
    }

    return null
  }

  private isCompetitiveGenre(genre: string): boolean {
    const competitive = ['fps', 'moba', 'battle_royale', 'sports', 'fighting']
    return competitive.includes(genre.toLowerCase())
  }

  private isCooperativeGenre(genre: string): boolean {
    const cooperative = ['mmo', 'moba', 'cooperative', 'team']
    const normalized = genre.toLowerCase()
    return cooperative.some(c => normalized.includes(c))
  }
}

// ============================================================
// Export singleton instance
// ============================================================

export const pcpgNormalizer = new PCPGNormalizer()
```

**Step 2: Verify file compiles**

Run: `cd packages/core && npx tsc --noEmit src/pcpg-normalizer.ts`
Expected: No errors

**Step 3: Commit**

```bash
git add packages/core/src/pcpg-normalizer.ts
git commit -m "$(cat <<'EOF'
feat(core): add PCPG normalizer

Add normalizer that converts raw platform data into PCPG schema:
- Infer play style from game genres
- Normalize platform presence
- Process achievements (notable rare ones)
- Aggregate social metadata
- Infer skill profile from rankings

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>
EOF
)"
```

---

### Task 6: Write PCPG Normalizer Tests

**Files:**
- Create: `packages/core/src/__tests__/pcpg-normalizer.test.ts`

**Step 1: Write the test file**

```typescript
import { describe, it, expect } from 'vitest'
import { PCPGNormalizer, pcpgNormalizer, RawPlatformData, AggregatedPlatformData } from '../pcpg-normalizer'

describe('PCPGNormalizer', () => {
  const normalizer = new PCPGNormalizer()

  describe('normalize', () => {
    it('should normalize empty data', () => {
      const aggregated: AggregatedPlatformData = { platforms: [] }
      const result = normalizer.normalize(aggregated)

      expect(result.play_style).toBeDefined()
      expect(result.platforms).toBeDefined()
      expect(result.achievements).toBeDefined()
      expect(result.social).toBeDefined()
      expect(result.skill_profile).toBeDefined()
    })

    it('should normalize single platform data', () => {
      const steamData: RawPlatformData = {
        platform: 'steam',
        account_id: '76561198000000000',
        display_name: 'TestPlayer',
        verified: true,
        games: [
          { app_id: '730', name: 'Counter-Strike 2', playtime_minutes: 5000, genres: ['fps'] },
          { app_id: '400', name: 'Portal', playtime_minutes: 500, genres: ['puzzle'] }
        ],
        stats: {
          total_achievements: 100,
          total_games: 2,
          total_playtime_minutes: 5500
        },
        friends: { count: 150 }
      }

      const result = normalizer.normalize({ platforms: [steamData] })

      expect(result.platforms.linked).toHaveLength(1)
      expect(result.platforms.primary).toBe('steam')
      expect(result.platforms.aggregate.total_games_owned).toBe(2)
    })

    it('should infer fighter archetype from FPS games', () => {
      const data: AggregatedPlatformData = {
        platforms: [{
          platform: 'steam',
          account_id: '123',
          display_name: 'FPS Player',
          verified: true,
          games: [
            { app_id: '730', name: 'CS2', playtime_minutes: 10000, genres: ['fps'] },
            { app_id: '1172470', name: 'Apex Legends', playtime_minutes: 5000, genres: ['battle_royale'] }
          ]
        }]
      }

      const result = normalizer.normalize(data)
      expect(result.play_style.archetype).toContain('fighter')
      expect(result.play_style.competition).toBeGreaterThan(0.5)
    })

    it('should infer builder archetype from sandbox games', () => {
      const data: AggregatedPlatformData = {
        platforms: [{
          platform: 'steam',
          account_id: '123',
          display_name: 'Builder',
          verified: true,
          games: [
            { app_id: '271590', name: 'Cities: Skylines', playtime_minutes: 5000, genres: ['strategy', 'simulation'] }
          ]
        }]
      }

      const result = normalizer.normalize(data)
      expect(result.play_style.archetype).toContain('builder')
    })
  })

  describe('normalize achievements', () => {
    it('should extract notable rare achievements', () => {
      const data: AggregatedPlatformData = {
        platforms: [{
          platform: 'steam',
          account_id: '123',
          display_name: 'Achiever',
          verified: true,
          achievements: [
            {
              app_id: '730',
              achievement_id: 'RARE_ACH',
              name: 'Ultra Rare',
              description: 'Only 1% have this',
              rarity: 0.01,
              unlocked_at: '2025-01-01T00:00:00Z'
            },
            {
              app_id: '730',
              achievement_id: 'COMMON_ACH',
              name: 'Participation',
              description: 'Everyone has this',
              rarity: 0.9,
              unlocked_at: '2025-01-01T00:00:00Z'
            }
          ],
          stats: {
            total_achievements: 100,
            total_games: 1,
            total_playtime_minutes: 1000
          }
        }]
      }

      const result = normalizer.normalize(data)

      // Only rare achievement should be in notable
      expect(result.achievements.notable).toHaveLength(1)
      expect(result.achievements.notable[0].name).toBe('Ultra Rare')
    })

    it('should limit notable achievements to 20', () => {
      const achievements = Array(30).fill(null).map((_, i) => ({
        app_id: '730',
        achievement_id: `ACH_${i}`,
        name: `Achievement ${i}`,
        description: 'Rare',
        rarity: 0.01,
        unlocked_at: '2025-01-01T00:00:00Z'
      }))

      const data: AggregatedPlatformData = {
        platforms: [{
          platform: 'steam',
          account_id: '123',
          display_name: 'Achiever',
          verified: true,
          achievements,
          stats: {
            total_achievements: 100,
            total_games: 1,
            total_playtime_minutes: 1000
          }
        }]
      }

      const result = normalizer.normalize(data)
      expect(result.achievements.notable.length).toBeLessThanOrEqual(20)
    })
  })

  describe('normalize skill profile', () => {
    it('should include rankings from platform data', () => {
      const data: AggregatedPlatformData = {
        platforms: [{
          platform: 'riot',
          account_id: '123',
          display_name: 'ValorantPlayer',
          verified: true,
          rankings: [
            {
              game: 'Valorant',
              rank: 'Diamond',
              tier: '2',
              mmr: 2500,
              percentile: 85
            }
          ]
        }]
      }

      const result = normalizer.normalize(data)

      expect(result.skill_profile.rankings).toHaveLength(1)
      expect(result.skill_profile.rankings[0].rank).toBe('Diamond')
    })

    it('should infer skill level from MMR', () => {
      const data: AggregatedPlatformData = {
        platforms: [{
          platform: 'riot',
          account_id: '123',
          display_name: 'ProPlayer',
          verified: true,
          rankings: [
            { game: 'Valorant', mmr: 3500 }
          ]
        }]
      }

      const result = normalizer.normalize(data)

      const valorantSkill = result.skill_profile.by_genre.find(
        g => g.genre.includes('fps')
      )
      expect(valorantSkill?.skill_level).toBe('expert')
    })

    it('should aggregate performance stats', () => {
      const data: AggregatedPlatformData = {
        platforms: [{
          platform: 'riot',
          account_id: '123',
          display_name: 'Player',
          verified: true,
          performance: {
            wins: 60,
            losses: 40,
            kills: 1000,
            deaths: 800,
            assists: 500
          }
        }]
      }

      const result = normalizer.normalize(data)

      expect(result.skill_profile.performance.total_matches).toBe(100)
      expect(result.skill_profile.performance.win_rate).toBe(0.6)
    })
  })

  describe('createPCPGFile', () => {
    it('should create a complete PCPG file', () => {
      const data: AggregatedPlatformData = {
        platforms: [{
          platform: 'steam',
          account_id: '123',
          display_name: 'Test',
          verified: true
        }]
      }

      const personality = { voice: { tone: 'casual' } }
      const file = normalizer.createPCPGFile(data, personality)

      expect(file.pcp).toBe('1.0.0')
      expect(file.extensions.pcpg.version).toBe('1.0.0')
      expect(file.extensions.pcpg.gaming).toBeDefined()
    })
  })
})
```

**Step 2: Run tests to verify they pass**

Run: `cd packages/core && npx vitest run src/__tests__/pcpg-normalizer.test.ts`
Expected: All tests pass

**Step 3: Commit**

```bash
git add packages/core/src/__tests__/pcpg-normalizer.test.ts
git commit -m "$(cat <<'EOF'
test(core): add PCPG normalizer tests

Add tests for:
- Empty data normalization
- Single platform normalization
- Play style archetype inference
- Notable achievement extraction
- Skill profile normalization
- PCPG file creation

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>
EOF
)"
```

---

### Task 7: Export Normalizer from Core Package

**Files:**
- Modify: `packages/core/src/index.ts`

**Step 1: Add normalizer export**

Add to `packages/core/src/index.ts`:

```typescript
// PCPG Normalizer
export { PCPGNormalizer, pcpgNormalizer } from './pcpg-normalizer'
export type { RawPlatformData, AggregatedPlatformData } from './pcpg-normalizer'
```

**Step 2: Verify build succeeds**

Run: `cd packages/core && npm run build`
Expected: Build succeeds

**Step 3: Commit**

```bash
git add packages/core/src/index.ts
git commit -m "$(cat <<'EOF'
feat(core): export PCPG normalizer from package

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>
EOF
)"
```

---

## Phase 4: Verification

### Task 8: Run Full Test Suite

**Step 1: Run all PCPG tests**

Run: `cd packages/core && npx vitest run src/__tests__/types-pcpg.test.ts src/__tests__/pcpg-normalizer.test.ts`
Expected: All tests pass

**Step 2: Run full test suite**

Run: `cd packages/core && npm test`
Expected: All tests pass

**Step 3: Build the package**

Run: `cd packages/core && npm run build`
Expected: Build succeeds without errors

---

## Summary

| Phase | Tasks | Status |
|-------|-------|--------|
| Phase 1 | PEP-4 Specification | Pending |
| Phase 2 | TypeScript Types & Tests | Pending |
| Phase 3 | PCPG Normalizer & Tests | Pending |
| Phase 4 | Verification | Pending |

### Files Created
- `peps-site/peps/pep-0004.md` - PEP-4 specification
- `packages/core/src/types-pcpg.ts` - TypeScript types + Zod schemas
- `packages/core/src/__tests__/types-pcpg.test.ts` - Type validation tests
- `packages/core/src/pcpg-normalizer.ts` - Data normalizer
- `packages/core/src/__tests__/pcpg-normalizer.test.ts` - Normalizer tests

### Files Modified
- `packages/core/src/index.ts` - Export PCPG types and normalizer
