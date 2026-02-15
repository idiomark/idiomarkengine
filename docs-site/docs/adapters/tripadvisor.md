---
title: Tripadvisor
sidebar_label: Tripadvisor
---

# @pcp/adapter-tripadvisor

TripAdvisor adapter for PCP extraction. Fetches travel reviews via web scraping.

## Usage

```typescript
import { TripadvisorAdapter } from '@pcp/adapter-tripadvisor'

const adapter = new TripadvisorAdapter({
  username: 'username'
})

await adapter.authenticate()
const result = await adapter.getStructuredOutput({ limit: 50 })
```

## License

MIT
