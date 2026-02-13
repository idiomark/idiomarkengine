# @pcp/fun-api

PCP-Fun API - Lightweight minting tool for personality profiles.

## Overview

This is a Next.js API that provides the `/api/mint` endpoint for creating personality profiles from various sources like GitHub and Twitter.

## Endpoints

### POST /api/mint

Mints a personality profile from the specified source.

**Request Body:**
```typescript
{
  source: 'github' | 'twitter'
  query: string
  options?: {
    limit?: number
    includeReplies?: boolean
  }
}
```

**Response:**
```typescript
{
  success: boolean
  data?: {
    personality: Personality
    metadata: {
      samples_analyzed: number
      sources: string[]
      generated_at: string
      confidence: number
    }
    fun: {
      roast: string
      facts: string[]
    }
    exports: {
      tavern_card: any
      pcp_file: any
      system_prompt: string
      markdown: string
      share_url?: string
    }
  }
  error?: {
    code: string
    message: string
    retry_after?: number
  }
}
```

## Rate Limiting

- The API uses in-memory rate limiting (10 requests per minute per IP)
- Rate limit exceeded returns 429 status with `retry_after` field

**Error Response:**
```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMITED",
    "message": "Too many requests. Try again in 45 seconds.",
    "retry_after": 45
  }
}
```

## Development

```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start
```

## Environment Variables

- `GITHUB_TOKEN` - GitHub personal access token for GitHub source (required)

## TODO

- [ ] Implement Twitter adapter support
- [ ] Replace in-memory rate limiting with Upstash Redis
- [ ] Add caching layer for analysis results
- [ ] Implement proper fun layer generation
- [ ] Implement export functions (tavern card, PCP file, etc.)
