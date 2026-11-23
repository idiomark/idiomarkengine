# PCP Protocol — System Architecture Diagrams

> Three diagrams that together tell the complete story: what PCP builds on, how data moves through the system, and how it bridges Web2 with Web3.

---

## 🔴 The Viewpoint Shift

> **FROM:** PCP as a protocol for personality data portability
> **TO:** PCP as **infrastructure** — the human-IP address system with orchestration

The diagrams below represent a paradigm shift in how we think about PCP:

| Dimension | Old Viewpoint | New Viewpoint |
|-----------|---------------|---------------|
| **Position** | Application-layer feature | Protocol-layer infrastructure |
| **Analogy** | "Like a resume file format" | "Like DNS for people" |
| **Competition** | Personality prompt tools | Identity orchestration platforms (Okta, ForgeRock, Entra) |
| **Users** | End users sharing personality | AI systems, apps, services querying `pcp://` addresses |
| **Scale** | Thousands of users | Millions of users, billions of requests |
| **Architecture** | Client-server, point-to-point | Federated, distributed, CDN-backed |
| **Consent** | Manual share/don't share | Per-claim, per-requester policy engine |
| **Freshness** | Static, manual refresh | Event-driven, auto-refresh on staleness |
| **Business Model** | Consumer app product | Infrastructure + proprietary services |

### The Infrastructure Mindset

When you look at the diagrams below, see them not as data pipelines but as **internet-grade infrastructure**:

- **Adapters** → Like internet peering points (where data enters the system)
- **Kernel** → Like a core router (processing, validation, transformation)
- **Orchestrator** → Like DNS + CDN (resolution, caching, policy enforcement)
- **Storage** → Like distributed storage (S3, IPFS, edge nodes)
- **DID/Blockchain** → Like the routing table + anchor chain (provenance, immutability)

This is the architecture of a **protocol**, not a product.

---

---

## 1️⃣ Full System Architecture

