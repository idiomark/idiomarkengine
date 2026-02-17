# GoData - Data Donation Platform Design

**Date:** 2026-02-17
**Status:** Vision Document (Phase 3)
**Depends On:** PCP Protocol v1.0, PCP Cloud

---

## Executive Summary

**GoData** is a "GoFundMe for Data" - a platform where developers and businesses can request specific data types, and users can voluntarily donate their data to support products, research, or causes they believe in.

**Core Insight:** Data has value. Users currently give it away for free (to Google, Meta, etc.). GoData creates a legal, transparent way for users to donate data directly to builders they want to support.

**Strategic Position:** Layer 3 expansion, built on PCP Protocol and PCP Cloud infrastructure.

---

## The Problem

### Current State
```
User Data Flow Today:

User ──► Twitter ──► Advertisers
     ──► Google ──► Nabisco
     ──► GitHub ──► Microsoft
     ──► Reddit ──► Conde Nast

User gets: Free services
User's data value: $0 (captured by platforms)
```

### The Gap
- Users can't LEGALLY donate their data to projects they support
- Developers need data but have no ethical acquisition channel
- Data marketplaces exist (Ocean, Streamr) but are complex/crypto-heavy
- No simple "Kickstarter for Data" experience

---

## The Solution

### GoData Model

```
GoData Flow:

Developer posts campaign:
"I'm building a mental health app. I need personality + sleep data."
       │
       ▼
Users who believe in the mission donate their data:
"Here's my PCP profile + Oura sleep data."
       │
       ▼
Developer gets legal access to use data for their product:
"I can now build a better app with real user data."
```

### Key Differentiators

| GoData | Traditional Data Marketplaces |
|--------|------------------------------|
| Donation model (altruism) | Purchase model (transaction) |
| Simple UX (like GoFundMe) | Complex (tokens, wallets) |
| Legal clarity | Gray areas |
| Purpose-driven | Profit-driven |
| Starts with PCP data | Generic data |

---

## Core Model

### Campaign Types

**1. Project Campaign**
```
Developer: "Building X, need Y data"
Users: Donate data because they want X to exist
Reward: Early access, perks, or nothing (pure donation)
```

**2. Research Campaign**
```
Researcher: "Studying personality patterns in developers"
Users: Donate data to advance science
Reward: Access to aggregated findings
```

**3. Cause Campaign**
```
Organization: "Building mental health tools for veterans"
Users: Donate data to support the cause
Reward: Knowledge they helped
```

### Donor Motivations

| Motivation | Description | Implementation |
|------------|-------------|----------------|
| **Altruism** | Believe in the mission | Campaign storytelling |
| **Early Access** | Want the product first | Perk tiers |
| **Community** | Support the ecosystem | Badges, recognition |
| **Future Value** | Data marketplace credits | PCP Cloud integration |

### Data Types (PCP-First)

**Phase 1: PCP Data Only**
- Personality profiles
- Communication patterns
- Domain knowledge
- Values and preferences

**Phase 2: Extended PCP**
- PCPD (developer traits)
- PCPH (health personality)
- Behavioral patterns

**Phase 3: External Data**
- Health/wearable data (Oura, Whoop)
- Activity data (Strava, etc.)
- Financial patterns (aggregate only)

---

## User Experience

### For Data Recipients (Developers)

```
1. Create Campaign
   ┌─────────────────────────────────────┐
   │ Campaign Title:                     │
   │ "Building AI Therapist for Devs"    │
   │                                     │
   │ What data do you need?              │
   │ [x] PCP Personality Profile         │
   │ [ ] Health Data                     │
   │ [ ] Activity Data                   │
   │                                     │
   │ What will you use it for?           │
   │ "Building an AI that understands    │
   │  developer mental health patterns"  │
   │                                     │
   │ Goal: 1,000 personality profiles    │
   │ Timeline: 60 days                   │
   │                                     │
   │ [Create Campaign]                   │
   └─────────────────────────────────────┘

2. Receive Donations
   - Dashboard shows donor count
   - Access donated data via API
   - Export in standard formats

3. Build & Ship
   - Use data for training/improvement
   - Update donors on progress
   - Deliver perks if promised
```

### For Data Donors

