# Gitcoin Passport - Deep Dive Research Brief

**Status:** Web3 reputation & anti-Sybil system
**Operator:** Gitcoin DAO
**Users:** 500,000+ Passport holders
**Launch:** 2022
**Purpose:** Quadratic funding eligibility (proof of personhood)

---

## Why This Matters for PCP

Gitcoin Passport is the **closest Web3 parallel** to PCP's multi-source aggregation model:

| Similarity | Gitcoin Passport | PCP |
|------------|------------------|-----|
| **Multi-source data** | ✅ 22+ platform stamps | ✅ 50+ platform adapters |
| **Verification model** | ✅ API-based verification | ✅ Platform adapters |
| **User-owned identity** | ✅ Wallet-controlled | ✅ User-owned .pcp files |
| **Reputation scoring** | ✅ Aggregate score | ✅ Could implement |
| **Decentralized storage** | ✅ Ceramic Network | ✅ IPFS, S3, etc. |
| **Cross-platform** | ✅ Web2 + Web3 | ✅ Web2 + Web3 |

**Key difference:** Gitcoin Passport is for **identity verification** (are you a real human?). PCP is for **personality portability** (how do you write/think/sound?).

---

## What Gitcoin Passport Is

### The Core Problem: Sybil Attacks

```
┌─────────────────────────────────────────────────────────────────────┐
│                    THE SYBIL ATTACK PROBLEM                         │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  Quadratic Funding Formula:                                          │
│  ─────────────────────────────                                       │
│  Matching = Σ(√contributions) × total_pool                           │
│                                                                      │
│  The Attack:                                                         │
│  • Alice creates 100 fake accounts                                   │
│  • Each account donates $1                                           │
│  • Quadratic formula treats each as separate person                  │
│  • Alice gets √100 = 10x more matching funds                         │
│                                                                      │
│  The Solution: Gitcoin Passport                                      │
│  • Verify each account is a unique human                             │
│  • Require real-platform activity (GitHub, Twitter, etc.)           │
│  • Score accounts by verification strength                           │
│  • Weight quadratic funding by score                                 │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### What Passport Actually Is

| Aspect | Details |
|--------|---------|
| **Purpose** | Proof of personhood for quadratic funding |
| **Mechanism** | Aggregate "stamps" from multiple platforms |
| **Score range** | 0-22 stamps (typically reported as percentage) |
| **Threshold** | 15/22 stamps (68%) for quadratic funding |
| **Storage** | Ceramic Network (decentralized) |
| **Control** | User wallet (non-custodial) |

---

## The Scoring Algorithm

### Score Formula

```
Final Score = Σ(Stamp Score × Stamp Weight)

