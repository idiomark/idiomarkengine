# PCP University + Defense Strategy

**Date:** 2026-02-20
**Status:** Shelve for later discussion
**Theme:** Dual-use privacy tech with university beachhead and defense applications

---

## Core Insight

PCP should follow the **Facebook 2004 playbook**: Launch at one elite university, expand to others, then open broadly. The same protocol that lets students share location without university tracking ALSO lets defense personnel coordinate without building persistent databases.

**"Data that doesn't exist can't be leaked."**

---

## University Strategy: The Zuckerberg Play

### Why Universities
- Closed network with trust boundaries (.edu email required)
- Students are at the age where digital identity is fragmenting (school, work, social, dating)
- Privacy-conscious "tablet babies" who've seen surveillance consequences
- About to enter real world where digital footprint matters
- Perfect for network effects and viral growth

### Launch Plan

**Phase 1: Single University (Fall 2026)**
- Target: Stanford (tech-native, privacy-aware, Silicon Valley press)
- Limited to 1,000 students
- First 500: "Founding Members" with lifetime premium
- Next 500: $5/month or $40/year
- Waitlist after 1,000

**Phase 2: Elite Schools (Spring 2027)**
- MIT, Harvard, UC Berkeley
- FOMO mechanic: "PCP is at Stanford, why not here?"
- Cross-university social features

**Phase 3: All Universities (Fall 2027)**
- Open to any .edu
- Developer ecosystem: "Build PCP-integrated campus apps"

**Phase 4: Beyond (2028+)**
- "Graduating? Take your PCP with you"
- Employer integrations
- City integrations

### Viral Mechanics
- Referral system: Refer 3 friends = skip 100 spots
- Social proof: "325 people from your university are on PCP"
- FOMO loop: "Only 47 spots left this semester"
- Profile badges: Founding Member, Early Adopter, Campus Pioneer

### Killer Feature: "Where's My Crew?"

**Current problem:**
- GroupMe/Snap Maps share location but also track you
- Find My gives Apple your location data

**PCP solution:**
- Share location with friends for 2 hours
- University cannot access it
- No tech company builds movement graph
- YOU control who sees what, when
- Data expires after configured time

**Other student-facing features:**
- "Study with me" - Find people in library studying your major
- "Party mode" - Temporary location sharing that expires
- "Event radar" - Events filtered to actual interests
- "Dating off the record" - Match without university building relationship graph
- "Professor ratings (real)" - Anonymous, verified-enrollment-only

---

## Defense Strategy: Dual-Use Privacy Tech

### The Connection

Same protocol, two use cases:
- **University:** Share location with study group (university cannot build database)
- **Defense:** Squad shares location during mission (command cannot build permanent database)

Both rely on:
- Per-context, per-requester data disclosure
- Ephemeral data that self-destructs
- User-controlled (not institution-controlled)
- No central database to breach

### Defense Problems PCP Solves

**Problem 1: Data Liability**
- Current: Permanent databases of personnel movements
- PCP: Ephemeral data, personnel hold their own data
- Benefit: Nothing to breach during withdrawal

**Problem 2: Blue Force Tracking**
- Current: Central server = single point of failure
- PCP: Peer-to-peer sharing, command sees status not tracking
- Benefit: No database to compromise

**Problem 3: Clearance Verification**
- Current: Email security officer, wait 3 days, manual
- PCP: Zero-knowledge proof, instant verification
- Benefit: Real-time, no record of who asked

**Problem 4: Contractor Access**
- Current: Contractors hold cleared personnel data (liability)
- PCP: Verify without holding data
- Benefit: If breached, nothing to steal

### Ethical Boundary

**What we DO build:**
- ✅ Tools for individuals to control their data
- ✅ Privacy-enhancing infrastructure
- ✅ Data minimization for personnel safety
- ✅ Zero-knowledge proofs

**What we DON'T build:**
- ❌ Facial recognition
- ❌ Biometric databases
- ❌ Mass surveillance tools
- ❌ Predictive policing
- ❌ Social graph mapping

**The test:** If the individual holds the data and selectively discloses, it's privacy-enhancing.

### Defense Use Cases

1. **Squad Coordination**
   - Share location with unit during mission
   - Data expires after mission
   - Command sees "unit status" not individual history
   - No cloud dependency

2. **Clearance Verification**
   - Zero-knowledge proof of clearance level
   - Returns yes/no, nothing else
   - No record of verification request

3. **After-Action Verification**
   - Cryptographic proof of location
   - No movement history retained
   - Prove you were there without revealing everything

4. **Contractor Access Control**
   - Verify clearance without holding data
   - Grant access without custody
   - Real-time, automated

---

## Value Proposition Analysis

### For Smart Cities
- GDPR compliance plug-in they don't have to build
- Citizen trust = tangible, not marketing
- Better services without privacy liability

### For Platforms (AWS, Azure, FIWARE)
- Privacy differentiator in commodity market
- Access to personal context they otherwise can't touch
- Enterprise sales: compliance assurances

### For Consumers
- Control: One place to see/control data access
- Personalization: Services that know you (because YOU chose)
- Portability: Your context moves with you

---

## Dual-Use Revenue Model

| Channel | Pricing | Value |
|---------|---------|-------|
| **University Students** | $5/month or $40/year | Bootstrapping revenue |
| **Defense Contracts** | $2-5M/year | Real revenue, slower sales |
| **Platform Licensing** | TBD | Enterprise deals |

**Each validates the other:**
- University deployments = commercial validation at scale
- Defense contracts = credibility + serious funding
- Both prove the protocol works

---

## The Pitch (To Defense Contractors)

> "We've built privacy infrastructure that lets 50,000 students share location without their university tracking them. The same protocol lets squads share location without building a persistent database that can be breached or exploited during withdrawal.
>
> Data that doesn't exist can't be leaked."

**Contractor pain points:**
- Liability for holding cleared personnel data
- Breach risk from centralized databases
- Slow manual clearance verification
- Need for zero-trust architecture

**PCP answers:**
- Personnel hold their own data (contractor has no liability)
- No database = nothing to breach
- Zero-knowledge proofs = instant verification
- Zero-trust by design

---

## Next Steps (When Unshelved)

1. **University Launch Plan**
   - Identify first university (Stanford?)
   - Build waitlist/landing page
   - Design referral mechanics
   - Create "Founding Member" tier

2. **Defense Outreach**
   - Identify contract vehicles
   - Target contractors (Lockheed, Raytheon, Palantir, Anduril)
   - Build pitch deck
   - Map to actual defense procurement needs

3. **Feature Prioritization**
   - "Where's my crew?" MVP
   - Zero-knowledge clearance proof
   - Ephemeral location sharing
   - Offline-first operation

---

## Open Questions

- Which university first?
- Which defense contractor to target?
- What's the minimum defense feature set?
- How to balance consumer vs defense roadmap?
- Export control considerations?
- University IRB approval for research?

---

## Sources & Inspiration

- Facebook 2004 university rollout strategy
- FIWARE, Snap4City smart city research (from ResearchRabbit session)
- ITU-T Y.4472, OGC SensorThings API standards
- Sidewalk Labs Toronto (privacy failure case study)
- Current blue force tracking vulnerabilities
