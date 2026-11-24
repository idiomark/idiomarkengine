# Idiomark DNS Resolver — Proof of Concept

> **Making Idiomark the "Human DNS" — Network-layer identity resolution**

This proof of concept demonstrates integrating Idiomark into the DNS infrastructure for global, cacheable identity resolution.

## Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         DNS-Idiomark FUSION                                  │
│                                                                          │
│  1. AI System queries: _idiomark._tcp.usr_abc123.idiomark.cloud                   │
│                    ↓                                                      │
│  2. DNS returns TXT record with:                                         │
│     - Storage endpoints (S3, IPFS)                                       │
│     - Consent policy URL                                                 │
│     - Version + signature                                                │
│                    ↓                                                      │
│  3. Client fetches .idiomark file from primary endpoint                       │
│                    ↓                                                      │
│  4. Edge function (Cloudflare Worker) applies consent filtering          │
│                    ↓                                                      │
│  5. Filtered claims returned to AI system                                │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

## Components

| Component | Location | Purpose |
|-----------|----------|---------|
| DNS Record Spec | [`spec/dns-record-format.md`](spec/dns-record-format.md) | DNS-Idiomark record format |
| DNS Server | `src/dns-server.ts` | Mock DNS server for testing |
| Edge Worker | `src/edge-worker.ts` | Cloudflare Worker for consent enforcement |
| Client SDK | `src/client.ts` | Client library for idiomark:// resolution |
| Tests | `tests/*.test.ts` | Integration tests |

## Quick Start

```bash
# Install dependencies
pnpm install

# Run DNS server (localhost:5300)
pnpm dev

# In another terminal, run tests
pnpm test

# Deploy edge worker to Cloudflare
pnpm deploy:edge
```

## Usage

```typescript
import { resolveIdiomark } from '@idiomark/dns-resolver'

// Resolve idiomark:// address via DNS
const result = await resolveIdiomark('usr_abc123', {
  requester: 'claude.ai',
  purpose: 'creative_writing_ai'
})

console.log(result.claims)
// { pep_p: { voice: { formality: 0.62, humor: 0.81 } } }
```

## DNS Record Format

```dns
; TXT record for Idiomark resolution
_idiomark._tcp.usr_abc123.idiomark.cloud. 300 IN TXT \
  "v=idiomark1; \
   id=did:idiomark:usr_abc123; \
   s3=s3://idiomark-cloud/usr_abc123_v7.idiomark; \
   ipfs=bafybeihdwdcefgh...; \
   consent=https://consent.idiomark.cloud/usr_abc123; \
   sig=a7f3c...2e9b"
```

See [spec/dns-record-format.md](spec/dns-record-format.md) for full specification.

## Performance Targets

| Metric | Target | Strategy |
|--------|--------|----------|
| DNS Resolution | <30ms | Leveraging existing DNS infrastructure |
| Edge Consent Check | <20ms | Cloudflare Workers (300+ POPs) |
| Claim Fetch | <50ms | CDN cached .idiomark files |
| **Total (p50)** | **<100ms** | End-to-end resolution |

## License

MIT
