# PCP Market Positioning Research Design

**Date:** 2026-02-12
**Status:** Design Approved
**Type:** Research Package (Public Whitepaper + Internal Reference)

---

## Executive Summary

**Goal:** Establish PCP as the authoritative protocol for AI personality portability

**Deliverables:**
1. **Public Whitepaper** (2,500 words) - Authority-first positioning for web publication
2. **Internal Reference Document** - Comparison matrix, infographics, and charts

**Target Audiences:**
- Researchers/Academics
- Enterprise CTOs/Technical Decision-Makers
- Developers/Builders
- Investors/VCs

**Brand Style:** Brutalist aesthetic matching Hall of Fame page
- Sharp borders, archive/aged paper styling
- Primary/accent color scheme
- Typewriter/mono-display fonts
- Museum/ archival presentation

---

## Deliverable 1: Public Whitepaper

### File: `docs/research/pcp-market-positioning.md`

### Structure (9 Sections, ~2,500 words)

#### Section 1: Hero & Positioning (150 words)

**Purpose:** Establish PCP's unique category immediately

**Content:**
- Headline: "PCP is the ONLY protocol for AI personality portability"
- Sub-headline: "Identity protocols ≠ Personality protocols"
- Thesis: The internet has standards for who you ARE (DID, VC), who you KNOW (social protocols), but no standard for HOW you COMMUNICATE (PCP)

**Visual:**
- Large typographic hero
- Brutalist border frame
- Primary/accent highlight on "ONLY" and "HOW you COMMUNICATE"

---

#### Section 2: The Problem (300 words)

**Purpose:** Establish the gap PCP fills

**Content:**
- **Generic AI Problem:** Current LLMs produce bland, robotic responses
- **User Expectation:** People want AI that sounds like them—consistent voice, tone, quirks
- **Cross-AI Fragmentation:** Personality locked in one AI system, not portable
- **The Missing Layer:** Identity protocols solve authentication, social protocols solve connections, but NO protocol solves communication style

**Visual:**
- 3-panel comparison:
  - Panel A: Generic AI response (gray, muted)
  - Panel B: What users expect (colored highlight)
  - Panel C: The gap (dotted outline)

---

#### Section 3: Identity ≠ Personality (400 words)

**Purpose:** Differentiate PCP from existing identity/social protocols

**Content:**
- **Side-by-side comparison:**

| Protocol Category | Solves | Example | Limitation |
|---|---|---|---|
| **Identity** (DID, VC) | Who you ARE | "I am verified as over 18" | Doesn't capture communication style |
| **Social Graph** (AT Protocol, ActivityPub, Farcaster) | Who you KNOW | "I follow @alice" | Doesn't capture personality |
| **PCP** | HOW you COMMUNICATE | "I write concisely, use em-dashes, care about accessibility" | Unique positioning |

- **Key insight:** These are complementary, not competitive
- **PCP could integrate with DID** for verified personality profiles

**Visual:**
- 3-column comparison table with brutalist borders
- Color-coded by category (identity=blue, social=green, PCP=primary)

---

#### Section 4: How PCP Works (250 words)

**Purpose:** Technical overview that builds credibility

**Content:**
- **Simple Flow:**
  1. Extract personality from platforms (GitHub, Twitter, Reddit, etc.)
  2. Store as portable .pcp.json file
  3. Apply to any AI system (Claude, GPT, local models)

- **V1 vs V2 Strategy:** Parallel development model
  - V1 Core (stable): voice, patterns, domains, values, knowledge
  - V2 Beta (experimental): Big Five traits, linguistic markers, cognitive patterns
  - Backward compatible, never break

- **Platform Adapters:** 43+ platforms, modular architecture
- **Cross-AI Compatibility:** Provider-agnostic (Anthropic, OpenAI, local, etc.)

**Visual:**
- Horizontal flow diagram with brutalist styling
- Cards for each component (Extractor → Storage → Consumer)

---

#### Section 5: Market Analysis (500 words)

**Purpose:** Show PCP's unique position with evidence

**Content:**
- **Comparison Matrix:** 11 protocols across 6 dimensions