```
1. Browse Campaigns
   ┌─────────────────────────────────────┐
   │ TRENDING CAMPAIGNS                   │
   │                                     │
   │ 🧠 AI Therapist for Devs            │
   │    Need: PCP profiles               │
   │    Progress: 234 / 1,000            │
   │    [Donate My Data]                 │
   │                                     │
   │ 📊 Developer Personality Study      │
   │    Need: PCP + PCPD profiles        │
   │    Progress: 89 / 500               │
   │    [Donate My Data]                 │
   │                                     │
   │ 🎮 Gaming Personality App           │
   │    Need: PCP + gaming data          │
   │    Progress: 567 / 2,000            │
   │    [Donate My Data]                 │
   └─────────────────────────────────────┘

2. Donate Data
   ┌─────────────────────────────────────┐
   │ You're donating:                     │
   │ • Your PCP Profile (v2.0.0)          │
   │ • 847 samples analyzed               │
   │ • Last updated: 2 days ago           │
   │                                     │
   │ The recipient can use this for:      │
   │ [x] Product development              │
   │ [x] AI training                      │
   │ [ ] Selling to third parties ❌      │
   │                                     │
   │ [Confirm Donation]                   │
   └─────────────────────────────────────┘

3. Track Impact
   - See campaigns you've supported
   - Get updates on product progress
   - Receive perks if offered
```

---

## Legal Framework

### Data Rights Model

```
┌─────────────────────────────────────────────────────────┐
│ DONOR RETAINS:                                          │
│ • Ownership of original data                            │
│ • Right to revoke donation                              │
│ • Right to see how data is used                         │
│ • Right to request deletion                             │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│ RECIPIENT RECEIVES:                                     │
│ • License to USE data (not own)                         │
│ • For stated purpose only                               │
│ • Time-limited or perpetual (campaign defines)          │
│ • Non-transferable (can't sell)                         │
└─────────────────────────────────────────────────────────┘
```

### Usage Terms (Configurable per Campaign)

```typescript
interface DataUsageTerms {
  // What can they do with it?
  allowed_uses: (
    | "product_development"
    | "ai_training"
    | "research"
    | "analytics"
  )[];

  // What CAN'T they do?
  prohibited_uses: (
    | "sell_to_third_parties"
    | "identify_individuals"
    | "use_after_campaign_ends"
  )[];

  // Time limits
  retention_period: "1_year" | "5_years" | "perpetual";

  // Revocation
  donor_can_revoke: boolean;
  revocation_notice_period_days: number;
}
```

---

## Revenue Model

### Option A: Transaction Fee (Recommended)
- Free to create campaigns
- 5-10% fee on "perk" purchases (if applicable)
- No fee on pure donations

### Option B: Subscription
- Campaign creators pay $29/month
- Unlimited campaigns
- Advanced analytics

### Option C: Enterprise
- Custom pricing for large-scale data needs
- Compliance, SLA, support

### Recommended Launch Model
```
Phase 1: Free (build supply/demand)
Phase 2: Transaction fees on perks
Phase 3: Enterprise tier
```

---

## Technical Architecture

### Dependencies

```
GoData
   │
   ├── PCP Cloud (required)
   │   ├── User authentication
   │   ├── PCP file storage
   │   ├── API access
   │   └── Data sync
   │
   └── PCP Protocol (required)
       ├── File format
       ├── Validation
       └── Adapters
```

### Core Components

```
┌─────────────────────────────────────────────────────────┐
│ GODATA PLATFORM                                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │
│  │  Campaign   │  │   Donation  │  │   Data      │     │
│  │  Engine     │  │   Flow      │  │   Access    │     │
│  └─────────────┘  └─────────────┘  └─────────────┘     │
│         │                │                │             │
│         └────────────────┼────────────────┘             │
│                          │                              │
│                   ┌──────▼──────┐                       │
│                   │ PCP Cloud   │                       │
│                   │ Integration │                       │
│                   └──────┬──────┘                       │
│                          │                              │
└──────────────────────────┼──────────────────────────────┘
                           │
                    ┌──────▼──────┐
                    │  PCP Cloud  │
                    │  (existing) │
                    └─────────────┘
```

### API Design