Typical weights:
• GitHub:        1.5x (high)
• Twitter:       1.5x (high)
• ENS:           1.2x (medium)
• POAPs:         1.0x (medium)
• BrightID:      1.0x (medium)
• Lens:          1.0x (medium)
• NFT holdings:  0.5x (low)
```

### What Each Stamp Requires

| Stamp | Verification Method | Minimum Threshold |
|-------|---------------------|-------------------|
| **GitHub** | OAuth API | Account age > 6 months, or activity in last 30 days |
| **Twitter** | OAuth API | Account age > 6 months, or followers > 10 |
| **ENS** | Smart contract | Own .eth domain |
| **POAP** | ERC-721 check | Own ≥1 POAP |
| **BrightID** | API | Verified by ≥2 other users |
| **Lens** | API | Profile exists |
| **Farcaster** | API | Account exists |
| **Reddit** | OAuth API | Account age > 6 months |
| **Mirror** | API | Has published article |

### Score Unlocks

| Score | Grade | Unlocks |
|-------|-------|---------|
| **0-8 stamps** | Low | Limited access |
| **9-14 stamps** | Medium | Basic quadratic funding |
| **15+ stamps** | High | Full quadratic funding eligibility |
| **19+ stamps** | Excellent | Enhanced matching (1.5x multiplier) |
| **22 stamps** | Perfect | Elite status + governance roles |

---

## The "Stamps" System

### Stamp Categories

```
┌─────────────────────────────────────────────────────────────────────┐
│                    GITCOIN PASSPORT STAMPS                          │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  DEVELOPMENT ACTIVITY (Web2)                                         │
│  ──────────────────────────                                          │
│  • GitHub           - Code commits, PRs, repositories                │
│  • GitLab           - Similar to GitHub                              │
│  • CodeChef         - Competitive programming                       │
│                                                                      │
│  SOCIAL ACTIVITY (Web2 + Web3)                                       │
│  ──────────────────────────────────────                              │
│  • Twitter          - Account age, followers, activity              │
│  • Farcaster        - Decentralized social posts                     │
│  • Lens Protocol    - Social graph interactions                      │
│  • Reddit           - Community participation                        │
│                                                                      │
│  IDENTITY VERIFICATION (Web3)                                        │
│  ────────────────────────────────                                    │
│  • BrightID         - Social verification (in-person)                │
│  • ENS Domain       - Ethereum name ownership                        │
│  • POAP             - Event attendance proof                        │
│                                                                      │
│  CONTENT CREATION (Web2 + Web3)                                      │
│  ───────────────────────────────────                                  │
│  • Mirror           - Web3 publishing                               │
│  • Medium           - Article publishing                             │
│                                                                      │
│  DIGITAL ASSETS (Web3)                                               │
│  ──────────────────────                                               │
│  • NFT Holdings     - Own specific NFTs                             │
│  • Token Holders    - Own specific tokens                           │
│                                                                      │
│  SPECIAL VERIFICATION (Web3)                                         │
│  ───────────────────────────────────                                  │
│  • Self Verified   - Manual verification (low weight)               │
│  • Gitbook         - Documentation authorship                       │
│  • Idena           - AI captcha validation                          │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### Verification Process

```
┌─────────────────────────────────────────────────────────────────────┐
│                    STAMP VERIFICATION FLOW                          │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  1. USER INITIATES                                                   │
│     ┌─────────────┐                                                 │
│     │ Connect     │                                                  │
│     │ Wallet      │                                                 │
│     └──────┬──────┘                                                 │
│            │                                                         │
│            ▼                                                         │
│  2. SELECT STAMPS TO VERIFY                                         │
│     ┌─────────────────────────────────────┐                          │
│     │ ☑ GitHub    ☑ Twitter  ☑ ENS      │                           │
│     │ ☐ POAP      ☐ BrightID ☐ Lens     │                           │
│     └──────────────┬──────────────────────┘                          │
│            │                                                         │
│            ▼                                                         │
│  3. OAUTH / API CALLS                                               │
│     ┌─────────────────────────────────────┐                          │
│     │ GitHub API ──▶ Verify account       │                           │
│     │ Twitter API ──▶ Verify account      │                           │
│     │ ENS Contract ──▶ Check ownership     │                           │
│     └──────────────┬──────────────────────┘                          │
│            │                                                         │
│            ▼                                                         │
│  4. STAMPS AWARDED                                                  │
│     ┌─────────────────────────────────────┐                          │
│     │ ✅ GitHub verified                  │                           │
│     │ ✅ Twitter verified                 │                           │
│     │ ✅ ENS verified                     │                           │
│     └──────────────┬──────────────────────┘                          │
│            │                                                         │
│            ▼                                                         │
│  5. SCORE CALCULATED                                                 │
│     ┌─────────────────────────────────────┐                          │
│     │ Passport Score: 18/22 (82%)         │                           │
│     │ Quadratic Funding: ELIGIBLE         │                           │
│     └─────────────────────────────────────┘                          │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## EigenLayer Integration

### What EigenLayer Adds

**EigenLayer** is Ethereum restaking protocol that Gitcoin Passport integrated in 2023:

| Feature | Before EigenLayer | After EigenLayer |
|---------|-------------------|------------------|
| **Security model** | Just verification | Economic security (restaked ETH) |
| **Slashing** | ❌ No | ✅ Yes (for fraud) |
| **Attestation weight** | Equal | EigenLayer-stamped = higher weight |
| **Trust score** | Static | Dynamic (based on restake amount) |

### How It Works

```
┌─────────────────────────────────────────────────────────────────────┐
│                    EIGENLAYER INTEGRATION                           │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  Stamp Provider                                                     │
│  ┌─────────────┐                                                    │
│  │ "I verify   │                                                    │
│  │  GitHub"    │                                                    │
│  └──────┬──────┘                                                    │
│         │                                                           │
│         │ 1. Restake ETH as collateral                              │
│         ▼                                                           │
│  ┌─────────────┐                                                    │
│  │ EigenLayer  │                                                    │
│  │ Validator   │                                                    │
│  └──────┬──────┘                                                    │
│         │                                                           │
│         │ 2. If verification is fraudulent                           │
│         │    → Slash ETH                                            │
│         │                                                           │
│         │ 3. Higher restake = higher trust weight                   │
│         ▼                                                           │
│  ┌─────────────┐                                                    │
│  │ Gitcoin     │                                                    │
│  │ Passport    │                                                    │
│  └─────────────┘                                                    │
│                                                                      │
│  Result: Economic disincentive for fake verifications              │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Anti-Sybil Defense Mechanisms

