---
title: Quora
sidebar_label: Quora
---

# @pcp/adapter-quora

Quora adapter for PCP extraction. Fetches answers via web scraping.

## Usage

```typescript
import { QuoraAdapter } from '@pcp/adapter-quora'

const adapter = new QuoraAdapter({
  username: 'username'
})

await adapter.authenticate()
const result = await adapter.getStructuredOutput({ limit: 50 })
```

## License

MIT
