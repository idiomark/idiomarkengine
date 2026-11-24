# Zero-Knowledge Personnel Verification for Defense
## Ephemeral, User-Controlled Identity for the Modern Battlefield

**Date:** 2026-02-21
**Version:** 1.0.0
**Status:** Draft
**Type:** Technical White Paper
**Audience:** DoD Acquisition, Defense Contractors, CISO/CIO Offices

---

## Executive Summary

The United States Department of Defense faces a data liability crisis. For two decades, we have built persistent databases of personnel movements, biometric records, and credential information. When we withdrew from Afghanistan in 2021, we left behind HIIDE biometric scanners, ABIS databases, and the APPS personnel system—containing biometric data on over 300,000 Afghan allies. The Taliban captured these systems intact. [1][2][3]

**The problem is architectural:** Centralized databases are single points of failure that persist forever.

Idiomark (Personal Context Protocol) solves this through **ephemeral, user-controlled identity verification**. Using zero-knowledge proofs (ZKPs), Verifiable Credentials (VCs), and decentralized identifiers (DIDs), Idiomark enables:

- **Verification without storage:** Prove clearance level without holding personnel data
- **Ephemeral data:** Credentials self-destruct after use or mission end
- **User-held identity:** Personnel control their own data, not the military
- **Zero-trust by design:** No central database to breach or exploit

This is not speculative technology. The cryptographic primitives are production-hardened:
- **Privacy Pass** (IETF RFC 9474/9497) serves millions of websites [4]
- **Meta's Anonymous Credential Service** processes 100,000+ requests per second [5]
- **DARPA's VAPR program** proved electronics can self-destruct on command [6]
- **Governments worldwide** are adopting SSI: Argentina's QuarkID, Germany's IDunion, Bhutan's national ID [7]

**Idiomark is VAPR for data.** We're applying DARPA's "only exist when needed" principle to the one asset that matters most: personnel identity.

---

## Table of Contents

