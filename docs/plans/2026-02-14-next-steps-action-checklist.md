# Next Steps: Action Checklist

**Status:** Path C (Authenticity Research) - Documentation Complete
**Next Action:** IRB Submission
**Date:** 2026-02-14

---

## 🎯 Immediate Actions (This Week)

### Step 1: Document Review (2-4 hours)

**Owner:** Principal Investigator

- [ ] Review [IRB Application](2026-02-14-irb-application-authenticity-research.md) for completeness
- [ ] Verify all 8 appendices are linked correctly
- [ ] Check for internal consistency (dates, names, numbers)
- [ ] Confirm all placeholders ([To be assigned]) are noted
- [ ] Validate success criteria are measurable

**Output:** Ready-to-submit document set

---

### Step 2: IRB Requirements Verification (2-4 hours)

**Owner:** Research Administrator

- [ ] Contact institutional IRB office
- [ ] Confirm submission requirements:
  - [ ] File format (PDF? Word? Online portal?)
  - [ ] Number of copies (if physical)
  - [ ] Cover letter required?
  - [ ] Department chair signature needed?
  - [ ] CITI training verification?
- [ ] Identify review board meeting dates
- [ ] Estimate review timeline

**Output:** Submission checklist verified

---

### Step 3: Document Formatting (4-8 hours)

**Owner:** Research Administrator

- [ ] Convert all 10 documents to PDF
- [ ] Add bookmarks/table of contents to each PDF
- [ ] Create master PDF with all appendices
- [ ] Number pages continuously (1-~350)
- [ ] Add footer with protocol number to each page
- [ ] Create IRB cover letter
- [ ] Package for submission (per IRB requirements)

**Output:** Submission package ready

---

### Step 4: Pre-Submission Meeting (1 hour)

**Owner:** Principal Investigator + IRB Administrator (if available)

- [ ] Discuss study timeline and budget
- [ ] Address any IRB concerns proactively
- [ ] Confirm recruitment strategy
- [ ] Discuss data security measures
- [ ] Ask about expected review timeline

**Output:** Meeting notes, clear path to approval

---

### Step 5: Submit to IRB (1 hour)

**Owner:** Principal Investigator

- [ ] Submit via required method (portal, email, physical)
- [ ] Send confirmation email to research team
- [ ] Log submission date and expected review time
- [ ] Update project tracker

**Output:** IRB receipt, review timeline

---

## 🏗️ Parallel Actions: Infrastructure Setup

### Security Architecture Implementation (Weeks 2-4)

**Owner:** DevOps / Security Engineer

**Reference:** [Appendix G: Security Architecture](2026-02-14-irb-appendix-g-security-architecture.md)

#### Phase 1: VPC Setup (Day 1-2)

- [ ] Create VPC in us-east-1
- [ ] Create 4 subnets (Public, Private, Data, Isolated)
- [ ] Configure routing tables
- [ ] Set up NAT gateway
- [ ] Configure network ACLs

#### Phase 2: Database Setup (Day 3-4)

- [ ] Deploy PostgreSQL in Private subnet
- [ ] Configure RBC (role-based controls)
- [ ] Enable encryption (AES-256)
- [ ] Set up automated backups (PITR)
- [ ] Test connection via bastion host

#### Phase 3: Storage Setup (Day 5-6)

- [ ] Create S3 buckets (production, backup)
- [ ] Enable bucket encryption (AES-256)
- [ ] Configure bucket policies (least privilege)
- [ ] Set up cross-region replication
- [ ] Test upload/download/delete

#### Phase 4: HSM Setup (Day 7-8)

- [ ] Provision HSM (AWS CloudHSM or equivalent)
- [ ] Generate master encryption key
- [ ] Test key encryption/decryption
- [ ] Set up key rotation schedule
- [ ] Document key management procedures

#### Phase 5: Application Infrastructure (Day 9-10)

- [ ] Set up API Gateway
- [ ] Deploy load balancer
- [ ] Configure WAF rules
- [ ] Set up monitoring (CloudWatch)
- [ ] Configure alerting (SNS)

#### Phase 6: Security Verification (Day 11-12)

- [ ] Run penetration test (internal team)
- [ ] Verify all data encrypted at rest
- [ ] Verify all data encrypted in transit (TLS 1.3)
- [ ] Test audit logging
- [ ] Document security posture

**Output:** Production infrastructure ready for data collection

---

### Instrument Development (Weeks 3-8)

**Owner:** Engineering Team

**Reference:** [Appendix B: Data Instruments](2026-02-14-irb-appendix-b-data-instruments.md)

#### Web Portal (Sprint 1: Weeks 3-4)

**User Stories:**

- [ ] As a participant, I can create an account
- [ ] As a participant, I can complete the demographic survey
- [ ] As a participant, I can upload communication data
- [ ] As a participant, I can view my study progress
- [ ] As a participant, I can withdraw from the study
- [ ] As a researcher, I can view participant data
- [ ] As a researcher, I can download de-identified datasets

**Acceptance Criteria:**
- All pages WCAG 2.1 AA compliant
- All data transmitted over TLS 1.3
- User acceptance tests pass