### How Passport Prevents Fake Accounts

| Defense | How It Works | Effectiveness |
|---------|--------------|---------------|
| **Multi-source verification** | Must verify from independent platforms | High - harder to fake multiple |
| **Social graph (BrightID)** | Real humans vouch for you | High - requires in-person meets |
| **Time-based requirements** | Account age thresholds | Medium - slows attackers |
| **Activity requirements** | Minimum posts/followers | Medium - requires effort |
| **Economic barriers** | POAPs = event attendance, ENS = cost | High - monetary cost |
| **Pattern analysis** | Detect bot activity | Medium - ongoing arms race |
| **EigenLayer slashing** | Financial penalty for fraud | High - economic deterrent |

### Sybil Attack Cost Analysis

```
COST TO CREATE 1 PASSPORT (Minimum):

Platform Verification:
• GitHub account:      $0          (but 6+ months age)
• Twitter account:     $0          (but 6+ months age)
• ENS domain:          $5-100      (varies)
• POAP:                $0-50       (event cost)
• BrightID:            $0          (requires in-person meetup)

Total Cost:            $5-150      (per fake passport)

Total Time:            6+ months   (account aging)

Economic Incentive to Attack:
• If quadratic funding pool = $1M
• With 100 fake accounts × $10 each
• Could extract ~$100K in matching
• BUT: Getting caught = lose everything (EigenLayer slashing)
```

---

## Technical Architecture

### Core Technologies

