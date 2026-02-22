# PCPG (PEP-4) Design - Gaming Extension for PCP

## Context
PCPG extends the PCP Protocol to create a unified gaming identity standard. Unlike existing solutions (Epic EAS, LootLocker), PCPG adds a **personality layer** that makes gaming profiles AI-readable for NPCs, matchmaking, and personalized experiences.

## Design Decisions Made
- **PEP-4**: PCPG follows established PEP pattern (like PCPD)
- **Data Classes**: Stats + Personality + Social Graph (no assets in V1)
- **Platforms**: All credible platforms with players + revenue
- **Differentiation**: Open standard + personality layer + developer API

---

## Section 1: Abstract

PCPG (PCP for Gaming) is a protocol extension that creates **portable gaming identity infrastructure**. It extends the base PCP specification with gaming-specific traits, enabling platforms, games, and services to consume unified gaming profiles.

**Core Philosophy: Build the pipe, not the destination**

PCPG is infrastructure that OTHER platforms consume:
- Twitter could show your gaming badges without you listing them
- Discord servers could display your PCPG profile
- Games could personalize NPCs based on your play style
- Matchmaking services could use PCPG data

**Key features:**

- Gaming personality traits (play style, competition level, cooperation preferences)
- Cross-platform achievement and stats tracking
- Portable social graph (friends, guilds, clans)
- AI-readable profiles for NPC personalization
- Discovery-enabling data (helps like-minded gamers find each other)
- Optional age verification layer (ZK-proof ready)

**What PCPG is NOT:**
- Not a social network
- Not a matchmaking service
- Not a platform for gamers to "hang out"

---

## Section 2: Schema Design

PCPG extends the core PCP schema with a `gaming` namespace under `extensions.pcpg`:

```json
{
  "pcp": "1.0.0",
  "personality": {
    // Core PCP fields (voice, values, domains, etc.)
  },
  "extensions": {
    "pcpg": {
      "version": "1.0.0",
      "gaming": {
        "play_style": { /* ... */ },
        "platforms": { /* ... */ },
        "achievements": { /* ... */ },
        "social": { /* ... */ },
        "skill_profile": { /* ... */ }
      }
    }
  }
}
```

### Data Classes

| Class | Description | Fields |
|-------|-------------|--------|
| **play_style** | How they play | style, competition, cooperation, exploration |
| **platforms** | Where they play | Steam, Xbox, PS, Epic, Nintendo, etc. |
| **achievements** | What they've done | Trophies, badges, milestones |
| **social** | Who they play with | Friends, guilds, clans (portable) |
| **skill_profile** | How good they are | Rankings, MMR estimates, skill ratings |

---

## Section 3: Detailed Field Definitions

### PlayStyle

```typescript
interface PlayStyle {
  // Primary gaming archetype
  archetype: ("builder" | "fighter" | "explorer" | "social" | "creator")[];

  // Competition level (0-1)
  competition: number;

  // Cooperation preference (0-1)
  cooperation: number;

  // Exploration tendency (0-1)
  exploration: number;

  // Preferred game modes
  preferred_modes: ("competitive" | "cooperative" | "solo" | "casual")[];

  // Session preferences
  session: {
    avg_duration_minutes: number;
    preferred_time: "morning" | "afternoon" | "evening" | "night" | "variable";
    frequency: "daily" | "weekly" | "casual";
  };
}
```

### Platforms

```typescript
interface PlatformPresence {
  // Linked platforms
  linked: {
    platform: ("steam" | "xbox" | "playstation" | "epic" | "nintendo" | "discord" | "roblox" | "mobile");
    account_id: string;           // Platform-specific ID
    display_name: string;          // Gamertag/username
    verified: boolean;             // Ownership verified
    last_sync: ISO8601;
  }[];

  // Primary platform
  primary: string;

  // Total gaming stats across platforms
  aggregate: {
    total_playtime_hours: number;
    total_games_owned: number;
    total_achievements: number;
  };
}
```

### Achievements

```typescript
interface AchievementRecord {
  // Notable achievements (rare/meaningful)
  notable: {
    platform: string;
    game: string;
    achievement_id: string;
    name: string;
    description: string;
    rarity: number;              // 0-1 (0.01 = very rare)
    unlocked_at: ISO8601;
  }[];

  // Achievement stats by platform
  stats: {
    platform: string;
    total: number;
    unlocked: number;
    completion_rate: number;
  }[];

  // Trophy/badge summary (for PlayStation/Xbox style)
  trophy_summary?: {
    bronze: number;
    silver: number;
    gold: number;
    platinum: number;
  };
}
```

### Social (Portable)

