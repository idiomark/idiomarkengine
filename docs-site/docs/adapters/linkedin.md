---
title: Linkedin
sidebar_label: Linkedin
---

# @idiomark/adapter-linkedin

LinkedIn adapter for PCP extraction.

## Features

- **User Profile**: Professional headline, summary, specialty, positions, experience
- **Posts**: Long-form content with media attachments
- **Comments**: Threaded discussions
- **Connections**: Professional network contacts

## Authentication

Uses OAuth 2.0 with access token.

## Rate Limits

- **Requests**: 500 per day (varies by endpoint)
- **Window**: Day
- **Documentation**: https://learn.microsoft.com/en-us/linkedin/shared/authentication/authorization-code-flow

## Usage

```typescript
import { LinkedInAdapter } from '@idiomark/adapter-linkedin'

const adapter = new LinkedInAdapter({
  accessToken: 'your_access_token'
})

await adapter.authenticate()
const result = await adapter.extractData({ limit: 100 })
```

## Data Types

| Type | Description |
|------|-------------|
| `profile` | User profile with professional info |
| `post` | LinkedIn posts with rich content |
| `comment` | Comments and discussions |

## License

MIT
