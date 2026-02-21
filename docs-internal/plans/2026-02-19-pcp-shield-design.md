# PCP Shield - Identity Monitoring Infrastructure

**Status:** Shelved - Ready for Implementation
**Created:** 2026-02-19
**Owner:** @jrnewton
**Type:** Commercial Product (Infrastructure Layer)

---

## Executive Summary

PCP Shield is a commercial identity monitoring infrastructure layer that extends PCP's trust context into security and protection. Built on the "water/glue" methodology, PCP Shield seeps into identity touchpoints across Web2 and Web3, then binds them into a cohesive, protected identity layer.

**Core Premise:** If PCP already understands who you are (personality, voice, identity context), it can also help protect who you are.

---

## Vision & Philosophy

### The Water/Glue Methodology

```
Water = PCP seeps into every identity touchpoint
        (GitHub, Twitter, email, wallets, platforms)

Glue  = Once there, it binds them into cohesive, protected identity
```

This philosophy applies to both:
- **PCP Core:** Personality context seeps into AI interactions
- **PCP Shield:** Identity protection seeps into security pipelines

### The Trust Context Layer

PCP Shield positions PCP as the trust layer between Web2 and Web3:

```
┌─────────────────────────────────────────────────────────┐
│                    CONSUMER APPS                        │
│    (Partners build - password managers, wallets, etc)  │
├─────────────────────────────────────────────────────────┤
│                  PCP SHIELD API                         │
│    - Breach monitoring                                  │
│    - Identity graph                                     │
│    - Alert infrastructure                               │
│    - Verification primitives                            │
├─────────────────────────────────────────────────────────┤
│                  PCP CORE PROTOCOL                      │
│    - Personality profiles                               │
│    - Identity context                                   │
│    - Multi-profile handling                             │
└─────────────────────────────────────────────────────────┘
```

---

## Product Definition

### What It Is

PCP Shield is **infrastructure, not a consumer app**. Following the Stripe model:
- End users never see "PCP Shield"
- Partners plug into our APIs
- We provide the plumbing, they provide the interface

### What It Does

| Capability | Description |
|------------|-------------|
| **Breach Monitoring** | Continuous scan for compromised credentials, emails, tokens |
| **Identity Graph** | Map all known identities to a user across platforms |
| **Alert Infrastructure** | Webhooks, push notifications, email alerts |
| **Verification API** | "Is this identity compromised?" real-time checks |
| **Multi-Profile Protection** | Monitor work persona, creator persona, personal, pseudonymous |

### What It Monitors

1. **Direct credentials** - Email/password pairs in breaches
2. **API tokens** - GitHub tokens, API keys accidentally committed
3. **PCP-related data** - `.pcp.json` files, extraction data
4. **Identity correlations** - Linked accounts across platforms
5. **Impersonation signals** - Voice pattern misuse, profile cloning

---

## Technical Architecture

### API Surface (MVP)

```yaml
# PCP Shield API - Partner-facing endpoints

POST /v1/identities/register
  # Register an identity to monitor
  # Body: { emails[], handles[], wallets[], pcp_profile_id }
  # Returns: identity_id, monitoring_status

GET /v1/identities/{id}/status
  # Check current compromise status
  # Returns: { status, last_check, breaches[], risk_score }

POST /v1/webhooks
  # Subscribe to breach alerts
  # Body: { identity_id, events[], callback_url }

GET /v1/breaches/search
  # Query breach database
  # Params: email, handle, domain, date_range
  # Returns: { matches[], severity, recommended_actions }

POST /v1/verify
  # Real-time identity verification
  # Body: { identity_claim, verification_method }
  # Returns: { verified, confidence, method_used }
```

### Backend Components