#### Browser Extension (Sprint 2: Weeks 4-5)

**User Stories:**

- [ ] As a participant, I can install the extension
- [ ] As a participant, I can sign in with my participant ID
- [ ] As a participant, I can start/stop logging
- [ ] As a participant, I can view what data will be uploaded
- [ ] As a participant, I can upload metadata to study servers
- [ ] As a participant, I can clear local data

**Acceptance Criteria:**
- No content read (metadata only)
- All data encrypted before upload
- Works on Chrome, Firefox, Safari, Edge

#### Mobile App (Sprint 3: Weeks 5-6)

**User Stories:**

- [ ] As a participant, I can install the app
- [ ] As a participant, I can sign in with my participant ID
- [ ] As a participant, I can grant permissions
- [ ] As a participant, I can start/stop logging
- [ ] As a participant, I can upload metadata to study servers
- [ ] As a participant, I can delete local data

**Acceptance Criteria:**
- No content read (metadata only)
- All data encrypted before upload
- Works on iOS 15+ and Android 11+

#### Cognitive Assessment Platform (Sprint 4: Weeks 6-7)

**User Stories:**

- [ ] As a participant, I can access the assessment battery
- [ ] As a participant, I can complete problems at my own pace
- [ ] As a participant, I can save progress and resume later
- [ ] As a participant, I can see my completion status
- [ ] As a researcher, I can view participant responses
- [ ] As a researcher, I can export response data

**Acceptance Criteria:**
- No time limits (low stress)
- WCAG 2.1 AA compliant
- All responses encrypted at rest

#### Annotator Training Platform (Sprint 5: Weeks 7-8)

**User Stories:**

- [ ] As an annotator, I can access the training materials
- [ ] As an annotator, I can complete practice examples
- [ ] As an annotator, I can view feedback on my ratings
- [ ] As an annotator, I can take the qualification test
- [ ] As a researcher, I can view annotator agreement scores
- [ ] As a researcher, I can assign rating tasks

**Acceptance Criteria:**
- Tutorial is clear (user testing)
- Feedback is helpful
- Qualification test works correctly

**Output:** All instruments deployed to staging, tested

---

## 👥 Recruitment Preparation (Weeks 6-7)

### Content Creation

**Owner:** Community Manager

**Reference:** [Appendix H: Community Engagement](2026-02-14-irb-appendix-h-community-engagement.md)

- [ ] Write announcement blog post
- [ ] Create FAQ document
- [ ] Design recruitment graphics
- [ ] Record explainer video (2-3 minutes)
- [ ] Create email templates
  - [ ] Welcome email
  - [ ] Reminder emails
  - [ ] Monthly update template
- [ ] Create social media content calendar

**Output:** Recruitment content library

### Community Channels

**Owner:** Community Manager

