# PCP Gap Analysis: Blind Spots and Mitigation Strategies

**Internal Research Document** | February 2026

---

## Executive Summary

This document identifies critical blind spots in the PCP thesis—risks that may only become obvious in hindsight. Each gap includes: problem analysis, worst-case scenarios, and mitigation strategies.

---

## Gap 1: The Adoption Friction Gap

### Problem

PCP's four-layer privacy stack introduces significant latency:
- Tor cold start: 2.2s
- VOPRF issuance: 5ms
- ORAM query: 2.8ms
- Consent evaluation: 0.5ms
- **Total first-use: ~2.3s**

Most identity operations are **not** high-value:
- Logging into a news site
- Age verification for a bar
- Accessing a game demo
- Creating an account

Users will not wait 2+ seconds for routine tasks.

### Worst Case

PCP becomes a "premium privacy" solution used only for:
- High-net-worth individuals
- whistle-blowers
- Edge cases (activists, journalists)

Mass market adoption fails because users choose convenience over privacy.

### Data Points

- **Google research:** 500ms delay = 20% traffic drop
- **Amazon:** 100ms delay = 1% sales drop
- **Users abandon:** 3s load time = 40% bounce rate

PCP's 2.3s cold start is beyond acceptable thresholds for mass adoption.

### Mitigation Strategies

| Strategy | Description | Trade-off |
|----------|-------------|-----------|
| **Tiered privacy** | Offer "PCP Lite" (no Tor, no ORAM) for routine use | Reduced privacy for convenience |
| **Pre-warmed circuits** | Maintain persistent Tor circuits | Battery/bandwidth cost |
| **Caching layer** | CDN caching of frequently-accessed claims | Stale data, cache poisoning risk |
| **Progressive enhancement** | Fast path for low-risk claims, full stack for high-risk | Complexity in policy engine |
| **Local-first** | Client-side claim storage for frequently-used data | Device loss = identity loss |

### Recommended Action

**Ship PCP in tiers:**

| Tier | Latency | Privacy | Use Case |
|------|---------|---------|----------|
| **Lite** | <50ms | Basic (VOPRF + Consent) | Social login, content access |
| **Standard** | <500ms | Good (+ ORAM) | E-commerce, age verification |
| **Premium** | <2500ms | Complete (+ Tor) | Healthcare, financial, legal |

**Let users choose.** Don't assume everyone wants maximum privacy at any cost.

---

## Gap 2: The Regulatory Paradox

### Problem

PCP's core thesis: "Assume data can't be recalled. Design for it."

**Conflicting laws:**

| Jurisdiction | Law | Requirement |
|--------------|-----|-------------|
| **EU** | GDPR Article 17 | Right to erasure ("right to be forgotten") |
| **California** | CCPA | Right to deletion |
| **India** | DPDP Act 2023 | Right to erasure |
| **China** | PIPL | Personal data deletion upon withdrawal |

**The paradox:** PCP assumes data is permanent; regulators assume data is deletable.

### Worst Case

1. Company adopts PCP
2. User exercises "right to be forgotten"
3. Company says "we can't—data is federated, replicated, permanent"
4. Regulator fines company 4% of global revenue (GDPR penalty)
5. Companies stop adopting PCP due to regulatory risk

### Legal Analysis

**GDPR Article 17(1):** "The data subject shall have the right to obtain from the controller the erasure of personal data concerning him or her without undue delay"

**Key phrase:** "without undue delay"

**PCP's position:**
- You can revoke access (via consent engine)
- You can render old claims stale (via freshness monitoring)
- You **cannot** physically delete copies from all systems

**Is this sufficient compliance?** Unclear. No precedent.

### Mitigation Strategies

| Strategy | Description | Legal Risk |
|----------|-------------|------------|
| **Technical deletion** | Delete from all nodes you control | High (copies exist elsewhere) |
| **Revocation as deletion** | Revoke access, mark as deleted | Medium (regulators may reject) |
| **Legal assertion** | Petition regulators for technical reality | Unknown (novel legal theory) |
| **Selective storage** | Don't store data you can't delete | High (limits functionality) |
| **Expiry by default** | All claims have hard TTL, auto-expire | Low (compliant with "deletion") |

### Recommended Action

**Legal strategy document:**

1. **Take position:** "Revocation = functional deletion"
   - Revoked claims are cryptographically invalid
   - Stale claims are ignored by resolvers
   - From user perspective, data is "gone"

