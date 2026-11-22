---
title: Askfm
sidebar_label: Askfm
---

# @idiomark/adapter-askfm

Ask.fm adapter for PCP extraction. Fetches Q&A via web scraping.

## Usage

```typescript
import { AskfmAdapter } from '@idiomark/adapter-askfm'

const adapter = new AskfmAdapter({
  username: 'username'
})

await adapter.authenticate()
const result = await adapter.getStructuredOutput({ limit: 50 })
```

## License

MIT
