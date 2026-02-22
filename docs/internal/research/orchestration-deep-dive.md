# PCP Orchestration Layer — Technical Deep Dive

> Level 4 of the PCP stack.
> The "Human DNS" — the missing infrastructure that makes the human-IP address usable at internet scale.
> This is the architectural vision for the component that doesn't exist yet, anywhere.

---

## 🔴 The Viewpoint Shift

> **FROM:** Building a personality data pipeline
> **TO:** Building **infrastructure** — the orchestration layer that makes human identity addressable at internet scale

This document assumes the paradigm shift from "PCP as protocol" to "PCP as infrastructure":

| Before | After |
|--------|-------|
| Adapters extract data → `.pcp` file | `pcp://` address → Resolver → Storage → Consent-filtered claims |
| User manually shares `.pcp` file | AI systems query `pcp://entity/<id>` like an API endpoint |
| Single storage backend | Federated storage (S3 + IPFS + corporate nodes) |
| Static personality profile | Fresh, auto-refreshing claims with staleness monitoring |
| Manual consent decisions | Per-claim, per-requester, policy-driven consent enforcement |
| No audit trail | Immutable, user-accessible audit log of every access |

### Why This Shift Changes Everything

1. **Addressability:** Every human has a DNS-like endpoint. AI systems don't "receive a profile" — they "query an address."

2. **Scalability:** The orchestrator must handle **internet-scale request volumes**:
   - Millions of users
   - Billions of claim requests per day
   - Sub-100ms response times
   - Global distribution via CDN

3. **Federation:** Identity is not centralized. Personal claims live on personal nodes. Corporate claims live on corporate nodes. Healthcare claims live with providers. The orchestrator **federates** all views into a coherent whole.

4. **Policy Enforcement:** Consent is not a checkbox. It's a runtime policy engine that evaluates every request against per-claim, per-requester rules.

5. **Provenance:** Every claim has a cryptographic signature, version history, and audit trail. This is **verifiable identity**, not just portable data.

**This is distributed systems infrastructure.** The engineering mindset must shift from app development to infrastructure design.

---

---

## What It Is

The orchestrator is the service that sits between stored `.pcp` files and the AI systems that want to consume them.

It answers one question:

> _"Given a human address (`pcp://entity/<id>`), what claims is this requesting system allowed to see — right now?"_

That single question contains six hard problems:

1. Where does this person's `.pcp` file actually live? (**Resolution**)
2. Is the file fresh or stale? (**Freshness**)
3. What has this person consented to share with this specific system? (**Consent**)
4. Are there conflicting claims from multiple sources? (**Conflict resolution**)
5. Is this person's identity stored across multiple organizations? (**Federation**)
6. Can this request be audited later? (**Provenance**)

The orchestrator solves all six.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                  PCP ORCHESTRATOR                        │
│                                                          │
│  ┌─────────────┐   ┌──────────────┐   ┌─────────────┐  │
│  │  pcp://     │   │   Consent    │   │  Freshness  │  │
│  │  Resolver   │   │   Engine     │   │  Monitor    │  │
│  └──────┬──────┘   └──────┬───────┘   └──────┬──────┘  │
│         │                 │                   │          │
│  ┌──────▼─────────────────▼───────────────────▼──────┐  │
│  │              Claim Aggregator                      │  │
│  └──────────────────────┬─────────────────────────────┘  │
│                         │                                │
│  ┌──────────────┐   ┌───▼──────────┐   ┌─────────────┐  │
│  │  Federation  │   │   Conflict   │   │   Audit     │  │
│  │  Manager     │   │   Resolver   │   │   Logger    │  │
│  └──────────────┘   └──────────────┘   └─────────────┘  │
│                                                          │
└─────────────────────────────────────────────────────────┘
         │ queries                          │ logs
    ┌────▼────┐                       ┌────▼────┐
    │  PCP    │                       │  Audit  │
    │ Storage │                       │  Store  │
    └─────────┘                       └─────────┘
```

---

## Component 1 — The `pcp://` Resolver

**The Problem:**  
A `.pcp` file can live anywhere — local filesystem, S3 bucket, IPFS, a corporate vault, a federated node. An AI system querying `pcp://entity/usr_abc123` has no idea where to look.

**What It Does:**  
Maps a `pcp://` address to one or more storage locations, in priority order.