2. **Compliance toolkit:**
   - Auto-expiry on all claims (configurable TTL)
   - Deletion certificates (cryptographic proof of deletion from your nodes)
   - Regulatory dashboard showing what was "deleted"

3. **Engage regulators early:**
   - Pre-competitive talks with EU Data Protection Board
   - Seek guidance on "deletion in a federated system"
   - Shape the narrative before it becomes litigation

---

## Gap 3: The Platform Coercion Problem

### Problem

PCP assumes voluntary adoption. But platforms can **coerce** users:

- **Apple:** "Apps must use Sign in with Apple"
- **Google:** "Play Store requires Google Identity"
- **Meta:** "Facebook Login required for Oculus"

PCP cannot function if platforms block it.

### Worst Case

1. PCP launches to enthusiastic developer reception
2. Apple updates App Store Review Guidelines: "Apps must use Sign in with Apple for all identity operations"
3. Google Play follows: "Google Identity Services required"
4. PCP becomes irrelevant on mobile (where most users are)

### Historical Precedent

| Technology | Platform Response | Outcome |
|------------|-------------------|---------|
| **Web Payments** | Apple Pay / Google Pay required | Web Payments API marginalized on mobile |
| **In-App Purchases** | Apple App Store 30% tax | Web-based alternatives blocked |
| **Alternative Browsers** | iOS WebKit requirement | Chrome/Firefox are just skins on Safari |

**Pattern:** Platforms don't compete—they mandate.

### Mitigation Strategies

| Strategy | Description | Feasibility |
|----------|-------------|-------------|
| **Regulatory route** | Antitrust / Digital Markets Act compliance | High (DMA forces gatekeeper openness) |
| **Browser integration** | WebAuthn-style browser API | Medium (requires Chrome/Safari buy-in) |
| **Web-first strategy** | Bypass mobile app stores via PWA | Medium (PWAs have limitations) |
| **Platform partnership** | Convince Apple/Google to adopt | Low (why would they?) |
| **Direct consumer** | Consumer-facing app for identity management | Medium (still needs platform approval) |

### Recommended Action

**Two-track strategy:**

**Track A: Regulatory (long-term)**
- Monitor EU Digital Markets Act enforcement
- Position PCP as "interoperability solution" for DMA compliance
- Build relationships with antitrust regulators

**Track B: Web-first (near-term)**
- Launch PCP as web-only (PWA)
- Demonstrate value in browser
- Use web adoption as leverage for mobile

**Track C: The "Trojan Horse"**
- Build PCP into a must-have app (e.g., AI assistant)
- Users demand PCP support from platforms
- Platforms forced to adopt due to user pressure

---

## Gap 4: The Policy Complexity Trap

### Problem

Per-claim, per-requester policies are powerful but complex:

```
{
  "requesters": {
    "claude.ai": {
      "allowed": ["voice.formality", "voice.humor"],
      "denied": ["patterns.emoji_usage"],
      "ttl": 86400,
      "rate_limit": "100/day"
    }
  }
}
```

**Cognitive load:** Users will not understand this. They will click "Allow All" or "Deny All."

### Worst Case

1. User installs PCP, excited about privacy
2. First app asks for permission
3. User sees 15 toggles with technical labels
4. User clicks "Allow All" and never thinks about it again
5. PCP provides no privacy benefit over OAuth

### UX Research Data

- **Only 12% of users** customize default privacy settings
- **60% of users** accept all cookie banners without reading
- **Privacy fatigue:** Users stop caring after the 10th decision

PCP's policy model demands **continuous engagement**. Users won't do it.

### Mitigation Strategies

| Strategy | Description | Effectiveness |
|----------|-------------|--------------|
| **Smart defaults** | AI-powered policy recommendations | High (if recommendations are good) |
| **Template policies** | "Strict", "Balanced", "Permissive" presets | High (users can understand presets) |
| **Just-in-time prompts** | Ask when app actually tries to access | Medium (better, but still fatiguing) |
| **Policy marketplace** | Crowd-sourced policies for popular apps | High (social proof) |
| **Automated policies** | "Allow nothing for 30 days, then review" | Medium (safe, but breaks apps) |

### Recommended Action

**Three-layer policy model:**

