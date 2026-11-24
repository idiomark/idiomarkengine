# Slack Adapter Implementation

## Overview

The Slack adapter for Idiomark protocol provides complete integration with the Slack Web API to extract user messages, reactions, threads, and channel activity for personality analysis.

## Implementation Status

**Status: Complete**

All required functionality has been implemented:
- [x] Web API integration (https://api.slack.com/web-api)
- [x] Bot token authentication (OAuth)
- [x] Message fetching from channels
- [x] Thread and reply fetching
- [x] Reaction data extraction
- [x] File sharing analysis
- [x] Tier-based rate limiting
- [x] Type definitions for Slack API

## File Structure

```
packages/adapters/slack/
├── src/
│   ├── index.ts       # Main adapter implementation
│   ├── types.ts       # Slack API type definitions
│   └── core.d.ts      # Core type declarations
├── dist/             # Built output
├── package.json
├── tsconfig.json
└── tsup.config.ts
```

## Features

### 1. Authentication

Uses Slack's Bot Token authentication via the `auth.test` endpoint:

```typescript
const adapter = new SlackAdapter({
  botToken: 'xoxb-your-bot-token'
})

await adapter.authenticate()
```

### 2. Data Fetching

#### Messages
Fetches messages from accessible channels (public, private, DMs, MPIMs)

#### Threads & Replies
Automatically detects threaded conversations and fetches replies

#### Reactions
Extracts emoji reactions from messages as separate content items

#### Files
Fetches shared file metadata for collaboration analysis

### 3. Rate Limiting

Implements Slack's tier-based rate limiting:

| Tier | Requests/Minute | Endpoints |
|------|-----------------|-----------|
| 1    | 1+              | auth.test |
| 2    | 20+             | conversations.info, users.info |
| 3    | 50+             | conversations.history, conversations.replies |
| 4    | 200+            | conversations.list |

### 4. Personality Signals

The adapter extracts rich personality signals:

- **Voice**: Emoji usage, common phrases
- **Communication**: Thread count, reply patterns, reaction usage
- **Interests**: Channels participated, user mentions, shared domains
- **Collaboration**: Files shared, channels engaged

## API Reference

### Constructor

```typescript
new SlackAdapter(auth: SlackAuth)
```

#### Parameters

- `auth.botToken` (string): Slack bot token (starts with `xoxb-`)
- `auth.userId` (string, optional): User ID to fetch data for
- `auth.teamId` (string, optional): Team/workspace ID

### Methods

#### `authenticate(): Promise<boolean>`

Authenticates with Slack and fetches user profile.

#### `fetchData(options: FetchOptions): Promise<RawContent[]>`

Fetches all relevant data for personality analysis.

##### Options

- `limit` (number, default: 100): Maximum items to fetch
- `startDate` (Date): Filter messages after this date
- `endDate` (Date): Filter messages before this date
- `includeReplies` (boolean, default: true): Include thread replies
- `includeReactions` (boolean, default: true): Include reaction data

#### `fetchChannels(): Promise<SlackChannel[]>`

Fetches list of accessible channels.

#### `fetchMessages(channelId: string, options?): Promise<SlackMessage[]>`

Fetches messages from a specific channel.

#### `normalize(raw: RawContent): NormalizedContent`

Converts raw Slack content to Idiomark format.

#### `extractRawText(options?: FetchOptions): Promise<SlackAdapterOutput>`

Extracts text content with personality signals.

## Usage Example

```typescript
import { SlackAdapter } from '@idiomark/adapter-slack'

// Create adapter with bot token
const adapter = new SlackAdapter({
  botToken: process.env.SLACK_BOT_TOKEN
})

// Authenticate
const authenticated = await adapter.authenticate()
if (!authenticated) {
  throw new Error('Failed to authenticate with Slack')
}

// Fetch data from last 90 days
const data = await adapter.fetchData({
  limit: 200,
  startDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
  includeReplies: true,
  includeReactions: true
})

// Normalize for Idiomark processing
const normalized = data.map(item => adapter.normalize(item))

// Extract with personality signals
const result = await adapter.extractRawText({
  limit: 100,
  includeReplies: true
})

console.log(`Extracted ${result.metadata.sampleSize} content items`)
console.log(`Channels: ${result.metadata.channelCount}`)
console.log(`Messages: ${result.metadata.messageCount}`)
console.log(`Reactions: ${result.metadata.reactionCount}`)
```

## Data Types

### SlackAuth

```typescript
interface SlackAuth {
  botToken: string
  userId?: string
  teamId?: string
}
```

### SlackMessage

```typescript
interface SlackMessage {
  type: 'message'
  ts: string              // Timestamp (unique message ID)
  user?: string           // User who sent message
  bot_id?: string         // Bot who sent message
  text: string           // Message text
  blocks?: SlackBlock[]  // Block Kit blocks
  thread_ts?: string     // Thread parent timestamp
  reply_count?: number   // Number of replies
  reactions?: SlackReaction[]
  files?: SlackFile[]
}
```

### SlackReaction

```typescript
interface SlackReaction {
  name: string     // Emoji name (without colons)
  count: number    // Number of reactions
  users: string[]  // User IDs who reacted
}
```

### SlackAdapterOutput

```typescript
interface SlackAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
    messageCount: number
    channelCount: number
    reactionCount: number
    threadCount: number
    fileCount: number
  }
  personalitySignals?: {
    voice: {
      emojiUsage: Array<{ emoji: string; count: number }>
      commonPhrases: string[]
    }
    communication: {
      threadCount: number
      replyCount: number
      reactionCount: number
    }
    interests: {
      channels: string[]
      mentions: string[]
      domains: string[]
    }
    collaboration: {
      sharedFiles: number
      channelsParticipated: number
    }
  }
}
```

## Bot Token Scopes

For full functionality, the bot token should have these scopes:

| Scope | Purpose |
|-------|---------|
| `channels:history` | Read public channel messages |
| `groups:history` | Read private channel messages |
| `im:history` | Read DM messages |
| `mpim:history` | Read MPIM messages |
| `channels:read` | List public channels |
| `groups:read` | List private channels |
| `im:read` | List DMs |
| `mpim:read` | List MPIMs |
| `users:read` | Read user profiles |
| `files:read` | Read file information |

## Error Handling

The adapter handles various error scenarios:

- **Authentication errors**: Invalid or expired tokens
- **Rate limiting**: Automatic waiting with exponential backoff
- **Network errors**: Retry with exponential backoff
- **API errors**: Proper error propagation with messages

## Rate Limiting

The adapter implements proper tier-based rate limiting:

1. Tracks remaining requests per tier
2. Waits automatically when limits are approached
3. Respects `Retry-After` headers from Slack
4. Resets counters at the start of each minute window

## Personality Analysis

The extracted data is optimized for personality analysis:

### Communication Style
- Message frequency and timing
- Thread participation patterns
- Reaction usage (giving vs receiving)
- Reply latency and patterns

### Voice and Expression
- Emoji usage patterns
- Common phrases and vocabulary
- Use of formatting (bold, code, etc.)
- Link and mention patterns

### Social Dynamics
- Channel participation (which channels)
- User mentions (collaboration network)
- File sharing behavior
- Public vs private communication

## Testing

To test the adapter:

```bash
cd packages/adapters/slack
npm test
```

## Building

```bash
cd packages/adapters/slack
pnpm build
```

## References

- [Slack Web API Documentation](https://api.slack.com/web-api)
- [Rate Limiting](https://api.slack.com/docs/rate-limits)
- [Bot Tokens](https://api.slack.com/authentication/token-types)
- [Scopes](https://api.slack.com/scopes)

## License

MIT