```mermaid
graph TB

    %% ─── WEB 2 DATA SOURCES ───────────────────────────────────────────────
    subgraph WEB2["☁️  Web 2.0 — Platform Data Sources"]
        direction LR
        TW["🐦 Twitter / X"]
        GH["🐙 GitHub"]
        LI["💼 LinkedIn"]
        RD["👾 Reddit"]
        SP["🎵 Spotify"]
        YT["▶️  YouTube"]
        DC["💬 Discord"]
        ST["🎮 Steam"]
        AH["🍎 Apple Health"]
        MORE["＋ 51 more platforms"]
    end

    %% ─── EXTRACTION PIPELINE ──────────────────────────────────────────────
    subgraph ADAPTERS["🔌  Extraction Pipeline — 59 Adapters"]
        direction LR
        AOAUTH["OAuth2 Adapter"]
        AAPI["  REST / GraphQL Adapter"]
        AGDPR["GDPR Download Adapter"]
        ASCR["Scraper Adapter"]
        NORM["⚙️  Normalizer / Mapper"]
    end

    %% ─── PCP KERNEL ───────────────────────────────────────────────────────
    subgraph KERNEL["⚙️  PCP Kernel"]
        direction TB
        EXT["Extractor\nOrchestrates adapters"]
        ANA["Analyzer\nNLP · LIWC · Big Five · Code AST"]
        GEN["Generator\nBuilds PEP sections"]
        VAL["Validator\nSchema v1 + v2 + JSON Schema"]
        PCPF["📦  .pcp File\nSigned · Versioned · Portable"]
    end

    %% ─── PEP EXTENSIONS ──────────────────────────────────────────────────
    subgraph PEPS["🧩  PEP Extension System"]
        direction LR
        PEPP["PEP-P\nPersonality"]
        PEPD["PEP-D\nDeveloper"]
        PEPG["PEP-G\nGaming"]
        PEPH["PEP-H\nHealth"]
        PEPMORE["PEP-*\nAny domain"]
    end

    %% ─── CRYPTOGRAPHY ─────────────────────────────────────────────────────
    subgraph CRYPTO["🔐  Cryptography Layer"]
        direction LR
        SIG["Ed25519\nSignature"]
        ENC["AES-256\nEncryption"]
        PQC["Kyber / Dilithium\nPost-Quantum"]
        RATCH["Double Ratchet\nForward Secrecy"]
    end

    %% ─── INFRASTRUCTURE ───────────────────────────────────────────────────
    subgraph INFRA["🏗️  Infrastructure Layer"]
        direction LR
        STLOCAL["💾 Local\nFilesystem"]
        STS3["☁️  S3 / R2\nCloud Storage"]
        STIPFS["🔗 IPFS / Filecoin\nContent-Addressed"]
        SYNC["🔄  Sync Service"]
        VREG["📋 Version Registry"]
        IDMOD["🪪 Identity Module\npcp://entity/<id>"]
    end

    %% ─── ORCHESTRATION (HUMAN DNS) ────────────────────────────────────────
    subgraph ORCH["🌐  Orchestration Layer — Human DNS  ← Level 4 (future)"]
        direction TB
        RES["pcp:// Resolver\nRoute address → storage"]
        CONS["Consent Engine\nPer-claim allow / deny / expire"]
        FRESH["Freshness Monitor\nAuto-trigger re-extraction"]
        FED["Federation Manager\nMerge claims across orgs"]
        CONFL["Conflict Resolver\nArbitrate contradicting claims"]
        AUD["Audit Log\nImmutable access history"]
    end

    %% ─── CONSUMPTION LAYER ────────────────────────────────────────────────
    subgraph CONSUME["🤖  Consumption Layer"]
        direction LR
        CAPI["Consumption API\nREST · GraphQL"]
        SDK["@idiomark/sdk\nRead · Query · Inject"]
        PBLD["Prompt Builder\nInject personality into LLM"]
        LLM["LLM / AI System\nClaude · GPT · Gemini"]
        BEXT["Browser Extension\nConsumer wedge product"]
        AGENT["AI Agents\nAutonomous consumers"]
    end

    %% ─── WEB 3 TRUST LAYER ────────────────────────────────────────────────
    subgraph WEB3["⛓️  Web 3.0 — Decentralized Trust Layer"]
        direction LR
        DID["DID Registry\ndid:pcp:usr_…"]
        VC["Verifiable\nCredentials"]
        DCIPFS["IPFS / Arweave\nContent fingerprint"]
        SC["Smart Contracts\nConsent on-chain"]
        CHAIN["Blockchain Ledger\nAnchor · Revoke · Audit"]
    end

    %% ─── COMMERCIAL PRODUCTS ──────────────────────────────────────────────
    subgraph COMMERCIAL["💼  Commercial Products  (proprietary intelligence layer)"]
        direction LR
        CLOUD["PCP Cloud\nManaged hosting + sync"]
        FUN["PCP Fun\nViral personality product"]
        MKT["PCP Marketplace\nIdentity economy"]
        ENT["PCP Enterprise\nTeams · RBAC · Compliance"]
        CERTPROG["Certification Program"]
    end

    %% ═══════════════════════════════════════════════════════════════════════
    %% DATA FLOW EDGES
    %% ═══════════════════════════════════════════════════════════════════════

    %% Web2 → Adapters
    TW  --> AOAUTH
    GH  --> AAPI
    LI  --> AOAUTH
    RD  --> AGDPR
    SP  --> AAPI
    YT  --> AAPI
    DC  --> AAPI
    ST  --> ASCR
    AH  --> AGDPR
    MORE --> ASCR

    %% Adapters → Normalizer → Kernel
    AOAUTH --> NORM
    AAPI   --> NORM
    AGDPR  --> NORM
    ASCR   --> NORM
    NORM   --> EXT

    %% Kernel pipeline
    EXT --> ANA --> GEN --> VAL --> PCPF

    %% PEPs → Container
    PEPP    --> PCPF
    PEPD    --> PCPF
    PEPG    --> PCPF
    PEPH    --> PCPF
    PEPMORE --> PCPF

    %% Container → Crypto
    PCPF --> SIG --> ENC --> PQC

    %% Crypto → Storage
    PQC --> STLOCAL
    PQC --> STS3
    PQC --> STIPFS
    STLOCAL --> SYNC
    STS3    --> SYNC
    STIPFS  --> SYNC
    SYNC    --> VREG
    VREG    --> IDMOD

    %% Infrastructure → Orchestrator
    IDMOD --> RES
    STS3  --> RES
    STIPFS --> RES
    RES   --> CONS --> FRESH --> FED --> CONFL --> AUD

    %% Orchestrator → Consumption
    AUD  --> CAPI
    CAPI --> SDK
    CAPI --> PBLD
    SDK  --> BEXT
    SDK  --> AGENT
    PBLD --> LLM

    %% Web3 Integration
    PCPF  --> DID
    DID   --> VC
    STIPFS --> DCIPFS
    CONS  --> SC
    SC    --> CHAIN
    DID   --> CHAIN
    CHAIN -->|"resolve"| RES

    %% Commercial uses the Infrastructure + Orchestrator
    IDMOD --> CLOUD
    ORCH  --> ENT
    ORCH  --> MKT
    LLM   --> FUN
    CLOUD --> CERTPROG

    %% ═══════════════════════════════════════════════════════════════════════
    %% STYLES
    %% ═══════════════════════════════════════════════════════════════════════
    classDef web2      fill:#0d1b2a,stroke:#4fc3f7,color:#4fc3f7
    classDef adapter   fill:#16213e,stroke:#7c4dff,color:#c8b9ff
    classDef kernel    fill:#0f3460,stroke:#e94560,color:#ffffff
    classDef pep       fill:#1b4332,stroke:#52b788,color:#d8f3dc
    classDef crypto    fill:#1a1208,stroke:#ffd700,color:#ffd700
    classDef infra     fill:#1c1c3a,stroke:#ff9f43,color:#ffeaa7
    classDef orch      fill:#2d1040,stroke:#ff6b6b,color:#ff6b6b
    classDef consume   fill:#0d2137,stroke:#48cae4,color:#90e0ef
    classDef web3      fill:#2c2c54,stroke:#a29bfe,color:#dfe6e9
    classDef commercial fill:#1a1206,stroke:#fdcb6e,color:#fdcb6e

    class TW,GH,LI,RD,SP,YT,DC,ST,AH,MORE web2
    class AOAUTH,AAPI,AGDPR,ASCR,NORM adapter
    class EXT,ANA,GEN,VAL,PCPF kernel
    class PEPP,PEPD,PEPG,PEPH,PEPMORE pep
    class SIG,ENC,PQC,RATCH crypto
    class STLOCAL,STS3,STIPFS,SYNC,VREG,IDMOD infra
    class RES,CONS,FRESH,FED,CONFL,AUD orch
    class CAPI,SDK,PBLD,LLM,BEXT,AGENT consume
    class DID,VC,DCIPFS,SC,CHAIN web3
    class CLOUD,FUN,MKT,ENT,CERTPROG commercial
```

