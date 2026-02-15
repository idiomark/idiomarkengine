# Appendix C: Privacy Policy & Data Protection Addendum

**IRB Protocol Number:** PCP-AUTH-2026-001
**Version:** 1.0
**Date:** 2026-02-14

---

## Privacy Commitment

We are committed to protecting your privacy. This addendum explains in detail how we collect, store, protect, and use your data.

---

## Data Collection: What We Collect

### Communication Data

| Data Type | Description | Example |
|-----------|-------------|---------|
| **Message content** | Text of messages you choose to share | "Hey, how's it going?" |
| **Message metadata** | When, where, how many | 2026-02-14, 3:45 PM, WhatsApp, 15 messages |

### Assessment Data

| Data Type | Description | Example |
|-----------|-------------|---------|
| **Demographics** | Age, gender, education, occupation | 32, female, Master's degree, Software Engineer |
| **Cognitive responses** | Your answers to problem-solving tasks | "I chose to gather more information before deciding" |
| **Emotional baselines** | Your self-reported emotions | "I felt happy when sending this message" |
| **Monthly surveys** | Communication pattern updates | "I've been messaging more frequently this month" |

### Automatically Collected Data (Optional)

| Data Type | Description | Example |
|-----------|-------------|---------|
| **Timestamps** | When you send/receive messages | 2026-02-14T15:45:32Z |
| **Platform usage** | Which platforms you use | iMessage, Slack, Discord |
| **Message counts** | How many messages | 47 messages today |

---

## Data Storage: How We Protect Your Data

### Encryption Standards

```
Your Data (in transit)
   ↓
TLS 1.3 Encryption (web standard)
   ↓
Our Servers
   ↓
AES-256-GCM Encryption (banking standard)
   ↓
Per-Participant Encryption Keys
   ↓
Hardware Security Module (HSM) stores keys
```

### Storage Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     DATA STORAGE DESIGN                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                │
│  Primary Storage (us-east-1):                                  │
│  ├─ Encrypted cloud storage (AWS S3 or equivalent)           │
│  ├─ AES-256 encryption at rest                                │
│  ├─ Per-participant encryption keys                            │
│  └─ Keys stored in separate HSM                                │
│                                                                │
│  Backup Storage:                                                 │
│  ├─ Encrypted cold storage                                     │
│  ├─ Same encryption standards as primary                        │
│  ├─ Access-controlled (different team from primary)            │
│  └─ Tested monthly for restoration                             │
│                                                                │
│  NO Data On Personal Devices:                                   │
│  └─ All data stored on our servers only                       │
│                                                                │
└─────────────────────────────────────────────────────────────────┘
```

### Access Control

```
┌─────────────────────────────────────────────────────────────────┐
│                    ACCESS CONTROL MATRIX                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                │
│  Principal Investigator (PI):                                   │
│  ├─ ✓ All data access                                         │
│  ├─ ✓ Can approve new team members                            │
│  └─ ✓ Responsible for data protection                         │
│                                                                │
│  Co-Principal Investigator (Co-PI):                             │
│  ├─ ✓ All data access                                         │
│  └─ ✓ Can access for analysis only                            │
│                                                                │
│  Data Analysts:                                                 │
│  ├─ ✓ De-identified data only                                 │
│  ├─ ✗ No access to identifying information                    │
│  └─ ✓ Access logged and reviewed                             │
│                                                                │
│  Research Assistants:                                           │
│  ├─ ✓ De-identified data only                                 │
│  ├─ ✓ Only for assigned participants                          │
│  └─ ✓ Access time-limited                                     │
│                                                                │
│  IT/Security Staff:                                             │
│  ├─ ✓ Infrastructure access (not data)                         │
│  └─ ✓ No access to participant data                            │
│                                                                │
│  External Collaborators:                                         │
│  ├─ ✓ De-identified data only                                 │
│  ├─ ✗ No direct database access                                │
│  └─ ✓ Data use agreement required                              │
│                                                                │
└─────────────────────────────────────────────────────────────────┘
```

---

## Data Use: How We Use Your Data

### Permitted Uses

✅ **Research Analysis**
- Linguistic pattern analysis
- Cognitive signature detection
- Emotional congruence modeling
- Social dynamics mapping

✅ **Academic Publication**
- Aggregate results only
- No individual identification
- No direct quotes >20 words without explicit permission

✅ **Model Training**
- Machine learning models for authenticity detection
- Models trained on de-identified data only
- No commercial use without separate explicit consent

### Prohibited Uses

❌ **Commercial Use**
- No selling your data
- No using your data for advertising
- No sharing with commercial partners without separate consent

❌ **Individual Profiling**
- No providing authenticity scores to employers
- No providing authenticity scores to insurance companies
- No providing authenticity scores to any third party

❌ **Surveillance**
- No monitoring your communications outside the study
- No sharing with government agencies
- No using data for law enforcement (compelled disclosure requires Certificate of Confidentiality)

---

## Data Sharing: Who We Share With

### Internal Sharing

| Team | Data Shared | Purpose |
|------|--------------|----------|
| **PI, Co-PI** | All data | Study oversight, analysis |
| **Data analysts** | De-identified only | Pattern analysis, modeling |
| **Research assistants** | De-identified only | Annotation, labeling |
| **IRB** | De-identified samples | Compliance review |

### External Sharing

| Recipient | Data Shared | Purpose | Requires? |
|-----------|--------------|----------|-----------|
| **Academic collaborators** | De-identified only | Independent analysis | Data Use Agreement |
| **Academic repositories** | De-identified only | Open science | Your consent |
| **General public** | Aggregate results | Publication | No consent needed |

### Data Use Agreement (DUA)

All external recipients must sign a DUA that prohibits:
- [ ] Attempting to re-identify participants
- [ ] Sharing data with third parties
- [ ] Commercial use of any kind
- [ ] Contacting participants
- [ ] Publishing identifiable information

---

## Data Retention: How Long We Keep Your Data

### Retention Schedule

| Data Type | Retention Period | Reason |
|-----------|------------------|--------|
| **Communication data** | 5 years from study end | Publication, validation, replication |
| **Assessment responses** | 5 years from study end | Publication, validation, replication |
| **Demographics** | 5 years from study end | Publication, validation, replication |
| **Metadata** | 5 years from study end | Publication, validation, replication |
| **Identifying info** | 5 years from study end | Compliance, contact |

### Deletion Process

```
Withdrawal Request
   ↓
