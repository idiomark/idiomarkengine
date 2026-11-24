# IdiomarkG API Reference

Complete API documentation for IdiomarkG (Idiomark for Gaming) types and utilities.

## Table of Contents

- [Types](#types)
- [Schemas](#schemas)
- [Validation Functions](#validation-functions)
- [Helper Functions](#helper-functions)
- [Normalizer](#normalizer)

---

## Types

### GamingPlatform

```typescript
type GamingPlatform =
  | 'steam'
  | 'xbox'
  | 'playstation'
  | 'epic'
  | 'nintendo'
  | 'discord'
  | 'roblox'
  | 'mobile'
  | 'riot'
  | 'battlenet'
```

### GameGenre

```typescript
type GameGenre =
  | 'fps'
  | 'moba'
  | 'rpg'
  | 'strategy'
  | 'sports'
  | 'racing'
  | 'puzzle'
  | 'sandbox'
  | 'mmo'
  | 'battle_royale'
```

### PlayStyleArchetype

```typescript
type PlayStyleArchetype =
  | 'builder'
  | 'fighter'
  | 'explorer'
  | 'social'
  | 'creator'
```

### GameMode

```typescript
type GameMode =
  | 'competitive'
  | 'cooperative'
  | 'solo'
  | 'casual'
```

### SkillLevel

```typescript
type SkillLevel =
  | 'beginner'
  | 'intermediate'
  | 'advanced'
  | 'expert'
  | 'professional'
```

### PlayStyle

How a gamer approaches games.

```typescript
interface PlayStyle {
  archetype: PlayStyleArchetype[]
  competition: number        // 0-1
  cooperation: number        // 0-1
  exploration: number        // 0-1
  preferred_modes: GameMode[]
  session: {
    avg_duration_minutes: number
    preferred_time: 'morning' | 'afternoon' | 'evening' | 'night' | 'variable'
    frequency: 'daily' | 'weekly' | 'casual'
  }
}
```

### PlatformPresence

Where a gamer plays.

```typescript
interface PlatformPresence {
  linked: LinkedPlatform[]
  primary: string
  aggregate: {
    total_playtime_hours: number
    total_games_owned: number
    total_achievements: number
  }
}

interface LinkedPlatform {
  platform: GamingPlatform
  account_id: string
  display_name: string
  verified: boolean
  last_sync: string  // ISO 8601 datetime
}
```

### AchievementRecord

What a gamer has accomplished.

```typescript
interface AchievementRecord {
  notable: NotableAchievement[]
  stats: AchievementStats[]
  trophy_summary?: TrophySummary
}

interface NotableAchievement {
  platform: string
  game: string
  achievement_id: string
  name: string
  description: string
  rarity: number        // 0-1 (0.01 = 1% of players)
  unlocked_at: string   // ISO 8601 datetime
}

interface AchievementStats {
  platform: string
  total: number
  unlocked: number
  completion_rate: number  // 0-1
}

interface TrophySummary {
  bronze: number
  silver: number
  gold: number
  platinum: number
}
```

### SocialGraph

Who a gamer plays with.

```typescript
interface SocialGraph {
  friends: FriendsMetadata[]
  affiliations: Affiliation[]
  preferences: SocialPreferences
}

interface FriendsMetadata {
  platform: string
  friend_count: number
}

interface Affiliation {
  name: string
  platform: string
  game?: string
  role: 'member' | 'officer' | 'leader'
  joined_at: string  // ISO 8601 datetime
}

interface SocialPreferences {
  play_with_friends: number     // 0-1
  open_to_group_invites: boolean
  voice_chat: 'always' | 'sometimes' | 'never'
}
```

### SkillProfile

How good a gamer is.

```typescript
interface SkillProfile {
  by_genre: GenreSkill[]
  rankings: GameRanking[]
  performance: PerformanceStats
}

interface GenreSkill {
  genre: GameGenre[]
  estimated_mmr?: number
  skill_level: SkillLevel
  hours_played: number
}

interface GameRanking {
  platform: string
  game: string
  rank?: string
  tier?: string
  percentile?: number  // 0-100
}

interface PerformanceStats {
  total_matches: number
  win_rate: number     // 0-1
  kda_ratio?: number
}
```

### IdiomarkGGaming

Combined gaming data.

```typescript
interface IdiomarkGGaming {
  play_style: PlayStyle
  platforms: PlatformPresence
  achievements: AchievementRecord
  social: SocialGraph
  skill_profile: SkillProfile
}
```

### IdiomarkGExtension

Versioned extension wrapper.

```typescript
interface IdiomarkGExtension {
  version: '1.0.0'
  gaming: IdiomarkGGaming
}
```

### IdiomarkGFile

Complete IdiomarkG file structure.

```typescript
interface IdiomarkGFile {
  idiomark: '1.0.0'
  personality: Record<string, unknown>
  extensions: {
    idiomarkg: IdiomarkGExtension
  }
}
```

---

## Schemas

All types have corresponding Zod schemas for validation:

| Type | Schema |
|------|--------|
| `GamingPlatform` | `GamingPlatformSchema` |
| `GameGenre` | `GameGenreSchema` |
| `PlayStyle` | `PlayStyleSchema` |
| `PlatformPresence` | `PlatformPresenceSchema` |
| `AchievementRecord` | `AchievementRecordSchema` |
| `SocialGraph` | `SocialGraphSchema` |
| `SkillProfile` | `SkillProfileSchema` |
| `IdiomarkGGaming` | `IdiomarkGGamingSchema` |
| `IdiomarkGExtension` | `IdiomarkGExtensionSchema` |
| `IdiomarkGFile` | `IdiomarkGFileSchema` |

### ValidationResult

```typescript
interface ValidationResult {
  valid: boolean
  errors?: Record<string, string>
}
```

---

## Validation Functions

### validatePlayStyle

Validates a PlayStyle object.

```typescript
function validatePlayStyle(data: unknown): ValidationResult
```

**Example:**
```typescript
const result = validatePlayStyle({
  archetype: ['fighter'],
  competition: 0.8,
  cooperation: 0.3,
  exploration: 0.2,
  preferred_modes: ['competitive'],
  session: {
    avg_duration_minutes: 120,
    preferred_time: 'evening',
    frequency: 'daily'
  }
})
// { valid: true }
```

### validatePlatformPresence

Validates a PlatformPresence object.

```typescript
function validatePlatformPresence(data: unknown): ValidationResult
```

### validateAchievementRecord

Validates an AchievementRecord object.

```typescript
function validateAchievementRecord(data: unknown): ValidationResult
```

### validateSocialGraph

Validates a SocialGraph object.

```typescript
function validateSocialGraph(data: unknown): ValidationResult
```

### validateSkillProfile

Validates a SkillProfile object.

```typescript
function validateSkillProfile(data: unknown): ValidationResult
```

### validateIdiomarkGFile

Validates a complete IdiomarkGFile.

```typescript
function validateIdiomarkGFile(data: unknown): ValidationResult
```

---

## Helper Functions

### createEmptyPlayStyle

Creates a PlayStyle with sensible defaults.

```typescript
function createEmptyPlayStyle(): PlayStyle
```

**Returns:**
```typescript
{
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
```

### createEmptyPlatformPresence

Creates an empty PlatformPresence.

```typescript
function createEmptyPlatformPresence(): PlatformPresence
```

### createEmptyAchievementRecord

Creates an empty AchievementRecord.

```typescript
function createEmptyAchievementRecord(): AchievementRecord
```

### createEmptySocialGraph

Creates an empty SocialGraph.

```typescript
function createEmptySocialGraph(): SocialGraph
```

### createEmptySkillProfile

Creates an empty SkillProfile.

```typescript
function createEmptySkillProfile(): SkillProfile
```

### mmrToSkillLevel

Converts MMR (Matchmaking Rating) to a skill level.

```typescript
function mmrToSkillLevel(mmr: number): SkillLevel
```

**Thresholds:**
| MMR Range | Skill Level |
|-----------|-------------|
| 0-999 | `beginner` |
| 1000-1999 | `intermediate` |
| 2000-2999 | `advanced` |
| 3000-3999 | `expert` |
| 4000+ | `professional` |

**Example:**
```typescript
mmrToSkillLevel(500)  // 'beginner'
mmrToSkillLevel(1500) // 'intermediate'
mmrToSkillLevel(2500) // 'advanced'
mmrToSkillLevel(3500) // 'expert'
mmrToSkillLevel(4500) // 'professional'
```

### calculateWinRate

Calculates win rate from wins and losses.

```typescript
function calculateWinRate(wins: number, losses: number): number
```

**Returns:** Win rate as 0-1 decimal

**Example:**
```typescript
calculateWinRate(60, 40) // 0.6 (60% win rate)
calculateWinRate(50, 50) // 0.5 (50% win rate)
calculateWinRate(0, 0)   // 0 (no games played)
```

---

## Normalizer

### IdiomarkGNormalizer

Transforms raw platform data into unified IdiomarkG schema.

```typescript
import { IdiomarkGNormalizer, idiomarkgNormalizer } from '@idiomark/core'

// Use singleton
const gaming = idiomarkgNormalizer.normalize(aggregatedData)

// Or create instance
const normalizer = new IdiomarkGNormalizer()
```

#### RawPlatformData

Input data structure for a single platform.

```typescript
interface RawPlatformData {
  platform: GamingPlatform
  account_id: string
  display_name: string
  verified: boolean

  // Optional: Games library
  games?: {
    app_id: string
    name: string
    playtime_minutes: number
    genres?: string[]
  }[]

  // Optional: Achievements
  achievements?: {
    app_id: string
    achievement_id: string
    name: string
    description?: string
    rarity?: number
    unlocked_at?: string
  }[]

  // Optional: Stats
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

  // Optional: Friends metadata
  friends?: {
    count: number
  }

  // Optional: Competitive rankings
  rankings?: {
    game: string
    rank?: string
    tier?: string
    mmr?: number
    percentile?: number
  }[]

  // Optional: Performance stats
  performance?: {
    wins?: number
    losses?: number
    kills?: number
    deaths?: number
    assists?: number
  }
}
```

#### AggregatedPlatformData

Container for multiple platform data sources.

```typescript
interface AggregatedPlatformData {
  platforms: RawPlatformData[]
}
```

#### Methods

##### normalize()

Transforms aggregated data into IdiomarkGGaming.

```typescript
normalize(aggregated: AggregatedPlatformData): IdiomarkGGaming
```

**Example:**
```typescript
const gaming = normalizer.normalize({
  platforms: [
    {
      platform: 'steam',
      account_id: '76561198000000000',
      display_name: 'ProGamer',
      verified: true,
      games: [
        { app_id: '730', name: 'CS2', playtime_minutes: 5000, genres: ['fps'] }
      ]
    }
  ]
})

// gaming.play_style.archetype => ['fighter']
// gaming.play_style.competition => 0.9+
```

##### createIdiomarkGFile()

Creates a complete IdiomarkGFile from aggregated data.

```typescript
createIdiomarkGFile(
  aggregated: AggregatedPlatformData,
  personality?: Record<string, unknown>
): IdiomarkGFile
```

**Example:**
```typescript
const file = normalizer.createIdiomarkGFile(
  { platforms: [steamData, riotData] },
  { voice: { tone: 'casual' } }
)

// file.idiomark => '1.0.0'
// file.extensions.idiomarkg.version => '1.0.0'
// file.extensions.idiomarkg.gaming => { ... }
```

---

## Importing

```typescript
// Import everything
import * as IdiomarkG from '@idiomark/core'

// Import specific types
import type {
  PlayStyle,
  PlatformPresence,
  IdiomarkGFile
} from '@idiomark/core'

// Import schemas
import {
  PlayStyleSchema,
  IdiomarkGFileSchema
} from '@idiomark/core'

// Import validation functions
import {
  validatePlayStyle,
  validateIdiomarkGFile
} from '@idiomark/core'

// Import helpers
import {
  createEmptyPlayStyle,
  mmrToSkillLevel,
  calculateWinRate
} from '@idiomark/core'

// Import normalizer
import {
  IdiomarkGNormalizer,
  idiomarkgNormalizer,
  type RawPlatformData,
  type AggregatedPlatformData
} from '@idiomark/core'
```
