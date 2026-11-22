# PEPs - PCP Extension Protocols

PEPs are extension protocols that extend the core PCP (Personality Characterization Protocol) for specific use cases.

## What is a PEP?

A PEP (PCP Extension Protocol) is a specialized module that:
- Extends PCP for a specific domain or use case
- Has its own API server (for isolation)
- Uses the core `@idiomark/core` package
- Can be enabled/disabled independently

## Current PEPs

| PEP | Port | Purpose | Status |
|-----|------|---------|--------|
| **PCP-Fun** | 3002 | Social media personality roasts | ✅ Live |
| **PCPD** | 4000 | Developer code analysis | ✅ Live |

## PCP-Fun

**Purpose:** Generate entertaining personality roasts from social media data.

**Access:**
- Web: [http://localhost:3000/playground/pcp-fun](http://localhost:3000/playground/pcp-fun)
- API: `http://localhost:3002`

**Example:**

```bash
curl -X POST http://localhost:3002/api/v1/roast \
  -H "Content-Type: application/json" \
  -d '{
    "handle": "@username",
    "platform": "twitter"
  }'
```

**Documentation:** [PCP-Fun Whitepaper](/docs/whitepaper/peps/pep-0000)

## PCPD

**Purpose:** Analyze developer behavioral patterns from code samples.

**Access:**
- Web: [http://localhost:3000/playground/pcpd](http://localhost:3000/playground/pcpd)
- API: `http://localhost:4000`

**Example:**

```bash
curl -X POST http://localhost:4000/api/v1/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "code_samples": [
      {
        "filePath": "src/utils.ts",
        "content": "export function add(a, b) { return a + b }"
      }
    ]
  }'
```

**Documentation:** [PCPD Documentation](/docs/pcpd)

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        PCP Ecosystem                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────┐                                            │
│  │     Web UI      │  ← Next.js Frontend (localhost:3000)       │
│  │  /playground    │                                            │
│  │  /playground/   │                                            │
│  │    pcp-fun      │                                            │
│  │  /playground/   │                                            │
│  │    pcpd         │                                            │
│  └────────┬────────┘                                            │
│           │                                                     │
│           ├──────────────────┬──────────────────┐               │
│           ▼                  ▼                  ▼               │
│  ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐    │
│  │    Main API     │ │   PCP-Fun API   │ │    PCPD API     │    │
│  │    :3000        │ │    :3002        │ │    :4000        │    │
│  │                 │ │                 │ │                 │    │
│  │ - Auth          │ │ - Roasts        │ │ - Code Analysis │    │
│  │ - Extraction    │ │ - Personality   │ │ - Behavioral    │    │
│  │ - Storage       │ │   Profiles      │ │   Patterns      │    │
│  └─────────────────┘ └─────────────────┘ └─────────────────┘    │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                      @idiomark/core                               ││
│  │  - Type definitions                                         ││
│  │  - Validation schemas                                       ││
│  │  - Analysis engines                                         ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

## Why Separate Servers?

| Aspect | Isolation Benefit |
|--------|-------------------|
| **Failure isolation** | PEP crash doesn't affect main API |
| **Rate limits** | External API limits isolated |
| **Workload** | Heavy CPU tasks don't block main API |
| **Rollback** | Can disable PEP without affecting users |
| **Scaling** | Scale PEPs independently |

## Running All PEPs

```bash
# Terminal 1: Main web app
cd web && pnpm dev

# Terminal 2: Main API (optional if using web app only)
cd packages/api && pnpm dev

# Terminal 3: PCP-Fun
cd packages/api && pnpm dev  # or dedicated PCP-Fun server

# Terminal 4: PCPD
cd packages/pcpd-api && pnpm dev
```

## Creating a New PEP

1. Create package in `packages/your-pep/`
2. Add to workspace in root `package.json`
3. Use `@idiomark/core` for shared functionality
4. Create API server with Hono
5. Add frontend page in `web/app/playground/your-pep/`
6. Add navigation link in `web/components/navigation.tsx`
7. Document in `docs-site/docs/`

## PEP Specification

All PEPs should:

1. **Use Hono framework** for consistency
2. **Include `/health` endpoint** for monitoring
3. **Implement rate limiting** for protection
4. **Support CORS** for web access
5. **Return JSON errors** with `{ error: string, statusCode: number }`
6. **Use semantic versioning** in API responses

Example PEP server:

```typescript
import { Hono } from 'hono'
import { cors } from 'hono/cors'

const app = new Hono()

app.use(cors())

app.get('/health', (c) => c.json({ status: 'ok', service: 'my-pep' }))

app.post('/api/v1/process', async (c) => {
  try {
    const data = await c.req.json()
    // Process data
    return c.json({ result: '...' })
  } catch (error) {
    return c.json({ error: error.message, statusCode: 500 }, 500)
  }
})

export { app }
```

## Related

- [Service Catalog](service-catalog.md)
- [API Reference](api-reference.md)
- [Engineering Standards](engineering/standards.md)