Data Marked for Deletion (within 24 hours)
   ↓
Active Use Deleted (within 7 days)
   ↓
Backups Marked for Deletion
   ↓
Backups Deleted (within 30 days)
   ↓
Certificate of Destruction Issued
```

**After 30 days:** Data may remain in compressed form in previously trained models.

---

## Data Rights: Your Rights Over Your Data

### Right to Access

You may request:
- [ ] **Copy of all your data** (within 30 days)
- [ ] **Summary of how your data was used** (within 30 days)
- [ ] **List of who accessed your data** (within 30 days)

### Right to Correction

You may request:
- [ ] **Correct inaccurate demographic data**
- [ ] **Update contact information**

### Right to Deletion

You may request:
- [ ] **Delete all your data** (within 30 days = complete deletion)
- [ ] **Delete specific data types** (e.g., delete communication text only)

### Right to Restrict Processing

You may request:
- [ ] **Stop collecting new data** (we stop within 24 hours)
- [ ] **Limit use of your data** (e.g., use for publication but not modeling)

### Right to Data Portability

You may request:
- [ ] **Export your data** (in machine-readable format)
- [ ] **Transfer to another study** (if allowed by IRB)

---

## Geographic Data Storage

### Primary Storage Location

| Region | Data Stored | Legal Framework |
|--------|--------------|-----------------|
| **United States** (us-east-1) | All participant data | US law, IRB oversight |

### EU/UK Participants

| Protection | Mechanism |
|------------|-----------|
| **GDPR compliance** | EU representative, explicit consent, data protection officer |
| **Data storage** | Option to store in EU region (Ireland, Frankfurt) |
| **Data transfer** | Standard Contractual Clauses (SCC) for US-EU transfers |

### California Residents

| Protection | Mechanism |
|------------|-----------|
| **CCPA compliance** | Do Not Sell option (we don't sell anyway), deletion rights |
| **Opt-out** | Can opt-out of data collection before starting |

---

## Security Incidents: What Happens If Something Goes Wrong

### Incident Response Plan

```
Incident Detected
   ↓
Containment (within 1 hour)
   ↓
Assessment (determine scope)
   ↓
Notification (to you and IRB within 24 hours)
   ↓
Remediation (fix vulnerability)
   ↓