```
GET /resolve/usr_abc123
→ {
    "id": "pcp://entity/usr_abc123",
    "storage": [
      { "type": "s3",    "url": "s3://pcp-cloud/usr_abc123_v7.pcp", "primary": true },
      { "type": "ipfs",  "cid": "bafybeihdwdcefgh...",             "backup": true  },
      { "type": "local", "node": "node.acme-corp.com/identity",     "federated": true }
    ],
    "did": "did:pcp:usr_abc123",
    "chain_anchor": "0x4f3d...8b2c"
  }
```

**How It Works:**

1. Receives a `pcp://entity/<id>` URI
2. Looks up the DID registry (on-chain or via DID Universal Resolver)
3. DID Document contains storage endpoint list
4. Returns ordered list of storage backends (primary + fallbacks)
5. Orchestrator fetches from primary; falls back if unavailable

**Analogy:** Exactly like DNS. You ask for `google.com`. DNS returns `172.217.0.1`. You don't care how DNS figured that out. The resolver abstracts all storage complexity behind a single address.

---

## Component 2 — The Consent Engine

**The Problem:**  
Not every AI system should see every claim. A hiring tool should not see health data. An advertising platform should not see personality traits. A medical AI should not see gaming behavior. The user must be able to set granular, enforceable policies.

**What It Does:**  
Evaluates per-claim access policies for every request. Returns only the claims the requesting system is authorized to receive.

```
CONSENT POLICY — usr_abc123
─────────────────────────────────────────────
PEP-P (Personality)
  Global rule:          ALLOW with rate_limit=1000/day
  ├── Category: creative_writing_ai    → ALLOW
  ├── Category: hr_and_hiring          → DENY
  ├── Category: advertising            → DENY (always)
  └── Category: personal_assistant    → ALLOW, max_fields=voice,patterns

PEP-D (Developer)
  Global rule:          ALLOW
  ├── Requester: github.com             → ALLOW (all fields)
  ├── Requester: recruiter.io           → REQUIRE explicit consent
  └── Requester: *                      → ALLOW (public fields only)

PEP-H (Health)
  Global rule:          DENY
  ├── Emergency flag:   ALLOW if emergency=true in request
  ├── Requester: wellness.app           → ALLOW (user-approved)
  └── Requester: insurance.*            → DENY (always, immutable)
```

**Policy Enforcement:**

- Policies stored in JSON (human-readable, user-editable)
- Evaluated per-request using a lightweight policy engine (OPA-compatible)
- Smart contract version available for on-chain enforcement
- Override impossible — even PCP Cloud operators cannot bypass user consent

**Request flow:**

```
AI System → (request) → Resolver → (fetch) → Storage
                            ↓
                       Consent Engine
                            ↓
                   Filter claim set to allowed fields
                            ↓
                   Return filtered bundle to AI System
```

---

## Component 3 — Freshness Monitor

**The Problem:**  
`.pcp` files go stale. Behavioral data from 2 years ago may not reflect current reality. An AI system consuming stale claims gives wrong responses. But constantly re-extracting all 59 platforms is wasteful.

**What It Does:**  
Monitors claim age per PEP section and triggers targeted re-extraction when thresholds are crossed.

```
FRESHNESS STATUS — usr_abc123
─────────────────────────────────────────────
PEP-P  Voice claims        → last: 14d ago  | threshold: 30d | FRESH ✅
PEP-P  Domain claims       → last: 14d ago  | threshold: 30d | FRESH ✅
PEP-D  Developer claims    → last: 91d ago  | threshold: 60d | STALE ⚠️
PEP-G  Gaming claims       → last: 2d ago   | threshold: 7d  | FRESH ✅
PEP-H  Health claims       → last: never    | threshold: —   | ABSENT ⬜

Actions queued:
  → Trigger GitHub adapter re-extraction for PEP-D
  → User notification: "Your developer profile is outdated"
```

**Per-PEP thresholds (recommended defaults):**

| PEP                 | Recommended Threshold | Rationale                       |
| ------------------- | --------------------- | ------------------------------- |
| PEP-P (Personality) | 30 days               | Personality changes slowly      |
| PEP-D (Developer)   | 60 days               | Code activity can be bursty     |
| PEP-G (Gaming)      | 7 days                | Gaming behavior changes rapidly |
| PEP-H (Health)      | User-defined          | Sensitive, manual by default    |

**Trigger mechanism:**

- Orchestrator runs a background job (cron or event-driven)
- On staleness detection: emit `pcp.extraction.requested` event
- Extraction pipeline consumes event, runs targeted adapter(s)
- New `.pcp` version written; previous version retained (full history)

---

## Component 4 — Federation Manager

**The Problem:**  
A person's identity is not held in one place. Their employer has their developer profile. Their healthcare provider has their communication preferences. Their personal cloud has their social personality. Each is a partial view. The orchestrator needs to merge all partial views into a coherent, federated identity.