```
Layer 1: Presets (user selects once)
├─ Strict (deny all, manual approval)
├─ Balanced (allow categories, deny specific)
└─ Permissive (allow all, audit mode)

Layer 2: Categories (user fine-tunes)
├─ Creative AI: ALLOW
├─ HR Tools: DENY
└─ Social Apps: ALLOW (public only)

Layer 3: Overrides (automatic + manual)
├─ Emergency override (health/safety)
├─ Time-bound grants (1-hour access)
└─ Usage-based limits (3 queries max)
```

**UX principle:** Don't show users the complexity unless they ask for it.

---

## Gap 5: The Business Model Vacuum

### Problem

"Infrastructure-grade protocol" is great positioning, but:

- **Who pays?**
- **Who operates the nodes?**
- **What's the revenue model?**

Infrastructure needs maintenance. Bandwidth, storage, computation—these cost money.

### Worst Case

1. PCP launches with grant funding
2. Adoption grows 10x
3. Infrastructure costs spike
4. Grant runs out
5. No revenue model → service degrades → users leave

### Comparable Infrastructure Business Models

| Infrastructure | Revenue Model | Who Pays |
|----------------|---------------|----------|
| **DNS** | Domain registration fees | Domain owners |
| **Cloudflare** | Free tier + paid enterprise | Enterprises |
| **Let's Encrypt** | Donations + corporate sponsors | Everyone (sponsored) |
| **Signal** | Donations + grants | Non-profit model |
| **Telegram** | ICO + founder funding | Unclear |

**Pattern:** "Free for users" requires "paid by someone else"

### Potential Models for PCP

| Model | Description | Pros | Cons |
|-------|-------------|------|------|
| **B2B SaaS** | Sell to companies for identity verification | Clear revenue, high willingness to pay | Undermines "user-owned" thesis |
| **B2G** | Government ID infrastructure contracts | Stable, large contracts | Regulatory capture, single point of failure |
| ** Freemium** | Free for users, paid for advanced features | Familiar model, clear upgrade path | May not cover infrastructure costs |
| **Protocol fees** | Small fee per PCP transaction | Scales with usage | Limits adoption, competing with "free" OAuth |
| **Data cooperative** | Users own network, share profits | Aligns incentives | Complex governance |
| **Foundation model** | Non-profit with corporate sponsors | Like Let's Encrypt | Constant fundraising |

### Recommended Action

**Hybrid model:**

| Segment | Model | Revenue |
|---------|-------|---------|
| **Individuals** | Free (sponsored by enterprises) | $0 |
| **Small businesses** | Freemium ($50/mo for advanced) | $50/mo |
| **Enterprises** | B2B SaaS ($5K-50K/yr) | $5K-50K/yr |
| **Governments** | B2G contracts ($500K+ multi-year) | $500K+ |

**Critical principle:** **Free for users, paid by entities that benefit.**

**Why this works:**
- Users get privacy (no cost barrier)
- Companies get verified identity (worth paying for)
- PCP gets sustainable revenue

**Implementation:**
- Companies pay for reliable, verified identity data
- Companies pay for liability protection (GDPR compliance)
- Companies pay for better UX (fewer false positives)

---

## Gap 6: The Mobile Reality Check

### Problem

PCP's architecture assumes desktop-class resources:

- **Tor** - Persistent connections, CPU-intensive crypto
- **ORAM** - Client-side stash, frequent round-trips
- **Continuous extraction** - Background processing

Mobile devices have:
- Battery constraints
- Data caps
- OS-level restrictions on background processes
- Network instability

### Worst Case

1. User installs PCP mobile app
2. Battery drains 15% per day (background Tor + ORAM)
3. Data usage spikes 500MB/month (ORAM round-trips)
4. User uninstalls after 3 days
5. App store reviews: "Killed my battery"

### Mobile Constraints

| Resource | Constraint | PCP Impact |
|----------|------------|------------|
| **Battery** | ~10% background budget | Tor + crypto exceed budget |
| **Data** | ~1GB/month average | ORAM could exceed this |
| **Memory** | ~50MB background limit | Position map + stash could exceed |
| **CPU** | Throttled after 2min high load | Batch VOPRF may trigger throttling |
| **Network** | Frequent disconnects | ORAM assumes persistent connection |

### Mitigation Strategies

