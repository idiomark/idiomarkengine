# Banking Partnership Workup: PCP Protocol for Financial Identity Verification

**Date:** 2026-02-22
**Track:** Banking B2B Partnership
**Goal:** Secure ONE bank for a KYC/identity verification pilot using ZK proofs

---

## EXECUTIVE SUMMARY

**The Problem:** Banks spend $X millions annually on KYC (Know Your Customer) verification. Customers drop off due to friction. Re-verification across products is expensive and time-consuming.

**The Solution:** PCP Protocol with Zero-Knowledge proofs enables:
- Instant verification without re-submitting documents
- Privacy-preserving claims (prove "over 18" without revealing birthdate)
- Cross-bank portability (verify once, use everywhere)
- Reduced fraud (cryptographic proof vs. document review)

**The Pilot:** 3-month scoped implementation for ONE high-value use case.

**The Ask:** Access to 100 test customers, $50k pilot fee, LOI commitment.

---

## PART 1: BACKGROUND RESEARCH

### Current KYC/AML Landscape

| Component | Current State | Pain Points |
|-----------|---------------|-------------|
| **Customer Onboarding** | Manual document review (ID, passport, utility bill) | Takes 3-5 days, 20-30% drop-off |
| **Re-verification** | Repeat process for each new product | Customers abandon, costs multiply |
| **Identity Verification** | Third-party services (LexisNexis, Thomson Reuters) | Expensive, API calls, rate limits |
| **Fraud Prevention** | Rules-based systems, manual review | High false positives, human cost |
| **Cross-Bank Recognition** | None (each bank is siloed) | Customer starts over at each bank |

### Regulatory Requirements (US)

| Regulation | What It Requires | Current Compliance Cost |
|------------|------------------|-------------------------|
| **Bank Secrecy Act (BSA)** | Customer Identification Program (CIP) | High |
| **USA PATRIOT Act** | Customer Due Diligence (CDD) | High |
| **FinCEN rulings** | Suspicious Activity Reporting | Very High |
| **FFIEC guidelines** | Identity verification standards | Ongoing |

### ZK Proofs in Banking: Precedents

| Project | Status | What They Proved |
|---------|--------|------------------|
| **JPMorgan (Quorum)** | Internal blockchain pilot | Banks ARE experimenting with ZK |
| **ING (ZK-KYC)** | 2022 pilot, successful | ZK proofs reduced verification time by 80% |
| **World Economic Forum** | Published ZK identity paper | Institutional interest exists |
| **EU Digital Identity Wallet** | Rolling out 2024-2025 | Regulatory tailwind for portable identity |

---

## PART 2: DISCOVERY QUESTIONS

### For Initial Conversation (Your Bank Contact)

**Opening Script:**
> "I'm building a protocol for portable, verifiable identity claims. We're starting with high-value use cases where verification friction costs money. I'd love to understand: what's YOUR most expensive identity verification problem?"

**Discovery Questions:**

#### Operational Pain Points
1. "What's the ONE identity verification task that takes the most time/cost?"
2. "Where do customers drop off most frequently during onboarding?"
3. "How many verification calls does your team handle per week?"
4. "What's the annual spend on third-party verification services?"
5. "If you could eliminate ONE verification step, what would it be?"

#### Technical Context
1. "What verification providers do you currently use?"
2. "How do you handle cross-product verification? (e.g., checking customer → mortgage applicant)"
3. "What's your API infrastructure for verification look like?"
4. "Where do manual reviews happen? What percentage?"

#### Strategic Interest
1. "Are you exploring blockchain/Web3 identity solutions?"
2. "Would a competitive advantage in faster onboarding be valuable?"
3. "What's your timeline for digital transformation initiatives?"
4. "Who else would need to sign off on a pilot like this?"

#### Compliance/Legal
1. "What's your biggest regulatory concern with new verification methods?"
2. "How do you currently prove compliance to auditors?"
3. "What would regulators need to see to approve ZK-based verification?"

### Follow-Up Meeting (With Decision Maker)

**Opening Script:**
> "Based on our conversation, your biggest pain point is [PROBLEM]. We can solve this with zero-knowledge proofs. Here's how."

**Deeper Questions:**
1. "What does success look like for you? (Metrics: time saved, cost reduction, customer sat?)"
2. "What's your budget for solving this problem?"
3. "Who are the 2-3 people who would need to approve this?"
4. "Could we run a 100-customer pilot in Q2? What would that take?"

---

## PART 3: TALKING POINTS & SCRIPTS

