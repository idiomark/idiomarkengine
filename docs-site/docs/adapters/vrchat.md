---
title: Vrchat
sidebar_label: Vrchat
---

# VRChat Adapter

PCP adapter for extracting personality data from VRChat user profiles, worlds, and social interactions.

## Features

- 🥽 **User profiles** - Extract bio and profile information
- 🌍 **World history** - Analyze visited worlds and preferences
- 💬 **Chat analysis** - Process chat messages and communication patterns
- 👥 **Friend activity** - Track social connections
- 🎭 **Avatar interests** - Understand creative expression through avatars
- 📊 **Personality insights** - Gaming style, social vs solo, creativity

## Installation

```bash
npm install @idiomark/adapter-vrchat
```

## Usage

```typescript
import { createVRChatAdapter, fetchVRChatUser } from '@idiomark/adapter-vrchat'

// Basic usage
const adapter = createVRChatAdapter(process.env.VRCHAT_AUTH_TOKEN)

// Fetch user data
const output = await adapter.getStructuredOutput({
  includeWorlds: true,
  includeFriends: true,
  includeChat: true,
  limit: 100
})

console.log(output.personalitySignals)
```

### Using with CLI

```bash
# Extract from VRChat profile
pcp extract --vrchat --auth-token xxx -o personality.json

# With options
pcp extract --vrchat \
  --auth-token xxx \
  --include-worlds \
  --include-friends \
  -o personality.json
```

## Authentication

### Auth Token

1. Log into VRChat in your browser
2. Open Developer Tools → Application → Local Storage
3. Find the `authToken` value
4. Copy the token value

```typescript
const adapter = createVRChatAdapter('your_auth_token')
```

### Security Note

**Warning**: Treat your VRChat auth token like a password. Never commit it to version control.

## Personality Signals Extracted

### Gaming Style Analysis

| Style | Indicators |
|--------|-------------|
| **Social** | Social worlds, hangout instances |
| **Gamer** | Game worlds, competitive instances |
| **Explorer** | High world diversity, exploration |
| **Avatar Enthusiast** | Frequent avatar changes, avatar worlds |

### Values Analysis

- **Sociability** - Based on friend count and social world visits
- **Creativity** - Avatar customization and world creation
- **Leadership** - Community organization, events
- **Exploration** - World diversity and discovery
- **Technical Gaming** - VR hardware and technical discussions

### Interests

- Favorite world genres
- Most visited worlds
- Avatar preferences
- Social connections

## Configuration Options

| Option | Type | Default | Description |
|--------|------|----------|-------------|
| `authToken` | string | required | VRChat API auth token |
| `apiKey` | string | undefined | Optional API key |
| `limit` | number | 100 | Max activities to fetch |
| `includeWorlds` | boolean | true | Include world visit history |
| `includeFriends` | boolean | false | Include friend activity |
| `includeChat` | boolean | false | Include chat history |
| `startDate` | Date | undefined | Filter activities from this date |
| `endDate` | Date | undefined | Filter activities until this date |

## Examples

### Analyze World Preferences

```typescript
const adapter = createVRChatAdapter(process.env.VRCHAT_AUTH_TOKEN)

const output = await adapter.getStructuredOutput({
  includeWorlds: true,
  limit: 50
})

// Get favorite genres
console.log('Genres:', output.personalitySignals.interests.favoriteGenres)
// Output: ['social', 'avatar', 'game']
```

### Understand Social vs Solo Gaming

```typescript
const adapter = createVRChatAdapter(process.env.VRCHAT_AUTH_TOKEN)

const output = await adapter.getStructuredOutput({
  includeChat: true
})

// 1.0 = fully social, 0.0 = fully solo
const socialVsSolo = output.personalitySignals.gaming.socialVsSolo
console.log(`Social vs Solo: ${(socialVsSolo * 100).toFixed(0)}%`)
```

## Rate Limits

- **100 requests per minute**
- Automatic retry with exponential backoff when rate limited

## License

MIT
