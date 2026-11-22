---
title: Xenforo
sidebar_label: Xenforo
---

# @idiomark/adapter-xenforo

XenForo adapter for PCP extraction. Fetches forum posts via web scraping.

**Note**: XenForo doesn't have a public API for user posts, so this adapter uses web scraping.

## Usage

```typescript
import { XenforoAdapter } from '@idiomark/adapter-xenforo'

const adapter = new XenforoAdapter({
  forumUrl: 'https://forum.example.com',
  username: 'username'
})

await adapter.authenticate()
const result = await adapter.getStructuredOutput({ limit: 50 })
```

## License

MIT