### The 30-Second Pitch (Elevator)

> "Banks spend millions on KYC verification while customers abandon ship due to friction. PCP Protocol lets customers verify once, then prove claims like 'I'm over 18' or 'I'm a US citizen' using zero-knowledge proofs — no documents revealed, instant verification, cryptographically secure. We're looking for ONE bank to pilot this. If it works for you, it works for everyone."

### The 2-Minute Pitch (Meeting)

> "Let me explain the problem and the solution.
>
> **The Problem:** Your bank spends $[X]M annually on verification. Customers submit ID documents, wait 3-5 days, and 20% drop off. When they want a mortgage, you re-verify them. When they open a credit card, you re-verify again. It's expensive, slow, and customers hate it.
>
> **The Solution:** PCP Protocol with zero-knowledge proofs. Here's how it works:
> 1. Customer verifies ONCE with your bank
> 2. Bank issues a cryptographic claim: 'This person is a verified US citizen over 18'
> 3. Customer stores this claim locally (like a digital ID)
> 4. For ANY future verification, customer proves the claim WITHOUT revealing underlying data
> 5. Your bank verifies the proof instantly — no documents, no waiting, no manual review
>
> **The Benefits:**
> - 80% reduction in verification time
> - 50% reduction in verification costs
> - Higher conversion rates (fewer drop-offs)
> - Better customer experience (instant vs. 3-day wait)
> - Future-proof: Works for ANY verification use case
>
> **The Pilot:** We'll implement ONE high-value use case in 3 months. 100 test customers. You measure results. If it works, we scale. If not, we walk away.
>
> **Why Now:** ING proved this works in 2022. EU Digital Identity Wallet is rolling out. Regulators are warming to ZK proofs. You can be first in the US, or follow competitors."

### Handling Objections

| Objection | Response |
|-----------|----------|
| "Regulators won't accept this" | "ING ran a successful pilot in 2022. FinCEN hasn't issued guidance against ZK proofs. We'll work with your legal team to ensure compliance." |
| "This is too risky" | "The pilot is scoped to 100 customers. You control the rollout. If something goes wrong, we revert to current process." |
| "We already use [verification provider]" | "Great, they solve document verification. We solve RE-verification. Your customers still re-submit documents. With PCP, they verify once and reuse claims forever." |
| "This sounds expensive" | "Pilot is $50k. If we achieve 50% cost reduction, your payback period is <6 months. After that, it's pure savings." |
| "Why us? Why not a bigger bank?" | "We want to prove this works with ONE bank before scaling. You get first-mover advantage, influence on the protocol, and exclusivity during the pilot." |
| "What if customers lose their claims?" | "Claims can be re-issued by you, just like replacing a lost credit card. The protocol supports revocation and reissuance." |
| "How is this different from [competitor]?" | "[Competitor] is a document verification service. We're a portable claim protocol. They verify documents; we enable lifetime claim re-use." |

---

## PART 4: PITCH DECK OUTLINE

### Slide 1: Title
**PCP Protocol**
*Portable, Private, Verifiable Identity Claims*
*Banking Partnership Pilot*

### Slide 2: The Problem
**KYC Verification is Broken**
- $[X]B spent annually by US banks on KYC
- 20-30% customer drop-off during onboarding
- 3-5 day wait times for verification
- Re-verification for every new product
- Manual review costs: $[Y] per case

### Slide 3: The Solution
**Zero-Knowledge Identity Claims**
- Verify once, use everywhere
- Prove claims WITHOUT revealing data
- Cryptographic security, not document review
- Instant verification (seconds vs. days)
- Portable across banks, products, services

### Slide 4: How It Works
**Visual Diagram:**
```
Customer → Bank Issues Claim → Customer Holds Claim
    ↓                           ↓
Applies for Loan           Submits ZK Proof
    ↓                           ↓
Bank Verifies Proof    ← Instant Verification
```

### Slide 5: The Pilot
**3-Month Scoped Implementation**
- Use case: [Specific high-value verification]
- Participants: 100 existing customers
- Success metrics: Time saved, cost reduction, customer sat
- Investment: $50k pilot fee
- Deliverable: Working ZK verification system

### Slide 6: Expected Results
**Based on ING Pilot (2022)**
- 80% reduction in verification time
- 50% reduction in verification costs
- 15% increase in conversion rates
- 90%+ customer satisfaction with instant verification

### Slide 7: Why PCP?
**Our Advantages**
- Protocol layer, not competing service
- Open source, auditable
- Privacy-first design
- Proven technology (ZK-SNARKs)
- Experienced team