```typescript
// Create campaign
POST /api/campaigns
{
  title: string;
  description: string;
  data_types: ("pcp" | "pcpd" | "pcph")[];
  goal: number;
  timeline_days: number;
  usage_terms: DataUsageTerms;
  perks?: CampaignPerk[];
}

// Donate data to campaign
POST /api/campaigns/:id/donate
{
  pcp_file_id: string;  // Reference to PCP Cloud stored file
  consent: {
    agreed_to_terms: boolean;
    usage_terms_version: string;
  };
}

// Recipient accesses donated data
GET /api/campaigns/:id/data
Authorization: Bearer <recipient_token>
→ Returns array of donated PCP files (anonymized or not, based on consent)
```

---

## Integration with PCP Ecosystem

### PCP Cloud Integration

```
PCP Cloud Dashboard:
┌─────────────────────────────────────────────┐
│ Your Data                                    │
│                                             │
│ ┌─────────────┐  ┌─────────────────────┐   │
│ │ Your PCP    │  │ GoData Donations     │   │
│ │ Profile     │  │                     │   │
│ │             │  │ 🧠 AI Therapist      │   │
│ │ [View]      │  │    Donated: Feb 17   │   │
│ │ [Edit]      │  │                     │   │
│ │ [Export]    │  │ 📊 Dev Study         │   │
│ │             │  │    Donated: Feb 15   │   │
│ │ [Donate] ───┼──►│                     │   │
│ └─────────────┘  └─────────────────────┘   │
└─────────────────────────────────────────────┘
```

### User Flow

```
1. User creates PCP profile (via PCP Cloud or PCP-Fun)
2. User stores profile in PCP Cloud
3. User browses GoData campaigns
4. User clicks "Donate My Data"
5. GoData pulls profile from PCP Cloud (with consent)
6. Campaign creator accesses data via GoData API
```

---

## Phased Rollout

### Phase 1: MVP (3 months)
- Campaign creation (simple)
- PCP data donation only
- Basic donor dashboard
- No perks system
- Free

### Phase 2: Features (6 months)
- Perk tiers
- Extended data types (PCPD, PCPH)
- Campaign analytics
- Recipient dashboard
- Transaction fees

### Phase 3: Scale (12 months)
- External data types
- Enterprise tier
- API for programmatic donations
- Revocation system
- Compliance features

---

## Success Metrics

### Phase 1 Validation
- 50+ campaigns created
- 500+ donations made
- 10+ campaigns reach goal
- 5+ products ship using donated data

### Phase 2 Growth
- 500+ campaigns
- 5,000+ donations
- 50+ campaigns reach goal
- Revenue from perks/enterprise

### Phase 3 Scale
- 5,000+ campaigns
- 50,000+ donations
- Marketplace dynamics emerge
- Self-sustaining revenue

---

## Risks & Mitigations

### Risk: Low Campaign Quality
**Mitigation:** Curated homepage, approval process for featured campaigns

### Risk: Privacy Concerns
**Mitigation:** Clear consent flows, easy revocation, transparent usage tracking

### Risk: Data Misuse
**Mitigation:** Legal terms enforcement, audit trails, revocation capability

### Risk: Chicken/Egg Problem
**Mitigation:** Start with PCP community, seed with known developers

### Risk: Regulatory Issues
**Mitigation:** Start with non-sensitive data (PCP only), expand carefully

---

## Open Questions

1. **Anonymization:** Should donated data be anonymized by default?
2. **Revocation:** How does revocation work after data is used for AI training?
3. **Verification:** How do we verify campaign creators are legitimate?
4. **International:** GDPR/CCPA implications for global donors?

---

## Conclusion

GoData represents a **Phase 3 opportunity** for the PCP ecosystem:

1. **Phase 1:** Establish PCP Protocol (open source)
2. **Phase 2:** Launch PCP Cloud (commercial foundation)
3. **Phase 3:** Build GoData (platform expansion)

The vision is compelling: Give users a way to legally donate their data to projects they believe in. But success depends on establishing the foundational layers first.

**Recommendation:** Preserve this design. Revisit when PCP Cloud has 1,000+ paying users.

---

**Author:** PCP Protocol Team
**Date:** 2026-02-17
**Status:** Vision Document - Phase 3
