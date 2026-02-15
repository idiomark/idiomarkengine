# IRB Application: Computational Authenticity Research

**Protocol Title:** Computational Modeling of Human Authenticity in Digital Communication
**Protocol Number:** PCP-AUTH-2026-001
**Submission Date:** 2026-02-14
**Principal Investigator:** PCP Protocol Team
**Institution:** PCP Foundation
**Review Category:** Social & Behavioral Research

---

## Study Description

### Title
Computational Modeling of Human Authenticity in Digital Communication: A Multi-Modal Analysis of Linguistic, Cognitive, Emotional, and Social Signals

### Purpose

This study aims to develop computational methods for distinguishing authentic human communication from performed, synthetic, or degraded communication through analysis of:

1. **Linguistic markers** - Patterns in syntax, vocabulary, and structure that correlate with authentic expression
2. **Cognitive signatures** - Individual reasoning patterns, decision-making approaches, and knowledge organization
3. **Emotional congruence** - Alignment between stated emotions, linguistic cues, and behavioral context
4. **Social dynamics** - How authenticity varies across relationship contexts and communication environments

**Long-term Goal:** Develop privacy-preserving tools that help individuals understand and control their digital authenticity while preventing deception and manipulation in digital communication.

### Background

**Problem Statement:**
- Rising volume of AI-generated synthetic content makes authenticity detection increasingly important
- Limited research on computational markers of authentic human communication
- No unified framework integrating linguistic, cognitive, emotional, and social signals

**Literature Support:**
- Pennebaker (2011) on linguistic style matching and authenticity
- Newman et al. (2020) on deception detection in digital communication
- Vickyakov et al. (2022) on personality consistency across contexts

### Study Design

**Type:** Observational + Longitudinal Cohort
**Duration:** 12 months per participant
**Sample Size:** 500 participants (initial), 2,000 (expanded)

#### Data Collection Phases

| Phase | Duration | Data Type | Frequency |
|-------|----------|-----------|------------|
| **Baseline** | 2 weeks | Communication samples, cognitive tests, emotional baselines | Daily |
| **Longitudinal** | 12 months | Passive communication logging, monthly assessments | Continuous / Monthly |
| **Validation** | 2 weeks | Authenticity judgments, feedback on model outputs | One-time |

---

## Participant Population

### Inclusion Criteria

- Age 18-65
- Active digital communication (≥50 messages/week across platforms)
- Fluent in English
- Willing to provide informed consent
- Access to required communication platforms (email, messaging, or social media)

### Exclusion Criteria

- Inability to provide informed consent
- Participation in conflicting research study
- Professional actors/performers (confounds authenticity measurement)

### Recruitment Methods

| Method | Target | Description |
|---------|--------|-------------|
| **PCP Community** | 200 participants | Existing users interested in personality analysis |
| **Online Platforms** | 200 participants | Reddit, Twitter, Discord communities interested in privacy/data rights |
| **University Participant Pool** | 100 participants | Partner universities (Stanford, MIT, CMU) |
| **Paid Recruitment** | 1,500 participants (expanded) | Prolific, ResearchBox for demographic diversity |

### Compensation

| Participant Contribution | Compensation |
|-------------------------|--------------|
| Baseline phase completion | $50 |
| Monthly longitudinal check-ins | $20/month |
| Validation phase completion | $100 |
| **Maximum (12-month participation)** | **$390** |

---

## Risks & Benefits

### Potential Risks

| Risk | Severity | Likelihood | Mitigation |
|-------|----------|------------|------------|
| **Privacy breach** | High | Low | AES-256 encryption, separate keys, data minimization |
| **Psychological discomfort** | Medium | Low | Counseling resources, opt-out at any time |
| **Authenticity manipulation anxiety** | Medium | Low | No feedback on individual authenticity scores, research-only access |
| **Identification from data** | Medium | Low | Pseudonymization, aggregation, strict access controls |
| **Data misuse** | High | Very Low | License restrictions, no commercial use without explicit consent |

### Potential Benefits

| Benefit | Recipient |
|---------|-----------|
| **Personal authenticity insights** | Participants receive summary report |
| **Advancement of knowledge** | Scientific community |
| **Improved AI detection tools** | Society (reduced synthetic content) |
| **Privacy-preserving authenticity tools** | Future users of PCP platform |

### Risk-Benefit Analysis

**Conclusion:** Risks are minimal and mitigated through encryption, pseudonymization, and strict access controls. Benefits to scientific knowledge and future tool development justify minimal risk to participants.

---

## Privacy & Data Protection

### Data Collection

