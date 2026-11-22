---
title: Medium
sidebar_label: Medium
---

# @idiomark/adapter-medium

Medium adapter for PCP (Personality & Content Profile) extraction. This adapter fetches long-form articles, publications, and user interactions from Medium for personality analysis.

## Features

- **Posts**: Full articles via RSS feed (public) or API (authenticated)
- **Publications**: Curated publications user contributes to
- **Comments**: Responses and discussions on user's posts
- **Highlights**: User's highlighted passages from articles
- **Series**: Multi-part story collections
- **Writing Style Analysis**: Word count, reading time, topic extraction

## Authentication

The Medium adapter supports two modes of operation:

### 1. RSS Feed Mode (No Authentication)

Fetches public posts via Medium's RSS feeds. Only requires the username.

```typescript
import { MediumAdapter } from '@idiomark/adapter-medium'

const adapter = new MediumAdapter({
  username: 'username-here'
})
```

### 2. OAuth API Mode (Authenticated)

Full access to user's content including comments and highlights via Medium's OAuth API.

```typescript
import { MediumAdapter } from '@idiomark/adapter-medium'

const adapter = new MediumAdapter({
  accessToken: 'your-medium-access-token',
  username: 'username-here'
})
```

To obtain an access token, you need to register an application with Medium and complete the OAuth 2.0 flow. See [Medium's OAuth documentation](https://docs.medium.com/docs/oauth-20) for details.

## Rate Limiting

The adapter implements polite scraping with configurable rate limits:

- **RSS Feed Access**: 30 requests/minute maximum
- **Minimum Request Interval**: 1 second between requests
- **Automatic Rate Limit Handling**: Waits when limits are reached

## Usage

### Basic Usage (RSS Feed)

```typescript
import { MediumAdapter, createMediumAdapter } from '@idiomark/adapter-medium'

// Create adapter with username only
const adapter = new MediumAdapter({
  username: 'johndoe'
})

// Fetch user's posts
await adapter.authenticate()
const content = await adapter.fetchData({
  limit: 50,
  startDate: new Date('2024-01-01'),
  endDate: new Date('2024-12-31')
})

// Get structured output for PCP analysis
const result = await adapter.getStructuredOutput({
  limit: 100,
  includePublications: true,
  includeReplies: false,
  includeHighlights: false,
  includeSeries: false
})

console.log('Articles fetched:', result.rawContent.length)
console.log('Writing style:', result.personalitySignals?.writingStyle)
```

### Authenticated Usage (Full API Access)

```typescript
import { MediumAdapter } from '@idiomark/adapter-medium'

const adapter = new MediumAdapter({
  accessToken: 'your-access-token',
  username: 'johndoe'
})

await adapter.authenticate()

// Fetch all content types
const result = await adapter.getStructuredOutput({
  limit: 100,
  includePublications: true,   // Publications user contributes to
  includeReplies: true,        // Comments on user's posts
  includeHighlights: true,     // User's highlights
  includeSeries: true          // Multi-part series
})
```

### Convenience Functions

```typescript
import { fetchUserPosts, fetchAuthenticatedPosts } from '@idiomark/adapter-medium'

// Quick fetch from RSS feed
const result = await fetchUserPosts('johndoe', {
  limit: 50
})

// Quick fetch with authentication
const result = await fetchAuthenticatedPosts('your-access-token', {
  limit: 50,
  includeReplies: true
})
```

## Data Types

| Type | Description | Auth Required |
|------|-------------|---------------|
| `post` | Articles and blog posts | No (RSS) |
| `publication` | Curated publications | Partial |
| `comment` | Discussion and responses | Yes |
| `highlight` | Highlighted passages | Yes |
| `series` | Multi-part collections | Yes |

## Output Structure

```typescript
{
  rawContent: string[]           // Text content for analysis
  metadata: {
    sampleSize: number           // Number of items fetched
    timeframe: {
      from: string              // ISO date start
      to: string                // ISO date end
    }
    sources: string[]           // Data types included
  }
  personalitySignals?: {
    writingStyle: {
      avgWordCount: number      // Average words per article
      avgReadingTime: number    // Average reading time (minutes)
      topics: string[]          // Extracted topics/tags
    }
    interests: {
      tags: string[]            // All tags used
      publications: string[]    // Publications contributed to
    }
    engagement: {
      totalClaps: number       // Total claps received
      totalComments: number    // Total comments made
    }
  }
}
```

## Fetch Options

```typescript
interface MediumFetchOptions {
  limit?: number              // Maximum items to fetch (default: 50)
  startDate?: Date           // Filter posts after this date
  endDate?: Date             // Filter posts before this date
  includeReplies?: boolean    // Include comments (default: true)
  includePublications?: boolean // Include publications (default: true)
  includeHighlights?: boolean  // Include highlights (default: false)
  includeSeries?: boolean      // Include series (default: false)
}
```

## Rate Limit Management

```typescript
// Check rate limit status
const stats = adapter.getRateLimitStats()
console.log('Requests remaining:', stats.remainingPerMinute)

// Reset rate limiter (use with caution)
adapter.resetRateLimiter()
```

## Error Handling

The adapter provides specific error types:

```typescript
import {
  MediumAdapterError,
  MediumAuthError,
  MediumFetchError,
  MediumRateLimitError
} from '@idiomark/adapter-medium'

try {
  await adapter.fetchData({ limit: 100 })
} catch (error) {
  if (error instanceof MediumAuthError) {
    console.error('Authentication failed:', error.message)
  } else if (error instanceof MediumRateLimitError) {
    console.error('Rate limit exceeded, please wait')
  } else if (error instanceof MediumFetchError) {
    console.error('Fetch failed:', error.message, error.statusCode)
  }
}
```

## Limitations

1. **Public API Access**: Medium has limited public API functionality. Most features require OAuth authentication.

2. **Publication Scraping**: Publications are difficult to scrape due to JavaScript rendering. This feature has limited functionality without API access.

3. **Engagement Metrics**: Clap counts and detailed metrics require API access and may not be available for all posts.

4. **Historical Data**: RSS feeds typically only include recent posts (last 10-20 articles).

5. **Private Content**: Only public posts are accessible via RSS. Private/draft posts require full OAuth authentication.

## API Reference

### Class: MediumAdapter

Implements the `PlatformAdapter` interface from `@idiomark/core`.

#### Methods

- `authenticate(): Promise<boolean>` - Authenticate with Medium
- `fetchData(options): Promise<RawContent[]>` - Fetch all content
- `normalize(raw): NormalizedContent` - Normalize content to standard format
- `fetchPosts(options): Promise<MediumPost[]>` - Fetch articles
- `fetchPublications(options): Promise<MediumPublication[]>` - Fetch publications
- `fetchComments(options): Promise<MediumComment[]>` - Fetch comments
- `fetchHighlights(options): Promise<MediumHighlight[]>` - Fetch highlights
- `fetchSeries(): Promise<MediumSeries[]>` - Fetch series
- `getStructuredOutput(options): Promise<MediumAdapterOutput>` - Get formatted output
- `getRateLimitStats()` - Get rate limiting stats
- `resetRateLimiter()` - Reset rate limiter

### Factory Functions

- `createMediumAdapter(options): MediumAdapter` - Create adapter instance
- `fetchUserPosts(username, options): Promise<MediumAdapterOutput>` - Quick RSS fetch
- `fetchAuthenticatedPosts(token, options): Promise<MediumAdapterOutput>` - Quick authenticated fetch

## License

MIT

## Links

- [Medium API Documentation](https://docs.medium.com/docs/api)
- [Medium OAuth Documentation](https://docs.medium.com/docs/oauth-20)
- [RSS Feed Format](https://medium.com/feed/@username)
