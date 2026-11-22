---
title: Discord
sidebar_label: Discord
---

# @idiomark/adapter-discord

Discord adapter for PCP (Personality Compression Protocol). Extracts user personality data from Discord including messages, reactions, presence, and guild activity.

## Features

- **User Profile**: Username, discriminator, bot status
- **Messages**: Channel messages with reactions and context
- **Guild Activity**: Server membership and participation
- **Reactions**: Emoji reactions showing engagement patterns

## Authentication

Uses Bot Token authentication.

```typescript
import { DiscordAdapter } from '@idiomark/adapter-discord'

const adapter = new DiscordAdapter({
  botToken: 'your_bot_token',
  userId: 'optional_user_id'
})

await adapter.authenticate()
```

## Rate Limits

Discord enforces rate limits:
- **50 requests per second** (global)
- Headers: `x-ratelimit-remaining`, `x-ratelimit-reset`

The adapter automatically handles rate limiting.

## Usage

```typescript
// Fetch all user data
const content = await adapter.fetchData({
  limit: 100,
  includeReplies: true
})

// Extract raw text for analysis
const { rawContent, metadata } = await adapter.extractRawText({ limit: 100 })
```

## Data Types

| Type | Description |
|------|-------------|
| `profile` | User profile with discriminator |
| `message` | Discord messages with reactions |
| `guild` | Server/guild metadata |

## API Documentation

- [Discord API Documentation](https://discord.com/developers/docs/intro)
- [Discord Rate Limits](https://discord.com/developers/docs/topics/rate-limits)

## License

MIT