**What It Does:**  
Discovers and merges claims from multiple authorized nodes into a unified view.

```
FEDERATED IDENTITY — usr_abc123
─────────────────────────────────────────────
Personal node:       pcp.cloud/usr_abc123
  └── Contains: PEP-P, PEP-G

Corporate node:      node.acme-corp.com/identity/abc123
  └── Contains: PEP-D (work projects, internal tools)
  └── Sharing policy: PEP-D allowed to personal_assistant only

Healthcare node:     node.provider.health/abc123
  └── Contains: PEP-H
  └── Sharing policy: medical_ai only, emergency override

Federated view:
  → Merge PEP-P (personal) + PEP-D (corporate) + PEP-H (health)
  → Apply most restrictive consent policy across nodes
  → Return unified, policy-filtered claim set
```

**Federation protocol:**

- Each node exposes a `/.well-known/pcp-node` discovery endpoint
- Node-to-node authentication via DID-based mTLS
- Cross-node sharing governed by both node policies AND user consent
- Conflict between nodes resolved by Conflict Resolver (Component 5)

**The key insight:** This is what enables an enterprise to have a PCP node for their employees without those employees losing ownership of their personal identity. Corporate claims live on the corporate node; personal claims live on the personal node. The orchestrator provides a unified view respecting both boundaries.

---

## Component 5 — Conflict Resolver

**The Problem:**  
Two adapters extract data about the same person from the same platform and produce contradicting claims. Or the same user's Twitter behavior and Reddit behavior produce opposing personality signals. Which wins?

**What It Does:**  
Applies defined arbitration strategies when claims conflict.

**Arbitration strategies (in priority order):**

```
Strategy 1 — RECENCY
  Most recently extracted claim wins.
  Use when: data changes over time (personality drift, career change)

Strategy 2 — EVIDENCE WEIGHT
  Claim backed by more evidence wins.
  2,500 tweets > 40 Reddit posts for voice characterization.
  Use when: both claims are recent but evidence volume differs.

Strategy 3 — SOURCE AUTHORITY
  Claim from authoritative source for the domain wins.
  GitHub > Twitter for developer claims.
  Medical provider > wearable for health claims.
  Use when: sources have different authority levels per domain.

Strategy 4 — CONTEXT PARTITION
  Both claims are true — in different contexts.
  Twitter-you is formal (0.8). Reddit-you is casual (0.2).
  Both preserved as context-tagged variants.
  Use when: person genuinely behaves differently in different contexts.

Strategy 5 — HUMAN RESOLUTION
  Flag conflict and surface to user.
  User selects which claim represents them.
  Use when: claim is high-stakes (health, legal) or unresolvable by above.
```

**Output:**  
Resolved claim with provenance metadata:

```json
{
  "claim": "voice.formality",
  "value": 0.62,
  "resolution": "evidence_weight",
  "sources": [
    {
      "adapter": "twitter",
      "value": 0.8,
      "evidence_count": 2847,
      "weight": 0.71
    },
    { "adapter": "reddit", "value": 0.3, "evidence_count": 156, "weight": 0.29 }
  ],
  "resolved_at": "2026-02-21T01:19:00Z"
}
```

---

## Component 6 — Audit Logger

**The Problem:**  
There is currently no system that tells you who accessed your identity data, when, what they took, and for what stated purpose. This is a fundamental failure of every existing identity system.

**What It Does:**  
Creates an immutable, user-accessible log of every orchestrator request.

```
AUDIT LOG — usr_abc123 (last 30 days)
─────────────────────────────────────────────────────────────────
2026-02-21T01:00:12Z  claude.ai          PEP-P  voice,patterns    ALLOWED
2026-02-21T00:45:33Z  hr.tool.com        PEP-P  all fields        DENIED (policy)
2026-02-20T22:15:01Z  copilot.github.com PEP-D  all fields        ALLOWED
2026-02-20T19:30:44Z  ad.network.io      PEP-P  all fields        DENIED (always)
2026-02-19T08:12:09Z  wellness.app       PEP-H  exercise,sleep    ALLOWED
─────────────────────────────────────────────────────────────────
```

**Log properties:**

- **Append-only** — cannot be modified by operator or requester
- **User-accessible** — viewable via CLI, SDK, or web dashboard
- **Optionally on-chain** — log hash anchored to blockchain for tamper-proof audit
- **Exportable** — GDPR Article 15 (right of access) compliance out-of-the-box
- **Requester identity verified** — requesters must authenticate before querying; their identity is logged

---

## API Reference (Draft)

