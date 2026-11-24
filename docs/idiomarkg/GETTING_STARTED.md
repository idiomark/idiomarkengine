# IdiomarkG Getting Started Guide

Quickstart guide for using IdiomarkG (Idiomark for Gaming) to create portable gaming identity profiles.

## What is IdiomarkG?

IdiomarkG extends the Idiomark (Personality Characterization Protocol) specifically for gaming. It captures:

- **Play Style**: How you approach games (archetype, competition, cooperation, exploration)
- **Platform Presence**: Where you play (Steam, Xbox, PlayStation, Epic, etc.)
- **Achievement Record**: What you've accomplished (notable rare achievements, stats)
- **Social Graph**: Who you play with (friends metadata, guilds, clans)
- **Skill Profile**: How good you are (rankings, MMR, performance stats)

## Why IdiomarkG?

Gamers face identity fragmentation:

1. **Platform Lock-in**: Steam achievements don't show on Xbox
2. **No Personality Portability**: NPCs can't adapt to your play style
3. **Limited Matchmaking**: Only skill-based, not personality-based
4. **Social Silos**: Friends lists trapped on each platform

IdiomarkG solves these by providing **portable gaming identity infrastructure** that platforms, games, and services can consume.

## Quick Start

### Option 1: Programmatic Usage

```typescript
import {
  IdiomarkGNormalizer,
  createEmptyPlayStyle,
  validateIdiomarkGFile
} from '@idiomark/core'

// Create normalizer instance
const normalizer = new IdiomarkGNormalizer()

// Normalize raw platform data
const gamingProfile = normalizer.normalize({
  platforms: [
    {
      platform: 'steam',
      account_id: '76561198000000000',
      display_name: 'ProGamer123',
      verified: true,
      games: [
        { app_id: '730', name: 'Counter-Strike 2', playtime_minutes: 5000, genres: ['fps'] },
        { app_id: '1172470', name: 'Apex Legends', playtime_minutes: 3000, genres: ['battle_royale'] }
      ],
      stats: {
        total_achievements: 150,
        total_games: 25,
        total_playtime_minutes: 15000
      }
    }
  ]
})

console.log(gamingProfile.play_style.archetype) // ['fighter']
console.log(gamingProfile.play_style.competition) // 0.85+ (high competition)
```

### Option 2: Create a IdiomarkG Profile Manually

```typescript
import {
  createEmptyPlayStyle,
  createEmptyPlatformPresence,
  createEmptyAchievementRecord,
  createEmptySocialGraph,
  createEmptySkillProfile,
  validateIdiomarkGFile
} from '@idiomark/core'

// Build profile piece by piece
const playStyle = {
  ...createEmptyPlayStyle(),
  archetype: ['explorer', 'social'],
  competition: 0.3,
  cooperation: 0.8,
  exploration: 0.9
}

const profile = {
  idiomark: '1.0.0',
  personality: {},
  extensions: {
    idiomarkg: {
      version: '1.0.0',
      gaming: {
        play_style: playStyle,
        platforms: createEmptyPlatformPresence(),
        achievements: createEmptyAchievementRecord(),
        social: createEmptySocialGraph(),
        skill_profile: createEmptySkillProfile()
      }
    }
  }
}

// Validate
const result = validateIdiomarkGFile(profile)
if (result.valid) {
  console.log('Valid IdiomarkG profile!')
}
```

### Option 3: Use Helper Functions

```typescript
import {
  mmrToSkillLevel,
  calculateWinRate
} from '@idiomark/core'

// Convert MMR to skill level
const skill = mmrToSkillLevel(2500) // 'advanced'

// Calculate win rate
const winRate = calculateWinRate(60, 40) // 0.6 (60%)
```

## Core Concepts

### Play Style Archetypes

| Archetype | Description | Typical Games |
|-----------|-------------|---------------|
| **Builder** | Creates, constructs, designs | Minecraft, Cities: Skylines |
| **Fighter** | Competitive, combat-focused | CS2, Valorant, Street Fighter |
| **Explorer** | Discovers, investigates | Zelda, Skyrim, No Man's Sky |
| **Social** | Multiplayer, community-driven | MMOs, Among Us |
| **Creator** | Makes content, mods | Roblox, Dreams |

### Gaming Platforms

| Platform | API Status | Data Available |
|----------|------------|----------------|
| **Steam** | Excellent | Games, achievements, playtime |
| **Xbox** | Good | Achievements, friends |
| **PlayStation** | Unofficial | Trophies, games |
| **Epic Games** | Good | Fortnite stats, account |
| **Riot Games** | Official | LoL/Valorant ranked, MMR |
| **Discord** | Good | Connections, activity |

### Game Genres

- `fps` - First-person shooters
- `moba` - Multiplayer online battle arenas
- `rpg` - Role-playing games
- `strategy` - RTS, turn-based strategy
- `sports` - Sports simulations
- `racing` - Racing games
- `puzzle` - Puzzle games
- `sandbox` - Creative/open-world
- `mmo` - Massively multiplayer
- `battle_royale` - Battle royale games

## Use Cases

### 1. NPC Personalization

```typescript
const profile = await getIdiomarkGProfile(playerId)
const dialogueStyle = profile.play_style.archetype.includes('explorer')
  ? 'curious_and_helpful'
  : 'direct_and_efficient'
```

### 2. Matchmaking Enhancement

```typescript
function calculateCompatibility(p1: PlayStyle, p2: PlayStyle): number {
  const archetypeMatch = p1.archetype.filter(a => p2.archetype.includes(a)).length
  const competitionDiff = Math.abs(p1.competition - p2.competition)
  return (archetypeMatch * 0.5) + ((1 - competitionDiff) * 0.5)
}
```

### 3. Social Discovery

```typescript
// Find similar gamers
const similar = gamers.filter(g => {
  const sharedArchetypes = g.play_style.archetype.filter(
    a => myProfile.play_style.archetype.includes(a)
  )
  return sharedArchetypes.length > 0
})
```

## Validation

All IdiomarkG types include Zod schemas for runtime validation:

```typescript
import { validatePlayStyle, validateSkillProfile } from '@idiomark/core'

const result = validatePlayStyle({
  archetype: ['invalid'], // Will fail
  competition: 0.5,
  cooperation: 0.5,
  exploration: 0.5,
  preferred_modes: [],
  session: {
    avg_duration_minutes: 60,
    preferred_time: 'evening',
    frequency: 'daily'
  }
})

if (!result.valid) {
  console.log('Errors:', result.errors)
  // { "archetype.0": "Invalid enum value..." }
}
```

## Next Steps

- [API Reference](./API_REFERENCE.md) - Full API documentation
- [Testing Guide](./TESTING.md) - How to test IdiomarkG integrations
- [PEP-4 Specification](../../peps-site/peps/pep-0004.md) - Protocol specification
