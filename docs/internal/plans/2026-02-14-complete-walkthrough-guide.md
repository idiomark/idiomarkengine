# PCP Authenticity Research - Complete Walkthrough Guide

**Date:** 2026-02-14
**Status:** Path C (Philosophical Research) - IRB Ready
**Protocol:** PCP-AUTH-2026-001

---

## Quick Reference: All Documents

| # | Document | Purpose | Link |
|---|----------|---------|------|
| **Research Plan** | 6-12 month research roadmap | [2026-02-14-pcp-authenticity-research-plan.md](2026-02-14-pcp-authenticity-research-plan.md) |
| **IRB Application** | Main submission document | [2026-02-14-irb-application-authenticity-research.md](2026-02-14-irb-application-authenticity-research.md) |
| **Appendix A** | Informed consent document | [2026-02-14-irb-appendix-a-consent-document.md](2026-02-14-irb-appendix-a-consent-document.md) |
| **Appendix B** | Data collection instruments | [2026-02-14-irb-appendix-b-data-instruments.md](2026-02-14-irb-appendix-b-data-instruments.md) |
| **Appendix C** | Privacy policy addendum | [2026-02-14-irb-appendix-c-privacy-addendum.md](2026-02-14-irb-appendix-c-privacy-addendum.md) |
| **Appendix D** | Demographic survey | [2026-02-14-irb-appendix-d-demographic-survey.md](2026-02-14-irb-appendix-d-demographic-survey.md) |
| **Appendix E** | Cognitive assessment battery | [2026-02-14-irb-appendix-e-cognitive-assessment-battery.md](2026-02-14-irb-appendix-e-cognitive-assessment-battery.md) |
| **Appendix F** | Authenticity judgment training | [2026-02-14-irb-appendix-f-authenticity-judgment-training.md](2026-02-14-irb-appendix-f-authenticity-judgment-training.md) |
| **Appendix G** | Security architecture | [2026-02-14-irb-appendix-g-security-architecture.md](2026-02-14-irb-appendix-g-security-architecture.md) |
| **Appendix H** | Community engagement plan | [2026-02-14-irb-appendix-h-community-engagement.md](2026-02-14-irb-appendix-h-community-engagement.md) |

**Total:** 10 documents, ~350 pages combined

---

## Document Navigation Guide

### For IRB Reviewers

**Start here:** [IRB Application](2026-02-14-irb-application-authenticity-research.md)

**Review order:**
1. IRB Application (main protocol) - 45 pages
2. Appendix A (Consent) - 20 pages
3. Appendix B (Instruments) - 35 pages
4. Appendix C (Privacy) - 40 pages
5. Appendix D (Survey) - 15 pages
6. Appendix E (Assessments) - 35 pages
7. Appendix F (Training) - 30 pages
8. Appendix G (Security) - 35 pages
9. Appendix H (Engagement) - 30 pages

**Key sections for IRB approval:**
- Risks & Benefits (Application, Section 5)
- Privacy & Data Protection (Application, Section 6 + Appendix C)
- Informed Consent Process (Application, Section 7 + Appendix A)
- Data Security (Appendix G)
- Vulnerable Populations (Application, Section 8)

### For Research Team

**Planning:** Start with [Research Plan](2026-02-14-pcp-authenticity-research-plan.md)
- 6 research phases with timelines
- Success metrics for each phase
- Integration with PCP binary format

**Implementation:** Reference appendices in order:
1. **B** (Instruments) - Build what participants will use
2. **G** (Security) - Implement protections before collecting data
3. **D** (Survey) - Set up data collection forms
4. **E** (Assessments) - Build cognitive testing platform
5. **F** (Training) - Prepare annotator training materials
6. **H** (Engagement) - Launch recruitment campaigns

**Compliance:** Keep A (Consent) and C (Privacy) accessible throughout study

### For Participants

**Read first:**
1. Appendix A (Consent) - Full explanation of study
2. Appendix C (Privacy) - How your data is protected

**Reference during participation:**
- Appendix B (Instruments) - How to use tools
- Appendix D (Survey) - What you'll be asked

---

## Study Overview: One-Page Summary

### What We're Studying

**Primary Question:** How do we computationally distinguish authentic human communication from performed, synthetic, or AI-generated content?

**Research Focus Areas:**
1. **Communication Authenticity** - Linguistic markers (idiolect, variance, self-correction)
2. **Cognitive Signatures** - Individual reasoning patterns
3. **Emotional Patterns** - Congruence between stated/linguistic/behavioral emotion
4. **Social Dynamics** - Context-dependent authenticity

