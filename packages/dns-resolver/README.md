# PCP DNS Resolver — Proof of Concept

> **Making PCP the "Human DNS" — Network-layer identity resolution**

This proof of concept demonstrates integrating PCP into the DNS infrastructure for global, cacheable identity resolution.

## Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         DNS-PCP FUSION                                  │
│                                                                          │
│  1. AI System queries: _pcp._tcp.usr_abc123.pcp.cloud                   │
│                    ↓                                                      │
│  2. DNS returns TXT record with:                                         │
│     - Storage endpoints (S3, IPFS)                                       │
│     - Consent policy URL                                                 │
│     - Version + signature                                                │
│                    ↓                                                      │
│  3. Client fetches .pcp file from primary endpoint                       │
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
| DNS Record Spec | [`spec/dns-record-format.md`](spec/dns-record-format.md) | DNS-PCP record format |
| DNS Server | `src/dns-server.ts` | Mock DNS server for testing |
| Edge Worker | `src/edge-worker.ts` | Cloudflare Worker for consent enforcement |
| Client SDK | `src/client.ts` | Client library for pcp:// resolution |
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
import { resolvePCP } from '@pcp/dns-resolver'

// Resolve pcp:// address via DNS
const result = await resolvePCP('usr_abc123', {
  requester: 'claude.ai',
  purpose: 'creative_writing_ai'
})

console.log(result.claims)
// { pep_p: { voice: { formality: 0.62, humor: 0.81 } } }
```

## DNS Record Format

```dns
; TXT record for PCP resolution
_pcp._tcp.usr_abc123.pcp.cloud. 300 IN TXT \
  "v=pcp1; \
   id=did:pcp:usr_abc123; \
   s3=s3://pcp-cloud/usr_abc123_v7.pcp; \
   ipfs=bafybeihdwdcefgh...; \
   consent=https://consent.pcp.cloud/usr_abc123; \
   sig=a7f3c...2e9b"
```

See [spec/dns-record-format.md](spec/dns-record-format.md) for full specification.

## Performance Targets

| Metric | Target | Strategy |
|--------|--------|----------|
| DNS Resolution | <30ms | Leveraging existing DNS infrastructure |
| Edge Consent Check | <20ms | Cloudflare Workers (300+ POPs) |
| Claim Fetch | <50ms | CDN cached .pcp files |
| **Total (p50)** | **<100ms** | End-to-end resolution |

## License

MIT