---

## 2️⃣ Data Flow — From Raw Platform Data to AI Context Injection

```mermaid
sequenceDiagram
    actor User as 👤 User
    participant EXT  as Extractor
    participant ADP  as 59 Adapters
    participant W2   as Web2 Platforms
    participant KNL  as PCP Kernel
    participant CRY  as Crypto Layer
    participant STR  as Storage
    participant DID  as Web3 DID Registry
    participant ORCH as pcp:// Orchestrator
    participant AI   as AI System

    Note over User,AI: ── PHASE 1: CREATE ──────────────────────────────────────────

    User  ->> EXT  : pcp extract ‑‑all
    EXT   ->> ADP  : Dispatch to OAuth2 / API / GDPR adapters
    ADP   ->> W2   : Authenticated requests (rate-limited, scoped)
    W2   -->> ADP  : Raw platform data
    ADP  -->> KNL  : Normalised + deduplicated content stream
    KNL   ->> KNL  : Analyse (NLP · LIWC · AST) → generate PEP sections
    KNL   ->> CRY  : Sign (Ed25519) → encrypt (AES-256) → post-quantum wrap
    CRY  -->> STR  : Write versioned .pcp bundle
    STR   ->> DID  : Anchor bundle fingerprint on-chain
    DID  -->> User : ✅  pcp://entity/usr_id  is live

    Note over User,AI: ── PHASE 2: SHARE / CONSENT ─────────────────────────────────

    User  ->> ORCH : Set consent policy\n(PEP-P: allow creative AI; deny HR tools)
    ORCH  ->> DID  : Register policy on-chain
    DID  -->> ORCH : Confirmed

    Note over User,AI: ── PHASE 3: CONSUME ─────────────────────────────────────────

    AI    ->> ORCH : GET pcp://entity/usr_id
    ORCH  ->> DID  : Resolve DID → storage location
    DID  -->> ORCH : s3://pcp-bucket/usr_id_v7.pcp
    ORCH  ->> STR  : Fetch signed bundle
    STR  -->> ORCH : Encrypted .pcp bundle
    ORCH  ->> ORCH : Verify signature · check freshness · apply consent policy
    ORCH -->> AI   : Filtered claim set (permitted sections only)
    AI    ->> AI   : Inject claims into context window
    AI   -->> User : Response that sounds like the user ✨

    Note over User,AI: ── PHASE 4: REFRESH (automatic) ─────────────────────────────

    ORCH  ->> STR  : Monitor claim age
    STR  -->> ORCH : PEP-D claims stale (> 60 days)
    ORCH  ->> EXT  : Trigger targeted re-extraction (GitHub only)
    EXT   ->> ADP  : GitHub adapter
    ADP   ->> W2   : Fetch new commits / PRs
    KNL   ->> CRY  : Re-sign updated bundle
    CRY  -->> STR  : Write v8 (previous version retained)
```