### Study Design

| Aspect | Details |
|--------|----------|
| **Type** | Observational + Longitudinal Cohort |
| **Duration** | 12 months per participant |
| **Sample Size** | 500 (initial), 2,000 (expanded) |
| **Compensation** | Up to $390/participant |

### Data Collected

| Data Type | Source | Optional? |
|-----------|--------|-----------|
| Communication text | Participant-provided exports | ✅ Yes |
| Communication metadata | Browser extension / mobile app | ✅ Yes |
| Demographics | Survey | ✅ Yes (all questions) |
| Cognitive assessments | Online tasks | ❌ Required (if participating) |
| Emotional baselines | Self-report | ❌ Required |
| Authenticity ratings | Participant judgments | ❌ Required |

### Privacy Protections

✅ **AES-256-GCM encryption** (per-participant keys)
✅ **Pseudonymization** (random IDs, no names in research data)
✅ **Certificate of Confidentiality** (protects against compelled disclosure)
✅ **5-year retention** (automatic deletion after)
✅ **Withdrawal anytime** (complete deletion within 30 days)

### Research Phases

| Phase | Months | Focus |
|-------|---------|-------|
| **1. Communication Authenticity** | 1-2 | Linguistic markers, idiolect detection |
| **2. Cognitive Signatures** | 3-4 | Reasoning patterns, problem-solving style |
| **3. Emotional Patterns** | 5-6 | Emotional congruence detection |
| **4. Social Dynamics** | 7-8 | Context-dependent authenticity |
| **5. Essence Framework** | 9-10 | Unified model, essence compression |
| **6. Validation** | 11-12 | Human evaluation, publication |

---

## Document Relationships

```
┌─────────────────────────────────────────────────────────────┐
│                    RESEARCH PLAN                           │
│                    (Master Roadmap)                     │
└───────────────────────┬─────────────────────────────────┘
                        │
        ┌───────────────┼───────────────┐
        │               │               │
        ▼               ▼               ▼
┌───────────────┐ ┌───────────────┐ ┌───────────────┐
│   IRB         │ │  Research    │ │  Integration  │
│  Application  │ │  Outputs     │ │   with PCP    │
└───────┬───────┘ └───────┬───────┘ └───────┬───────┘
        │                 │                   │
        │         ┌───────┴───────┐         │
        │         │               │         │
        ▼         ▼               ▼         ▼
┌─────────────────────────────────────────────────┐
│              APPENDICES A-H                   │
│  (Detailed Implementation & Compliance)    │
└─────────────────────────────────────────────────┘
        │
        ├─────────────────────────────────────┐
        │
        ├─ A: Consent (Participant-facing)
        ├─ B: Instruments (Tools & platforms)
        ├─ C: Privacy (Data protection)
        ├─ D: Survey (Data collection)
        ├─ E: Assessments (Cognitive testing)
        ├─ F: Training (Annotator preparation)
        ├─ G: Security (Architecture & compliance)
        └─ H: Engagement (Community & recruitment)
```

---

## Phase-by-Phase Walkthrough

### Phase 1: Setup & IRB Approval (Months 1-2)

**Goal:** Get IRB approval, set up infrastructure

**Documents to use:**
- [IRB Application](2026-02-14-irb-application-authenticity-research.md) - Submit to IRB
- [Appendix G](2026-02-14-irb-appendix-g-security-architecture.md) - Implement security architecture

**Action items:**
1. Submit IRB application (all 10 documents)
2. Set up encrypted cloud infrastructure (Appendix G specs)
3. Implement HSM for key management
4. Configure VPC with network segmentation
5. Set up monitoring & alerting (SIEM, CloudWatch)
6. Prepare for IRB questions/revisions

**Success criteria:**
- ✅ IRB approval received
- ✅ Security architecture implemented
- ✅ Data storage encrypted and tested

---

### Phase 2: Pilot Cohort (Months 3-4)

**Goal:** Test everything with 50 participants

**Documents to use:**
- [Appendix A](2026-02-14-irb-appendix-a-consent-document.md) - Consent process
- [Appendix B](2026-02-14-irb-appendix-b-data-instruments.md) - Deploy instruments
- [Appendix D](2026-02-14-irb-appendix-d-demographic-survey.md) - Deploy survey
- [Appendix E](2026-02-14-irb-appendix-e-cognitive-assessment-battery.md) - Deploy assessments
- [Appendix H](2026-02-14-irb-appendix-h-community-engagement.md) - Launch recruitment

