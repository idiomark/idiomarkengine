# IdiomarkG - Idiomark for Gaming

Portable gaming identity infrastructure for the Idiomark.

## Overview

IdiomarkG (PEP-4) extends the Idiomark with gaming-specific types for creating portable, cross-platform gaming identities. It enables:

- **Cross-Platform Identity** - Unified profile across Steam, Xbox, PlayStation, Epic, etc.
- **NPC Personalization** - Games that adapt to player personality
- **Better Matchmaking** - Personality + skill based matching
- **Social Discovery** - Like-minded gamers finding each other

## Documentation

| Document | Description |
|----------|-------------|
| [Getting Started](./GETTING_STARTED.md) | Quick start guide and examples |
| [API Reference](./API_REFERENCE.md) | Complete API documentation |
| [Testing Guide](./TESTING.md) | How to test IdiomarkG integrations |
| [PEP-4 Specification](../../peps-site/peps/pep-0004.md) | Protocol specification |

## Quick Example

```typescript
import { IdiomarkGNormalizer, validateIdiomarkGFile } from '@idiomark/core'

const normalizer = new IdiomarkGNormalizer()

// Normalize raw gaming data
const profile = normalizer.normalize({
  platforms: [
    {
      platform: 'steam',
      account_id: '76561198000000000',
      display_name: 'ProGamer123',
      verified: true,
      games: [
        { app_id: '730', name: 'Counter-Strike 2', playtime_minutes: 5000, genres: ['fps'] }
      ]
    }
  ]
})

// Result includes inferred play style
console.log(profile.play_style.archetype) // ['fighter']
console.log(profile.play_style.competition) // 0.85+
```

## Core Types

| Type | Description |
|------|-------------|
| `PlayStyle` | How you approach games (archetype, competition, cooperation) |
| `PlatformPresence` | Where you play (Steam, Xbox, PS, Epic, etc.) |
| `AchievementRecord` | What you've accomplished (notable achievements, stats) |
| `SocialGraph` | Who you play with (friends, guilds, clans) |
| `SkillProfile` | How good you are (rankings, MMR, performance) |

## Architecture

```
Raw Platform Data (Steam, Xbox, Riot, etc.)
         ↓
    IdiomarkG Normalizer
         ↓
   IdiomarkG Gaming Profile
         ↓
    Consumer Apps
  (NPCs, Matchmaking, Social)
```

## Supported Platforms

| Platform | API Status | Priority |
|----------|------------|----------|
| Steam | Excellent | P0 |
| Xbox | Good | P0 |
| PlayStation | Unofficial | P0 |
| Epic Games | Good | P0 |
| Riot Games | Official | P0 |
| Discord | Good | P1 |
| Nintendo | Poor | P1 |
| Roblox | Limited | P2 |

## Related

- [Idiomark Core](../../packages/core/) - Core protocol implementation
- [PEP System](../../peps-site/) - Protocol Extension Proposals
- [Gaming Identity Blog](../blog/2025-01-22-why-gaming-identity-is-the-killer-feature.md) - Why gaming identity matters

## License

MIT