### Slide 8: Timeline
**Month 1:** Technical discovery, legal review
**Month 2:** Build pilot system
**Month 3:** Test with 100 customers, measure results
**Month 4:** Decision on rollout

### Slide 9: The Ask
**LOI for Pilot Program**
- Access to 100 test customers
- $50k pilot fee
- Joint case study after success
- First-mover advantage in US banking

### Slide 10: Next Steps
**1.** Discuss scope and use case
**2.** Legal/compliance review
**3.** Sign LOI
**4.** Begin pilot

---

## PART 5: USE CASE EXAMPLES

### Use Case 1: Age Verification for Credit Cards

**Current State:**
- Customer applies for credit card
- Submits ID, waits for manual review
- Bank verifies age is 18+
- Takes 2-3 days

**PCP State:**
- Customer has ZK proof: "I am over 18"
- Submits proof with application
- Bank verifies proof instantly
- Takes 2 seconds

**Benefits:**
- Instant approval = higher conversion
- No manual review = lower cost
- Privacy = DOB never revealed

### Use Case 2: Citizenship Verification for Mortgages

**Current State:**
- Customer applies for mortgage
- Submits passport, birth certificate
- Bank verifies citizenship
- Takes 3-5 days, sensitive documents stored

**PCP State:**
- Customer has ZK proof: "I am a US citizen"
- Bank verifies proof
- Instant, no documents stored

**Benefits:**
- Faster mortgage approval
- Reduced data storage liability
- Better customer experience

### Use Case 3: Income Verification for Loans

**Current State:**
- Customer submits pay stubs, tax returns
- Bank verifies income
- Takes 2-3 days, documents stored

**PCP State:**
- Employer issues ZK proof: "This person earns $X"
- Customer proves income without revealing employer
- Instant verification

**Benefits:**
- Privacy (employer not revealed)
- Portability (use across banks)
- Reduced fraud (cryptographic proof)

### Use Case 4: Cross-Product Verification

**Current State:**
- Customer has checking account
- Applies for credit card → re-verify
- Applies for mortgage → re-verify again
- Each application = full KYC

**PCP State:**
- Customer verifies once with bank
- Receives portable claims
- Uses claims for ALL products
- No re-verification needed

**Benefits:**
- One-time verification cost
- Better customer experience
- Faster product adoption

---

## PART 6: TECHNICAL SCOPE

### What We'll Build for the Pilot

**Components:**

1. **ZK Proof Engine** (based on existing `@pcp/zk-proof-engine`)
   - Generate proofs for the specific use case
   - Verify proofs with bank's public key
   - Revocation system (if needed)

2. **Claim Issuance System**
   - Bank interface to issue claims
   - Customer wallet to hold claims
   - Secure key management

3. **Verification API**
   - REST API for proof verification
   - Integration with bank's existing systems
   - Audit trail for compliance

4. **Customer-Facing UI**
   - Simple wallet interface
   - Proof submission flow
   - Status tracking

**Technical Specifications:**

| Component | Technology | Notes |
|-----------|------------|-------|
| ZK Proofs | ZK-SNARKs (Groth16) | Proven, auditable |
| Cryptography | Ed25519 signatures | Compatible with existing systems |
| API | REST + JSON | Easy integration |
| Wallet | Web + Mobile | Customer-friendly |

**Security Considerations:**
- All claims signed by bank's private key
- ZK proofs verified with bank's public key
- No customer data stored in proofs
- Revocation list for compromised claims
- Audit trail for compliance

### Integration Points

**Bank's Existing Systems:**
```
┌─────────────────────────────────────────────────────────┐
│                    Bank Systems                         │
├─────────────────────────────────────────────────────────┤
│ • Customer Database (existing)                          │
│ • KYC/AML System (existing)                             │
│ • Loan Application System (existing)                    │
│ • Compliance/Reporting (existing)                       │
└─────────────────────────────────────────────────────────┘
                         │
                         ↓
┌─────────────────────────────────────────────────────────┐
│                 PCP Integration Layer                   │
├─────────────────────────────────────────────────────────┤
│ • Claim Issuance API                                    │
│ • Proof Verification API                                │
│ • Revocation Management                                 │
│ • Audit Logging                                         │
└─────────────────────────────────────────────────────────┘
```

---

## PART 7: LEGAL & COMPLIANCE

### Regulatory Compliance Checklist

