---
title: Discourse
sidebar_label: Discourse
---

# @idiomark/adapter-discourse

Discourse adapter for PCP extraction. Fetches forum posts via API.

## Usage

```typescript
import { DiscourseAdapter } from '@idiomark/adapter-discourse'

const adapter = new DiscourseAdapter({
  apiUrl: 'https://forum.example.com',
  username: 'username',
  apiKey: 'your-api-key' // optional
})

await adapter.authenticate()
const result = await adapter.getStructuredOutput({ limit: 100 })
```

## License

MIT
