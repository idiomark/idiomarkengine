---
title: Flickr
sidebar_label: Flickr
---

# @idiomark/adapter-flickr

Flickr adapter for PCP extraction.

## Features

- **Photos**: User uploads and metadata
- **Comments**: Discussion and engagement
- **Favorites**: Saved photos
- **Albums**: Organized photo collections
- **Groups**: Community participation
- **Tags**: Photo metadata and categorization

## Authentication

Uses OAuth 1.0a with key.

## Rate Limits

- **Requests**: 3600 per hour (authenticated)
- **Documentation**: https://www.flickr.com/services/api/

## Usage

```typescript
import { FlickrAdapter } from '@idiomark/adapter-flickr'

const adapter = new FlickrAdapter({
  apiKey: 'your_api_key'
})

await adapter.authenticate()
const result = await adapter.extractData({ limit: 100 })
```

## Data Types

| Type | Description |
|------|-------------|
| `photo` | User uploads |
| `comment` | Discussion and engagement |
| `favorite` | Saved photos |
| `album` | Photo collections |

## License

MIT