| Strategy | Description | Trade-off |
|----------|-------------|-----------|
| **Cloud proxy** | Offload crypto/ORAM to cloud | Privacy reduced (cloud sees data) |
| **Adaptive quality** | Reduce privacy when battery low | Privacy becomes unreliable |
| **WiFi-only mode** | Only sync when on WiFi | Data becomes stale |
| **Push, don't poll** | Use push notifications for freshness | Complex infrastructure |
| **Mobile-optimized ORAM** | Smaller stash, larger buckets | Higher eviction rate |

### Recommended Action

**Mobile-first benchmarking:**

1. **Build mobile prototype**
2. **Measure actual impact:**
   - Battery drain per day
   - Data usage per day
   - Memory footprint
   - Latency on 4G/5G

3. **Set thresholds:**
   - Battery: <5% per day
   - Data: <100MB per month
   - Memory: <30MB background
   - Latency: <500ms p95

4. **If thresholds exceeded:** Redesign for mobile constraints

**Hard truth:** If PCP doesn't work well on mobile, PCP doesn't work.

---

## Gap 7: The Emergency Slippery Slope

### Problem

PCP thesis includes "emergency override" for health data:

> "Emergency flag in request triggers override. Only critical health data shared."

**The question:** Who decides what's an emergency?

### Worst Case

1. PCP launches with emergency override for health data
2. Law enforcement requests "emergency override" for criminal investigations
3. Schools request "emergency override" for student safety
4. Employers request "emergency override" for workplace safety
5. "Emergency" becomes "whenever we say so"

### Historical Pattern

Every emergency backdoor has expanded:

| System | Original Purpose | Current Use |
|--------|------------------|-------------|
| **USA PATRIOT Act** | Terrorism investigations | Drug cases, routine LE |
| **Carnivore (FBI)** | Foreign intelligence | Domestic crime |
| **Emergency alert systems** | Natural disasters | Amber Alerts, weather, marketing |

**Pattern creep:** "Emergency" expands to "convenient."

### Mitigation Strategies

| Strategy | Description | Effectiveness |
|----------|-------------|--------------|
| **Hard-coded definition** | "Emergency = life-threatening only" | High (but inflexible) |
| **Multi-party approval** | 3 of 5 must approve | Medium (collusion risk) |
| **Audit trail** | All emergencies logged, reviewed | High (after-the-fact) |
| **Time-limited** | Emergency access expires in 1 hour | High (limits abuse) |
| **User notification** | User notified immediately | High (deters abuse) |
| **Cryptographic proof** | Emergency must be signed by authority | Medium (key compromise risk) |

### Recommended Action

**Define emergency narrowly:**

```
Emergency Override Criteria:
1. Life-threatening medical emergency
2. Verified emergency services personnel
3. Time-limited: 1 hour, auto-revoke
4. Audit log: Immutable, user-accessible
5. Post-event review: Within 24 hours
6. No law enforcement exception (separate process)
```

**Principle:** Emergency = immediate threat to life. Nothing else.

---

## Gap 8: The Quantum Time Horizon

### Problem

PCP's security analysis: "P(de-anonymization) ≈ 2^(-342)"

This assumes **classical computing**.

**Quantum threat:**
- Shor's algorithm breaks ECC (including ristretto255)
- Grover's algorithm halves symmetric key security
- Timeline estimates: 10-30 years for cryptographically-relevant quantum computers

**PCP uses:**
- VOPRF based on ECC (ristretto255)
- AES-256 for encryption (Grover-resistant)
- SHA-256 for hashing (Grover-resistant)

**The vulnerable component:** VOPRF (ECC-based)

### Worst Case

1. PCP achieves mass adoption by 2030
2. Cryptographically-relevant quantum computer arrives in 2035
3. All historical PCP tokens are broken
4. All anonymously-issued credentials are linkable
5. PCP security guarantees evaporate overnight

### Post-Quantum Landscape

| Algorithm | PQ Alternative | Status |
|-----------|----------------|--------|
| **ECC (ristretto255)** | Crystal Kyber, Dilithium | NIST standardized (2024) |
| **RSA-2048** | Crystal Kyber | NIST standardized |
| **DH key exchange** | Kyber KEM | Standardized |

**Good news:** Post-quantum VOPRF exists (lattice-based).

**Bad news:** 10-100x slower, larger key sizes.

### Mitigation Strategies