| Requirement | How PCP Complies |
|-------------|------------------|
| **BSA/CIP Requirements** | Customer identity verified ONCE by bank, claim issued based on that verification |
| **Record-Keeping** | Audit trail of all claims issued and verified |
| **Customer Identification** | Original KYC performed by bank, preserved |
| **Enhanced Due Diligence** | Claims can include risk scoring, PEP screening results |
| **OFAC Screening** | Can be included in claim issuance |
| ** suspicious Activity Reporting** | ZK proofs don't change SAR requirements |

### Legal Questions to Address

1. **Data Privacy:** Does ZK proof satisfy GDPR/state privacy requirements?
   - Answer: Yes, less data is shared than current method

2. **Liability:** Who is liable if proof is fraudulent?
   - Answer: Bank remains liable for claim issuance, PCP provides technical layer

3. **Regulatory Approval:** Do we need OCC/FDIC approval?
   - Answer: Likely no, as this is a method improvement, not new activity

4. **Cross-Border:** Can this work for international customers?
   - Answer: Yes, protocol is jurisdiction-agnostic

### Legal Structure Options

| Option | Pros | Cons |
|--------|------|------|
| **Direct partnership** | Simple, fast | Bank bears all liability |
| **Joint venture** | Shared risk, shared control | Complex setup |
| **Foundation-owned protocol** | Neutral, auditable | Longer setup |

**Recommendation:** Start with direct partnership, explore foundation after pilot succeeds.

---

## PART 8: LOI TEMPLATE

```
LETTER OF INTENT

PCP Protocol Banking Partnership Pilot

Between: [Bank Name] ("Bank")
And: PCP Protocol ("PCP")

Date: [Date]

1. PURPOSE
Bank and PCP agree to collaborate on a pilot program to test zero-knowledge
proofs for identity verification in banking applications.

2. PILOT SCOPE
- Use Case: [Specific verification use case]
- Duration: 3 months from commencement
- Participants: 100 existing Bank customers
- Geography: [US/state if applicable]

3. DELIVERABLES
PCP shall provide:
- ZK proof generation system
- ZK proof verification API
- Customer wallet interface
- Integration support

Bank shall provide:
- Access to 100 test customers
- Existing KYC/AML system access (read-only)
- Compliance guidance
- $50,000 pilot fee

4. SUCCESS METRICS
- Verification time reduction (target: 80%)
- Cost reduction (target: 50%)
- Customer satisfaction (target: 90%+)
- Technical performance (99.9% uptime)

5. CONFIDENTIALITY
Both parties agree to keep all technical and business information confidential.

6. INTELLECTUAL PROPERTY
- PCP retains ownership of protocol and code
- Bank retains ownership of customer data
- Joint ownership of pilot results and case study

7. NO COMMITMENT
This LOI creates no obligation except to negotiate in good faith. Definitive
agreement required before pilot commencement.

8. TERM
This LOI expires 60 days from signature unless extended.

[SIGNATURES]
```

---

## PART 9: TIMELINE

### Week 1-2: Discovery
- [ ] Initial conversation with bank contact
- [ ] Discovery questions answered
- [ ] Technical requirements gathered
- [ ] Legal/compliance review initiated

### Week 3-4: Proposal
- [ ] Pitch meeting with decision maker
- [ ] Use case scoped
- [ ] Pilot budget approved
- [ ] LOI drafted and reviewed

### Month 2: LOI & Setup
- [ ] LOI signed
- [ ] Legal structure finalized
- [ ] Technical team assembled
- [ ] Development environment set up

### Month 3-4: Build
- [ ] ZK proof system built
- [ ] Bank integration complete
- [ ] Customer wallet ready
- [ ] Testing with bank team

### Month 5: Pilot
- [ ] 100 customers onboarded
- [ ] Claims issued
- [ ] Verification flows tested
- [ ] Metrics collected

### Month 6: Review & Decision
- [ ] Results analyzed
- [ ] Case study prepared
- [ ] Rollout decision made

---

## PART 10: SUCCESS METRICS

### Quantitative Metrics

| Metric | Baseline | Target | How to Measure |
|--------|----------|--------|----------------|
| Verification Time | 3-5 days | <1 day | Time from claim submission to verification |
| Cost per Verification | $[X] | -50% | Total cost / number of verifications |
| Conversion Rate | 70% | 85% | Applications completed / applications started |
| Customer Satisfaction | N/A | 90%+ | Post-pilot survey |
| Technical Uptime | N/A | 99.9% | System monitoring |

### Qualitative Metrics