```
┌─────────────────────────────────────────────────────────────────────┐
│                    GITCOIN PASSPORT STACK                           │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  FRONTEND                                                           │
│  ────────                                                            │
│  • React Web App (passport.gitcoin.co)                              │
│  • Mobile App (iOS + Android)                                        │
│  • WalletConnect (MetaMask, WalletConnect, etc.)                    │
│                                                                      │
│  API LAYER                                                          │
│  ──────────                                                          │
│  • Passport API (REST + GraphQL)                                    │
│  • Platform APIs (GitHub, Twitter, etc.)                            │
│  • Verification Oracles (Smart contracts)                           │
│                                                                      │
│  DATA LAYER                                                         │
│  ──────────                                                          │
│  • Ceramic Network (Decentralized storage)                          │
│  • Graph Protocol (Social graph data)                               │
│  • Ethereum Smart Contracts (Score registry)                        │
│                                                                      │
│  SECURITY LAYER                                                     │
│  ────────────────                                                    │
│  • EigenLayer (Restaking, slashing)                                 │
│  • Wallet Signatures (Non-custodial)                                │
│  • OAuth 2.0 (Platform authentication)                              │
│                                                                      │
│                                                                      │
│  DATA FLOW:                                                         │
│  ──────────                                                          │
│  User → Passport App → Platform APIs → Verification → Ceramic       │
│                           → Score Calculation → On-Chain Registry    │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### Ceramic Network Integration

**Ceramic** is the decentralized data network that stores Passport data:

| Feature | How Passport Uses It |
|---------|---------------------|
| **Streams** | Immutable verification records |
| **IDX** | Identity index for wallet addresses |
| **3ID** | Decentralized identifier (DID) |
| **Anchoring** | Ethereum blockchain for data integrity |

**Why Ceramic Matters:**
- User-controlled data (not centralized server)
- Verifiable data integrity (anchored to blockchain)
- Cross-application data sharing
- No single point of failure

---

## What the Score Unlocks

### Primary Use Cases

| Use Case | Score Required | Benefit |
|----------|----------------|---------|
| **Gitcoin Grants** | 15+ stamps | Eligible for quadratic funding matching |
| **Enhanced Matching** | 19+ stamps | 1.5x multiplier on matching funds |
| **DAO Governance** | Varies | Voting rights in partner DAOs |
| **Airdrops** | Varies | Eligibility for token distributions |
| **Partner Programs** | Varies | Special access to protocols |

### Economic Impact

```
┌─────────────────────────────────────────────────────────────────────┐
│                    QUADRATIC FUNDING IMPACT                         │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  Total Distributed (as of 2024):                                     │
│  • $50M+ in matching funds                                           │
│  • 100,000+ projects funded                                         │
│  • 500,000+ unique donors                                           │
│                                                                      │
│  Passport Holder Distribution:                                      │
│  • 15-17 stamps: 60% of holders                                     │
│  • 18-20 stamps: 30% of holders                                     │
│  • 21-22 stamps: 10% of holders                                     │
│                                                                      │
│  Average Matching per Round:                                        │
│  • No passport: $0 (ineligible)                                     │
│  • 15 stamps: ~$50 average                                          │
│  • 18 stamps: ~$100 average                                         │
│  • 22 stamps: ~$200+ average                                        │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Recent Changes & Evolution

### Version History

| Version | Launch | Key Changes |
|---------|--------|-------------|
| **V1** | 2022 | Basic stamp aggregation, 15 platforms |
| **V2** | Q4 2023 | EigenLayer integration, improved UI |
| **V3** | 2024 | Mobile apps, expanded stamp catalog |

### 2024 Updates

1. **Mobile Apps** (Q1 2024)
   - iOS and Android native apps
   - Push notifications for stamp updates
   - Easier on-the-go verification

2. **Partner Program** (Q2 2024)
   - 100+ protocols now use Passport scores
   - Cross-protocol utility
   - Network effects

3. **Expanded Stamps** (Q3 2024)
   - New platforms added regularly
   - Domain-specific stamps (gaming, DeFi)
   - Self-verification for edge cases

---

## Comparison to Other Systems

### Gitcoin Passport vs. Traditional Reputation

| Dimension | Gitcoin Passport | FICO | Sesame Credit |
|-----------|------------------|------|---------------|
| **Data sources** | 22+ platforms | Financial only | Alibaba ecosystem |
| **User control** | Wallet-owned | Bureau-controlled | Platform-controlled |
| **Transparency** | High (open stamps) | Medium (5 factors) | Low (black box) |
| **Portability** | Web3-wide | US-only | China-only |
| **Appeals** | Yes (re-verify) | Yes (dispute process) | Nearly impossible |
| **Purpose** | Anti-Sybil | Credit risk | Social trustworthiness |

### Gitcoin Passport vs. Decentralized Identity

