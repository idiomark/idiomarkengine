---
title: Substack
sidebar_label: Substack
---

# @pcp/adapter-substack

Substack adapter for PCP extraction. Fetches newsletter posts via RSS.

## Usage

```typescript
import { SubstackAdapter } from '@pcp/adapter-substack'

const adapter = new SubstackAdapter({
  username: 'publication-name'
})

await adapter.authenticate()
const result = await adapter.getStructuredOutput({ limit: 50 })
```

## License

MIT