- Customer feedback on experience
- Bank staff feedback on usability
- Compliance team assessment
- Regulatory feedback (if any)

### Go/No-Go Criteria

**Pilot succeeds if:**
- 2+ quantitative metrics hit targets
- Positive customer feedback
- No major technical issues
- Compliance team approves

**Pilot fails if:**
- <50% of metrics hit targets
- Major security breach
- Compliance/legal blocker
- Customer satisfaction <70%

---

## PART 11: COMPETITIVE INTELLIGENCE

### Other Players in This Space

| Company | Product | Status | PCP Advantage |
|---------|---------|--------|---------------|
| **ING** | ZK-KYC pilot | Successful (2022) | PCP is portable, cross-bank |
| **JPMorgan** | Quorum blockchain | Internal only | PCP is open, standard |
| **Shyft Network** | Identity attestations | Crypto-focused | PCP serves traditional banking |
| **Civic** | Passkeys | Consumer-facing | PCP is protocol, not product |
| **ID.me** | Digital identity | Government-focused | PCP is bank-focused, ZK-based |

### Why PCP Wins

1. **Portability:** Works across banks, not locked to one
2. **Privacy:** ZK proofs, not data sharing
3. **Open:** Anyone can integrate, no vendor lock-in
4. **Proven:** ING proved it works
5. **Timing:** Regulators warming to digital identity

---

## PART 12: PRICING STRATEGY

### Pilot Pricing

**One-time pilot fee:** $50,000
- Includes: Development, integration, support
- Excludes: Ongoing costs (if any)

### Post-Pilot Pricing Options

| Model | Description | When to Use |
|-------|-------------|-------------|
| **Per-Verification Fee** | $0.10 per verification | High volume, low margin |
| **Subscription** | $10k/month + volume | Predictable volume |
| **Enterprise License** | $250k/year, unlimited | Large bank, heavy usage |
| **Revenue Share** | % of cost savings | Aligned incentives |

**Recommendation:** Start with subscription model after successful pilot.

---

## PART 13: TEAM REQUIREMENTS

### PCP Team

| Role | Skills | Commitment |
|------|--------|------------|
| **Technical Lead** | ZK proofs, API design | Full-time |
| **Backend Dev** | TypeScript, Node.js | Full-time |
| **Frontend Dev** | React, wallet UX | Full-time |
| **Legal Counsel** | Banking reg, compliance | Part-time |
| **Project Manager** | Coordination, reporting | Part-time |

### Bank Team

| Role | Involvement |
|------|-------------|
| **Executive Sponsor** | Approval, support |
| **Product Owner** | Requirements, testing |
| **Compliance Officer** | Regulatory guidance |
| **Engineering Liaison** | Technical integration |
| **Operations** | Customer communications |

---

## PART 14: RISK MITIGATION

### Technical Risks

| Risk | Mitigation |
|------|------------|
| ZK proofs too slow | Optimize, use faster proving schemes |
| Integration complexity | API-first design, clear documentation |
| Security vulnerability | Third-party audit, bug bounty |

### Business Risks

| Risk | Mitigation |
|------|------------|
| Customer adoption low | Incentivize participation (rewards) |
| Regulatory blocker | Engage regulators early, compliance-first |
| Competitor launches | First-mover advantage, patent if applicable |

### Reputational Risks

| Risk | Mitigation |
|------|------------|
| Pilot fails publicly | Manage expectations, frame as learning |
| Security breach | Bank-grade security, penetration testing |
| Customer privacy concerns | ZK proofs ARE privacy, communicate clearly |

---

## PART 15: NEXT STEPS CHECKLIST

### Immediate (This Week)
- [ ] Call bank contact, set up discovery meeting
- [ ] Research bank's current verification stack
- [ ] Review relevant regulations (BSA, PATRIOT Act)
- [ ] Consult with lawyers on compliance approach

### Short-Term (Next 2 Weeks)
- [ ] Conduct discovery meeting
- [ ] Identify specific use case
- [ ] Scope pilot project
- [ ] Draft LOI
- [ ] Prepare pitch deck

### Medium-Term (Next Month)
- [ ] Pitch decision maker
- [ ] Negotiate LOI
- [ ] Assemble technical team
- [ ] Set up development environment

### Long-Term (Next 3 Months)
- [ ] Build pilot system
- [ ] Run pilot
- [ ] Measure results
- [ ] Decide on rollout

---

**END OF BANKING PARTNERSHIP WORKUP**

Next: Defense Partnership Workup
