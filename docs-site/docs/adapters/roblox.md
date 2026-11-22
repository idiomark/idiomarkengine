---
title: Roblox
sidebar_label: Roblox
---

# Roblox Adapter

PCP adapter for extracting personality data from Roblox user profiles, games, and activity.

## Features

- 🎮 **User profiles** - Extract user descriptions and bio information
- 🕹️ **Game history** - Analyze played games and playtime
- 👥 **Friend activity** - Track friend interactions
- 📊 **Playstyle analysis** - Builder, fighter, explorer, social player detection
- 🏆 **Achievement tracking** - Understand gaming preferences and goals

## Installation

```bash
npm install @idiomark/adapter-roblox
```

## Usage

```typescript
import { createRobloxAdapter, fetchRobloxUser } from '@idiomark/adapter-roblox'

// Basic usage
const adapter = createRobloxAdapter(process.env.ROBLOX_COOKIE)

// Fetch user data
const output = await adapter.getStructuredOutput({
  includeGames: true,
  includeFriends: true,
  includeChat: true,
  limit: 100
})

console.log(output.personalitySignals)
```

### Using with CLI

```bash
# Extract from Roblox profile
pcp extract --roblox --cookie .ROBLOSECURITY=xxx -o personality.json

# With options
pcp extract --roblox \
  --cookie .ROBLOSECURITY=xxx \
  --include-games \
  --include-friends \
  -o personality.json
```

## Authentication

### Cookie (.ROBLOSECURITY)

1. Log into Roblox in your browser
2. Open Developer Tools → Application → Cookies
3. Find the `.ROBLOSECURITY` cookie
4. Copy the cookie value

```typescript
const adapter = createRobloxAdapter('your_cookie_value')
```

### Security Note

**Warning**: Treat your `.ROBLOSECURITY` cookie like a password. Never commit it to version control.

## Personality Signals Extracted

### Gaming Style Analysis

| Style | Indicators |
|--------|-------------|
| **Builder** | Tycoon, building, city games |
| **Fighter** | Battle, war, shooter games |
| **Explorer** | Adventure, survival games |
| **Social** | Roleplay, hangout, chat games |
| **Creator** | Studio, design, maker games |

### Values Analysis

- **Sociability** - Based on friend count and activity
- **Creativity** - Building, design, and creation games
- **Leadership** - Clan, military, and team games
- **Competitiveness** - PvP and ranking-based games
- **Exploration** - Adventure and survival tendencies

### Interests

- Favorite game genres (e.g., Adventure, Obby, Tycoon)
- Most played games
- Favorite creators/developers
- Group memberships

## Configuration Options

| Option | Type | Default | Description |
|--------|------|----------|-------------|
| `cookie` | string | required | `.ROBLOSECURITY` cookie token |
| `apiKey` | string | undefined | Optional API key |
| `limit` | number | 100 | Max activities to fetch |
| `includeGames` | boolean | true | Include game history |
| `includeFriends` | boolean | false | Include friend activity |
| `includeChat` | boolean | false | Include chat history |
| `startDate` | Date | undefined | Filter activities from this date |
| `endDate` | Date | undefined | Filter activities until this date |

## Examples

### Analyze Gaming Preferences

```typescript
const adapter = createRobloxAdapter(process.env.ROBLOX_COOKIE)

const output = await adapter.getStructuredOutput({
  includeGames: true,
  limit: 50
})

// Get playstyle
console.log('Playstyle:', output.personalitySignals.gaming.playstyle)
// Output: ['builder', 'social']

// Get favorite genres
console.log('Genres:', output.personalitySignals.interests.favoriteGenres)
// Output: ['Tycoon', 'Building', 'Adventure']
```

### Compare Social vs Solo Gaming

```typescript
const adapter = createRobloxAdapter(process.env.ROBLOX_COOKIE)

const output = await adapter.getStructuredOutput({
  includeGames: true
})

// 1.0 = fully social, 0.0 = fully solo
const socialVsSolo = output.personalitySignals.gaming.socialVsSolo
console.log(`Social vs Solo: ${(socialVsSolo * 100).toFixed(0)}%`)
```

## Rate Limits

- **60 requests per minute**
- Automatic retry with exponential backoff when rate limited

## License

MIT