| Data Type | Source | Retention | Access |
|-----------|--------|-----------|--------|
| **Communication text** | Participant-provided exports | 5 years, then deleted | PI, Co-PI, Data Analyst |
| **Metadata** | Timestamps, platform types | 5 years, then deleted | PI, Co-PI, Data Analyst |
| **Demographics** | Self-report (age, gender, etc.) | 5 years, then deleted | PI, Co-PI |
| **Cognitive assessments** | In-study tasks | 5 years, then deleted | PI, Co-PI |
| **Authenticity judgments** | Annotator ratings | 5 years, then deleted | PI, Co-PI, Annotators |

### Data Security Measures

**Encryption:**
- At rest: AES-256-GCM with per-participant keys
- In transit: TLS 1.3
- Key management: Hardware security module (HSM)

**Access Controls:**
- Role-based access control (RBAC)
- Multi-factor authentication required
- Audit logging of all data access
- Data access reviewed quarterly by IRB

**De-identification:**
- Participant IDs randomly generated (no identifiers)
- Communication data scrubbed of names, emails, phone numbers
- Optional metadata suppressed (location, device IDs)

**Data Storage:**
- Primary: Encrypted cloud storage (us-east-1 region)
- Backup: Encrypted, access-controlled cold storage
- No data stored on personal devices

### Data Sharing

**Open Science Commitment:**
- De-identified datasets shared via academic repositories
- Models shared (trained on de-identified data only)
- No raw communication data shared publicly
- Data use agreements required for external researchers

**Commercial Use:**
- No commercial use without separate explicit consent
- Participants retain ownership of their communication data
- Research results cannot be used for advertising or profiling

---

## Informed Consent Process

### Consent Documents

1. **Information Sheet** (2 pages) - Study overview, risks, benefits, contact info
2. **Consent Form** (1 page) - Explicit consent for each data type
3. **Withdrawal Form** (1 page) - Instructions for data deletion

### Consent Process Flow

```
1. Participant expresses interest
   ↓
2. Receive information sheet (24-hour review period)
   ↓
3. Q&A session with researcher (email or video call)
   ↓
4. Electronic signature on consent form
   ↓
5. Granular data consent (opt-in for each type):
   □ Communication text
   □ Metadata (timestamps, platforms)
   □ Demographics
   □ Cognitive assessments
   □ Monthly check-ins
   ↓
6. Participant receives copy of signed consent
   ↓
7. Baseline data collection begins
```

### Right to Withdraw

- **Any time:** Stop data collection, request deletion
- **Within 30 days:** Complete data deletion (including backups)
- **After 30 days:** Data deletion from active use, may remain in compressed/de-identified form in previously generated models
- **No penalty:** Full compensation for completed phases

---

## Vulnerable Populations

### Special Considerations

| Population | Risk | Mitigation |
|-------------|------|------------|
| **Minors (18-20)** | Higher privacy sensitivity | Parental consent required, enhanced data protection |
| **Non-native English speakers** | Language barrier effects authenticity | Exclude from analysis, full compensation |
| **Individuals with mental health conditions** | Potential discomfort | Resources provided, opt-out emphasized |

### Additional Protections

- Enhanced consent review period (48 hours)
- Check-in calls at 1, 6, 12 months for well-being
- Immediate data deletion upon request
- Counseling resources provided regardless of withdrawal reason

---

## Confidentiality

### Who Will Know You're in the Study?

- **Study team only:** PI, Co-PI, research assistants, data analysts
- **NOT shared:** Employers, insurance companies, government, family members

### Publication

- Results published in aggregate form only
- No individual participants identified
- Pseudonyms used in case examples
- No direct quotes longer than 20 words without explicit permission

### Certificate of Confidentiality

- We will seek Certificate of Confidentiality from NIH
- Protects against compelled disclosure (legal subpoenas)
- Applies to all data collected under this protocol

---

## Compensation Details

### Payment Schedule

| Milestone | Payment | Method |
|-----------|----------|--------|
| Consent + Baseline completion | $50 | PayPal, Venmo, or gift card |
| Monthly check-in completed | $20 | PayPal, Venmo, or gift card |
| Validation phase completion | $100 | PayPal, Venmo, or gift card |

### Payment Security

- Payments made within 7 days of milestone completion
- No payment for partial milestone completion
- Gift cards available for privacy-sensitive participants
- Payment records separate from research data

---

## Study Timeline

| Phase | Start | End | Participants |
|-------|-------|-----|-------------|
| **IRB Approval** | 2026-02 | 2026-03 | N/A |
| **Pilot (50 participants)** | 2026-04 | 2026-05 | 50 |
| **Full Recruitment** | 2026-06 | 2026-08 | 500 |
| **Baseline Data Collection** | 2026-06 | 2026-09 | 500 |
| **Longitudinal Phase** | 2026-09 | 2027-09 | 500 |
| **Validation Phase** | 2027-08 | 2027-10 | 500 |
| **Analysis & Publication** | 2027-10 | 2028-02 | N/A |

