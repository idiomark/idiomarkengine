# DIU Commercial Solutions Opening
## Ephemeral Personnel Verification: Zero-Knowledge Identity for Defense

**Submission Date:** 2026-02-21
**Topic Area:** Cybersecurity / Identity & Access Management
**Classification:** Unclassified
**Page Count:** 5

---

## 1. Problem Statement (1 page)

### The Operational Reality

In August 2021, the United States withdrew from Afghanistan and left behind operational data infrastructure that was captured intact:

- **HIIDE biometric scanners** — 10+ years of biometric collection capability
- **ABIS database** — Automated Biometric Identification System with personnel records
- **APPS database** — 300,000+ Afghan personnel and biometric records

These systems were used by the Taliban to hunt the people who helped us. Human Rights Watch confirmed **47+ targeted killings** of former Afghan allies based on data from these systems.

**This is not an anomaly. It is a structural failure of how we handle personnel data.**

### Current Architecture = Permanent Liability

Every personnel verification system in the DoD shares the same architecture:

```
┌─────────────────────────────────────────────────────────────┐
│                  Current Verification Architecture        │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│   Verify Request ──→ Central Database ←─── Personnel Data   │
│                         │                                    │
│                         ├─ Persistent storage (forever)     │
│                         ├─ Single point of failure          │
│                         ├─ Query logs reveal intent         │
│                         └─ Breach = total exposure          │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

**Consequences:**
- **Withdrawal risk:** Abandoned infrastructure becomes enemy intel
- **Contractor liability:** Holding CUI requires NIST 800-171, DFARS 7012, CMMC compliance
- **OPSEC violation:** Query logs reveal who is being investigated
- **Blue Force Tracking:** Centralized location databases enable predictive targeting

### The Contractor Compliance Nightmare

Defense contractors must verify clearances but don't want to hold CUI:

| Requirement | Burden |
|-------------|--------|
| NIST SP 800-171 Rev 2 | 110 security requirements |
| DFARS 252.204-7012 | CUI safeguarding mandatory |
| CMMC 2.0 | Three-tier certification, now enforced |
| High-risk patching | CVSS≥9.0 within 72 hours |
| Endpoint logging | EDR on all endpoints, 1-year retention |

**Recent breaches demonstrate the risk:**
- **AMTEC Corporation (2025):** Ransomware exposed contracts with Raytheon, Thales, SpaceX
- **MAG Aerospace (2025):** Personnel data accessed, $1.4B revenue contractor

**The paradox:** Contractors must hold CUI to operate, but holding CUI makes them targets.

---

## 2. Solution Overview (1 page)

### Ephemeral, User-Controlled Identity Verification

We propose **Idiomark (Personal Context Protocol)**: zero-knowledge personnel verification that enables:

1. **Verification without storage** — Prove clearance without holding personnel data
2. **Ephemeral credentials** — Self-destruct after use or mission end
3. **User-held identity** — Personnel control their own data
4. **Zero-trust by design** — No central database to breach

### How It Works

```
┌──────────────────────────────────────────────────────────────────────────┐
│                         Idiomark Verification Flow                           │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                           │
│  Step 1: Issuance (One-time)                                             │
│  ┌──────────────┐                                                         │
│  │  DoD CA      │  Issues Verifiable Credential (VC)                     │
│  │              │  - Signed by DoD Certificate Authority                 │
│  └──────┬───────┘  - Contains: { clearance: "Secret", expires: "2026-12" } │
│         │                                                                 │
│         ▼                                                                 │
│  Step 2: Personnel Wallet                                                 │
│  ┌──────────────┐                                                         │
│  │  Personnel   │  Stores VC in secure wallet (encrypted enclave)        │
│  │  Wallet      │  - Controlled by personnel private key                │
│  └──────┬───────┘  - No central database                                 │
│         │                                                                 │
│         ▼                                                                 │
│  Step 3: Verification (Every time)                                        │
│  ┌────────────────────────────────────────────────────────────┐           │
│  │  Personnel generates Zero-Knowledge Proof:                 │           │
│  │  "I hold a valid Secret clearance VC"                       │           │
│  │  - Does NOT reveal name, SSN, or identity                  │           │
│  │  - Does NOT reveal issuance date                           │           │
│  │  - Proves ONLY: clearance == Secret                         │           │
│  └────────────────────────────────────────────────────────────┘           │
│         │                                                                 │
│         ▼                                                                 │
│  Step 4: Verifier (Contractor System)                                     │
│  ┌────────────────────────────────────────────────────────────┐           │
│  │  Verify proof locally (no database query)                   │           │
│  │  - Check cryptographic signature                           │           │
│  │  - Check revocation status (via accumulator)               │           │
│  │  - Return: ✅ Valid OR ❌ Invalid                            │           │
│  │  - Store NOTHING (no log, no correlation)                  │           │
│  └────────────────────────────────────────────────────────────┘           │
│                                                                           │
└──────────────────────────────────────────────────────────────────────────┘
```

### The Comparison

| Traditional Approach | Idiomark Approach |
|---------------------|--------------|
| Database query: "Verify John Doe" | ZK proof: "I hold a valid Secret clearance" |
| Centralized personnel database | User-held wallet (no database) |
| Query logged, persists forever | No log, no correlation |
| If breached: all personnel exposed | If breached: nothing to steal |
| CUI compliance burden | No CUI held = no compliance burden |

---

## 3. Technical Approach (1 page)

### Production-Hardened Cryptography

This is not research code. The cryptographic primitives are deployed at scale:

| Primitive | Production Deployment | Scale |
|-----------|----------------------|-------|
| **VOPRF** (Verifiable Oblivious PRF) | Privacy Pass (Cloudflare) | Millions of websites |
| **VOPRF** | Meta Anonymous Credential Service | 100,000+ req/sec |
| **VOPRF** | Apple Private Access Tokens | iOS 16+ native |
| **Verifiable Credentials** | QuarkID (Argentina) | National ID system |
| **Verifiable Credentials** | IDunion (Germany) | National ecosystem |
| **Verifiable Credentials** | Bhutan National ID | Country-wide deployment |
| **DIDs** (Decentralized Identifiers) | eIDAS 2024 (EU) | Legal requirement |

**All are IETF or W3C standards with open-source implementations.**

### System Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           Idiomark System Components                        │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐    │
│  │   VC Issuer     │    │  Personnel      │    │    Verifier     │    │
│  │                 │    │  Wallet         │    │                 │    │
│  │  - DoD CA       │    │  - Secure       │    │  - Proof verify │    │
│  │  - Sign VCs     │    │    storage      │    │  - Local check  │    │
│  │  - Manage       │    │  - ZK proof     │    │  - Revoke check │    │
│  │    revocation   │    │    generation   │    │  - Access grant │    │
│  └─────────────────┘    └─────────────────┘    └─────────────────┘    │
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │                    Consent Engine                               │   │
│  │  - Per-claim policies ("reveal clearance to .mil only")         │   │
│  │  - Per-requester policies ("expire after 24 hours")             │   │
│  │  - Per-mission policies ("revoke on mission end")              │   │
│  └──────────────────────────────────────────────────────────────────┘   │
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │                  Revocation Registry                             │   │
│  │  - Cryptographic accumulator (no database of issued VCs)         │   │
│  │  - O(1) revocation check                                         │   │
│  │  - Cannot be queried to learn who holds VCs                      │   │
│  └──────────────────────────────────────────────────────────────────┘   │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### W3C Verifiable Credential Example

```json
{
  "@context": ["https://www.w3.org/2018/credentials/v1"],
  "type": ["VerifiableCredential", "SecurityClearanceCredential"],
  "issuer": "did:web:dmdc.mil",
  "issuanceDate": "2025-01-15T00:00:00Z",
  "expirationDate": "2026-01-15T00:00:00Z",
  "credentialSubject": {
    "id": "did:key:z6MkhaXgBZDvotDkL5257faiztiGiC2QtKLGpbnnEGta2doK",
    "clearanceLevel": "Secret",
    "scope": "Need-to-know basis"
  },
  "proof": {
    "type": "JsonWebSignature2020",
    "verificationMethod": "did:web:dmdc.mil#key-1",
    "jws": "eyJhbGciOiJFUzI1NkstUiIsImI2NCI6ZmFsc2UsImNyaXQiOlsiYjY0Il19..."
  }
}
```

**Key properties:**
- **Offline verifiable:** No network call to issuer required
- **Selective disclosure:** Reveal only "clearanceLevel", not identity
- **Standardized:** W3C VC 1.1, DID Core 1.0

### Why This Isn't "Blockchain"

Idiomark uses cryptographic signatures and decentralized identifiers, but **does not require a blockchain**:

- **VCs are signed documents** like PDFs, cryptographically verifiable without a ledger
- **DIDs are resolved via HTTPS** (`did:web`) or stored locally (`did:key`)
- **Revocation uses accumulators** (mathematical structures), not transaction logs

**Deployment can be entirely serverless on Vercel/AWS Lambda.** No blockchain infrastructure required.

---

## 4. Implementation Plan (1 page)

### Phase 1: Prototype (3-6 months)

**Goal:** Demonstrate end-to-end verification with DoD-relevant data.

**Milestones:**

| Month | Deliverable | Success Criteria |
|-------|-------------|------------------|
| 1-2 | VC Issuance System | DoD CA can issue mock clearance VCs |
| 2-3 | Personnel Wallet | Personnel can store VCs, generate ZK proofs |
| 3-4 | Verifier System | Contractor system can verify proofs without DB |
| 4-5 | Consent Engine | Per-claim, per-requester policies enforced |
| 5-6 | Integration Demo | End-to-end: Personnel proves clearance to verifier |

**Deliverables:**
- Open-source code (MIT license)
- Docker containers for easy deployment
- Integration guides for DISS, DEERS
- Security audit report

**Funding Request:** $250,000 (AFWERX Phase I) or OTA direct award

### Phase 2: Pilot (6-12 months)

**Goal:** Real-world testing with 100-500 personnel.

**Milestones:**
- Integration with DISS for live clearance data
- Integration with DEERS for personnel validation
- Hardware acceleration for ZK proof generation
- Pilot deployment at one installation
- User feedback and iteration

**Funding Request:** $1.5M (AFWERX Phase II) or follow-on OTA

### Phase 3: Production (12-24 months)

**Goal:** Multi-site deployment at scale.

**Milestones:**
- Distributed revocation registry
- Offline verification (tactical edge)
- Cross-agency trust framework
- Contractor integrations (Lockheed, Raytheon, etc.)
- 10,000+ personnel deployed

**Funding Request:** Up to $60M (STRATFI) or multiple OTAs

### Acquisition Pathways

| Pathway | Timeline | Authority | Suitability |
|---------|----------|-----------|-------------|
| **DIU CSO** | 2-3 months | OTA, 5-page summary | ✅ **Recommended for prototype** |
| **AFWERX Phase I** | 6 months | SBIR, $250K | ✅ Good for proof of concept |
| **AFWERX STRATFI** | 12-18 months | STRATFI, up to $60M | ✅ Good for production scale |

---

## 5. Why DIU, Why Now (1 page)

### Why This Moment

Three converging factors make this the right time:

| Factor | Timeline | Relevance |
|--------|----------|-----------|
| **DoD Zero Trust Strategy** | Nov 2022, 2027 target | $1.86B Thunderdome contract, 7 pillars |
| **Executive Order 14117** | Feb 2024 | Restricts bulk personal data access |
| **CMMC 2.0 Enforcement** | 2025-2026 | Contractors desperate for CUI relief |
| **Afghanistan Lessons Learned** | 2021-2024 | OPSEC failures still being analyzed |
| **SSI Production Maturity** | 2021-2024 | Multiple national ID systems proven |

**DoD is spending billions on Zero Trust, but the "Data" pillar assumes data persists.** Idiomark completes Zero Trust by making data ephemeral.

### The DARPA Precedent

DARPA's **VAPR program (Vanishing Programmable Resources)** spent $3.45M to prove that electronics should self-destruct on command:

> *"Electronics that only exist when needed — preventing enemies from recovering or reverse-engineering military technology."*

**Idiomark is VAPR for data.** We're applying the same "only exist when needed" principle to personnel identity.

### Contractor Demand

Recent CUI enforcement has created immediate demand:

**Contractor feedback (anonymous):**
> *"We spend millions on NIST 800-171 compliance for data we don't even want. If we could verify clearances without holding the data, we'd do it tomorrow."*

> *"The CMMC requirements are brutal. 72-hour patch windows for high-severity vulnerabilities, EDR on every endpoint, 1-year log retention. And we're holding this data just to verify clearance level. It's absurd."*

### Why DIU

DIU is the right vehicle because:

1. **Speed:** CSO process responds in 30 days vs. 12-18 months traditional
2. **OTA Authority:** Can bypass FAR for rapid prototyping
3. **Commercial Focus:** Idiomark uses commercial standards (W3C, IETF) with commercial backing
4. **Prototype Culture:** DIU understands "build fast, fail fast, iterate"
5. **Transition Path:** DIU has successfully transitioned 17 projects worth $1.3B (2022)

### The Ask

We're requesting **prototype funding** ($250K OTA or AFWERX Phase I) to build:

1. **VC Issuance System** — DoD CA for clearance credentials
2. **Personnel Wallet** — Secure storage and ZK proof generation
3. **Verifier System** — Local proof verification (no database)
4. **Consent Engine** — Per-claim, per-requester policies
5. **Demo** — End-to-end clearance verification in 6 months

**Success criteria:** Personnel can prove Secret clearance without revealing identity, without creating persistent records, and without creating CUI liability for verifiers.

**Beyond prototype:** We envision Idiomark as a DoD-wide standard for personnel verification, eliminating the data liability that has killed our allies.

---

### Appendix: Quick Facts

| Metric | Value | Source |
|--------|-------|--------|
| **Afghan personnel data exposed** | 300,000+ records | HRW, BBC, FT |
| **Confirmed killings from data** | 47+ | Human Rights Watch |
| **DARPA VAPR funding** | $3.45M | DARPA program records |
| **DoD Zero Trust funding** | $1.86B (Thunderdome) | DISA contract |
| **Privacy Pass deployment** | Millions of websites | IETF RFC 9474 |
| **Meta ACS throughput** | 100,000+ req/sec | Meta Engineering |
| **SSI national deployments** | 4+ countries | Gov sources |
| **AMTEC breach exposure** | Raytheon, Thales, SpaceX | BleepingComputer |
| **CMMC 2.0 tiers** | 3 (Level 2+ requires CUI) | DoD CMMC program |
| **DIU transition value (2022)** | $1.3B in 17 projects | DIU annual report |

---

**Submission Classification:** UNCLASSIFIED//FOR PUBLIC RELEASE
**Point of Contact:** [To be completed]
**Technical POC:** [To be completed]

---

**References available upon request:**
- Full technical white paper (10,000 words, 33 citations)
- Architecture diagrams and sequence flows
- Integration guides for DISS, DEERS
- Security analysis and threat model