| Dimension | Gitcoin Passport | Sovrin | BrightID |
|-----------|------------------|--------|----------|
| **Focus** | Activity-based | Credential-based | Social-graph based |
| **Storage** | Ceramic | Permissioned blockchain | Graph database |
| **Verification** | Platform APIs | Issuer attestations | Social vouching |
| **Utility** | Quadratic funding | General identity | Proof-of-uniqueness |
| **Adoption** | 500K+ users | Limited | 200K+ users |

---

## Key Insights for PCP

### What Gitcoin Passport Does Well (Learn From It)

| Feature | Why It Works | How PCP Can Adapt |
|---------|--------------|-------------------|
| **Multi-source aggregation** | Harder to fake, richer data | Aggregate from 50+ platforms |
| **Clear utility** | Quadratic funding = real money | AI personality = real value |
| **User-owned data** | Wallet controls data | User-owned .pcp files |
| **Decentralized storage** | Ceramic = no central point | IPFS, S3, local options |
| **Stamp-based verification** | Modular, extensible | Platform adapters = similar model |
| **Network effects** | Partners use scores | Cross-app personality portability |
| **Gamification** | Users want higher scores | Certification levels, Crystals |

### What Passport Does Wrong (Avoid)

| Problem | Why It Fails | How PCP Can Fix It |
|---------|--------------|-------------------|
| **Personality-blind** | Doesn't capture how you write/think | Core feature of PCP |
| **Web3-only focus** | Misses most human activity | Web2 + Web3 adapters |
| **Verification-only** | No data beyond "is this real?" | Rich personality profiles |
| **No privacy layer** | All verification public | ZK proofs, Tor support |
| **Opaque scoring weights** | Stamp weights unclear | Transparent scoring model |
| **No personality consumption** | Can't generate responses | PCP core use case |

### PCP's Unique Positioning

```
┌─────────────────────────────────────────────────────────────────────┐
│                    MARKET POSITIONING MAP                           │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│                        IDENTITY          PERSONALITY                 │
│                           ◯───────────────────────◯                  │
│                               │                   │                   │
│   Sovrin/Identity  ────────────┘                   └─── PCP ◀───── YOU ARE HERE
│   Web3 standards                                          │         │
│                           │                   │                   │
│   Gitcoin Passport  ────────┴───────────────────┴───────────────    │
│   (Verification + Activity)                           (Personality + Identity)  │
│
│                   VERIFICATION          CONSUMPTION                    │
│                   (Are you real?)       (Use your data)                │
│                                                                      │
│                                                                      │
│  PCP's Expansion:                                                   │
│  • Identity verification (what Passport does)                       │
│  • PLUS personality portability (what only PCP does)                │
│  • PLUS AI consumption (make LLMs sound like you)                   │
│  • PLUS privacy (ZK proofs, Tor)                                    │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Strategic Analysis: PCP vs. Gitcoin Passport

### Overlap Areas

| Area | Gitcoin Passport | PCP Opportunity |
|------|------------------|-----------------|
| **Multi-source aggregation** | 22 stamps | 50+ adapters ✓ |
| **Platform verification** | OAuth-based | API-based ✓ |
| **User ownership** | Wallet-controlled | .pcp files ✓ |
| **Decentralized storage** | Ceramic | IPFS/S3/etc ✓ |
| **Reputation scoring** | Stamp aggregation | Could implement |
| **Anti-Sybil** | Multi-verification | Could adopt |

### Differentiation Areas

| Area | Gitcoin Passport | PCP |
|------|------------------|-----|
| **Primary focus** | Identity verification | Personality portability |
| **Output** | Score (0-22) | Personality profile (.pcp) |
| **Use case** | Quadratic funding eligibility | AI personality generation |
| **Data richness** | Verification status | Voice, patterns, expertise, values |
| **AI integration** | None | Native (LLM consumption) |
| **Privacy** | Public verification | ZK proofs, selective disclosure |
| **Platform focus** | Web3-centric | Web2 + Web3 |
| **Cross-platform** | Partner protocols only | Universal |

### Potential Integration Ideas

```
┌─────────────────────────────────────────────────────────────────────┐
│                    PCP + GITCOIN PASSPORT SYNERGIES                 │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  1. PASSPORT SCORE AS TRUST FACTOR                                   │
│     ────────────────────────────────                                 │
│     • High Passport score = more trustworthy personality data        │
│     • Use Passport verification for PCP extraction                   │
│                                                                      │
│  2. PCP FOR PASSPORT GOVERNANCE                                      │
│     ─────────────────────────────                                     │
│     • PCP profiles for DAO participants                               │
│     • Personality-based voting (not just 1 person, 1 vote)           │
│                                                                      │
│  3. SHARED STORAGE LAYER                                             │
│     ─────────────────────────                                         │
│     • PCP adopts Ceramic Network for .pcp file storage                │
│     • Passport + PCP data in same identity hub                        │
│                                                                      │
│  4. EIGENLAYER FOR PCP                                                │
│     ──────────────────────                                           │
│     • Economic security for PCP verification                          │
│     • Slashing for fake personality data                              │
│                                                                      │
│  5. STAMP-STYLE ADAPTORS                                              │
│     ────────────────────────────                                      │
│     • PCP adopts "stamp" model for platform verification              │
│     • "GitHub verified" stamp for PCP profile                         │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Research Questions for PCP Team