```typescript
interface SocialGraph {
  // Friends (hashed for privacy)
  friends: {
    platform: string;
    friend_count: number;
    // No actual friend list - just metadata
  }[];

  // Guilds/clans
  affiliations: {
    name: string;
    platform: string;
    game?: string;
    role: "member" | "officer" | "leader";
    joined_at: ISO8601;
  }[];

  // Social preferences
  preferences: {
    play_with_friends: number;     // 0-1
    open_to_group_invites: boolean;
    voice_chat: "always" | "sometimes" | "never";
  };
}
```

### SkillProfile

```typescript
interface SkillProfile {
  // Skill ratings by genre
  by_genre: {
    genre: ("fps" | "moba" | "rpg" | "strategy" | "sports" | "racing" | "puzzle" | "sandbox")[];
    estimated_mmr?: number;
    skill_level: "beginner" | "intermediate" | "advanced" | "expert";
    hours_played: number;
  }[];

  // Competitive rankings
  rankings: {
    platform: string;
    game: string;
    rank?: string;
    tier?: string;
    percentile?: number;
  }[];

  // Win/loss aggregate
  performance: {
    total_matches: number;
    win_rate: number;
    kda_ratio?: number;
  };
}
```

---

## Section 4: Extraction Methods & Platform Coverage

### Extraction Sources

PCPG profiles are generated from:

1. **Platform APIs** (primary)
   - Steam API (public profile data)
   - Xbox Live API (achievements, friends)
   - PlayStation Network API (trophies)
   - Epic Games API (account, Fortnite stats)
   - Nintendo (limited - requires user auth)

2. **Third-party services** (supplementary)
   - Fortnite Tracker API
   - SteamLabs
   - TrueAchievements
   - Exophase

3. **Self-reporting** (fallback)
   - Questionnaires for personality traits
   - Manual platform linking
   - Skill self-assessment

### Platform Priority Matrix

**Research conducted 2026-02-15:**

| Platform | Priority | API Status | Access Method | Data Available |
|----------|----------|------------|---------------|----------------|
| **Steam** | P0 | Excellent | Public API | Games, achievements, playtime |
| **Xbox** | P0 | Good | Dev account + OAuth 2.0 | Achievements, friends, games |
| **PlayStation** | P0 | Unofficial | `psn-api` (community lib) | Trophies, games (Sony sunsetting services Spring 2026) |
| **Epic Games** | P0 | NEW (2025) | Fortnite Data API | Minutes played, CCU, engagement |
| **Riot Games** | P0 | Official | Developer portal | LoL ranked, matches, champions |
| **Discord** | P1 | Good | OAuth 2.0 | Connections, activity |
| **Nintendo** | P1 | Poor | Manual entry | Limited data |
| **Roblox** | P2 | Limited | Public profile | Basic data |
| **Mobile** | P2 | Variable | Game-specific | Variable |

### Esports/Professional Gaming (P0)

Per user requirement: "Any game involved with professional gaming needs to be added immediately."

| Game/Platform | API | Data |
|---------------|-----|------|
| **League of Legends** | Riot API | Ranked, MMR, champions, match history |
| **Valorant** | Riot API | Ranked, agents, match history |
| **CS2** | Steam API | Stats, achievements, playtime |
| **Dota 2** | Steam API | MMR, heroes, matches |
| **Overwatch 2** | Battle.net API | Ranked, heroes, stats |
| **Rocket League** | Epic API | Ranked, stats |

### Platform-Specific Research Sources

