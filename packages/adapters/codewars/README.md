# @idiomark/adapter-codewars

Codewars adapter for Idiomark extraction. Fetches completed challenges and user stats.

## Usage

```typescript
import { CodewarsAdapter } from '@idiomark/adapter-codewars'

const adapter = new CodewarsAdapter({
  username: 'username'
})

await adapter.authenticate()
const result = await adapter.getStructuredOutput({ limit: 100 })
```

## License

MIT