| Protocol | Primary Purpose | Data Model | Ecosystem | Maturity | Marketplace | Target Use Case |
|---|---|---|---|---|---|---|
| **PCP** | AI Personality | JSON profiles | Open-source, 43+ adapters | Early-stage v1.0 | ❌ None | Cross-AI consistency |
| **DID** | Decentralized Identity | DID documents | W3C standard | Mature | N/A | Self-sovereign ID |
| **VC** | Verifiable Credentials | Signed claims | W3C standard | Mature | N/A | Digital credentials |
| **AT Protocol** | Federated Social | Repositories | Growing (Bluesky) | ❌ None | Portable social graph |
| **ActivityPub** | Federated Social | Activities | W3C standard | Mature (Fediverse) | N/A | Decentralized social |
| **Farcaster** | Decentralized Social | On-chain identity | Ethereum/Optimism | Growing | ❌ None | Web3 social network |
| **Nostr** | Censorship-resistant | Events/relays | Growing | ❌ None | Free communication |
| **Solid** | User Data Control | PODs | Niche (Inrupt) | ❌ None | Personal data stores |
| **Lens Protocol** | Owned Social Graph | Profile NFTs | Growing | ✅ Profile NFTs | Creator monetization |
| **OAuth/OIDC** | Auth Standard | Tokens | Industry standard | Mature | N/A | Application access |
| **Schema.org** | Semantic Data | Structured markup | W3C standard | Mature | N/A | SEO/linked data |

- **PCP's Unique Position:** ONLY protocol focused on AI personality
- **Current State:** Open-source, bounty-driven development, Pioneer Registry for contributors
- **The Missing Piece:** No marketplace for personality profiles (opportunity)

**Visual:**
- Large comparison table (above)
- Highlight box calling out "PCP = AI Personality ONLY"

---

#### Section 6: The Missing Piece (300 words)

**Purpose:** Show opportunity without being salesy

**Content:**
- **What PCP Has:**
  - ✅ Protocol specification
  - ✅ Core library (`@idiomark/core`)
  - ✅ CLI tool (`@idiomark/cli`)
  - ✅ 43+ platform adapters
  - ✅ Bounty system ($25-$100 per adapter)
  - ✅ Pioneer Registry (Hall of Fame)
  - ✅ Web interface for extraction

- **What PCP Lacks:**
  - ❌ Marketplace for personality profiles
  - ❌ Way to monetize your personality
  - ❌ Personality NFTs (like Lens Protocol has for profiles)
  - ❌ Discovery platform for finding personalities

- **The Opportunity:**
  - Creator economy for AI personalities
  - "Character.AI for real people's personalities"
  - Lens Protocol shows NFT marketplace works for social profiles
  - PCP could have personality profile NFTs

**Visual:**
- Checklist format (has vs. lacks)
- Opportunity gap diagram showing "protocol exists → marketplace missing"

---

#### Section 7: Use Cases by Audience (400 words)

**Purpose:** Speak to all 4 target audiences

**Content:**

**For Developers:**
- Build adapters, earn bounties ($25-$100 per platform)
- Get recognized in Pioneer Registry
- Contribute to open-source protocol
- Example: "Build the Discord adapter, earn $100, get Diamond badge"

**For Enterprises:**
- Custom AI brand voices
  - Consistent customer support AI across all agents
  - On-brand communication style
  - Reduce AI "hallucinations" by anchoring to brand guidelines
- Example: "Company's customer service AI uses company voice extracted from support tickets"

**For Creators:**
- Monetize your digital personality (future marketplace)
- Own and control your AI presence
- License your personality for use in AI systems
- Example: "YouTuber sells their personality .pcp file for fans to use in AI chat"

**For Researchers:**
- Study personality patterns at scale
- Longitudinal personality data over time
- Cross-cultural personality analysis
- Example: "Researcher studies how GitHub personality differs from Twitter personality"

**Visual:**
- 4-quadrant use case matrix
- Each quadrant shows specific audience with 2-3 examples

---

#### Section 8: Technical Architecture (300 words)

**Purpose:** Credibility with technical depth

**Content:**
- **Monorepo Structure:**
  - Core as hub (`@idiomark/core`)
  - Adapters as leaves (no interdependencies)
  - Separate packages: CLI, inference, storage, sync, projectors

- **Type Safety:**
  - Zod schemas (runtime validation)
  - TypeScript types (compile-time checking)
  - Type guards (runtime narrowing)
  - Validation pipeline: Input → Zod Parse → Type Guard → Use

- **Storage Layer:**
  - Multiple adapters: Filesystem, AWS S3, Cloudflare Workers KV
  - Event emission: created, updated, deleted
  - Health checks and retry logic

- **Inference Engine:**
  - LLM-agnostic (supports Anthropic, OpenAI, local models)
  - Personality prompt builder (injects voice, tone, values)
  - Response generation with applied personality

**Visual:**
- Architecture diagram matching [ARCHITECTURE.md](../ARCHITECTURE.md)
- Component boxes with brutalist borders

---

#### Section 9: Methodology & Appendix (200 words)

**Purpose:** Academic credibility

**Content:**
- **Research Sources:**
  - W3C specifications (DID, VC, ActivityPub)
  - Protocol documentation (AT Protocol, Farcaster, Nostr, Solid, Lens)
  - Academic papers (arXiv, ACM Digital Library)
  - Project files (ARCHITECTURE.md, README.md, bounties.yaml)

