---
title: Goodreads
sidebar_label: Goodreads
---

# @pcp/adapter-goodreads

Goodreads adapter for PCP extraction. Fetches book reviews and reading activity.

**Note**: Goodreads API is deprecated. This adapter uses web scraping which may break without notice.

## Usage

```typescript
import { GoodreadsAdapter } from '@pcp/adapter-goodreads'

const adapter = new GoodreadsAdapter({
  username: 'username'
})

await adapter.authenticate()
const result = await adapter.getStructuredOutput({ limit: 50 })
```

## License

MIT