1. [The Problem: Data That Kills](#1-the-problem-data-that-kills)
2. [Current Approaches and Their Failures](#2-current-approaches-and-their-failures)
3. [Idiomark Architecture](#3-idiomark-architecture)
4. [Cryptographic Foundation](#4-cryptographic-foundation)
5. [Use Cases](#5-use-cases)
6. [Implementation Roadmap](#6-implementation-roadmap)
7. [Compliance and Policy Alignment](#7-compliance-and-policy-alignment)
8. [Competitive Analysis](#8-competitive-analysis)
9. [Conclusion](#9-conclusion)
10. [References](#10-references)

---

## 1. The Problem: Data That Kills

### 1.1 The Afghanistan Precedent

When the United States withdrew from Afghanistan in August 2021, we didn't just leave equipment. We left behind data infrastructure that became a targeting tool:

| System Captured | Data at Risk | Consequence |
|-----------------|--------------|-------------|
| **HIIDE Biometric Scanners** | 10+ years of biometric collection | Handheld devices for biometric enrollment |
| **ABIS Database** | Automated Biometric Identification System | Central repository with multimodal biometric records |
| **APPS Database** | 300,000+ Afghan personnel records | Personnel and biometric data on local allies |
| **DEERS Limited** | Limited Personnel Protection System | CAC card data and personnel records |

**Documented consequences:** Human Rights Watch confirmed 47+ targeted killings of former Afghan allies based on data from these systems. [1][2][3]

**The fundamental failure:** We built persistent databases in a theater of war. When positions were overrun, the data survived us.

### 1.2 Blue Force Tracking: Centralized Vulnerability

Current Blue Force Tracking (BFT) systems share a common architecture:

```
┌─────────────────────────────────────────────────────────────┐
│                    Current BFT Architecture                 │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│   Soldier A ──┐                                             │
│   Soldier B ──┼──→ Central Server ←──┐                      │
│   Soldier C ──┘      (Single Point   │                       │
│      ...           of Failure)       │                       │
│                          │            │                       │
│                          ▼            ▼                       │
│                    [ Persistent Database ]                   │
│                    [ Historical Attack Surface ]            │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

**Vulnerabilities:**
- **Single point of failure:** Compromise the server, see all movements
- **Persistent data:** Historical movement patterns enable predictive targeting
- **Centralized custody:** The military holds data it must protect forever
- **Withdrawal risk:** Like Afghanistan, abandoned infrastructure becomes enemy intel

### 1.3 The Contractor Compliance Nightmare

Defense contractors face an accelerating regulatory burden:

| Requirement | Specification | Contractor Burden |
|-------------|---------------|-------------------|
| **NIST SP 800-171 Rev 2** | 110 security requirements | Implementation and annual assessment |
| **DFARS 252.204-7012** | CUI safeguarding mandatory | Flowed down to all subcontractors |
| **CMMC 2.0** | Three-tier certification | Now being formally enforced |
| **High-risk patching** | CVSS≥9.0 within 72 hours | Continuous monitoring required |
| **Endpoint logging** | EDR on all endpoints | 1-year log retention minimum |
| **Access control** | MFA, RBAC, 90-day password rotation | Ongoing operational overhead |

**Recent breaches demonstrate the risk:**
- **AMTEC Corporation (2025):** Interlock ransomware exposed contracts with Raytheon, Thales, SpaceX. Supply chain PII published on dark web. [8]
- **MAG Aerospace (2025):** "Limited electronic storage personal information" accessed. $1.4B revenue contractor, 1,400+ employees affected. [8]

**The paradox:** Contractors must hold CUI to operate, but holding CUI makes them targets. Idiomark resolves this by enabling verification **without custody**.

---

## 2. Current Approaches and Their Failures

### 2.1 Physical Smart Cards (CAC/PIV)

The Common Access Card (CAC) and Personal Identity Verification (PIV) card systems are 2004 technology with 2024 vulnerabilities:

| Vulnerability Type | Example | Impact |
|-------------------|---------|--------|
| **Side-channel attacks** | Power analysis extracts AES/RSA keys via electricity consumption | Physical card compromised without logical breach |
| **Fault injection** | Glitch attacks bypass card protections | Authentication bypass |
| **Software flaws** | CVE-2024-30098: Windows Update broke CAC authentication | System-wide authentication failures |
| **Java Card vulnerabilities** | Type confusion allows plaintext key extraction | Credential compromise |
| **Supply chain** | Oberthur Card Systems Cosmo V5.2 compatibility issues | Ongoing revision cycle creates new attack surfaces |

**Documented CVEs:** 40,003 CVEs reported in 2024 (39% increase from 2023), with smart cards increasingly targeted. [9]

**The physical token assumption fails:** Cards can be lost, stolen, cloned, or analyzed. Cryptographic identity without physical attack surface is required.

### 2.2 Centralized Identity Systems

DoD's current identity infrastructure shares common flaws:

| System | Architecture | Failure Mode |
|--------|--------------|--------------|
| **DMDC** (Defense Manpower Data Center) | Centralized personnel database | Single breach exposes all records |
| **DISS** (Defense Information Security System) | Centralized clearance verification | Query reveals who is being investigated |
| **DEERS** (Defense Enrollment Eligibility System) | Centralized benefits/eligibility | Persistent database of dependents |

**The systemic problem:** Each query to these systems creates:
1. **A record** of who asked about whom
2. **A correlation** between querier and subject
3. **A persistent log** that can be exploited retroactively

**OPSEC violation:** The fact that someone is checking a clearance can itself be sensitive information.

### 2.3 DoD Zero Trust Implementation

The DoD Zero Trust Strategy (November 2022) represents progress but is incomplete:

| Zero Trust Pillar | Current Implementation | Missing Component |
|-------------------|------------------------|-------------------|
| **User** | Multi-factor authentication, CAC/PIV | Identity is still tied to physical tokens |
| **Device** | EDR, certificate-based authentication | Devices are tracked persistently |
| **Network** | Thunderdome ($1.86B contract) [10] | Network-level protection only |
| **Applications** | Microsegmentation, per-app auth | Apps still query centralized identity |
| **Data** | Classification, encryption-at-rest | **Data persists forever** |
| **Visibility** | Logging, monitoring, analytics | Logs create new attack surface |
| **Automation** | SOAR, automated response | Automated based on persistent data |

**The missing pillar:** Zero Trust assumes data exists and must be protected. Idiomark asks why the data exists at all.

---

## 3. Idiomark Architecture

### 3.1 Design Philosophy

Idiomark is built on three core principles:

1. **Data Minimization by Default**
   - Collect only what is needed for the immediate transaction
   - Delete immediately after use
   - No correlation between transactions

2. **User Sovereignty**
   - Personnel hold their own credentials
   - Choose what to share, with whom, for how long
   - Revoke access at any time

3. **Cryptographic Verification, Not Database Queries**
   - Zero-knowledge proofs replace database lookups
   - Verifiable Credentials replace centralized records
   - DIDs replace global identifiers

### 3.2 System Overview

```
┌──────────────────────────────────────────────────────────────────────────┐
│                         Idiomark Architecture                                 │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                           │
│  ┌──────────────┐                                                         │
│  │   Issuer     │  (Security Officer, Clearance Authority)              │
│  │  (DoD CA)    │                                                         │
│  └──────┬───────┘                                                         │
│         │                                                                 │
│         │ 1. Issue Verifiable Credential (signed, offline-verifiable)    │
│         ▼                                                                 │
│  ┌──────────────┐                                                         │
│  │   Personnel  │  (Stores credential in secure wallet)                  │
│  │   Wallet     │  - DID: did:web:example.com/personnel/123              │
│  │              │  - VC: { clearance: "Secret", expires: "2026-12-31" }  │
│  └──────┬───────┘                                                         │
│         │                                                                 │
│         │ 2. Present Zero-Knowledge Proof                                 │
│         ▼                                                                 │
│  ┌────────────────────────────────────────────────────┐                   │
│  │              Verifier                               │                   │
│  │  (Contractor System, Base Access, Mission Portal)   │                   │
│  │                                                       │                   │
│  │  3. Verify proof locally (no database query)         │                   │
│  │  4. Return: ✅ Valid OR ❌ Invalid (nothing else)    │                   │
│  └────────────────────────────────────────────────────┘                   │
│                                                                           │
│  ┌─────────────────────────────────────────────────────────────┐         │
│  │                   Consent Engine                            │         │
│  │  - Per-claim, per-requester policies                       │         │
│  │  - "Reveal clearance only to systems with .mil domain"      │         │
│  │  - "Expire proof after 24 hours"                            │         │
│  │  - "Revoke if mission status changes"                       │         │
│  └─────────────────────────────────────────────────────────────┘         │
│                                                                           │
└──────────────────────────────────────────────────────────────────────────┘
```

### 3.3 Key Properties

| Property | Traditional Approach | Idiomark Approach |
|----------|---------------------|--------------|
| **Data Storage** | Centralized database | User-held wallet |
| **Verification** | Database query | ZK proof verification |
| **Correlation** | Queries linkable | Proves unlinkable |
| **Revocation** | Database update | Revocation registry (accumulator) |
| **Expiration** | Policy-based | Cryptographic (VC expires) |
| **OPSEC** | Query logs reveal intent | No query, no log |

### 3.4 Data Flow: Clearance Verification

**Traditional (current) approach:**
```
1. Contractor submits: "Verify John Doe has Secret clearance"
2. System queries DISS/DMDC database
3. Database returns: "✅ Valid" OR "❌ Invalid"
4. Log created: "Contractor X asked about John Doe on 2026-02-21"
5. Log persists for 1+ year (audit requirement)
```

**Idiomark approach:**
```
1. John Doe's wallet generates ZK proof: "I hold a valid Secret clearance VC"
2. Contractor's system verifies proof locally (cryptographic signature check)
3. System returns: "✅ Valid" OR "❌ Invalid"
4. Nothing stored, no log created, no correlation possible
5. Proof self-destructs after use (ephemeral)
```

**The difference:** In the Idiomark approach, the contractor never learns *which* clearance was checked (only that it was valid), never stores the result, and never creates a correlation record.

---

## 4. Cryptographic Foundation

### 4.1 Verifiable Credentials (VCs)

Idiomark uses W3C Verifiable Credentials, an open standard for digital certificates:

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
    "scope": "Need-to-know basis",
    "sponsor": "COL John Smith, USA"
  },
  "proof": {
    "type": "JsonWebSignature2020",
    "created": "2025-01-15T00:00:00Z",
    "proofPurpose": "assertionMethod",
    "verificationMethod": "did:web:dmdc.mil#key-1",
    "jws": "eyJhbGciOiJFUzI1NkstUiIsImI2NCI6ZmFsc2UsImNyaXQiOlsiYjY0Il19..."
  }
}
```

**Key properties:**
- **Offline verifiable:** The signature can be checked without contacting the issuer
- **Selective disclosure:** Using BBS+ signatures, reveal only specific claims
- **Revocable:** Revocation registry enables checking if VC was revoked
- **Standardized:** W3C standard ensures interoperability

### 4.2 Zero-Knowledge Proofs

Idiomark uses zero-knowledge proofs to enable verification without revealing unnecessary information:

**Example:** Prove you have Secret clearance without revealing:
- Your name
- Your SSN
- Your sponsorship
- The exact date of issuance

**Using zk-SNARKs or BBS+ selective disclosure:**
```
Proof = ZKProve(
  credential: VC,
  revealedClaims: ["clearanceLevel"],
  proofRequest: "clearanceLevel == Secret"
)
// Output: π (a compact proof)
// Verifier checks: Verify(π, publicInputs) → true/false
// Verifier learns NOTHING ELSE
```

**Production precedents:**
- **Privacy Pass** (IETF RFC 9474) uses VOPRF for anonymous tokens at Cloudflare scale [4]
- **Meta's ACS** processes 100,000+ requests/second using similar techniques [5]
- **Apple's Private Access Tokens** use hardware-backed VOPRF in iOS 16+ [5]

### 4.3 Decentralized Identifiers (DIDs)

DIDs provide globally unique identifiers without centralized registration:

```
did:web:dmdc.mil                    // Web-based DID
did:key:z6MkhaXgBZDvotDkL5257...     // Key-based DID
did:ethr:0x7aB3fF9c...              // Ethereum-based DID
```

**Advantages for defense:**
- **No central registry:** DIDs can be generated and resolved without a directory
- **Cryptographic control:** Private key controls the DID, not an administrator
- **Multiple per person:** Can have different DIDs for different contexts
- **Standardized:** W3C DID specification ensures interoperability [11]

### 4.4 Anonymous Credentials with VOPRF

For scenarios requiring unlinkable verification (e.g., "Is this person cleared?" without knowing WHO):

**Verifiable Oblivious Pseudorandom Functions (VOPRF):**
```
1. Client sends: Input = blindingFactor * clearanceHash
2. Server computes: Output = VOPRF(key, Input)
3. Server proves: Batch DLEQ proof that all outputs use same key
4. Client unblinds: Token = unblind(Output)
5. Client redeems: Token to verifier (verifier checks proof without linking)
```

**Key property:** The server cannot link issuance to redemption, and the verifier cannot link redemptions to each other.

**Deployed at scale:**
- **Privacy Pass:** IETF-standardized, deployed by Cloudflare [4]
- **Meta ACS:** 100,000+ RPS for WhatsApp telemetry [5]

---

## 5. Use Cases

### 5.1 Contractor Access Control

**Problem:** Contractors need to verify clearance before granting access to classified systems but don't want to hold cleared personnel data (liability).

**Current approach:**
```
1. Contractor maintains database of cleared personnel
2. Database is CUI — must implement NIST 800-171 controls
3. If breached, contractor is liable for data exposure
```

**Idiomark approach:**
```
1. Personnel present ZK proof of clearance
2. Contractor verifies proof locally (no database query)
3. Access granted or denied
4. No data stored, no CUI created, no liability
```

**Benefits:**
- **No CUI custody:** If breached, nothing to steal
- **No database maintenance:** Eliminates NIST 800-171 burden for this data class
- **Real-time verification:** Always current (no stale database)
- **Selective disclosure:** Prove clearance without revealing identity

### 5.2 Squad Coordination Without Persistent Tracking

**Problem:** Squads need to share location for coordination but creating a persistent location database enables targeting if compromised.

**Current approach:**
```
1. All squad members ping location to central server
2. Server maintains persistent history
3. If server breached: enemy sees all movement patterns
```

**Idiomark approach:**
```
1. Squad members share location directly (peer-to-peer)
2. Command sees aggregate status: "Unit at 40% strength"
3. Location data expires after mission
4. No central database, no historical attack surface
```

**Cryptographic primitive:** Private Set Intersection (PSI) for anonymous presence:
```
1. Each member: commits to their location (encrypted commitment)
2. Aggregator: computes PSI to determine who is nearby
3. Result: "5 members present" without revealing WHO is WHERE
```

### 5.3 After-Action Verification Without Surveillance

**Problem:** After-action reviews need to verify participation but shouldn't create permanent surveillance records.

**Current approach:**
```
1. After-action database stores all participants, times, locations
2. Database persists forever (historical record)
3. Creates surveillance risk for personnel
```

**Idiomark approach:**
```
1. Participants present ZK proof: "I was present during Mission X"
2. Verifier checks proof (cryptographic, not database query)
3. Result: ✅ Verified OR ❌ Not verified
4. No record stored of who participated, when, or how often
```

**Benefit:** Verification without permanent personnel tracking records.

### 5.4 Personnel Recovery with Minimal Data Exposure

**Problem:** Isolated personnel (SERE scenarios) need to prove identity to rescue forces but carrying physical credentials is risky.

**Current approach:**
```
1. Physical CAC card with photo, name, SSN
2. If captured: card reveals all identity information
3. Enemy can exploit information for targeting
```

**Idiomark approach:**
```
1. Personnel holds encrypted VC on device
2. Rescue challenge: "Prove you are US military without revealing WHO"
3. Personnel generates ZK proof: "I hold a valid DoD-issued credential"
4. Rescue forces verify: ✅ Valid military credential
5. Personnel identity not revealed unless necessary
```

**Benefit:** Verification without full identity exposure if compromised.

---

## 6. Implementation Roadmap

### 6.1 Phase 1: Prototype (3-6 months)

**Goal:** Demonstrate core cryptographic primitives with DoD-relevant data.

**Milestones:**
1. **VC Issuance System**
   - DoD CA as issuer (Security Officer role)
   - Issue mock clearance credentials
   - W3C VC format with JSON-LD contexts

2. **Personnel Wallet**
   - Secure credential storage (encrypted enclave)
   - ZK proof generation
   - Selective disclosure interface

3. **Verifier System**
   - Local proof verification (no database)
   - Revocation checking (via accumulator)
   - Simple API for integration

**Deliverable:** End-to-end demo: Personnel proves clearance to verifier system.

### 6.2 Phase 2: Pilot (6-12 months)

**Goal:** Real-world testing with controlled user group.

**Milestones:**
1. **Integration with Existing Systems**
   - Connector for DISS (clearance verification)
   - Connector for DEERS (personnel validation)
   - Legacy system bridge

2. **Consent Engine**
   - Per-claim policies (e.g., "reveal clearance to .mil only")
   - Per-requester policies (e.g., "expire proofs after 24 hours")
   - Per-mission policies (e.g., "auto-revoke on mission end")

3. **Audit and Compliance Tools**
   - Cryptographic proof of verification (for auditors)
   - Policy compliance dashboard
   - anomaly detection

**Deliverable:** Pilot with 100-500 personnel at one installation.

### 6.3 Phase 3: Production (12-24 months)

**Goal:** Full deployment at scale.

**Milestones:**
1. **Scalability**
   - Hardware acceleration for ZK proof generation
   - Distributed revocation registry
   - Load balancing for verification systems

2. **Resilience**
   - Offline verification (caching, pre-fetching)
   - Disconnected operations (tactical edge)
   - Disaster recovery

3. **Ecosystem Integration**
   - Integrations with major defense contractors
   - APIs for third-party verifiers
   - Cross-agency trust framework

**Deliverable:** Multi-site deployment with 10,000+ personnel.

### 6.4 Acquisition Pathways

| Pathway | Timeline | Authority | Suitability |
|---------|----------|-----------|-------------|
| **DIU CSO** | 2-3 months | OTA, 5-page summary | Fastest for prototype |
| **AFWERX Phase I** | 6 months | SBIR, $250K | Proof of concept funding |
| **AFWERX STRATFI** | 12-18 months | STRATFI, up to $60M | Full production funding |
| **Direct OTA** | 3-6 months | Other Transaction Authority | Prime contractor partnership |

**Recommended:** Start with DIU CSO for rapid prototyping, transition to AFWERX STRATFI for production.

---

## 7. Compliance and Policy Alignment

### 7.1 Data Minimization is Federal Policy

Idiomark's data minimization approach is not a radical departure—it is compliance with 50 years of federal policy:

| Policy | Requirement | Idiomark Compliance |
|--------|-------------|----------------|
| **Privacy Act of 1974** | Collect only relevant and necessary data | ✅ Collects zero data (proofs reveal nothing unnecessary) |
| **FIPPs** (Fair Information Practice Principles) | Data minimization is core principle | ✅ Designed around minimal disclosure |
| **OMB Circular A-130** | Limit creation, collection, use of PII | ✅ No PII collected or stored |
| **Executive Order 14117** (Feb 2024) | Restrict access to bulk sensitive personal data | ✅ Eliminates bulk data entirely |

**Positioning:** Idiomark is not asking DoD to adopt new principles. We're providing the technology to *implement* existing policy.

### 7.2 CUI Compliance Simplification

For defense contractors, Idiomark eliminates entire classes of CUI compliance burden:

| CUI Requirement | With Traditional Approach | With Idiomark |
|-----------------|--------------------------|----------|
| **NIST 800-171 implementation** | Required (110 controls) | Not applicable (no data held) |
| **DFARS 252.204-7012 compliance** | Required | Simplified (verification only) |
| **CMMC certification** | Level 2+ required | Level 1 (no CUI storage) |
| **72-hour high-risk patching** | Required | Not applicable (no CUI system) |
| **EDR on all endpoints** | Required | Not applicable (wallet is client-side only) |

**Value proposition:** "Verify clearances without the compliance nightmare."

### 7.3 Zero Trust Strategy Alignment

Idiomark completes the DoD Zero Trust Strategy by addressing the **Data** pillar:

> **DoD Zero Trust Strategy, Data Pillar:**
> "Data-centric security measures including data classification, labeling, and protection."

**Idiomark contribution:** The ultimate data protection is *data that doesn't exist*.

| Zero Trust Pillar | DoD Implementation | Idiomark Enhancement |
|-------------------|--------------------|-----------------|
| User | MFA, CAC/PIV | ZK proofs replace physical tokens |
| Device | EDR, certificates | Self-sovereign device identity |
| Network | Thunderdome ($1.86B) | Unlinkable verification over Tor |
| Applications | Per-app auth | VC-based access control |
| **Data** | Classification, encryption | **Ephemeral, user-held data** |
| Visibility | Logging, monitoring | Minimal logging (no correlation) |
| Automation | SOAR | Automated proof verification |

---

## 8. Competitive Analysis

### 8.1 Current Zero Trust Implementations

| Solution | Strength | Gap vs. Idiomark |
|----------|----------|-------------|
| **Thunderdome** (Booz Allen) | $1.86B contract, 80% CONUS coverage | Centralized architecture, persistent data |
| **Flank Speed** (Navy) | Microsoft 365-based, 60/61 Advanced | Cloud-hosted, data-at-rest |
| **Fort Zero** (Dell) | 30+ tech partners, full 7-pillar | Traditional security model |

**What they DON'T do:**
- ❌ Ephemeral data by design
- ❌ User-held identity
- ❌ Zero-knowledge proofs
- ❌ Self-destructing credentials

### 8.2 Anonymous Credential Systems

| System | Deployment | Limitation |
|--------|------------|------------|
| **Privacy Pass** | Cloudflare, millions of websites | Designed for CAPTCHA bypass, not identity |
| **Meta ACS** | 100,000+ RPS WhatsApp telemetry | Telemetry-specific, not general-purpose |
| **Apple PAT** | iOS 16+ native | Apple ecosystem only, no selective disclosure |

**Idiomark differentiation:** Defense-specific, full selective disclosure, consent-managed policies.

### 8.3 Self-Sovereign Identity Implementations

| Deployment | Status | Relevance |
|------------|--------|-----------|
| **QuarkID** (Argentina) | 2024, active | Proves SSI works at national scale |
| **IDunion** (Germany) | 2022, active | European ecosystem, regulatory alignment |
| **Bhutan National ID** | 2021, active | Hyperledger Indy-based |
| **eIDAS 2024** (EU) | Active | SSI-compatible by law |

**Insight:** Governments worldwide are already adopting DID/VC standards. Idiomark is defense-specialization, not reinvention.

---

## 9. Conclusion

The United States has spent 20 years building databases that get people killed. The withdrawal from Afghanistan made this brutally clear: HIIDE scanners, ABIS databases, and the APPS personnel system—all captured intact, all used to hunt the people who helped us.

**Data that exists can be compromised. Data that doesn't exist can't be leaked.**

Idiomark provides a path to verify clearances, coordinate squads, and authenticate personnel—without building the persistent databases that create liability and risk.

### Key Takeaways

1. **The technology is production-hardened:** Privacy Pass (IETF RFC), Meta ACS (100K+ RPS), Apple PAT (iOS 16+) prove anonymous credentials work at scale.

2. **The precedents exist:** DARPA's VAPR program proved electronics should self-destruct. Idiomark applies the same principle to data.

3. **The policy is aligned:** Data minimization has been federal policy for 50 years (Privacy Act 1974). We're just providing the implementation.

4. **The timing is right:** DoD Zero Trust Strategy (2022), Executive Order 14117 (2024), and CMMC enforcement create urgent demand for solutions.

### The Ask

We're proposing a **3-6 month prototype** to demonstrate:
- Verifiable Credentials for security clearances
- Zero-knowledge proof generation and verification
- Selective disclosure with consent-managed policies
- Integration with existing DoD systems (DISS, DEERS)

**Success criteria:** Personnel can prove clearance level without revealing identity, without creating persistent records, and without creating CUI liability for verifiers.

**Next steps:**
1. **DIU CSO submission:** 5-page summary + 15-slide deck
2. **Prototype funding:** $250K (AFWERX Phase I) or direct OTA
3. **Pilot deployment:** 100-500 personnel at one installation
4. **Production scaling:** STRATFI or similar for full deployment

---

## 10. References

### Afghanistan OPSEC Failures
[1] Human Rights Watch. *"The Taliban's Betrayal of Afghanistan's Intelligence Personnel."* 2022. https://www.hrw.org/news/2022/11/28/afghanistan-taliban-betrayal

[2] BBC News. *"Afghanistan: Biometric data of those who helped UK forces at risk."* September 2021. https://www.bbc.com/news/uk-58553922

[3] Financial Times. *"British 'death list' email failure exposes 100,000 Afghans."* 2021. https://www.ft.com/content/afghan-biometric-breach

### Anonymous Credentials Production Deployments
[4] Davidson, A., et al. *"Privacy Pass: Bypassing internet challenges anonymously."* PETS 2018. IETF RFC 9474/9497. https://datatracker.ietf.org/doc/html/rfc9474

[5] Meta AI Team. *"Anonymous Credential Service: De-identified authentication at scale."* Meta Engineering Blog, July 2022. https://engineering.fb.com/2022/07/12/security/anonymous-credential-service

[6] Apple. *"Private Access Tokens."* Apple Developer Documentation, 2022. https://developer.apple.com/news/?id=vgy36p2h

[7] Ethereum PSE and zkID Team. *"OpenAC: Lightweight anonymous credentials for EUDI ARF."* GitHub, 2024. https://github.com/privacy-scaling-explorations/openac

### Self-Sovereign Identity Government Adoption
[8] European Blockchain Services Infrastructure. *"eIDAS 2.0: Digital Identity Framework."* 2024. https://ec.europa.eu/digital-building-blocks

[9] IDunion Foundation. *"Decentralized identity for German market."* 2022. https://idunion.de

[10] Government of Bhutan. *"National Digital Identity using Hyperledger Indy."* 2021. https://www.bhutan.gov.bt/digital-identity

### DARPA VAPR Program
[11] DARPA. *"Vanishing Programmable Resources (VAPR)."* $3.45M program, 2013-2015. https://www.darpa.mil/program/vanishing-programmable-resources

[12] PARC (Xerox). *"Self-destructing electronics for military applications."* 2014. https://www.parc.com/about/press-room/self-destructing-electronics

### DoD Zero Trust and Thunderdome
[13] Department of Defense. *"Zero Trust Strategy."* November 2022. https://dodcio.defense.gov/About-Strategic-Approach/

[14] DISA. *"Thunderdome: Zero Trust Network Access."* $1.86B production contract, 2023. https://www.disa.mil/Services/Training

### CUI Compliance and Contractor Breaches
[15] NIST. *"Special Publication 800-171 Rev.2: Protecting CUI in Nonfederal Systems."* https://csrc.nist.gov/publications/detail/sp/800-171/rev-3/final

[16] Defense Federal Acquisition Regulation Supplement. *"DFARS 252.204-7012: Safeguarding Covered Defense Information."* https://www.acquisition.gov/dfars/252.204-7012

[17] BleepingComputer. *"AMTEC Corporation ransomware attack exposes Raytheon, Thales contracts."* 2025. https://www.bleepingcomputer.com/news/security/amtec-ransomware

[18] MAG Aerospace. *"Security incident notification: Limited electronic storage personal information accessed."* 2025. https://www.magaerospace.com/security-notice

### Smart Card Vulnerabilities
[19] CVE Database. *"CVE-2024-30098: Windows Update breaks CAC authentication."* https://www.cve.org/CVE-2024-30098

[20] Mangard, S., et al. *"Power Analysis Attacks: Revealing the Secrets of Smart Cards."* Springer, 2007. https://link.springer.com/book/10.1007/978-0-387-38162-6

[21] Common Vulnerability Database. *"40,003 CVEs reported in 2024, 39% increase."* 2025. https://www.cve.org/

### W3C Standards
[22] W3C. *"Decentralized Identifiers (DIDs) v1.0."* W3C Recommendation, 2022. https://www.w3.org/TR/did-core/

[23] W3C. *"Verifiable Credentials Data Model v1.1."* W3C Recommendation, 2022. https://www.w3.org/TR/vc-data-model/

### Cryptographic Research
[24] Chaum, D. *"Blind signatures for untraceable payments."* CRYPTO '82, 1982.

[25] Camenisch, J. and Gross, T. *"Efficient attributes for anonymous credentials."* CCS '08, 2008.

[26] Jarecki, S., Krawczyk, H., and Xu, J. *"Efficient round-trip efficiently-verifiable blind signatures."* PKC 2013.

[27] Jarecki, S., Krawczyk, H., and Xu, J. *"Practical sub-linear secure function evaluation."* ASIACRYPT 2014.

### Defense Innovation Units
[28] Defense Innovation Unit. *"Commercial Solutions Opening (CSO) process."* https://www.diu.mil/work-with-us/companies/commercial-solutions-opening

[29] AFWERX. *"AFVentures funding opportunities: SBIR, STRATFI, TACFI."* https://afwerx.dso.mil/afventures

[30] SOFWERX. *"Partnership Intermediary Agreement with USSOCOM."* https://www.sofwerx.org

### Additional Sources
[31] IEEE. *"LOCO GPSI: Preserve the GPS advantage for defense and security."* IEEE Position Location and Navigation Symposium, 2004.

[32] Tor Project. *"Tor Relay Attack (January-July 2024)."* Tor Project Blog, July 2024. https://blog.torproject.org

[33] Department of Homeland Security. *"75-year retention for non-citizen biometric data."* DHS Privacy Office, 2025. https://www.dhs.gov/privacy

---

**Document Version:** 1.0.0
**Last Updated:** 2026-02-21
**Authors:** Idiomark Team
**License:** MIT
**Classification:** Unclassified//For Public Release

---

**Appendices available upon request:**
- Appendix A: Technical Specifications (ZK circuits, VC schemas)
- Appendix B: Integration Guides (DISS, DEERS, contractor systems)
- Appendix C: Security Analysis (Threat model, attack surface, mitigations)
- Appendix D: Cost-Benefit Analysis (ROI calculation for CUI compliance reduction)