- **Comparison Methodology:**
  - 6 dimensions analyzed: Purpose, Data Model, Ecosystem, Maturity, Marketplace, Use Cases
  - 11 protocols compared
  - Evidence gathered from primary sources

- **Data Sources:**
  - PCP project files and documentation
  - Web research via Perplexity (with citations)
  - GitHub repositories and documentation

- **Citations:**
  - Full reference list with links
  - W3C specs
  - Academic papers
  - Protocol documentation

**Visual:**
- Clean citations list
- Brutalist section dividers
- Numbered references

---

## Deliverable 2: Internal Comparison Document

### File: `docs/internal/protocol-comparison-reference.md`

### Format: Notion-style Reference Document

**Styling:**
- Brutalist aesthetic (sharp borders, no rounded corners)
- Primary/accent color scheme
- Typewriter/mono-display fonts for labels
- Archive/aged paper backgrounds for sections
- Exportable to PDF and HTML

### Structure (5 Sections)

#### Section 1: Quick Reference Summary (1 page)

**Content:**
- Executive summary: PCP = ONLY AI personality protocol
- One-liner for each of 11 protocols
- Key differentiator at a glance
- "Why this matters" bullet (3 points)

**Visual:**
- Compact table format
- Color-coded categories
- Badge indicators (Diamond, Gold, Silver)

---

#### Section 2: Protocol Comparison Matrix (detailed)

**Content:**
- Expanded version of whitepaper table
- Additional columns:
  - Governance model
  - Revenue model
  - Key competitors
  - Integration complexity
  - Data portability score (1-5)

**Visual:**
- Sortable table format
- Heat map styling (high scores = darker backgrounds)
- Brutalist borders

---

#### Section 3: Architecture Diagrams

**Content:**
- PCP architecture (from ARCHITECTURE.md)
- DID/VC architecture
- AT Protocol architecture
- ActivityPub architecture
- Side-by-side component comparison

**Visual:**
- SVG diagrams with brutalist styling
- Color-coded components
- Sharp corners, thick borders

---

#### Section 4: Ecosystem Maturity Assessment

**Content:**
- Maturity scoring for each protocol:
  - Specification quality
  - Implementation adoption
  - Developer tooling
  - Community size
  - Enterprise usage
  - Standardization status

**Visual:**
- Spider/radar chart
- 6 axes: Specification, Implementation, Tooling, Community, Enterprise, Standards
- PCP shows unique shape (high on specification, growing on others)

---

#### Section 5: Integration Opportunities

**Content:**
- PCP + DID integration (verified personalities)
- PCP + VC integration (endorsed personality traits)
- PCP + AT Protocol (personality-annotated social posts)
- PCP + Lens Protocol (personality NFTs)
- PCP + Solid (personality data in PODs)

**Visual:**
- Integration flow diagrams
- Venn diagram showing complementarity
- Opportunity sizing (market overlap estimates)

---

## Visual Specifications (Charts & Infographics)

### Chart 1: Protocol Positioning Map

**Type:** 2x2 Positioning Matrix

**Dimensions:**
- X-axis: Decentralization (Centralized → Federated → Decentralized)
- Y-axis: Primary Purpose (Identity → Social → Communication)

**Protocols mapped:**
- PCP: (Centralized, Communication) - unique quadrant
- DID/VC: (Decentralized, Identity)
- AT Protocol/ActivityPub/Farcaster: (Federated, Social)
- Nostr: (Decentralized, Social)
- OAuth/OIDC: (Centralized, Authorization)
- Schema.org: (Centralized, Semantic)

**Styling:**
- Brutalist borders (thick, sharp corners)
- Primary/accent colors for PCP
- Gray/muted for other protocols
- Grid background
- Export to SVG for web embedding

**File:** `docs/internal/charts/positioning-map.svg`

---

### Chart 2: Ecosystem Maturity Radar

**Type:** Spider/Radar Chart

**Axes (6):**
1. Specification Quality
2. Implementation Adoption
3. Developer Tooling
4. Community Size
5. Enterprise Usage
6. Standardization Status

**Protocol scores (0-100):**

| Protocol | Spec | Implementation | Tooling | Community | Enterprise | Standards | Total |
|---|---|---|---|---|---|---|---|
| **PCP** | 85 | 40 | 70 | 50 | 20 | 60 | Early-stage |
| **DID** | 95 | 85 | 80 | 80 | 70 | 100 | Mature |
| **VC** | 95 | 80 | 75 | 75 | 70 | 100 | Mature |
| **AT Protocol** | 80 | 60 | 65 | 60 | 30 | 70 | Growing |
| **ActivityPub** | 90 | 80 | 70 | 85 | 50 | 100 | Mature |
| **Farcaster** | 75 | 55 | 60 | 65 | 40 | 60 | Growing |
| **Nostr** | 70 | 65 | 60 | 70 | 20 | 70 | Growing |
| **Solid** | 85 | 40 | 50 | 40 | 20 | 80 | Niche |
| **Lens Protocol** | 80 | 60 | 65 | 70 | 30 | 60 | Growing |
| **OAuth/OIDC** | 95 | 95 | 90 | 95 | 90 | 100 | Industry Standard |
| **Schema.org** | 95 | 90 | 95 | 95 | 85 | 100 | W3C Standard |