---

## 3️⃣ Web2 → PCP Bridge → Web3 — The Three Layers of the Internet

```mermaid
graph LR

    subgraph W2["☁️  Web 2.0\n(Platform-owned data)"]
        direction TB
        P1["Walled\nGardens"]
        P2["APIs with\nrate limits"]
        P3["No standard\nformat"]
        P4["Platform\ncontrols your data"]
    end

    subgraph PCP["🧬  PCP PROTOCOL\n(User-owned identity bridge)"]
        direction TB
        subgraph OPEN["Open Source (Protocol)"]
            AD["59 Adapters\nExtraction"]
            FMT[".pcp Format\nPortable container"]
            SDK2["Core SDK\nRead · Write · Validate"]
        end
        subgraph PROP["Proprietary (Intelligence)"]
            NLP["Personality Engine\nNLP · LIWC · Big Five"]
            PROMPTS["Prompt System\nContext injection"]
            PCPCLOUD["PCP Cloud\nManaged hosting"]
        end
        subgraph FUTURE["Future (Orchestration)"]
            ORES["pcp:// Resolver\nHuman DNS"]
            OCON["Consent Engine\nPer-claim policy"]
            OFED["Federation\nCross-org identity"]
        end
    end

    subgraph W3["⛓️  Web 3.0\n(Decentralised trust layer)"]
        direction TB
        D1["DID Registry\ndid:pcp:…"]
        D2["Verifiable\nCredentials"]
        D3["IPFS Storage\nContent-addressed"]
        D4["Smart Contracts\nConsent on-chain"]
        D5["User controls\ntheir data"]
    end

    subgraph AI["🤖  AI Era\n(Consumption layer)"]
        direction TB
        AI1["LLMs\nClaude · GPT · Gemini"]
        AI2["AI Agents\nAutonomous consumers"]
        AI3["Browser Extensions\nReal-time injection"]
        AI4["Enterprise Apps\nPersonalised at scale"]
    end

    %% Flow
    W2  -->|"Adapters pull\nWith user consent"| PCP
    PCP -->|"Anchors fingerprint\nDID on-chain"| W3
    W3  -->|"Resolves address\nVerifies provenance"| PCP
    PCP -->|"Filtered claims\nVia consent policy"| AI
    AI  -->|"Triggers refresh\nWhen claims stale"| PCP

    %% Key difference callouts
    W2  -.->|"❌ No portability\nYou don't own it"| PCP
    W3  -.->|"❌ No content\nEmpty addresses"| PCP
    PCP -.->|"✅ Combines both:\nPortable + Provable"| AI

    classDef w2box  fill:#1a0a0a,stroke:#e74c3c,color:#e74c3c
    classDef pcpbox fill:#0d1f3c,stroke:#3498db,color:#ffffff
    classDef w3box  fill:#0a1a0a,stroke:#2ecc71,color:#2ecc71
    classDef aibox  fill:#1a0d2e,stroke:#9b59b6,color:#9b59b6

    class W2,P1,P2,P3,P4 w2box
    class PCP,AD,FMT,SDK2,NLP,PROMPTS,PCPCLOUD,ORES,OCON,OFED pcpbox
    class W3,D1,D2,D3,D4,D5 w3box
    class AI,AI1,AI2,AI3,AI4 aibox
```

