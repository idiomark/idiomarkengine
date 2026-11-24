# @idiomark/adapter-letterboxd

Letterboxd adapter for Idiomark extraction. Fetches film reviews via web scraping.

## Usage

```typescript
import { LetterboxdAdapter } from '@idiomark/adapter-letterboxd'

const adapter = new LetterboxdAdapter({
  username: 'username'
})

await adapter.authenticate()
const result = await adapter.getStructuredOutput({ limit: 50 })
```

## License

MIT
