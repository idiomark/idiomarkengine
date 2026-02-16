# PCPF/PCPS Research Summary

**Date:** 2026-02-15
**Purpose:** Research foundation for PCP Forms and PCP Sign protocols

---

## Executive Summary

Research confirms a massive opportunity in the identity/form-filling space:
- **92% of job applicants never finish applications** due to friction
- **No existing solution offers a "kill switch"** to delete data across all services
- **Niche job boards (1000+) lack one-click apply** functionality
- **GDPR provides legal framework** but no technical implementation

**Wedge:** Job applications (gaming jobs specifically)
**Moat:** Kill switch (nobody else has it, nobody else will build it)

---

## Part 1: Job Application Friction

### The Problem by the Numbers

| Metric | Statistic | Source |
|--------|-----------|--------|
| Never finish applications | **92%** | [SHRM 2022](https://www.shrm.org/topics-tools/news/talent-acquisition/people-92-never-finish-online-job-applications) |
| Abandon if too long | **78%** | [People Management](https://www.peoplemanagement.co.uk/article/1795091/three-quarters-jobseekers-drop-lengthy-recruitment-processes-survey-reveals) |
| Screened out by ATS | **75%** | [Jobscan via Psico-Smart](https://blogs.psico-smart.com/blog-evaluating-the-user-experience-candidate-perspectives-on-ats-167549) |
| Abandon if too rigid | **60%** | [OnRec](https://www.onrec.com/news/news-archive/60-of-candidates-abandon-job-applications-if-the-process-is-too-rigid-and-time) |

### Time Friction

| Metric | Data |
|--------|------|
| Average time to complete | **23 minutes** |
| Candidate threshold | **30 minutes max** - 1/3 quit if longer |
| Optimal time | **15 minutes or less** for 61% of candidates |

### The ATS Problem ("Applicant Torture System")

Core UX failure:
1. Upload resume (PDF, carefully formatted)
2. ATS extracts data poorly
3. System asks you to MANUALLY RE-ENTER everything
4. Candidate rage-quits

**Academic Research:** [ArXiv: "Quantifying Algorithmic Friction in Automated Resume Screening"](https://arxiv.org/html/2602.04087v1) (Feb 2026)

### Psychology of Dropout

| Psychological Driver | Effect |
|---------------------|--------|
| Anxiety | Process feels hostile |
| Unclear expectations | Don't know what's coming |
| Lack of transparency | Black box = distrust |
| Perceived complexity | "This will take forever" |

---

## Part 2: Existing Solutions (The Gap)

### Current Players

| Platform | Feature | Daily Limit | Key Limitation |
|----------|---------|-------------|----------------|
| **LinkedIn** | Easy Apply | 50/day (new limit) | Platform-locked, seen as "lazy" |
| **Indeed** | Easily Apply | No stated limit | Profile silo'd to Indeed |
| **ZipRecruiter** | One-Click Apply | No stated limit | Best UX, but still silo'd |

### The Core Problem: Silos

```
CURRENT STATE:
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  LinkedIn   │    │   Indeed    │    │ ZipRecruiter│
│  Profile    │    │  Profile    │    │  Profile    │
│             │    │             │    │             │
│ Not portable │    │ Not portable │    │ Not portable │
└─────────────┘    └─────────────┘    └─────────────┘
       ↓                  ↓                  ↓
   3 profiles        to maintain        manually
```

### Gap Analysis

| Feature | LinkedIn | Indeed | ZipRecruiter | **PCPF** |
|---------|----------|--------|--------------|----------|
| Universal profile | No | No | No | **Yes** |
| Works on ANY job site | No | No | No | **Yes** |
| User owns their data | No | No | No | **Yes** |
| Kill switch (delete everywhere) | No | No | No | **Yes** |
| ATS-standardized format | Limited | Limited | Limited | **Yes** |
| No daily limits | No (50/day) | Yes | Yes | **Yes** |

---

## Part 3: ATS Ecosystem

### Market Structure

| Tier | Players | Market Focus | Integration Approach |
|------|---------|--------------|---------------------|
| **Enterprise** | Workday, SAP SuccessFactors | Fortune 500, 10k+ employees | Bi-directional, complex |
| **Mid-Market** | Greenhouse, Lever, Ashby | 50-5000 employees | Open APIs, 400+ integrations |
| **SMB** | Breezy, JazzHR, SmartRecruiters | <100 employees | Simpler, fewer integrations |

**Market size:** $2.8B (2024) → $5.5B (2030)

### Key Player: Greenhouse (Most Developer-Friendly)

- **400+ pre-built integrations**
- Open API philosophy
- APIs available:
  - **Harvest API** - Export data FROM Greenhouse (OAuth 2.0 or Basic)
  - **Ingestion API** - Submit candidates TO Greenhouse (OAuth 2.0)
  - **Candidate Ingestion API** - Sourcing partners submit prospects (Partner OAuth)

**Sources:** [Greenhouse API](https://www.greenhouse.com/api) | [Partner Directory](https://integrations.greenhouse.com/)

### Integration Standards

| Platform | Auth Method |
|----------|-------------|
| Greenhouse | OAuth 2.0 |
| Indeed | OAuth 2.0 ([Standard Authorization Code Grant](https://docs.indeed.com/sponsored-jobs-api/sponsored-jobs-api-1-guides/integration-guide-for-ats-partners)) |
| LinkedIn | OAuth 2.0 ([Via Microsoft](https://learn.microsoft.com/en-us/linkedin/talent/job-postings/api/overview?view=li-lts-2025-10)) |

**Good news:** PCPF can use standard OAuth 2.0 to integrate

### Unified APIs

[Unified.to](https://unified.to/blog/how_to_build_candidate_sourcing_across_greenhouse_lever_workday_and_60_ats_platforms_with_a_unified_api) offers:
- Single API across **60+ ATS platforms**
- One integration = access to entire ATS market

---

## Part 4: Niche Job Boards (The Wedge)

### Market Structure

```
TIER 1: Giants (Have their own "one-click")
├── LinkedIn (Easy Apply)
├── Indeed (Easily Apply)
└── ZipRecruiter (One-Click Apply)

TIER 2: Tech-Focused (Some have apply features)
├── Stack Overflow Jobs
├── Wellfound (AngelList)
├── Built In
└── Hired

TIER 3: Niche/Specialized (MOSTLY NO ONE-CLICK) ← PCPF OPPORTUNITY
├── Gaming: Hitmarker, Remote Game Jobs, 8Bit Play
├── Creative: Dribbble, Behance, ArtStation
├── Remote: Remotive, Remote100K, We Work Remotely
├── Design: Design Jobs, AIGA
└── 1000+ more niche boards
```

### Gaming Job Boards (First Target)

| Platform | Focus | Apply Feature? |
|----------|-------|----------------|
| [Hitmarker](https://www.hitmarker.net) | Largest gaming jobs platform | No one-click |
| [Remote Game Jobs](https://remotegamejobs.com/) | Remote gaming work | No one-click |
| [8Bit Play](https://8bitplay.com/) | Game dev jobs hub | No one-click |
| [Woody Jobs](https://www.woodyjobs.com/gaming/remote) | Remote product/design in gaming | No one-click |

**Why gaming is the wedge:**
- Aligns with existing PCPG (PCP for Gaming) work
- Gaming professionals are tech-savvy early adopters
- High job mobility = frequent applications = high friction pain

### White Label Job Board Software

These platforms power thousands of small job boards. One integration = massive distribution.

| Platform | Features |
|----------|----------|
| [JBoard](https://jboard.io/pricing) | White label, job scrapers, custom fields |
| [Logicspice LS Jobber](https://www.logicspice.com/job-board-software) | "Apply With Resume", XML feeds |
| [HiringThing](https://www.hiringthing.com/hr-tech/) | QR apply, text-to-apply, white label |

**Strategic insight:** If PCPF builds a plugin for ONE white-label platform, it propagates to hundreds of job boards.

---

## Part 5: Kill Switch (Legal & Technical)

### Legal Framework

| Right | Law | What It Requires |
|-------|-----|------------------|
| **Right to Erasure** | GDPR Article 17 | Delete data "without undue delay" (1 month) |
| **Data Portability** | GDPR Article 20 | Export in machine-readable format (JSON, CSV, XML) |
| **CCPA/CPRA** | California | Right to delete, right to know |

**Sources:** [GDPR Article 17](https://gdpr-info.eu/art-17-gdpr/) | [GDPR Article 20](https://gdpr-info.eu/art-20-gdpr/)

### Technical Standard: IAB DDRF

**IAB Data Deletion Request Framework (DDRF)**
- Non-proprietary, interoperable standard
- Endorsed by UK Information Commissioner's Office (July 2025)
- Standardized protocol for communicating deletion requests
- Works across supply chains and internal systems

**Source:** [IAB Tech Lab DDRF](https://iabtechlab.com/standards/data-deletion-request-framework/)

### Existing Services (The Gap)

| Service | What It Does | Limitation |
|---------|--------------|------------|
| [DeleteMe](https://www.pcmag.com/picks/the-best-personal-data-removal-services) | Removes from data brokers | Doesn't touch actual accounts |
| JustDeleteMe | Links to deletion pages | Manual process for each service |

**THE GAP:** No service offers ONE BUTTON to delete from ALL services.

### What PCPS Would Do

```
PCPS KILL SWITCH:
┌─────────────────────────────────────────────────────────┐
│   User clicks "Kill Switch"                             │
│         ↓                                               │
│   PCPS sends DDRF-compliant deletion request to:        │
│   ├── All connected job boards                          │
│   ├── All connected services                            │
│   └── All partners in PCPS network                      │
│         ↓                                               │
│   Audit trail returned:                                 │
│   ├── Indeed: DELETED ✓                                 │
│   ├── Hitmarker: DELETED ✓                              │
│   └── Service X: PENDING (30 days)                      │
└─────────────────────────────────────────────────────────┘
```

### The Pitch to Companies

"Integrate PCPS and we handle your GDPR Article 17 compliance automatically."

---

## Part 6: Wedge Strategy

### Recommended Sequence

```
PHASE 1: Browser Extension
├── "Apply with PCP" works on ANY job site
├── Zero partnership friction
├── Proves the concept
└── Builds user base

PHASE 2: Niche Job Board Partnerships
├── Target gaming jobs first (Hitmarker)
├── Then creative, remote, design boards
├── Smaller boards need "one-click apply" feature
└── They get feature, you get distribution

PHASE 3: White Label Plugin
├── Build plugin for JBoard, Logicspice, etc.
├── One build = hundreds of job boards
└── Revenue share model possible

PHASE 4: Unified API Integration
├── One integration = 60+ ATS platforms
├── Enterprise-ready
└── Scale phase

PHASE 5: Direct ATS Partnerships
├── Greenhouse, Lever, Workday native integrations
├── "Apply with PCP" becomes standard
└── Platform plays
```

### First Target: Hitmarker

**Why Hitmarker first:**
- Largest gaming jobs platform
- No existing one-click apply
- Directly aligned with PCPG
- Gaming community = early adopters
- Partnership-ready (not enterprise sales)

---

## Part 7: PCP Ecosystem Architecture

### Component Overview

| Component | Purpose | Dependency |
|-----------|---------|------------|
| **PCP Core** | Base profile schema | Foundation |
| **PCPF** | Universal forms/profile | Standalone |
| **PCPH** | Human verification | Standalone |
| **PCPS** | Sign-up + Kill switch protocol | Works better WITH PCPF |
| **PCPA+** | Agent manager | Requires PCPH |
| **PCP Jobs** | Jobs wedge use case | Layer on top |

### Ecosystem Map

```
                    ┌─────────────────────────────────────┐
                    │           PCP CORE                  │
                    │    (Base Profile Schema)            │
                    └─────────────────────────────────────┘
                                     │
         ┌─────────────┬─────────────┼─────────────┬─────────────┐
         │             │             │             │             │
         ▼             ▼             ▼             ▼             ▼
    ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐
    │  PCPF   │  │  PCPH   │  │  PCPS   │  │ PCPA+   │  │PCP Jobs │
    │ Forms   │  │ Human   │  │ Sign    │  │ Agent   │  │ Work    │
    │         │  │ Verify  │  │ Protocol│  │ Manager │  │         │
    └─────────┘  └─────────┘  └─────────┘  └─────────┘  └─────────┘
         │             │             │             │
         │      ┌──────┴──────┐      │      ┌──────┴──────┐
         │      │             │      │      │             │
         │      ▼             ▼      │      ▼             ▼
         │   Digital      Android   │   Robots      Smart
         │   Services     (Physical)│   /Agents     Equipment
         │                            │
         └────────────────────────────┘
              (Can work together)
```

---

## Key Sources

### Job Application Friction
- [SHRM - 92% Never Finish](https://www.shrm.org/topics-tools/news/talent-acquisition/people-92-never-finish-online-job-applications)
- [People Management - 78% Drop Lengthy Processes](https://www.peoplemanagement.co.uk/article/1795091/three-quarters-jobseekers-drop-lengthy-recruitment-processes-survey-reveals)
- [Psico-Smart - 75% ATS Screened Out](https://blogs.psico-smart.com/blog-evaluating-the-user-experience-candidate-perspectives-on-ats-167549)
- [ArXiv - Algorithmic Friction in ATS](https://arxiv.org/html/2602.04087v1)

### ATS & Integration
- [Greenhouse API](https://www.greenhouse.com/api)
- [Greenhouse Partner Directory](https://integrations.greenhouse.com/)
- [Unified API for 60+ ATS](https://unified.to/blog/how_to_build_candidate_sourcing_across_greenhouse_lever_workday_and_60-ats-platforms-with-a-unified-api)
- [Indeed OAuth 2.0 Guide](https://docs.indeed.com/sponsored-jobs-api/sponsored-jobs-api-1-guides/integration-guide-for-ats-partners)

### Legal & Standards
- [GDPR Article 17 - Right to Erasure](https://gdpr-info.eu/art-17-gdpr/)
- [GDPR Article 20 - Data Portability](https://gdpr-info.eu/art-20-gdpr/)
- [IAB DDRF Standard](https://iabtechlab.com/standards/data-deletion-request-framework/)
- [UK ICO DDRF Endorsement](https://www.prnewswire.com/news-releases/iab-tech-labs-data-deletion-request-framework-ddrf-endorsed-by-the-uk-information-commissioners-office-302504471.html)

### Niche Job Boards
- [DEV Community - 50+ Remote Job Websites](https://dev.to/elliot_brenya/50-remote-job-websites-you-need-to-know-about-g34)
- [Remote100K - Best Remote Job Boards](https://remote100k.com/blog/best-remote-job-boards)
- [JBoard Pricing](https://jboard.io/pricing)
- [Logicspice Job Board Software](https://www.logicspice.com/job-board-software)
