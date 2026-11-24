# @idiomark/adapter-tripadvisor

TripAdvisor adapter for Idiomark extraction. Fetches travel reviews via web scraping.

## Usage

```typescript
import { TripadvisorAdapter } from '@idiomark/adapter-tripadvisor'

const adapter = new TripadvisorAdapter({
  username: 'username'
})

await adapter.authenticate()
const result = await adapter.getStructuredOutput({ limit: 50 })
```

## License

MIT
