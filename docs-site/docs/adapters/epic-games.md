---
title: Epic-games
sidebar_label: Epic-games
---

# @idiomark/adapter-epic-games

Epic Games adapter for PCP extraction. Fetches game library data.

**Note**: Epic Games requires complex OAuth authentication through the Epic Games Launcher.

## Usage

```typescript
import { EpicGamesAdapter } from '@idiomark/adapter-epic-games'

const adapter = new EpicGamesAdapter({
  accessToken: 'your-access-token'
})

await adapter.authenticate()
const result = await adapter.getStructuredOutput({ limit: 100 })
```

## License

MIT
