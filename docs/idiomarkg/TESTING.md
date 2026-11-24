# IdiomarkG Testing Guide

How to test IdiomarkG (Idiomark for Gaming) integrations and implementations.

## Test Structure

IdiomarkG tests are located in:

- `packages/core/src/__tests__/types-idiomarkg.test.ts` - Type validation tests (45 tests)
- `packages/core/src/__tests__/idiomarkg-normalizer.test.ts` - Normalizer tests (18 tests)

## Running Tests

```bash
# Run all IdiomarkG tests
npx vitest run packages/core/src/__tests__/types-idiomarkg.test.ts packages/core/src/__tests__/idiomarkg-normalizer.test.ts

# Run specific test file
npx vitest run packages/core/src/__tests__/types-idiomarkg.test.ts

# Run with coverage
npx vitest run --coverage packages/core/src/__tests__/types-idiomarkg.test.ts
```

## Test Categories

### 1. Type Validation Tests

Tests for Zod schema validation:

```typescript
import { describe, it, expect } from 'vitest'
import { validatePlayStyle, validateIdiomarkGFile } from '../types-idiomarkg'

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
        preferred_time: 'evening',
        frequency: 'daily'
      }
    }

    const result = validatePlayStyle(playStyle)
    expect(result.valid).toBe(true)
  })

  it('should reject invalid archetype', () => {
    const playStyle = {
      archetype: ['invalid_archetype'], // Invalid
      // ... rest of fields
    }

    const result = validatePlayStyle(playStyle)
    expect(result.valid).toBe(false)
    expect(result.errors).toBeDefined()
  })

  it('should reject competition outside 0-1 range', () => {
    const playStyle = {
      archetype: ['fighter'],
      competition: 1.5, // Invalid - over 1
      // ... rest of fields
    }

    const result = validatePlayStyle(playStyle)
    expect(result.valid).toBe(false)
  })
})
```

### 2. Empty Factory Tests

Tests for helper functions that create empty/default values:

```typescript
describe('Empty Factories', () => {
  it('should create empty play style with defaults', () => {
    const empty = createEmptyPlayStyle()
    expect(empty.archetype).toEqual([])
    expect(empty.competition).toBe(0.5)
    expect(empty.cooperation).toBe(0.5)
    expect(empty.exploration).toBe(0.5)
    expect(empty.session.avg_duration_minutes).toBe(60)
  })

  it('should create valid empty IdiomarkG file', () => {
    const file = {
      idiomark: '1.0.0',
      personality: {},
      extensions: {
        idiomarkg: {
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

    const result = validateIdiomarkGFile(file)
    expect(result.valid).toBe(true)
  })
})
```

### 3. Helper Function Tests

```typescript
describe('Helper Functions', () => {
  describe('mmrToSkillLevel', () => {
    it('should return beginner for MMR < 1000', () => {
      expect(mmrToSkillLevel(0)).toBe('beginner')
      expect(mmrToSkillLevel(500)).toBe('beginner')
      expect(mmrToSkillLevel(999)).toBe('beginner')
    })

    it('should return intermediate for MMR 1000-1999', () => {
      expect(mmrToSkillLevel(1000)).toBe('intermediate')
      expect(mmrToSkillLevel(1500)).toBe('intermediate')
      expect(mmrToSkillLevel(1999)).toBe('intermediate')
    })

    it('should return advanced for MMR 2000-2999', () => {
      expect(mmrToSkillLevel(2000)).toBe('advanced')
      expect(mmrToSkillLevel(2500)).toBe('advanced')
    })

    it('should return expert for MMR 3000-3999', () => {
      expect(mmrToSkillLevel(3000)).toBe('expert')
      expect(mmrToSkillLevel(3500)).toBe('expert')
    })

    it('should return professional for MMR 4000+', () => {
      expect(mmrToSkillLevel(4000)).toBe('professional')
      expect(mmrToSkillLevel(5000)).toBe('professional')
    })
  })

  describe('calculateWinRate', () => {
    it('should calculate correct win rate', () => {
      expect(calculateWinRate(60, 40)).toBe(0.6)
      expect(calculateWinRate(50, 50)).toBe(0.5)
      expect(calculateWinRate(75, 25)).toBe(0.75)
    })

    it('should handle zero games', () => {
      expect(calculateWinRate(0, 0)).toBe(0)
    })

    it('should handle perfect win rate', () => {
      expect(calculateWinRate(100, 0)).toBe(1)
    })

    it('should handle zero win rate', () => {
      expect(calculateWinRate(0, 100)).toBe(0)
    })
  })
})
```

### 4. Normalizer Tests