Prevention (prevent future incidents)
```

### What We'll Do If Your Data Is Breached

1. **Notify you within 24 hours** of discovery
2. **Notify the IRB within 24 hours** of discovery
3. **Provide details:**
   - What data was affected
   - What happened
   - What we're doing to fix it
   - What you should do to protect yourself

4. **Provide free services:**
   - Credit monitoring (if sensitive data exposed)
   - Identity theft protection (if sensitive data exposed)

### What You Should Do If Your Data Is Breached

1. **Don't panic** - Most risk is low (communication data, not financial)
2. **Contact us** - study-safety@pcp-protocol.org
3. **Contact IRB** - IRB-admin@institution.edu
4. **Monitor accounts** - Change passwords if you reused any from communication data
5. **Consider credit freeze** - If any identifying information was exposed

---

## Children's Privacy

### Age Requirements

| Age | Participation |
|-----|----------------|
| **Under 18** | ❌ Cannot participate |
| **18-20** | ✅ Can participate, enhanced consent process |
| **21+** | ✅ Can participate, standard consent process |

### Enhanced Protection for 18-20 Year Olds

- [ ] Additional 24-hour consent review period
- [ ] Optional parental notification
- [ ] Additional check-ins (monthly instead of quarterly)

---

## Third-Party Services

### Services We Use

| Service | Purpose | Data Shared? |
|----------|---------|--------------|
| **AWS / GCP / Azure** | Encrypted data storage | ✅ Encrypted data only |
| **SendGrid / Mailchimp** | Study communications | ✅ Email address only |
| **Stripe / PayPal** | Compensation payments | ✅ Payment info only (not stored) |
| **Typeform / Qualtrics** | Surveys | ✅ Response data only |
| **GitHub** | Code repository | ✅ No participant data |

### Third-Party Data Protection

All third parties must:
- [ ] Sign Data Processing Agreement (DPA)
- [ ] Comply with our privacy standards
- [ ] Allow us to audit their compliance
- [ ] Delete our data on request

---

## International Data Transfers

### From Non-US Participants

| Transfer Type | Protection |
|---------------|------------|
| **EU/UK → US** | Standard Contractual Clauses (SCC), adequacy decision |
| **Canada → US** | Multinational agreement, similar privacy laws |
| **Australia → US** | Privacy Act 1988 alignment, SCC |

### Your Rights for International Transfers

If you're outside the US, you have additional rights:
- [ ] **Know where your data is stored**
- [ ] **Opt-out of international transfers** (we store in your region)
- [ ] **Request data transfer back** to your country

---

## Certificate of Confidentiality

### What It Does

✅ Protects your data against **compelled disclosure**
✅ We cannot be forced to share your data by:
   - Court order
   - Subpoena
   - Discovery request
✅ Applies to **all identifiable data**

### What It Doesn't Protect

❌ Voluntary disclosure (if you consent)
❌ Required by federal law (rare)
❌ Public health emergency (if relevant)

### How We Use It

- We seek Certificate from NIH before study start
- We reference it in any legal proceedings
- We notify our legal team if any disclosure request received

---

## Privacy Contact Information

| Purpose | Contact |
|----------|----------|
| **Questions about this policy** | privacy@pcp-protocol.org |
| **Access your data** | data-access@pcp-protocol.org |
| **Delete your data** | data-deletion@pcp-protocol.org |
| **Report privacy concern** | privacy-concern@pcp-protocol.org |
| **Legal questions** | legal@pcp-protocol.org |

---

## Privacy Policy Changes

### How We'll Notify You of Changes

- [ ] Email you 30 days before any change
- [ ] Post updated policy on study website
- [ ] Highlight specific changes (diff format)
- [ ] Provide opt-out if changes are significant

### Your Options When We Change Policy

- [ ] **Accept changes** - Continue participating
- [ ] **Reject changes** - Withdraw with compensation for completed work
- [ ] **Propose alternative** - We'll consider reasonable alternatives

---

## Your Consent to This Privacy Policy

By participating in this study, you acknowledge that:

- [ ] You have read this Privacy Policy & Data Protection Addendum
- [ ] You understand how we collect, store, protect, and use your data
- [ ] You understand your rights over your data
- [ ] You consent to the data practices described here
- [ ] You know you can withdraw at any time

---

## DATA PRIVACY CONSENT

### I consent to:

**Data Collection:**
- [ ] Collection of communication data I choose to share
- [ ] Collection of assessment data (demographics, cognitive, emotional)
- [ ] Collection of metadata (timestamps, platforms, counts)

**Data Storage:**
- [ ] Storage in encrypted US-based servers
- [ ] 5-year retention period
- [ ] Automatic deletion after retention period

**Data Use:**
- [ ] Use for authenticity research only
- [ ] Use for academic publication (aggregate only)
- [ ] NO commercial use without separate explicit consent

**Data Sharing:**
- [ ] Sharing with research team (de-identified only)
- [ ] Sharing with academic collaborators (de-identified only)
- [ ] NO sharing with commercial third parties

---

## PARTICIPANT SIGNATURE

By signing below, I acknowledge that:

1. I have read this Privacy Policy & Data Protection Addendum
2. I understand the data practices described here
3. I consent to these practices
4. I know I can withdraw at any time

---

**Participant Signature:** ______________________

**Date:** ______________________

---

## RESEARCHER SIGNATURE

I certify that the participant has received and understood this Privacy Policy & Data Protection Addendum.

---

**Researcher Signature:** ______________________

**Date:** ______________________

---

## DOCUMENT CONTROL

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-02-14 | Initial version for IRB submission |

---

**Document Version:** 1.0.0
**IRB Protocol Number:** PCP-AUTH-2026-001
**Status:** Ready for Participant Review
**Last Updated:** 2026-02-14
