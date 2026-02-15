---
title: Codewars
sidebar_label: Codewars
---

# @pcp/adapter-codewars

Codewars adapter for PCP extraction. Fetches completed challenges and user stats.

## Usage

```typescript
import { CodewarsAdapter } from '@pcp/adapter-codewars'

const adapter = new CodewarsAdapter({
  username: 'username'
})

await adapter.authenticate()
const result = await adapter.getStructuredOutput({ limit: 100 })
```

## License

MIT
