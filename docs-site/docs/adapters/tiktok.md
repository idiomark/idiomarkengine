---
title: Tiktok
sidebar_label: Tiktok
---

# @idiomark/adapter-tiktok

TikTok adapter for PCP (Personality from Content Protocol) extraction using web scraping.

## Overview

TikTok does not provide a public API for third-party applications. This adapter uses web scraping techniques to extract data from TikTok's web interface, with proper headers, rate limiting, and error handling to ensure reliable operation.

**Note:** Due to TikTok's aggressive rate limiting and anti-scraping measures, this adapter should be used conservatively and may require updates as TikTok changes their web interface.

## Features

- **User Profiles**: Fetch user information including bio, follower counts, verification status
- **Videos**: Extract video content, captions, stats (views, likes, shares, comments)
- **Comments**: Retrieve comments from videos for personality signal extraction
- **Music**: Track music choices and sound usage in videos
- **Hashtags**: Analyze hashtag patterns and trending content
- **Effects**: Extract filter and effect usage patterns
- **Personality Signals**: Comprehensive analysis including:
  - Voice (emoji usage, caption style, slang)
  - Communication (posting frequency, interaction level)
  - Interests (music genres, hashtags, topics)
  - Values (creativity, authenticity, community engagement)
  - Humor (emoji patterns, trend/challenge participation)
  - Behavior (posting schedule, duet/stitch frequency)

## Installation

```bash
npm install @idiomark/adapter-tiktok
```

## Authentication

TikTok authentication requires a session cookie obtained from your browser:

### Getting Your Session Cookie

1. Log in to TikTok in your web browser
2. Open Developer Tools (F12)
3. Go to the Network tab
4. Refresh the page
5. Find any request to tiktok.com
6. Copy the `Cookie` header value

### Using the Adapter

```typescript
import { TikTokAdapter, createTikTokAdapter } from '@idiomark/adapter-tiktok'

// Method 1: Using the class
const adapter = new TikTokAdapter({
  sessionCookie: 'your_session_cookie_here',
  username: 'target_username', // Optional - can use '@username' format
  csrfToken: 'optional_csrf_token'
})

// Method 2: Using the factory function
const adapter = createTikTokAdapter('your_session_cookie', {
  username: 'target_username',
  csrfToken: 'optional_csrf_token'
})

// Authenticate
await adapter.authenticate()

// Fetch data
const result = await adapter.getStructuredOutput({
  limit: 30,
  includeVideos: true,
  includeComments: true
})
```

## API Reference

### TikTokAdapter

#### Constructor

```typescript
new TikTokAdapter(auth: TikTokAuth)
```

**Parameters:**
- `sessionCookie`: Required. Session cookie from browser authentication
- `username`: Target username (without @)
- `apiKey`: Optional. API key for some endpoints
- `csrfToken`: Optional. CSRF token for POST requests

#### Methods

##### `authenticate(): Promise<boolean>`

Validates authentication and fetches user profile.

```typescript
const authenticated = await adapter.authenticate()
console.log(authenticated) // true if successful
```

##### `fetchData(options?: FetchOptions): Promise<RawContent[]>`

Fetches all available content for the target user.

```typescript
const content = await adapter.fetchData({
  limit: 50,
  includeVideos: true,
  includeComments: true
})
```

##### `fetchVideos(options?: TikTokFetchOptions): Promise<TikTokVideo[]>`

Fetches videos from the user's profile.

```typescript
const videos = await adapter.fetchVideos({
  limit: 30
})
```

##### `fetchComments(options?: TikTokFetchOptions): Promise<TikTokComment[]>`

Fetches comments from the user's videos.

```typescript
const comments = await adapter.fetchComments({
  videoLimit: 5,
  commentLimit: 100
})
```

##### `getStructuredOutput(options?: TikTokFetchOptions): Promise<TikTokAdapterOutput>`

Returns structured data optimized for PCP personality analysis.