- [ ] Update PCP website with study information
- [ ] Create dedicated Discord channel (#authenticity-study)
- [ ] Prepare Reddit post (r/privacy, r/AIresearch)
- [ ] Prepare Twitter/X thread
- [ ] Set up study email (study-info@pcp-protocol.org)
- [ ] Configure email newsletter list

**Output:** Channels ready for launch

---

## ✅ Pre-Launch Checklist (Week 8)

### Documentation Complete

- [ ] All IRB documents reviewed and final
- [ ] Technical documentation complete
- [ ] API documentation complete
- [ ] Privacy policy published
- [ ] Terms of service published

### Infrastructure Ready

- [ ] Production environment deployed
- [ ] Security audit passed
- [ ] Penetration test completed
- [ ] Monitoring and alerting configured
- [ ] Backup and disaster recovery tested

### Instruments Ready

- [ ] Web portal tested and deployed
- [ ] Browser extension submitted to stores
- [ ] Mobile apps submitted to stores
- [ ] Cognitive assessment platform deployed
- [ ] Annotator training platform deployed

### Team Ready

- [ ] Principal Investigator hired
- [ ] Co-Principal Investigator hired
- [ ] Data Manager hired
- [ ] Community Manager hired
- [ ] Research Assistants hired
- [ ] DevOps engineer assigned
- [ ] Engineering team assigned

### Recruitment Ready

- [ ] Launch date set
- [ ] Recruitment campaign planned
- [ ] Outreach partners contacted
- [ ] Compensation budget approved

---

## 🚀 Launch Sequence (Week 9)

### Day 1: Launch

**Owner:** Community Manager

- [ ] Publish announcement blog post
- [ ] Send email to PCP community
- [ ] Post on Reddit (r/privacy, r/AIresearch)
- [ ] Post on Twitter/X
- [ ] Post on Discord
- [ ] Submit to Hacker News

### Day 2-7: Monitor

**Owner:** Research Team

- [ ] Respond to inquiries
- [ ] Track sign-ups
- [ ] Monitor feedback
- [ ] Address technical issues
- [ ] Update FAQ as needed

### Week 2: Welcome First Cohort

**Owner:** Research Team

- [ ] Send welcome emails
- [ ] Assign participant IDs
- [ ] Open baseline surveys
- [ ] Open cognitive assessments
- [ ] Monitor completion rates

### Week 3-4: Baseline Phase

**Owner:** Research Team

- [ ] Support participants through baseline
- [ ] Send reminder emails
- [ ] Process data uploads
- [ ] Verify encryption
- [ ] Validate data quality

---

## 📊 Success Metrics Dashboard

### Pre-Study (Months 1-2)

| Metric | Target | Actual | Status |
|--------|--------|--------|--------|
| IRB approval | Month 2 | TBD | ⏳ |
| Infrastructure deployed | Week 4 | TBD | ⏳ |
| Instruments built | Week 8 | TBD | ⏳ |
| Team hired | Week 8 | TBD | ⏳ |

### Recruitment (Months 3-4)

| Metric | Target | Actual | Status |
|--------|--------|--------|--------|
| Pilot cohort (50) | Month 3 | TBD | ⏳ |
| Full cohort (500) | Month 6 | TBD | ⏳ |
| Community engagement | 200+ Discord members | TBD | ⏳ |

### Data Collection (Months 5-18)

| Metric | Target | Actual | Status |
|--------|--------|--------|--------|
| Retention (Month 6) | ≥80% | TBD | ⏳ |
| Retention (Month 12) | ≥70% | TBD | ⏳ |
| Messages collected | 500K+ | TBD | ⏳ |
| Assessments completed | 50K+ | TBD | ⏳ |

### Analysis (Months 19-22)

| Metric | Target | Actual | Status |
|--------|--------|--------|--------|
| Communication model accuracy | >85% | TBD | ⏳ |
| Cognitive signature accuracy | >95% | TBD | ⏳ |
| Emotional congruence accuracy | >75% | TBD | ⏳ |
| Unified model accuracy | >90% | TBD | ⏳ |

### Publication (Months 23-24)

| Metric | Target | Actual | Status |
|--------|--------|--------|--------|
| Papers submitted | 4 | TBD | ⏳ |
| Papers accepted | 2+ | TBD | ⏳ |
| Human-model agreement | >0.8 | TBD | ⏳ |
| Open-source toolkit released | Yes | TBD | ⏳ |

---

## 🚨 Critical Path Items

**Must happen in order:**

1. ✅ IRB approval → Can recruit participants
2. ✅ Infrastructure ready → Can collect data
3. ✅ Instruments built → Participants can use them
4. ✅ Pilot successful → Can scale to 500
5. ✅ Data collected → Can analyze and model
6. ✅ Models validated → Can publish

**Bottlenecks to watch:**
- IRB review timeline (can take 1-3 months)
- Browser/mobile app store approval (1-4 weeks each)
- Participant recruitment (depends on community interest)
- Data quality (depends on participant engagement)

---

## 📞 Decision Points

### Week 2: Go/No-Go on IRB

**Trigger:** IRB approval received

**If approved:**
- Proceed to infrastructure setup
- Begin instrument development
- Plan recruitment launch

**If not approved:**
- Address IRB concerns
- Revise protocol as needed
- Resubmit (adds 1-2 months)

**Decision maker:** Principal Investigator

---

### Week 8: Go/No-Go on Launch

**Trigger:** Infrastructure + instruments ready

**If ready:**
- Set launch date
- Begin recruitment campaign
- Monitor pilot closely

**If not ready:**
- Identify what's missing
- Accelerate development
- Delay launch (communicate to stakeholders)

**Decision maker:** Principal Investigator + Engineering Lead

---

### Month 4: Go/No-Go on Scale-Up

**Trigger:** Pilot cohort complete

**If successful:**
- Proceed to full recruitment (500 participants)
- Scale infrastructure as needed

**If unsuccessful:**
- Analyze what went wrong
- Fix issues
- Run second pilot

**Decision maker:** Principal Investigator

---

## 📝 Weekly Status Report Template

```
┌─────────────────────────────────────────────────────────┐
│  PCP Authenticity Research - Weekly Status                │
│  Week of: [Start Date] - [End Date]                    │
└─────────────────────────────────────────────────────────┘

🎯 This Week's Goals:
1. [Goal 1]
2. [Goal 2]
3. [Goal 3]

✅ Completed:
- [Item 1]
- [Item 2]

⏳ In Progress:
- [Item 1] - Owner: [Name], Status: [X%]
- [Item 2] - Owner: [Name], Status: [X%]

🚫 Blocked:
- [Item 1] - Blocker: [Description], Owner: [Name]

📊 Metrics:
| Metric | This Week | Last Week | Delta |
|--------|-----------|-----------|-------|
| [Metric 1] | [Value] | [Value] | [+/-] |
| [Metric 2] | [Value] | [Value] | [+/-] |

🎯 Next Week's Goals:
1. [Goal 1]
2. [Goal 2]

🚨 Risks/Issues:
- [Risk 1] - Mitigation: [Plan]
- [Risk 2] - Mitigation: [Plan]

👋 Needs Help:
- [Item 1] - From: [Person/Team]
```

---

## Document Control

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-02-14 | Initial action checklist |

---

**Document Version:** 1.0.0
**Status:** Active - Use for project management
**Next Review:** Weekly status meetings