---

## Research Team

| Role | Name | Qualifications |
|-------|------|----------------|
| **Principal Investigator** | [To be assigned] | PhD in Computer Science/HCI, 5+ years behavioral research |
| **Co-Principal Investigator** | [To be assigned] | PhD in Psychology/Cognitive Science |
| **Data Manager** | [To be assigned] | CITI training, 3+ years research data management |
| **Research Assistants** | 3 FTE | CITI training, weekly supervision |

### Training Requirements

- All team members complete CITI Human Subjects Research training
- All team members complete HIPAA privacy training
- All team members complete cybersecurity awareness training
- Documentation of training on file

---

## Conflict of Interest

### Potential Conflicts

| Conflict | Management Plan |
|-----------|-----------------|
| **PCP Platform commercialization** | Research data separate from product, no commercial use without additional consent |
| **Publication vs. patent** | Pre-print publication within 6 months, defensive patents only |
| **Participant compensation (PCP tokens)** | Offer USD equivalent option, no coercion to accept tokens |

### Disclosure

- All conflicts disclosed in informed consent document
- IRB notified of new conflicts within 30 days
- Participants may request conflict of interest summary at any time

---

## Quality Assurance

### Data Quality Monitoring

- Weekly data pipeline validation checks
- Monthly completeness reports
- Quarterly IRB data access review
- Annual security audit by third party

### Adverse Event Reporting

| Event Type | Reporting Timeline |
|-------------|-------------------|
| **Data breach** | Immediately (within 24 hours) |
| **Participant distress** | Within 48 hours |
| **Protocol deviation** | Within 5 days |
| **Unanticipated problem** | Within 10 days |

---

## Regulatory Compliance

### Applicable Regulations

- **45 CFR 46** - Common Rule (human subjects protections)
- **21 CFR 11** - Electronic signatures/records (for e-consent)
- **GDPR Article 9** - Special category data processing (EU participants)
- **CCPA** - California Consumer Privacy Act (CA residents)
- **FERPA** - If recruiting students (education records)

### International Considerations

| Region | Additional Requirement |
|--------|------------------------|
| **EU/UK** | GDPR compliance, explicit data processing consent |
| **Canada** | TCPS 2 compliance, Research Ethics Board approval |
| **Australia** | National Statement on Ethical Conduct approval |

---

## Attachments

1. **Appendix A:** Informed Consent Document
2. **Appendix B:** Data Collection Instruments
3. **Appendix C:** Privacy Policy & Data Protection Addendum
4. **Appendix D:** Demographic Survey
5. **Appendix E:** Cognitive Assessment Battery
6. **Appendix F:** Authenticity Judgment Training Materials
7. **Appendix G:** Data Security Architecture Diagram
8. **Appendix H:** Community Engagement Plan

---

## Certification

### Principal Investigator Attestation

I certify that:
- [x] I have completed human subjects protection training
- [x] I have completed HIPAA privacy training
- [x] The protocol accurately describes the research
- [x] Risks have been minimized to extent possible
- [x] Risks are reasonable in relation to benefits
- [x] Selection of participants is equitable
- [x] Informed consent will be documented
- [x] Privacy and confidentiality protections are adequate
- [x] Additional protections for vulnerable populations are included

**Signature:** ______________________
**Date:** ______________________

### Department Chair Attestation

I certify that:
- [x] The PI is qualified to conduct this research
- [x] Departmental resources are adequate
- [x] The research is scientifically valid

**Signature:** ______________________
**Date:** ______________________

---

## IRB Review Checklist

| Category | Complete? |
|----------|-----------|
| **Study Description** | ✅ Complete |
| **Risks & Benefits** | ✅ Complete |
| **Subject Population** | ✅ Complete |
| **Recruitment & Consent** | ✅ Complete |
| **Privacy & Confidentiality** | ✅ Complete |
| **Data Security** | ✅ Complete |
| **Compensation** | ✅ Complete |
| **Conflict of Interest** | ✅ Complete |
| **Quality Assurance** | ✅ Complete |
| **Regulatory Compliance** | ✅ Complete |
| **Appendices Complete** | ⏳ Pending |

---

## Submission Status

| Item | Status | Date |
|------|--------|------|
| **Protocol document** | Complete | 2026-02-14 |
| **Informed consent (Appendix A)** | Pending | - |
| **Data instruments (Appendix B)** | Pending | - |
| **Privacy addendum (Appendix C)** | Pending | - |
| **Submit to IRB** | Pending | - |
| **IRB review** | Pending | - |
| **Approval received** | Pending | - |

---

**Document Version:** 1.0.0
**IRB Protocol Number:** PCP-AUTH-2026-001
**Status:** Ready for Appendices & Submission
**Last Updated:** 2026-02-14
