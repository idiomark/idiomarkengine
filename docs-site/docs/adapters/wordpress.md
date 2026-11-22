---
title: Wordpress
sidebar_label: Wordpress
---

# @idiomark/adapter-wordpress

WordPress adapter for PCP extraction. Fetches posts and pages from WordPress sites via REST API.

## Features

- **Posts**: Blog posts and articles
- **Pages**: Static pages
- **Comments**: Discussion and responses
- **Media**: Images and attachments

## Authentication

```typescript
import { WordPressAdapter } from '@idiomark/adapter-wordpress'

const adapter = new WordPressAdapter({
  siteUrl: 'https://example.com',
  username: 'api-user',
  appPassword: 'your-app-password'
})
```

## Usage

```typescript
await adapter.authenticate()
const result = await adapter.getStructuredOutput({ limit: 50 })
```

## License

MIT
