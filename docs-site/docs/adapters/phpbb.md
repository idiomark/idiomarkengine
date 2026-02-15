---
title: Phpbb
sidebar_label: Phpbb
---

# @pcp/adapter-phpbb

phpBB adapter for PCP extraction. Fetches forum posts via web scraping.

**Note**: phpBB doesn't have a native API, so this adapter uses web scraping which may break with different themes.

## Usage

```typescript
import { PhpbbAdapter } from '@pcp/adapter-phpbb'

const adapter = new PhpbbAdapter({
  forumUrl: 'https://forum.example.com',
  username: 'username'
})

await adapter.authenticate()
const result = await adapter.getStructuredOutput({ limit: 50 })
```

## License

MIT
