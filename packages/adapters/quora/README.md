# @idiomark/adapter-quora

Quora adapter for Idiomark extraction. Fetches answers via web scraping.

## Usage

```typescript
import { QuoraAdapter } from '@idiomark/adapter-quora'

const adapter = new QuoraAdapter({
  username: 'username'
})

await adapter.authenticate()
const result = await adapter.getStructuredOutput({ limit: 50 })
```

## License

MIT