**Action items:**
1. Launch recruitment campaign (Appendix H)
2. Onboard first 50 participants
3. Collect baseline data (surveys, assessments)
4. Test all instruments (browser extension, mobile app, web portal)
5. Validate data collection pipelines
6. Gather pilot feedback

**Success criteria:**
- ✅ 50 participants complete baseline
- ✅ All instruments working correctly
- ✅ Data encrypted and stored properly
- ✅ Participant satisfaction ≥4.0/5.0

---

### Phase 3: Full Recruitment (Months 5-6)

**Goal:** Scale to 500 participants

**Documents to use:**
- [Appendix H](2026-02-14-irb-appendix-h-community-engagement.md) - Scale recruitment

**Action items:**
1. Analyze pilot feedback, fix issues
2. Expand recruitment to multiple channels
3. Onboard 450 additional participants
4. Collect baseline data from all 500
5. Begin longitudinal tracking (monthly check-ins)

**Success criteria:**
- ✅ 500 participants enrolled
- ✅ 400+ complete baseline phase
- ✅ Retention >80% after first month

---

### Phase 4: Longitudinal Data Collection (Months 7-18)

**Goal:** Collect 12 months of data from participants

**Documents to use:**
- [Appendix B](2026-02-14-irb-appendix-b-data-instruments.md) - Maintain instruments
- [Appendix F](2026-02-14-irb-appendix-f-authenticity-judgment-training.md) - Train annotators (Month 12)

**Action items:**
1. Monthly check-ins with all active participants
2. Process communication data uploads
3. Monitor data quality and completeness
4. Train annotators on authenticity judgment (Month 12)
5. Begin validation phase (annotators rate examples)

**Success criteria:**
- ✅ 70% retention (350 participants complete 12 months)
- ✅ 500,000+ messages collected
- ✅ 50,000+ cognitive assessments
- ✅ Annotators achieve ≥70% agreement with experts

---

### Phase 5: Analysis & Modeling (Months 19-22)

**Goal:** Build authenticity detection models

**Documents to use:**
- [Research Plan](2026-02-14-pcp-authenticity-research-plan.md) - Reference research questions

**Action items:**
1. Extract features from collected data
2. Train communication authenticity model
3. Train cognitive signature detector
4. Train emotional congruence model
5. Build unified authenticity framework
6. Validate models with held-out data

**Success criteria:**
- ✅ Communication model >85% accuracy
- ✅ Cognitive signature >95% identification accuracy
- ✅ Emotional congruence >75% accuracy
- ✅ Unified model >90% accuracy

---

### Phase 6: Validation & Publication (Months 23-24)

**Goal:** Human evaluation, academic publication

**Documents to use:**
- [Appendix F](2026-02-14-irb-appendix-f-authenticity-judgment-training.md) - Validation tasks
- [Appendix H](2026-02-14-irb-appendix-h-community-engagement.md) - Results dissemination

**Action items:**
1. Collect human authenticity judgments
2. Calculate human-model agreement
3. Write academic papers (4 target venues)
4. Submit to conferences/journals
5. Share results with participants
6. Publish open-source toolkit