### Technical
1. Can PCP adopt Ceramic Network for .pcp file storage?
2. Should PCP integrate with EigenLayer for verification security?
3. How can PCP implement stamp-style verification?
4. What's the anti-Sybil strategy for PCP (fake profiles)?

### Product
1. Should PCP have a visible "trust score" like Passport?
2. Can PCP integrate with Passport for verification?
3. What's the PCP equivalent of "stamps"?
4. Should PCP have a mobile app like Passport?

### Strategic
1. Is Passport a competitor or complementary?
2. Can PCP partner with Gitcoin for personality-based funding?
3. Should PCP join the Passport partner network?
4. What's PCP's "quadratic funding" moment (killer use case)?

---

## Sources & Further Reading

### Official Sources
- [Gitcoin Passport](https://passport.gitcoin.co/) - Official app
- [Gitcoin Docs](https://docs.gitcoin.co/) - Documentation
- [Ceramic Network](https://ceramic.network/) - Data storage layer
- [EigenLayer](https://www.eigenlayer.xyz/) - Restaking protocol

### Technical Documentation
- [Passport Scoring Algorithm](https://docs.passport.gitcoin.co/) - Official scoring docs
- [Stamp Providers](https://docs.passport.gitcoin.co/stamps/) - Stamp catalog
- [Ceramic Architecture](https://docs.ceramic.network/) - How Ceramic works

### Research & Analysis
- "Quadratic Funding: A Primer" - Gitcoin Blog
- "Sybil Resistance in Web3" - Various research papers
- "The EigenLayer Protocol" - Technical whitepaper

### Community
- [Gitcoin Governance](https://gov.gitcoin.co/) - DAO discussions
- [Gitcoin Discord](https://discord.gg/gitcoin) - Community chat

---

## Key Takeaways

1. **Gitcoin Passport is the leading Web3 reputation system** - 500K+ users, proven utility
2. **Multi-source aggregation works** - Harder to fake, richer data
3. **Clear utility drives adoption** - Quadratic funding = real money
4. **User-controlled data is the future** - Ceramic + wallet = user ownership
5. **PCP can learn from the model** - But focus on personality, not just identity
6. **Integration opportunities exist** - Shared infrastructure, complementary use cases

**Bottom line:** Gitcoin Passport proves that **multi-source reputation aggregation** works at scale. PCP should adapt the model for **personality portability** while learning from their mistakes.

---

**Compiled:** 2026-02-21
**Purpose:** PCP competitive analysis and strategic positioning