| Strategy | Description | Timeline |
|----------|-------------|----------|
| **PQ migration plan** | Document migration path now | Immediate |
| **Hybrid mode** | Issue both classical and PQ tokens | Near-term |
| **Key size provisioning** | Store PQ-sized keys from day 1 | Immediate |
| **Crypto-agility** | Modular crypto, swap algorithms | Near-term |
| **Quantum monitoring** | Track quantum computing advances | Ongoing |

### Recommended Action

**Quantum roadmap:**

| Phase | Action | Timeline |
|-------|--------|----------|
| **Phase 1** | Document crypto dependencies, estimate migration effort | Q2 2026 |
| **Phase 2** | Implement hybrid VOPRF (classical + PQ) | Q4 2026 |
| **Phase 3** | Default to PQ tokens, keep classical for compatibility | 2027 |
| **Phase 4** | Deprecate classical tokens entirely | 2029 |
| **Phase 5** | Monitor quantum computing, adjust timeline | Ongoing |

**Principle:** Hope for the best, plan for the worst. Quantum computing is coming sooner than we think.

---

## Gap 9: The Interoperability Race to the Bottom

### Problem

PCP thesis: "Federated nodes with different policies"

**The incentive problem:**

- **Node A (Strict):** "Deny all HR tools, limit creative AI"
- **Node B (Permissive):** "Allow everything, no restrictions"

**Users choose:** Node B (fewer annoyances)

**Platforms choose:** Node B (easier integration)

**Result:** Node A withers, Node B proliferates. Privacy race to the bottom.

### Game Theory Analysis

| | Strict Node | Permissive Node |
|---|---|---|
| **User utility** | Low (annoying prompts) | High (just works) |
| **Platform utility** | Low (integration friction) | High (easy integration) |
| **Network effect** | Negative (users avoid) | Positive (users flock) |

**Equilibrium:** All nodes become permissive. Privacy protections evaporate.

### Worst Case

1. PCP launches with 10 nodes (varying policies)
2. "Relaxed PCP" node allows everything, no friction
3. Users flock to "Relaxed PCP" (it just works)
4. Platforms integrate with "Relaxed PCP" exclusively
5. Strict nodes abandoned
6. PCP becomes "OAuth with better marketing"

### Mitigation Strategies