```
┌─────────────────────────────────────────────────────────┐
│                    API Gateway                          │
│              (Rate limiting, auth, routing)             │
├─────────────────────────────────────────────────────────┤
│                  Identity Engine                        │
│    - Identity graph builder                            │
│    - Cross-platform correlation                        │
│    - Multi-profile management                          │
├─────────────────────────────────────────────────────────┤
│                  Breach Pipeline                        │
│    - Ingestion (HIBP, proprietary, threat intel)       │
│    - Matching engine (fuzzy + exact)                   │
│    - Severity scoring                                  │
├─────────────────────────────────────────────────────────┤
│                  Alert System                           │
│    - Webhook delivery                                  │
│    - Email notifications                               │
│    - Push notification gateway                         │
├─────────────────────────────────────────────────────────┤
│                  Data Layer                             │
│    - Breach database (encrypted)                       │
│    - Identity graph store                              │
│    - Audit logs                                        │
└─────────────────────────────────────────────────────────┘
```

### Data Sources (Hybrid Approach)

| Phase | Source | Type | Notes |
|-------|--------|------|-------|
| **MVP** | Have I Been Pwned API | Commercial | Fast to market, trusted data |
| **MVP** | Have I Been Sold API | Commercial | Email trading monitoring |
| **Phase 2** | Dark web scrapers | Proprietary | Custom onion monitoring |
| **Phase 2** | Telegram channels | Proprietary | Credential trading groups |
| **Phase 3** | Threat intel feeds | Partnerships | Enterprise-grade signals |
| **Phase 3** | DeFi/wallet monitoring | Proprietary | Web3-specific breaches |

---

## Business Model

### Positioning

- **NOT** a consumer product (like LifeLock, Norton)
- **YES** infrastructure for partners (like Stripe for payments)

### Target Customers

| Segment | Example Partners | Value Prop |
|---------|------------------|------------|
| **Password Managers** | Bitwarden, 1Password competitors | Breach alerts built-in |
| **Crypto Wallets** | New wallets, DeFi apps | Wallet + identity protection |
| **Identity Providers** | Auth0 competitors | Breach detection layer |
| **Security Companies** | New entrants, regional players | White-label monitoring |
| **Enterprise** | Corporate security teams | Employee identity monitoring |

### Pricing Model (Draft)

| Tier | Price | Limits | Target |
|------|-------|--------|--------|
| **Developer** | Free | 100 identities, 1K checks/mo | Testing, prototypes |
| **Startup** | $99/mo | 1K identities, 50K checks/mo | Early-stage apps |
| **Business** | $499/mo | 10K identities, 500K checks/mo | Growing platforms |
| **Enterprise** | Custom | Unlimited | Large deployments |

### Revenue Projections (Not Modeled)

Key variables:
- Number of partner integrations
- Average identities per partner
- API call volume per identity
- Premium feature uptake

---

## Differentiation

### Why PCP Shield vs. Direct HIBP Integration?

| Factor | HIBP Direct | PCP Shield |
|--------|-------------|------------|
| **Identity context** | Email-only | Multi-platform identity graph |
| **Personality correlation** | None | Links to PCP personality profiles |
| **Multi-profile support** | Manual | Automatic (work/personal/crypto) |
| **Web3 coverage** | None | Wallet/address monitoring |
| **Impersonation detection** | None | Voice pattern + profile analysis |
| **Single API** | Multiple services | Unified interface |

### Unique Value: Personality + Security

PCP Shield can detect **impersonation attacks** that other services miss:

1. **Voice pattern analysis** - If someone claims to be User X but their communication style doesn't match the PCP profile → flag for verification
2. **Behavioral anomalies** - Account activity that doesn't match known patterns
3. **Cross-platform correlation** - Same "person" acting differently on different platforms

---

## Encryption Tier Philosophy

The modern encryption reality:

| Tier | Provider | Consumer Access | Use Case |
|------|----------|-----------------|----------|
| **0: None** | N/A | Most consumers | Default state |
| **1: Platform** | Google, iCloud | Automatic | Basic protection |
| **2: E2EE Messaging** | Signal, WhatsApp | Opt-in | Private communication |
| **3: Enterprise** | HashiCorp Vault | Requires setup | Secret management |
| **4: Identity-tier** | **PCP Shield** | Consumer-accessible | **The gap we fill** |

