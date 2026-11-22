---
title: Yelp
sidebar_label: Yelp
---

# @idiomark/adapter-yelp

Yelp adapter for PCP extraction. Fetches reviews via Yelp Fusion API.

## Usage

```typescript
import { YelpAdapter } from '@idiomark/adapter-yelp'

const adapter = new YelpAdapter({
  apiKey: 'your-api-key',
  userId: 'your-user-id'
})

await adapter.authenticate()
const result = await adapter.getStructuredOutput({ limit: 50 })
```

## License

MIT
