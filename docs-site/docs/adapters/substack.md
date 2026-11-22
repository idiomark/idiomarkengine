---
title: Substack
sidebar_label: Substack
---

# @idiomark/adapter-substack

Substack adapter for PCP extraction. Fetches newsletter posts via RSS.

## Usage

```typescript
import { SubstackAdapter } from '@idiomark/adapter-substack'

const adapter = new SubstackAdapter({
  username: 'publication-name'
})

await adapter.authenticate()
const result = await adapter.getStructuredOutput({ limit: 50 })
```

## License

MIT