| Strategy | Description | Effectiveness |
|----------|-------------|--------------|
| **Minimum policy floor** | All nodes must enforce baseline policies | High (if enforced) |
| **Policy scoring** | Users see "privacy score" for each node | Medium (users ignore scores) |
| **Node certification** | Independent audit of node policies | High (if trusted) |
| **Federated enforcement** | Nodes can police each other | Medium (cartel risk) |
| **User education** | Explain why strict nodes matter | Low (history: users don't care) |

### Recommended Action

**PCP Foundation governance:**

1. **Define "PCP Compliant":**
   - Minimum policy requirements
   - Audit process
   - Certification program

2. **Public scorecard:**
   - Each node gets transparency report
   - Privacy grade (A-F)
   - Publicly accessible

3. **Federated enforcement:**
   - Nodes can flag non-compliant nodes
   - Majority vote can de-certify
   - Anti-gerrymandering rules

**Hard truth:** Without governance, federation becomes a race to the bottom.

---

## Gap 10: The Verification Philosophy Question

### Problem

PCP thesis: "Fluid identity—continuous, evolving, revocable"

**The philosophical question:**

**Should** identity be fluid? Or are some aspects of identity **immutable**?

- **Birth date:** Can't change
- **Citizenship:** Legally fixed until naturalization
- **Criminal record:** Part of permanent record
- **Professional credentials:** Cannot be revoked retroactively

**The tension:** PCP assumes everything is negotiable. Some things aren't.

### Worst Case

1. User uses PCP to present "age: 25"
2. User later changes to "age: 21" (to access age-gated content)
3. System accepts both (fluid identity)
4. Age verification becomes meaningless
5. Platforms stop accepting PCP for regulated attributes

### Social Trust Dimensions

| Attribute | Mutability | Should Be Fluid? |
|-----------|------------|------------------|
| **Personality** | Changes over time | Yes (continuous extraction) |
| **Preferences** | Changes frequently | Yes |
| **Age** | Fixed | No (fraud risk) |
| **Citizenship** | Fixed until naturalization | No (legal requirement) |
| **Credentials** | Fixed (once issued) | No (integrity risk) |
| **Reputation** | Evolves | Maybe (context-dependent) |

**The problem:** PCP doesn't distinguish between "fluid attributes" and "fixed attributes."

### Mitigation Strategies

| Strategy | Description | Trade-off |
|----------|-------------|-----------|
| **Attribute classification** | Mark each attribute as fluid/fixed | Complex schema |
| **Anchored identity** | Core attributes signed by authority | Centralization |
| **Versioning with provenance** | All changes tracked, signed | Privacy reduction |
| **Separate PCP types** | PCP-Fluid (personality), PCP-Fixed (identity) | User confusion |
| **Attestation requirements** | Some attributes require 3rd party attestation | Loss of self-sovereignty |

### Recommended Action

**Dual-layer identity model:**

```
Layer 1: Anchored Identity (Fixed)
├─ Legal identity (birth, citizenship)
├─ Regulatory attributes (age, licenses)
├─ Professional credentials (degrees, certifications)
└─ Signed by authorities, non-revocable

Layer 2: Fluid Identity (Evolving)
├─ Personality traits
├─ Preferences and tastes
├─ Behavioral patterns
└─ Self-issued, continuously updated
```

**UX principle:** Users know which attributes are "set in stone" vs "evolving."

---

## Meta Gap: The Socio-Technical Blind Spot

### The Biggest Risk

PCP is a **technically perfect solution** to a **socio-technical problem**.

Identity is not just:
- ✗ Cryptography
- ✗ Protocol design
- ✗ System architecture

Identity is also:
- ✓ Law and regulation
- ✓ Social norms and trust
- ✓ Power dynamics
- ✓ Human behavior
- ✓ Historical context

### The Engineering Trap

**Engineers think:** "If we build the right protocol, people will adopt it."

**Reality:** "If we build the right protocol **and** navigate law, politics, norms, and power, people might adopt it."

### Disciplines Not Represented

| Discipline | Gap | Expertise Needed |
|------------|-----|------------------|
| **Law** | Regulatory compliance | Privacy lawyers, antitrust |
| **Sociology** | Social trust, norms | Academic sociologists |
| **Economics** | Incentive structures, business models | Economic designers |
| **UX Research** | User behavior, decision-making | UX researchers, psychologists |
| **Policy** | Government relations | Policy experts, lobbyists |
| **Ethics** | Philosophical foundations | Ethicists, philosophers |

### Recommended Action

**Advisory board composition:**

| Role | Background | Contribution |
|------|------------|--------------|
| **Privacy lawyer** | GDPR/CCPA expertise | Regulatory compliance |
| **Antitrust expert** | DMA, competition law | Platform strategy |
| **Sociologist** | Social trust, identity theory | Human dimensions |
| **Economist** | Mechanism design | Incentive structures |
| **Policy veteran** | Government relations | Regulatory engagement |
| **Ethicist** | Applied ethics | Philosophical grounding |

**Principle:** Don't build identity in a vacuum. Identity is inherently social and political.

---

## Summary: Priority Matrix

| Gap | Impact | Urgency | Action |
|-----|--------|---------|--------|
| **Adoption friction** | High | High | Ship tiered privacy (Lite/Standard/Premium) |
| **Regulatory paradox** | High | High | Engage regulators, legal strategy doc |
| **Platform coercion** | High | Medium | Web-first, regulatory track |
| **Policy complexity** | Medium | High | Smart defaults, presets |
| **Business model** | High | High | Hybrid B2B/B2G/freemium |
| **Mobile reality** | High | High | Mobile benchmarking, optimize |
| **Emergency scope creep** | Medium | Medium | Hard-coded definition, audit |
| **Quantum threat** | High | Low | Migration plan, hybrid mode |
| **Race to bottom** | Medium | Medium | Minimum floor, certification |
| **Fluid vs fixed** | Low | Medium | Dual-layer identity model |

---

## Conclusion

These gaps are not reasons to abandon PCP. They are **risk factors** to address.

**The difference between success and failure:**

- ❌ "We'll figure it out later"
- ✅ "We identified the risk, here's our mitigation"

**Next steps:**

1. **Prioritize** gaps by impact × urgency
2. **Assign** owners to each mitigation strategy
3. **Track** progress quarterly
4. **Review** assumptions as market evolves

**The goal:** Not to eliminate risk, but to make informed bets.

---

**Document Version:** 1.0
**Last Updated:** 2026-02-21
**Classification:** Internal - Research Team Only
