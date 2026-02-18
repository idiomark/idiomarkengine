# @pcp/fun-api

> **PCP-Fun** - Community personality extraction API with fun layer

**Community Project** | **MIT License** | **Stateless**

---

## What is PCP-Fun?

PCP-Fun is a **stateless personality extraction service** that generates fun, shareable personality profiles from public data. It's the playful on-ramp to the PCP ecosystem.

### Key Features

- **Real extraction** from GitHub, Twitter (uses `@pcp/extraction-service`)
- **Fun layer**: roasts, facts, spiciness scores
- **Stateless**: no database, no accounts, no tracking
- **Multi-format export**: Silly Tavern cards, PCP files, system prompts

### Characteristics

| Aspect | Value |
|--------|-------|
| License | MIT |
| Data storage | None (stateless) |
| Accounts | None |
| Rate limiting | In-memory (dev) / Redis (prod) |

---

## API

### `POST /api/extract`

Extract personality from a platform.

```typescript
// Request
{
  "platform": "github" | "twitter",
  "username": "string"
}

// Response
{
  "username": "string",
  "platform": "string",
  "personality": {
    "voice": { ... },
    "expertise": [...],
    "communication": { ... }
  },
  "fun": {
    "spiciness": 75,
    "roast": "Your code reviews are longer than the actual PR...",
    "facts": ["Commits at 2x the average rate", ...]
  },
  "generated_at": "ISO8601"
}
```

### `POST /api/export`

Export personality in various formats.

```typescript
// Request
{
  "personality": { ... },
  "format": "tavern" | "pcp" | "prompt" | "markdown"
}

// Response
{
  "format": "string",
  "content": "string | object",
  "filename": "string"
}
```

---

## Running

```bash
# Development
pnpm dev

# Production
pnpm build
pnpm start
```

**Port:** 3002 (configurable)

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GITHUB_TOKEN` | Yes | GitHub API token for extraction |
| `TWITTER_BEARER_TOKEN` | No | Twitter API token (optional) |

---

## Community

This is a **community project**. Contributions welcome!

- Add new fun roast patterns
- Add new fact generators
- Improve personality analysis
- Add new export formats

### Contributing

1. Fork the repo
2. Make your changes
3. Submit a PR

See [CONTRIBUTING](../../CONTRIBUTING.md) for details.

---

## Relationship to PCP Cloud

PCP-Fun is the **free, fun, stateless** entry point. Users can:

1. Extract their personality (for fun)
2. Download the PCP file
3. Optionally "Save to Cloud" (goes to PCP Cloud)

PCP Cloud is a separate **commercial service** that adds:
- Persistent storage
- Multi-device sync
- Account management

**Fun = Try it. Cloud = Use it.**

---

## License

MIT - See [LICENSE](../../LICENSE) for details.