**Styling:**
- Semi-transparent filled areas (opacity 0.2)
- Thick brutalist lines for axes
- Primary color for PCP, accent for highlights
- Sharp corners (no curves)
- Export to SVG

**File:** `docs/internal/charts/ecosystem-radar.svg`

---

### Chart 3: Use Case Coverage

**Type:** Venn Diagram

**Circles (3):**
1. **Identity Protocols** (DID, VC, OAuth/OIDC)
   - Who you ARE, verification, authorization
2. **Social Protocols** (AT Protocol, ActivityPub, Farcaster, Nostr, Lens, Solid)
   - Who you KNOW, social graphs, communication
3. **PCP** (AI Personality)
   - HOW you COMMUNICATE, voice, tone, patterns

**Overlaps shown:**
- PCP + Identity intersection (verified personalities)
- PCP + Social intersection (personality-annotated posts)
- All three overlap (comprehensive digital presence)

**Styling:**
- Semi-transparent circles (opacity 0.3)
- Different colors per category
- Brutalist borders on circles
- Labeled intersection areas with use cases
- Export to SVG

**File:** `docs/internal/charts/usecase-venn.svg`

---

### Infographic: Protocol Comparison Table

**Type:** Detailed Comparison Matrix (HTML/CSS)

**Content:**
- Full comparison from whitepaper
- Enhanced with:
  - Governance model icons
  - Badge/tier indicators (Diamond, Gold, Silver, Bronze)
  - Quick-filter buttons
  - Searchable

**Styling:**
- Brutalist theme
- `brutal-border` class (2px solid, sharp corners)
- `archive-border` class (thick, aged paper effect)
- `sharp-shadow` class (hard shadows, no blur)
- Color-coded by category (identity=blue, social=green, semantic=yellow, AI=primary)
- Responsive (mobile-friendly)
- Export to both HTML and PNG

**File:** `docs/internal/infographics/comparison-table.html`

---

## Implementation Tasks

### Task List

1. **Write Public Whitepaper**
   - [ ] Create `docs/research/pcp-market-positioning.md`
   - [ ] Write all 9 sections (~2,500 words)
   - [ ] Add executive summary
   - [ ] Include full citations
   - [ ] Format for web publication

2. **Create Internal Reference Document**
   - [ ] Create `docs/internal/protocol-comparison-reference.md`
   - [ ] Write 5 sections with detailed content
   - [ ] Format as Notion-style reference doc
   - [ ] Add internal navigation

3. **Generate Chart Graphics**
   - [ ] Create positioning map (2x2 matrix SVG)
   - [ ] Create ecosystem radar chart (spider chart SVG)
   - [ ] Create use case Venn diagram (SVG)
   - [ ] Create comparison table infographic (HTML/CSS)

4. **Review and Validate**
   - [ ] Proofread whitepaper for clarity
   - [ ] Verify all citations are accurate
   - [ ] Test internal doc rendering
   - [ ] Validate SVG exports display correctly

5. **Publish**
   - [ ] Commit whitepaper to repo
   - [ ] Add internal doc to internal resources
   - [ ] Deploy to website (if applicable)
   - [ ] Create GitHub issue tracking publication

---

## Success Criteria

**Whitepaper is complete when:**
- All 9 sections written
- Word count: 2,000-3,000 words
- Executive summary included
- All claims have citations
- Authority-first positioning achieved

**Internal Document is complete when:**
- All 5 sections written
- All 4 charts/infographics created
- SVG exports validated
- HTML infographic renders correctly
- Matches brutalist brand style

**Both deliverables complete when:**
- User reviews and approves final versions
- Files committed to appropriate directories
- Ready for publication/deployment

---

## Files to Create

```
docs/
├── research/
│   └── pcp-market-positioning.md          # Public whitepaper
└── internal/
    ├── protocol-comparison-reference.md    # Internal reference doc
    └── charts/
        ├── positioning-map.svg           # 2x2 positioning matrix
        ├── ecosystem-radar.svg           # Spider/radar chart
        ├── usecase-venn.svg             # Venn diagram
        └── infographics/
            └── comparison-table.html      # Detailed comparison matrix
```

---

*Design completed: 2026-02-12*
*Status: Ready for implementation*