PCP Shield introduces **identity-tier encryption** - accessible protection for multi-platform identity, not just passwords or messages.

---

## Implementation Phases

### Phase 1: Foundation (Weekend Build)
- [ ] Design API spec (OpenAPI)
- [ ] Set up core infrastructure (serverless recommended)
- [ ] HIBP API integration
- [ ] Basic identity registration
- [ ] Simple breach check endpoint
- [ ] Developer documentation

### Phase 2: Identity Graph
- [ ] Cross-platform identity correlation
- [ ] Multi-profile management
- [ ] Fuzzy matching engine
- [ ] PCP profile integration
- [ ] Webhook delivery system

### Phase 3: Proprietary Data
- [ ] Dark web monitoring infrastructure
- [ ] Telegram scraper (compliance-checked)
- [ ] DeFi/wallet monitoring
- [ ] Impersonation detection
- [ ] Voice pattern analysis

### Phase 4: Enterprise
- [ ] SOC2 compliance
- [ ] Custom threat intel feeds
- [ ] SLA guarantees
- [ ] Dedicated support
- [ ] On-premise option

---

## Technical Decisions (To Be Made)

### Infrastructure
- **Hosting:** Vercel (serverless) or dedicated?
- **Database:** Postgres (Neon) + Redis?
- **Queue:** Inngest or BullMQ for async jobs?

### Security
- **Key management:** AWS KMS, Azure KV, or self-hosted?
- **Data retention:** How long to store breach data?
- **Encryption:** AES-256 for data at rest, TLS 1.3 in transit

### Compliance
- **GDPR:** Right to deletion, data portability
- **CCPA:** California consumer rights
- **SOC2:** When to pursue certification

---

## Open Questions

1. **Government partnership pathway** - Potential for millions in contracts, but strategic timing?

2. **White-label vs. branded API** - Do partners brand it as their own, or "Powered by PCP Shield"?

3. **Free community tier** - Offer basic monitoring to PCP community as goodwill/lead gen?

4. **International data** - How to handle breaches containing non-US citizen data?

5. **False positive handling** - What's the process when we incorrectly flag something?

6. **Partner vetting** - How do we ensure partners use the API ethically?

---

## Competitive Landscape

| Competitor | Type | Gap They Leave |
|------------|------|----------------|
| Have I Been Pwned | Data source | No API for partners to build on easily |
| LifeLock | Consumer product | No infrastructure play, US-only |
| Norton 360 | Consumer suite | Bloated, no developer focus |
| SpyCloud | Enterprise B2B | Expensive, not startup-friendly |
| Firefox Monitor | Free tool | Limited scope, no API |

**PCP Shield Opportunity:** Infrastructure-first, developer-friendly, identity-context-aware, Web3-native.

---

## Success Metrics

| Metric | Target (Year 1) |
|--------|-----------------|
| Partner integrations | 10+ |
| Identities monitored | 100K+ |
| API uptime | 99.9% |
| Breach detection time | < 1 hour |
| False positive rate | < 0.1% |

---

## Next Steps

When ready to build:

1. Run through `superpowers:writing-plans` skill for detailed implementation plan
2. Create `packages/shield-api` in monorepo
3. Set up CI/CD pipeline
4. Build MVP endpoints
5. Write partner documentation
6. Find first pilot partner

---

## Appendix: Session Context

**Discussion Date:** 2026-02-19
**Key Insight:** "Water/glue methodology" - if PCP can seep into an identity touchpoint, it can bind it to the trust layer.

**Origin:** User asked "what if for the love of the community we baked in PCP dark web monitoring tool" - evolved from feature idea to commercial infrastructure product.

---

*This document is confidential and should not be published to public documentation sites.*
