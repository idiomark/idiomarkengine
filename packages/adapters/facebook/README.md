# @idiomark/adapter-facebook

Facebook adapter for Idiomark extraction. Fetches posts and comments via Graph API.

## Authentication

Requires OAuth access token with proper permissions.

```typescript
import { FacebookAdapter } from '@idiomark/adapter-facebook'

const adapter = new FacebookAdapter({
  accessToken: 'your-access-token',
  userId: 'your-user-id'
})
```

## License

MIT