### Core Endpoints

```
GET  /resolve/:pcpId                    → Resolve pcp:// address to storage
GET  /claims/:pcpId                     → Fetch allowed claim set (applies consent)
GET  /claims/:pcpId/:pep                → Fetch single PEP section (applies consent)
POST /consent/:pcpId                    → Update consent policy
GET  /consent/:pcpId                    → Read current consent policy
GET  /freshness/:pcpId                  → Get freshness status
POST /freshness/:pcpId/refresh          → Trigger manual re-extraction
GET  /audit/:pcpId                      → Get audit log
GET  /federation/:pcpId                 → Get federated node map
POST /federation/:pcpId/register        → Register a new federated node
```

### Example — Fetch Claims

```bash
curl -X GET \
  https://orchestrate.pcp.cloud/claims/usr_abc123 \
  -H "X-PCP-Requester: claude.ai" \
  -H "X-PCP-Purpose: creative_writing_ai" \
  -H "Authorization: Bearer <requester_token>"

# Response
{
  "entity": "pcp://entity/usr_abc123",
  "version": "v7",
  "generated": "2026-02-21T01:00:12Z",
  "claims": {
    "pep_p": {
      "voice": { "formality": 0.62, "humor": 0.81, "verbosity": "high" },
      "patterns": { "peak_hours": ["09:00-11:00", "20:00-23:00"] }
      // health, emergency, domains → OMITTED (policy denied)
    }
    // pep_d, pep_g, pep_h → OMITTED (purpose mismatch)
  },
  "audit_id": "aud_xyz789",
  "consent_applied": true,
  "fields_omitted": ["pep_p.health_signals", "pep_d.*", "pep_g.*", "pep_h.*"]
}
```

---

## Build Roadmap

| Phase       | What                                                   | Timeline   |
| ----------- | ------------------------------------------------------ | ---------- |
| **Phase 0** | Define the `pcp://` URI scheme formally in the spec    | Now        |
| **Phase 1** | Build minimal resolver (DID → storage endpoint lookup) | Q2 2026    |
| **Phase 2** | Build consent engine (JSON policy + OPA evaluation)    | Q2 2026    |
| **Phase 3** | Add freshness monitor + event-driven re-extraction     | Q3 2026    |
| **Phase 4** | Add federation manager (node discovery + claim merge)  | Q3-Q4 2026 |
| **Phase 5** | Add conflict resolver + audit logger                   | Q4 2026    |
| **Phase 6** | On-chain consent policies + audit anchoring            | 2027       |
| **Phase 7** | Managed orchestration as a service (PCP Cloud L4)      | 2027       |

---

## Open Source Strategy for the Orchestrator

Following the same model as the rest of the protocol:

**Open source:**

- `pcp://` URI scheme specification
- Resolver reference implementation (TypeScript / Node)
- Consent policy schema + OPA policy bundles
- Freshness monitor reference implementation
- Conflict resolution algorithm implementations
- Audit log format specification
- Federation discovery protocol

**Proprietary (PCP Cloud):**

- Managed hosted orchestration (high availability, SLA-backed)
- Consent policy builder UI (visual, no-code)
- Enterprise RBAC for teams
- Compliance reports (GDPR SAR, CCPA audit trail)
- High-throughput claim serving (CDN-edge distribution)
- AI-assisted policy recommendations ("Based on your usage, you may want to deny...")

**The model:** Anyone can run the orchestrator. PCP Cloud makes it enterprise-grade without the ops overhead.

---

## Kubernetes Analogy — Complete

| Kubernetes               | PCP Equivalent                    |
| ------------------------ | --------------------------------- |
| Container (OCI image)    | `.pcp` file                       |
| Docker                   | PCP extractor + adapters          |
| `docker push`            | `pcp publish`                     |
| Docker Registry          | PCP Storage (S3/IPFS)             |
| `kubectl get pod`        | `pcp resolve <id>`                |
| Kubernetes API Server    | pcp:// Resolver                   |
| kubelet                  | Storage node                      |
| Kubernetes Scheduler     | Federation Manager                |
| NetworkPolicy            | Consent Engine                    |
| RBAC                     | Per-requester access control      |
| etcd                     | DID Registry                      |
| Kubernetes Event Watcher | Freshness Monitor                 |
| PodDisruptionBudget      | Conflict Resolver                 |
| Audit Log                | Orchestrator Audit Logger         |
| GKE / EKS / AKS          | PCP Cloud (managed orchestration) |

---

_Prepared: 2026-02-21 | Session: PCP Strategic Reframe — Orchestration Deep Dive_