```typescript
import { IdiomarkGNormalizer, type AggregatedPlatformData } from '../idiomarkg-normalizer'

describe('IdiomarkGNormalizer', () => {
  const normalizer = new IdiomarkGNormalizer()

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
      const steamData = {
        platform: 'steam',
        account_id: '76561198000000000',
        display_name: 'TestPlayer',
        verified: true,
        games: [
          { app_id: '730', name: 'CS2', playtime_minutes: 5000, genres: ['fps'] }
        ],
        stats: {
          total_achievements: 100,
          total_games: 1,
          total_playtime_minutes: 5000
        }
      }

      const result = normalizer.normalize({ platforms: [steamData] })

      expect(result.platforms.linked).toHaveLength(1)
      expect(result.platforms.primary).toBe('steam')
    })
  })

  describe('play style inference', () => {
    it('should infer fighter archetype from FPS games', () => {
      const data = {
        platforms: [{
          platform: 'steam',
          account_id: '123',
          display_name: 'FPS Player',
          verified: true,
          games: [
            { app_id: '730', name: 'CS2', playtime_minutes: 10000, genres: ['fps'] },
            { app_id: 'apex', name: 'Apex', playtime_minutes: 5000, genres: ['battle_royale'] }
          ]
        }]
      }

      const result = normalizer.normalize(data)
      expect(result.play_style.archetype).toContain('fighter')
      expect(result.play_style.competition).toBeGreaterThan(0.5)
    })

    it('should infer builder archetype from sandbox games', () => {
      const data = {
        platforms: [{
          platform: 'steam',
          account_id: '123',
          display_name: 'Builder',
          verified: true,
          games: [
            { app_id: 'mc', name: 'Minecraft', playtime_minutes: 5000, genres: ['sandbox'] }
          ]
        }]
      }

      const result = normalizer.normalize(data)
      expect(result.play_style.archetype).toContain('builder')
    })
  })

  describe('achievement normalization', () => {
    it('should extract notable rare achievements', () => {
      const data = {
        platforms: [{
          platform: 'steam',
          account_id: '123',
          display_name: 'Achiever',
          verified: true,
          achievements: [
            {
              app_id: '730',
              achievement_id: 'RARE',
              name: 'Ultra Rare',
              description: '1% have this',
              rarity: 0.01,  // Rare enough
              unlocked_at: '2025-01-01T00:00:00Z'
            },
            {
              app_id: '730',
              achievement_id: 'COMMON',
              name: 'Common',
              description: '90% have this',
              rarity: 0.9,  // Too common
              unlocked_at: '2025-01-01T00:00:00Z'
            }
          ],
          stats: { total_achievements: 100, total_games: 1, total_playtime_minutes: 1000 }
        }]
      }

      const result = normalizer.normalize(data)

      // Only rare achievement should be notable
      expect(result.achievements.notable).toHaveLength(1)
      expect(result.achievements.notable[0].name).toBe('Ultra Rare')
    })

    it('should limit notable achievements to 20', () => {
      // Create 30 rare achievements
      const achievements = Array(30).fill(null).map((_, i) => ({
        app_id: '730',
        achievement_id: `ACH_${i}`,
        name: `Achievement ${i}`,
        description: 'Rare',
        rarity: 0.01,
        unlocked_at: '2025-01-01T00:00:00Z'
      }))

      const result = normalizer.normalize({
        platforms: [{
          platform: 'steam',
          account_id: '123',
          display_name: 'Test',
          verified: true,
          achievements,
          stats: { total_achievements: 100, total_games: 1, total_playtime_minutes: 1000 }
        }]
      })

      expect(result.achievements.notable.length).toBeLessThanOrEqual(20)
    })
  })

  describe('skill profile normalization', () => {
    it('should include rankings from platform data', () => {
      const data = {
        platforms: [{
          platform: 'riot',
          account_id: '123',
          display_name: 'ValorantPlayer',
          verified: true,
          rankings: [
            { game: 'Valorant', rank: 'Diamond', tier: '2', mmr: 2500, percentile: 85 }
          ]
        }]
      }

      const result = normalizer.normalize(data)

      expect(result.skill_profile.rankings).toHaveLength(1)
      expect(result.skill_profile.rankings[0].rank).toBe('Diamond')
    })

    it('should aggregate performance stats', () => {
      const data = {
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
})
```

## Test Data Factories

Create reusable test data factories:

```typescript
// test-utils/idiomarkg-factories.ts

export function createTestPlayStyle(overrides = {}): PlayStyle {
  return {
    archetype: ['explorer'],
    competition: 0.5,
    cooperation: 0.5,
    exploration: 0.5,
    preferred_modes: ['casual'],
    session: {
      avg_duration_minutes: 60,
      preferred_time: 'evening',
      frequency: 'daily'
    },
    ...overrides
  }
}

export function createTestPlatformData(overrides = {}): RawPlatformData {
  return {
    platform: 'steam',
    account_id: 'test-account-id',
    display_name: 'TestPlayer',
    verified: true,
    ...overrides
  }
}

export function createTestAggregatedData(platforms: RawPlatformData[] = []): AggregatedPlatformData {
  return { platforms }
}
```

## Mocking Platform APIs

```typescript
// __mocks__/steam-api.ts

export const mockSteamAPI = {
  getPlayerSummaries: vi.fn().mockResolvedValue({
    steamid: '76561198000000000',
    personaname: 'TestPlayer'
  }),

  getOwnedGames: vi.fn().mockResolvedValue([
    { appid: 730, name: 'Counter-Strike 2', playtime_forever: 5000 }
  ]),

  getPlayerAchievements: vi.fn().mockResolvedValue([
    { apiname: 'ACH_001', name: 'First Blood', achieved: 1 }
  ])
}
```

## Best Practices

1. **Test Edge Cases**
   - Empty data structures
   - Boundary values (0, 1, min, max)
   - Invalid enum values
   - Missing optional fields

2. **Test Validation Errors**
   - Verify error messages are helpful
   - Check error paths are correct
   - Ensure all fields are validated

3. **Test Normalization Logic**
   - Genre inference
   - Archetype detection
   - Achievement filtering
   - Skill level calculation

4. **Use Descriptive Test Names**
   ```typescript
   // Good
   it('should infer fighter archetype when 70%+ playtime is FPS games', () => {})

   // Bad
   it('works', () => {})
   ```

5. **Test Independence**
   - Each test should be independent
   - Don't rely on test execution order
   - Reset state between tests
