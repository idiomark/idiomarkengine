---
title: Tumblr
sidebar_label: Tumblr
---

# @idiomark/adapter-tumblr

Tumblr adapter for the PCP Protocol - extracts personality signals from Tumblr posts, reblogs, and notes.

## Features

- **Post Extraction**: Fetch text, photo, video, audio, and quote posts
- **Reblog Analysis**: Track reblogged content and content chains
- **Note Extraction**: Fetch likes, replies, and reblogs
- **Tag Analysis**: Extract hashtags and tags for interest analysis
- **Content Type Detection**: Identify different post types
- **Personality Signals**: Extract voice, communication patterns, interests, and values

## Installation

```bash
pnpm add @idiomark/adapter-tumblr
```

## Authentication

Tumblr uses API keys (OAuth 1.0a optional):

1. Register an app on [Tumblr API](https://www.tumblr.com/oauth/apps)
2. Get your OAuth Consumer Key (API Key)
3. Optionally get Access Token for authenticated requests

```typescript
import { createTumblrAdapter } from '@idiomark/adapter-tumblr'

const adapter = createTumblrAdapter('your-api-key', {
  blogIdentifier: 'your-blog-name',
  accessToken: 'optional-access-token'
})
```

## Usage

```typescript
// Fetch user posts
const result = await adapter.getStructuredOutput({
  limit: 100,
  includeReblogs: true,
  includeNotes: true,
  postType: undefined // or 'text', 'photo', 'video', etc.
})

console.log(result.personalitySignals)
```

## Data Types

- `TumblrPost` - All post types (text, photo, video, audio, quote, link, chat, answer)
- `TumblrNote` - Likes, reblogs, and replies
- `TumblrUser` - User and blog information

## Rate Limits

Tumblr API has rate limits:
- Public API: ~1000 requests per hour per IP
- Authenticated: ~5000 requests per hour per user

## License

MIT