---

## 4️⃣ PCP Layer Model — Where We Are vs Where We're Going

```mermaid
graph TD
    L0["LEVEL 0 — THE PRIMITIVE\n'A signed, versioned, portable claim bundle about an entity'\n✅ Defined"]
    L1["LEVEL 1 — THE SPEC\nJSON Schema · PEP framework · Binary format · Versioning\n✅ Built"]
    L2["LEVEL 2 — THE BUILD TOOLS\n59 Adapters · Extractor · Analyzer · CLI\n✅ Built"]
    L3["LEVEL 3 — THE RUNTIME\nStorage · Sync · Encryption · Identity module\n✅ Built"]
    L4["LEVEL 4 — THE ORCHESTRATOR  ← The Kubernetes of identity\npcp:// Resolver · Consent Engine · Federation · Freshness\n🔵 Next — to be built"]
    L5["LEVEL 5 — THE MANAGED PLATFORM  ← The GKE of identity\nPCP Cloud · Enterprise · Marketplace · Certification\n🔵 Commercial product on top of L4"]

    L0 --> L1 --> L2 --> L3 --> L4 --> L5

    style L0 fill:#1b4332,stroke:#52b788,color:#d8f3dc
    style L1 fill:#1b4332,stroke:#52b788,color:#d8f3dc
    style L2 fill:#1b4332,stroke:#52b788,color:#d8f3dc
    style L3 fill:#1b4332,stroke:#52b788,color:#d8f3dc
    style L4 fill:#2d1040,stroke:#ff6b6b,color:#ff6b6b
    style L5 fill:#1a1206,stroke:#fdcb6e,color:#fdcb6e
```

---

## Legend

| Colour            | What it represents                       |
| ----------------- | ---------------------------------------- |
| 🔵 Blue           | Data extraction pipeline & adapters      |
| 🔴 Red / Dark red | PCP Kernel — core processing             |
| 🟢 Green          | PEP extension system                     |
| 🟡 Gold           | Cryptography & security                  |
| 🟠 Orange         | Infrastructure (storage, sync, identity) |
| 🔴 Bright red     | Orchestration (human DNS — Level 4)      |
| 💜 Purple         | Web3 trust layer (DID, VC, blockchain)   |
| ⚡ Cyan           | Consumption layer (AI systems, SDKs)     |
| 🟡 Amber          | Commercial proprietary products          |

---

_Prepared by Antigravity — senior partner engineer, PCP strategic reframe._
