---
title: Steam
sidebar_label: Steam
---

# Steam Adapter for PCP Protocol

Fetches game library, achievements, reviews, and profile data from Steam Web API for personality analysis.

## Features

- ✅ Game library with playtime statistics
- ✅ Achievement data (completionist patterns)
- ✅ User reviews (rich text content for personality)
- ✅ Workshop contributions (creativity signals)
- ✅ Friend list (social connections)
- ✅ Profile information
- ✅ Rate limiting (300 requests/minute)
- ✅ Automatic Steam ID resolution from vanity URLs

## Authentication

Requires a **Steam Web API Key**:

1. Get your API key at [steamcommunity.com/dev](https://steamcommunity.com/dev)
2. Register with your Steam account
3. Use the key with this adapter

```typescript
import { createSteamAdapter } from '@idiomark/adapter-steam'

const adapter = createSteamAdapter('YOUR_API_KEY', {
  steamId: '76561198000000000', // Optional
  username: 'gaben' // Optional vanity URL
})

// Authenticate
await adapter.authenticate()

// Fetch data
const data = await adapter.getStructuredOutput({
  includeLibrary: true,
  includeAchievements: true,
  includeReviews: true,
  includeWorkshop: true
})
```

## Personality Signals Extracted

| Signal Type | Description |
|-------------|-------------|
| **Playstyle** | completionist, explorer, competitive, social, or casual |
| **Genre Preferences** | Most played game genres |
| **Dedication** | low, medium, high, or extreme (based on playtime) |
| **Achievement Rate** | Percentage of achievements unlocked |
| **Social Gaming** | Co-op vs competitive playtime analysis |
| **Communication** | Review text analysis (sentiment, vocabulary) |
| **Creativity** | Workshop contributions and mods |

## API Endpoints Used

| Endpoint | Purpose |
|----------|---------|
| `ISteamUser/GetPlayerSummaries` | Profile data |
| `IPlayerService/GetOwnedGames` | Game library |
| `ISteamUserStats/GetPlayerAchievements` | Achievements |
| `ISteamUser/GetReviews` | User reviews |
| `ISteamRemoteStorage/GetPublishedFileDetails` | Workshop items |
| `ISteamUser/GetFriendList` | Friend list |
| `ISteamUser/ResolveVanityURL` | Username to Steam ID |

## Rate Limits

- **300 requests per minute** (conservative limit)
- ~100,000 calls per day (Steam's actual limit)
- Automatic throttling built-in

## Data Types

```typescript
interface SteamProfileStats {
  totalGames: number
  totalPlaytime: number // Hours
  favoriteGenres: string[]
  achievementCount: number
  achievementCompletionRate: number
  reviewCount: number
  workshopContributions: number
  friendCount: number
  accountAge: number // Days
  mostPlayedGames: Array<{
    name: string
    playtime: number
  }>
  genrePreferences: Array<{
    genre: string
    totalPlaytime: number
    gameCount: number
  }>
}
```

## License

MIT
