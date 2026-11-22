---
title: Leetcode
sidebar_label: Leetcode
---

# @idiomark/adapter-leetcode

LeetCode adapter for PCP extraction. Fetches solved problems via GraphQL API.

## Usage

```typescript
import { LeetcodeAdapter } from '@idiomark/adapter-leetcode'

const adapter = new LeetcodeAdapter({
  username: 'username'
})

await adapter.authenticate()
const result = await adapter.getStructuredOutput({ limit: 100 })
```

## License

MIT