**Success criteria:**
- ✅ Human-model agreement >0.8 (Cohen's kappa)
- ✅ 4 papers submitted for peer review
- ✅ Open-source toolkit released
- ✅ Results shared with all participants

---

## Key Concepts Summary

### Authenticity Framework

**Four layers of analysis:**

| Layer | Measures | Output |
|-------|----------|--------|
| **Communication** | Linguistic markers (idiolect, variance, self-correction) | Authenticity signals |
| **Cognitive** | Reasoning patterns, problem-solving style | Cognitive signature |
| **Emotional** | Congruence (stated vs. linguistic vs. behavioral) | Emotional baseline |
| **Social** | Context-dependent authenticity | Context profiles |

**Three categories of communication:**
- **Genuine (G)** - Reflects true thoughts/feelings
- **Performed (P)** - Doesn't reflect true state (social, corporate)
- **Synthetic (S)** - AI-generated, not human

### Cognitive Signature

**Each participant has unique cognitive fingerprint:**

```typescript
{
  problem_solving_style: "communicator" | "reducer" | "resource-seeker" | "optimizer" | "negotiator",
  information_preference: "minimal" | "light" | "moderate" | "comprehensive" | "exhaustive",
  risk_tolerance: "averse" | "neutral" | "seeking",
  learning_style: "immediate" | "gradual" | "resistant",
  uncertainty_tolerance: "anxious" | "neutral" | "comfortable"
}
```

### Privacy Model

**Participant-controlled:**
- Granular consent (opt-in for each data type)
- Section-level permissions (from binary format spec)
- Withdrawal anytime (data deleted within 30 days)

**Security layers:**
1. Application-level encryption (AES-256-GCM)
2. Transport encryption (TLS 1.3)
3. Storage encryption (AES-256-GCM, keys in HSM)

---

## FAQ: Common Questions

### About the Study

**Q: Why are we doing this research?**
A: AI-generated content is increasing. We need tools to distinguish authentic human communication from synthetic/ performed content to protect against deception and preserve digital identity.

**Q: What's the end goal?**
A: A computational framework for detecting authenticity, open-sourced for public benefit, potentially integrated into PCP platform as optional feature (with separate consent).

**Q: Why 12 months?**
A: Authenticity patterns may shift over time. Longitudinal data lets us distinguish stable traits from temporary states.

**Q: What if you can't detect authenticity?**
A: Null result is still valuable science. We'll publish what we learn, even if it's "authenticity is harder to detect than expected."

### About Participation

**Q: Who can participate?**
A: Adults 18-65 who are active in digital communication (50+ messages/week), fluent in English.

**Q: What if I don't want to share my messages?**
A: You can share metadata only (timestamps, platforms, counts) and still participate.

**Q: Will I see my "authenticity score"?**
A: No. Individual scores are not provided. You'll receive aggregate insights about communication patterns, but not a judgment of authenticity.

**Q: Can my employer/insurer see this?**
A: No. Certificate of Confidentiality protects against compelled disclosure. Data is never shared with third parties without explicit consent.

### About Data & Privacy

**Q: What if there's a data breach?**
A: All data is encrypted (AES-256-GCM). Breached data would be unreadable without keys (stored in separate HSM). We'd notify you within 24 hours and provide credit monitoring if identifying information exposed.

**Q: What happens after 5 years?**
A: Your data is automatically deleted. If you want it deleted sooner, request deletion anytime.

**Q: Can I publish this myself?**
A: No individual data can be published. Aggregate results (statistics, findings) can be shared.

**Q: Will AI be trained on my data?**
A: Yes, but: (1) Models trained on de-identified data only, (2) No commercial use without separate consent, (3) You can request deletion anytime.

### About Research Outputs

**Q: What papers will be published?**
A: Target venues: CHI, ACL, EMNLP, PNAS (see Research Plan, Phase 6)

**Q: Will I be named?**
A: No. All results published in aggregate form. No individual identification.

**Q: Will the tools be open-source?**
A: Yes. All models and code will be published open-source (trained on de-identified data).

**Q: How does this integrate with PCP?**
A: If successful, authenticity profiles may become optional section in PCP binary format (see [Binary Format Spec](2026-02-13-pcp-binary-format-specification.md)). Always opt-in, always separate consent.

---

## Next Steps: Immediate Actions

### Week 1: IRB Preparation

| Action | Owner | Status |
|--------|-------|--------|
| Review all 10 documents for completeness | PI | ⏳ |
| Format for IRB submission (PDF, bookmarks) | PI | ⏳ |
| Prepare IRB cover letter | PI | ⏳ |
| Identify IRB submission requirements | Admin | ⏳ |
| Schedule pre-submission meeting with IRB | PI | ⏳ |

### Week 2: IRB Submission

| Action | Owner | Status |
|--------|-------|--------|
| Submit application + appendices to IRB | PI | ⏳ |
| Attend IRB pre-review meeting | PI | ⏳ |
| Address IRB questions/revisions | PI | ⏳ |
| Receive approval (target: Week 4) | PI | ⏳ |

### Week 3: Infrastructure Setup (in parallel)

| Action | Owner | Status |
|--------|-------|--------|
| Set up VPC with network segmentation | DevOps | ⏳ |
| Deploy encrypted database (PostgreSQL) | DevOps | ⏳ |
| Configure object storage with encryption | DevOps | ⏳ |
| Set up HSM for key management | Security | ⏳ |
| Configure monitoring & alerting | DevOps | ⏳ |
| Test data encryption pipeline | DevOps | ⏳ |

### Week 4: Instrument Development

| Action | Owner | Status |
|--------|-------|--------|
| Build web portal (upload, surveys) | Engineering | ⏳ |
| Build browser extension (metadata logging) | Engineering | ⏳ |
| Build mobile app (iOS + Android) | Engineering | ⏳ |
| Build cognitive assessment platform | Engineering | ⏳ |
| Build annotator training platform | Engineering | ⏳ |
| Test all instruments end-to-end | QA | ⏳ |

### Week 5-6: Pilot Recruitment

| Action | Owner | Status |
|--------|-------|--------|
| Launch recruitment campaign (Appendix H) | Community | ⏳ |
| Onboard first 50 pilot participants | Research | ⏳ |
| Collect baseline data from pilots | Research | ⏳ |
| Gather pilot feedback | Research | ⏳ |
| Analyze pilot data, fix issues | Research | ⏳ |

### Month 3+: Full Study

See Phase-by-Phase Walkthrough above.

---

## Success Metrics: Study Level

| Metric | Target | Measurement |
|--------|--------|-------------|
| **IRB approval** | Month 2 | IRB letter |
| **Participant recruitment** | 500 by Month 6 | Enrollment count |
| **Retention rate** | ≥70% complete 12 months | Completion rate |
| **Data collected** | 500K+ messages, 50K+ assessments | Database metrics |
| **Model performance** | Communication >85%, Cognitive >95%, Unified >90% | Validation accuracy |
| **Human agreement** | >0.8 Cohen's kappa | Inter-rater reliability |
| **Publications** | 4 peer-reviewed papers | Acceptance letters |
| **Open-source release** | Toolkit on GitHub | Repository + stars |
| **Participant satisfaction** | ≥4.2/5.0 | Quarterly survey |

---

## Risk Mitigation Summary

| Risk | Mitigation | Status |
|------|-----------|--------|
| **IRB rejection** | Strong privacy protections, minimal risk, Certificate of Confidentiality | ⏳ Pending IRB review |
| **Low recruitment** | Multiple channels, compensation, PCP community leverage | ⏳ Monitor during pilot |
| **High dropout** | Engagement plan, fair compensation, easy withdrawal | ⏳ Monitor longitudinally |
| **Data breach** | AES-256-GCM, HSM, network segmentation, monitoring | ⏳ Architecture implemented |
| **Model underperforms** | Null result is valid, publish anyway | ⏳ Unknown until analysis |
| **Publication rejection** | Target multiple venues, arXiv preprint fallback | ⏳ Unknown until submission |

---

## Contacts & Resources

### Research Team

| Role | Name (TBD) | Email |
|------|-------------|-------|
| **Principal Investigator** | [To be assigned] | pi@pcp-protocol.org |
| **Co-Principal Investigator** | [To be assigned] | co-pi@pcp-protocol.org |
| **Data Manager** | [To be assigned] | data@pcp-protocol.org |
| **Community Manager** | [To be assigned] | community@pcp-protocol.org |

### Study Contacts

| Purpose | Contact |
|----------|---------|
| **General questions** | study-info@pcp-protocol.org |
| **Withdrawal requests** | study-withdrawal@pcp-protocol.org |
| **Data access requests** | data-access@pcp-protocol.org |
| **Privacy concerns** | privacy@pcp-protocol.org |
| **Security incidents** | security@pcp-protocol.org |
| **IRB communication** | irb@pcp-protocol.org |

### Resources

| Resource | Link |
|----------|------|
| **Study website** | [To be created] /authenticity-study |
| **Consent form** | [To be created] /authenticity-study/consent |
| **Participant portal** | [To be created] /authenticity-study/portal |
| **Discord server** | [Existing] discord.gg/pcp-protocol |
| **GitHub repo** | [To be created] github.com/pcp-protocol/authenticity-research |

---

## Document Control

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-02-14 | Initial walkthrough guide |

---

**Document Version:** 1.0.0
**IRB Protocol Number:** PCP-AUTH-2026-001
**Status:** Complete - Ready for IRB Submission
**Last Updated:** 2026-02-14

---

## Quick Checklist: Ready to Submit?

**Documentation:**
- ✅ Research plan complete
- ✅ IRB application complete
- ✅ All 8 appendices complete
- ✅ Walkthrough guide complete

**Pre-Submission:**
- ⏳ All documents reviewed for consistency
- ⏳ Formatted as PDFs for IRB
- ⏳ IRB cover letter written
- ⏳ Submission requirements confirmed

**Pre-Study (After Approval):**
- ⏳ Infrastructure security implemented
- ⏳ Data instruments built and tested
- ⏳ Recruitment campaign launched
- ⏳ Research team hired/trained

**Status:** 🟢 **Ready for IRB submission** (all documents complete)