- [Steam Web API Documentation](https://steamcommunity.com/dev)
- [Xbox Live Developer Tools (GitHub)](https://github.com/microsoft/xbox-live-developer-tools)
- [PSN API (Unofficial)](https://github.com/achievements-app/psn-api)
- [Fortnite Data API](https://dev.epicgames.com/documentation/en-us/fortnite/using-fortnite-data-api-in-fortnite)
- [Riot Developer Portal](https://developer.riotgames.com/)

---

## Section 5: Developer API & Use Cases

### API Endpoints

PCPG exposes a REST API for developers to consume gaming profiles:

```
GET /api/v1/pcpg/:user_id
GET /api/v1/pcpg/:user_id/platforms
GET /api/v1/pcpg/:user_id/achievements
GET /api/v1/pcpg/:user_id/skill-profile
POST /api/v1/pcpg/verify-platform
```

### Primary Use Cases

#### 1. NPC Personalization
Game developers can use PCPG to personalize NPC dialogue:

```typescript
// NPC adapts to player personality
const profile = await pcpg.getProfile(playerId);
const dialogueStyle = profile.play_style.archetype.includes('explorer')
  ? 'curious_and_helpful'
  : 'direct_and_efficient';
```

#### 2. Matchmaking Enhancement
Matchmaking systems can use PCPG for better matches:

```typescript
// Match players by compatibility
const compatibility = pcpg.calculateCompatibility(player1, player2);
// Returns: { playStyle: 0.85, skill: 0.72, cooperation: 0.90 }
```

#### 3. Social Discovery
Platforms can help like-minded gamers find each other:

```typescript
// Find similar gamers
const similar = await pcpg.findSimilar(profile, {
  minCompatibility: 0.7,
  limit: 10
});
```

#### 4. Profile Portability
Users can carry their gaming identity across platforms:

```typescript
// Export to various formats
const exports = await pcpg.export(profile, {
  formats: ['tavern_card', 'system_prompt', 'markdown']
});
```

#### 5. Age Verification
Games/platforms can verify age without exposing personal data:

```typescript
// Zero-knowledge age verification
const verification = await pcpg.verifyAge(playerId, {
  minimumAge: 18,
  method: 'zk-proof'  // Privacy-preserving
});
// Returns: { verified: true, proof: '...' }  // No DOB exposed
```

**Regulatory Context:**
- Xbox: Mandatory age verification in UK starting early 2026
- Discord: ID upload or AI facial age estimation by March 2026
- EU: eIDAS 2.0 digital identity framework

---

## Section 6: Implementation Roadmap

### Phase 1: PEP-4 Specification (Week 1-2)
- [ ] Write PEP-4 document following PEP-0/PEP-1 format
- [ ] Define JSON schema for `extensions.pcpg`
- [ ] Create TypeScript interfaces
- [ ] Add to `packages/core/src/types-dev.ts`

### Phase 2: Core Adapters (Week 3-6)
- [ ] Steam adapter (already exists, extend for PCPG)
- [ ] Xbox adapter (OAuth 2.0 integration)
- [ ] Epic Games adapter (Fortnite Data API)
- [ ] Riot Games adapter (LoL, Valorant)
- [ ] PlayStation adapter (unofficial psn-api)

### Phase 3: PCPG Normalizer (Week 7-8)
- [ ] Build normalizer to unify platform data
- [ ] Implement play_style inference from gaming data
- [ ] Implement skill_profile calculation
- [ ] Add social graph aggregation

### Phase 4: Developer API (Week 9-10)
- [ ] REST API endpoints
- [ ] Authentication/authorization
- [ ] Rate limiting
- [ ] SDK for common platforms

### Phase 5: Age Verification (Week 11-12)
- [ ] Research ZK-proof implementations
- [ ] Integrate with age verification provider
- [ ] Privacy-preserving proof generation

---

## Summary: PCPG V1 Scope

| Component | Included |
|-----------|----------|
| Play Style | Yes |
| Platform Presence | Yes |
| Achievements | Yes |
| Social Graph (metadata) | Yes |
| Skill Profile | Yes |
| Age Verification | Yes |
| Digital Assets | No (V2) |

---

## Files to Create/Modify

### New Files
- `peps-site/peps/pep-0004.md` - PEP-4 specification
- `packages/core/src/pcpg-types.ts` - TypeScript interfaces
- `packages/core/src/pcpg-normalizer.ts` - Data normalizer

### Modified Files
- `packages/core/src/types-dev.ts` - Add PCPG extension types
- `packages/cli/src/commands/adapter.ts` - Add PCPG adapters

---

## Verification

1. **Schema Validation**: Run `pcp validate --schema pcpg test-profile.json`
2. **Adapter Tests**: Each adapter has integration tests with mock data
3. **API Tests**: REST endpoint tests with Postman/curl
4. **End-to-End**: Generate PCPG profile from linked Steam account

### Extraction Architecture

```
+---------------------------------------------------------+
|                   Gaming Adapters                        |
+---------------------------------------------------------+
|  +---------+  +---------+  +---------+  +---------+    |
|  | Steam   |  |  Xbox   |  |   PS    |  |  Epic   |    |
|  |Adapter  |  | Adapter |  | Adapter |  | Adapter |    |
|  +----+----+  +----+----+  +----+----+  +----+----+    |
|       |            |            |            |          |
|       +------------+-----+------+------------+          |
|                          v                               |
|              +-----------------------+                  |
|              |   PCPG Normalizer     |                  |
|              |  (Unified Schema)     |                  |
|              +-----------+-----------+                  |
|                          v                               |
|              +-----------------------+                  |
|              |   PCPG Profile        |                  |
|              |   extensions.pcpg     |                  |
|              +-----------------------+                  |
+---------------------------------------------------------+
```