```typescript
const output = await adapter.getStructuredOutput({
  limit: 30,
  includeVideos: true,
  includeComments: true,
  startDate: new Date('2024-01-01'),
  endDate: new Date()
})

console.log(output.personalitySignals)
```

##### `getRateLimitStats()`

Returns current rate limiting status.

```typescript
const stats = adapter.getRateLimitStats()
console.log(stats)
// {
//   requestsMade: 15,
//   maxRequests: 30,
//   remaining: 15,
//   resetsAt: Date
// }
```

### TikTokFetchOptions

```typescript
interface TikTokFetchOptions {
  limit?: number              // Max items to fetch (default: 30)
  startDate?: Date            // Start date for content filtering
  endDate?: Date              // End date for content filtering
  includeVideos?: boolean     // Include videos (default: true)
  includeComments?: boolean   // Include comments (default: false)
  includeReplies?: boolean    // Include comment replies
  includeMusic?: boolean      // Include music metadata
  includeHashtags?: boolean   // Include hashtag data
  includeEffects?: boolean     // Include effect data
  includeDuets?: boolean       // Include duet videos
  includeStitches?: boolean   // Include stitch videos
  videoLimit?: number         // Limit videos to process
  commentLimit?: number       // Limit comments per video
  scrapeLikes?: boolean       // Attempt to scrape liked videos
  scrapeShares?: boolean      // Attempt to scrape shared videos
}
```

## Personality Signals

The adapter extracts the following personality signals:

### Voice
- **Emoji Usage**: Frequency and types of emojis used
- **Common Phrases**: Repeated phrases in captions
- **Slang Detection**: TikTok-specific slang patterns
- **Caption Style**: Categorization (humorous, inspirational, informative, etc.)

### Communication
- **Posting Frequency**: Average posts per day
- **Comment Style**: Engagement patterns in comments
- **Interaction Level**: Overall engagement with audience

### Interests
- **Music Genres**: Audio tracks and artists used
- **Hashtag Patterns**: Most frequently used hashtags
- **Effects Usage**: Filters and effects preferences
- **Content Topics**: Dominant themes in content

### Values
- **Creativity Score**: Based on effect usage and originality
- **Authenticity Score**: Based on slang and natural language patterns
- **Community Engagement**: Comment interaction metrics
- **Collaboration Level**: Duet and stitch participation

### Humor
- **Emoji Patterns**: Humor-related emoji usage
- **Trend Participation**: Following viral trends
- **Challenge Participation**: Participation in hashtag challenges
- **Joke Patterns**: Detecting humorous content patterns

### Behavior
- **Posting Schedule**: Peak posting hours and days
- **Duet Frequency**: Collaboration via duets
- **Stitch Frequency**: Response and reaction content
- **Response Time**: Time to respond to comments
- **Effect Usage**: Filter and effect usage statistics
- **Consistency Score**: Regularity of posting schedule

## Rate Limiting

TikTok is aggressive with rate limiting. The adapter includes built-in rate limiting:

- **Max Requests**: 30 per minute (conservative setting)
- **Auto-Wait**: Automatically waits when rate limit is reached
- **Exponential Backoff**: For rate limit errors

### Best Practices

1. **Batch Requests**: Fetch as much data as possible in each session
2. **Cache Results**: Store fetched data locally to avoid repeated requests
3. **Monitor Limits**: Use `getRateLimitStats()` to track usage
4. **Handle Errors**: Always catch and handle `TikTokRateLimitError`

```typescript
try {
  const data = await adapter.fetchData({ limit: 50 })
} catch (error) {
  if (error instanceof TikTokRateLimitError) {
    console.log('Rate limited. Wait before retrying.')
    // Wait for retryAfter duration
    await new Promise(resolve => setTimeout(resolve, error.retryAfter || 60000))
  }
}
```

## Error Handling

The adapter provides specific error types:

```typescript
import {
  TikTokAdapterError,
  TikTokRateLimitError,
  TikTokAuthError,
  TikTokFetchError
} from '@idiomark/adapter-tiktok'

try {
  await adapter.authenticate()
} catch (error) {
  if (error instanceof TikTokAuthError) {
    console.error('Authentication failed:', error.message)
  } else if (error instanceof TikTokRateLimitError) {
    console.error('Rate limited. Wait:', error.retryAfter)
  } else if (error instanceof TikTokFetchError) {
    console.error('Fetch failed:', error.message, error.statusCode)
  }
}
```

## Data Types

### TikTokUser

```typescript
interface TikTokUser {
  id: string
  username: string
  displayName: string
  avatarUrl: string
  bio: string
  verified: boolean
  followerCount: number
  followingCount: number
  likesCount: number
  videoCount: number
  isPrivate: boolean
  isBusiness: boolean
}
```

### TikTokVideo

```typescript
interface TikTokVideo {
  id: string
  desc: string
  createTime: string
  author: TikTokUser
  music: TikTokMusic
  stats: TikTokVideoStats
  duration: number
  hashtags: TikTokHashtag[]
  effects: TikTokEffect[]
  duetEnabled: boolean
  stitchEnabled: boolean
}
```

### TikTokComment

```typescript
interface TikTokComment {
  id: string
  text: string
  user: TikTokUser
  createTime: string
  likes: number
  isPinned: boolean
  isReply: boolean
  replies?: TikTokComment[]
}
```

## Example Usage

### Basic Profile Analysis

```typescript
import { TikTokAdapter } from '@idiomark/adapter-tiktok'

const adapter = new TikTokAdapter({
  sessionCookie: process.env.TIKTOK_SESSION_COOKIE,
  username: 'example_user'
})

await adapter.authenticate()
const result = await adapter.getStructuredOutput({
  limit: 50,
  includeVideos: true,
  includeComments: true
})

console.log('Personality Signals:', result.personalitySignals)
console.log('Metadata:', result.metadata)
```

### Trend Analysis

```typescript
const adapter = new TikTokAdapter({
  sessionCookie: process.env.TIKTOK_SESSION_COOKIE,
  username: 'trending_creator'
})

const { personalitySignals } = await adapter.getStructuredOutput({
  limit: 100
})

// Analyze trend participation
console.log('Trend Participation:', personalitySignals.humor.trendParticipation)
console.log('Challenge Participation:', personalitySignals.humor.challengeParticipation)
console.log('Top Hashtags:', personalitySignals.interests.hashtags)
```

### Music Preference Analysis

```typescript
const { personalitySignals } = await adapter.getStructuredOutput()

// Analyze music choices
console.log('Music Genres:', personalitySignals.interests.musicGenres)

// Correlate with posting style
console.log('Caption Style:', personalitySignals.voice.captionStyle)
console.log('Posting Schedule:', personalitySignals.behavior.postingSchedule)
```

## Limitations

1. **No Official API**: Relies on web scraping which may break if TikTok changes their interface
2. **Rate Limiting**: Aggressive rate limits require conservative usage
3. **Authentication**: Session cookies expire and need refresh
4. **Private Accounts**: Cannot access content from private accounts you don't follow
5. **Historical Data**: Limited access to older content

## Contributing

When contributing to this adapter:

1. **Test conservatively**: Use realistic rate limits
2. **Document changes**: Update README for any new features
3. **Handle errors**: Always implement proper error handling
4. **Respect privacy**: Don't expose user credentials

## Legal Notice

This adapter is for educational and research purposes only. Users are responsible for:
- Complying with TikTok's Terms of Service
- Respecting user privacy and copyright
- Using data ethically and legally
- Obtaining necessary permissions for data collection

## License

MIT

## Support

For issues and questions:
- GitHub Issues: [pcp-protocol](https://github.com/your-org/pcp-protocol)
- Documentation: See `/packages/adapters/tiktok/docs`

## Changelog

### v1.0.0
- Initial release
- Web scraping implementation
- Profile, video, and comment fetching
- Personality signal extraction
- Rate limiting and error handling
