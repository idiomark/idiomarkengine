# Appendix G: Data Security Architecture

**IRB Protocol Number:** PCP-AUTH-2026-001
**Version:** 1.0
**Date:** 2026-02-14

---

## Security Overview

### Threat Model

**Adversaries We're Protecting Against:**

| Adversary | Capability | Motivation | Likelihood |
|-----------|-------------|------------|------------|
| **External attacker** | High (can exploit vulnerabilities) | Data theft, ransom | Low |
| **Insider threat** | High (has legitimate access) | Data theft, curiosity | Very Low |
| **Compelled disclosure** | N/A (legal/subpoena) | Data access | Low |
| **Accidental breach** | N/A (human error) | Data exposure | Low |
| **Service provider breach** | High (cloud provider compromise) | Data theft | Very Low |

**Assets We're Protecting:**

| Asset | Sensitivity | Impact if Compromised |
|--------|-------------|----------------------|
| **Communication text** | High | Participant privacy, reputation |
| **Communication metadata** | Medium | Participant privacy |
| **Demographics** | High | Participant privacy |
| **Cognitive assessments** | Medium | Participant privacy |
| **Authenticity ratings** | Low-Medium | Research integrity |
| **Identifying info** (email, etc.) | Very High | Participant privacy |

---

## Architecture Diagram

### System Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                        PARTICIPANT DEVICES                        │
├─────────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌───────────┐  ┌───────────┐  ┌───────────┐  ┌──────────┐ │
│  │ Browser    │  │Mobile App │  │Desktop    │  │Email     │ │
│  │Extension  │  │           │  │App        │  │Client    │ │
│  └─────┬─────┘  └─────┬─────┘  └─────┬─────┘  └────┬─────┘ │
│        │                │                │               │        │
└────────┼────────────────┼────────────────┼───────────────┼────────┘
         │                │                │               │
         └────────────────┴────────────────┴───────────────┘
                          │
                    ┌─────────▼─────────┐
                    │  TLS 1.3 (HTTPS) │
                    └─────────┬─────────┘
                              │
┌─────────────────────────────────────────────────────────────────────┐
│                         DMZ / PUBLIC ZONE                         │
├─────────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐     │
│  │           Web Application Firewall (WAF)           │     │
│  └─────────────────────────────────────────────────────────┘     │
│                              │                                  │
│  ┌─────────────────────────────────────────────────────────┐     │
│  │         Load Balancer (AWS ALB / equivalent)     │     │
│  └─────────────────────────────────────────────────────────┘     │
│                              │                                  │
└──────────────────────────────┼───────────────────────────────────┘
                               │
┌─────────────────────────────────────────────────────────────────────┐
│                      APPLICATION ZONE                              │
├─────────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐     │
│  │       Web Portal (Next.js / Node.js)               │     │
│  └─────────────────────────────────────────────────────────┘     │
│                              │                                  │
│  ┌─────────────────────────────────────────────────────────┐     │
│  │       API Gateway (AWS API Gateway / equivalent)    │     │
│  └─────────────────────────────────────────────────────────┘     │
│                              │                                  │
│  ┌─────────────────────────────────────────────────────────┐     │
│  │       Microservices                                │     │
│  │  ├─ Upload Service                                        │     │
│  │  ├─ Survey Service                                        │     │
│  │  ├─ Assessment Service                                   │     │
│  │  ├─ Rating Service                                        │     │
│  │  └─ Analytics Service                                     │     │
│  └─────────────────────────────────────────────────────────┘     │
│                              │                                  │
└──────────────────────────────┼───────────────────────────────────┘
                               │
┌─────────────────────────────────────────────────────────────────────┐
│                      DATA ZONE (PRIVATE)                          │
├─────────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐     │
│  │    Application Database (PostgreSQL)                  │     │
│  │    ├─ Participants                                          │     │
│  │    ├─ Demographics                                         │     │
│  │    ├─ Survey responses                                      │     │
│  │    └─ Assessment results                                   │     │
│  └─────────────────────────────────────────────────────────┘     │
│                              │                                  │
│  ┌─────────────────────────────────────────────────────────┐     │
│  │    Encrypted Object Storage (S3)                     │     │
│  │    ├─ Communication data (encrypted)                    │     │
│  │    ├─ Uploads (encrypted)                                  │     │
│  │    └─ Exports (encrypted)                                  │     │
│  └─────────────────────────────────────────────────────────┘     │
│                              │                                  │
└──────────────────────────────┼───────────────────────────────────┘
                               │
┌─────────────────────────────────────────────────────────────────────┐
│                    KEY MANAGEMENT (ISOLATED)                       │
├─────────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐     │
│  │  Hardware Security Module (HSM)                    │     │
│  │  ├─ Master encryption key                                 │     │
│  │  ├─ Per-participant encryption keys                     │     │
│  │  └─ Key rotation log                                     │     │
│  └─────────────────────────────────────────────────────────┘     │
│                                                                   │
│  HSM is in separate VPC / security zone, no direct access        │
│  from application zone.                                         │
│                                                                   │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Data Encryption

### Encryption Layers

```
┌─────────────────────────────────────────────────────────────┐
│                  ENCRYPTION LAYERS                          │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Layer 1: Application-Level Encryption                     │
│  ┌────────────────────────────────────────────────────┐   │
│  │ Data encrypted BEFORE leaving participant device   │   │
│  │ Algorithm: AES-256-GCM                           │   │
│  │ Key: Per-participant, derived from HSM           │   │
│  └────────────────────────────────────────────────────┘   │
│                          │                                  │
│                          ▼                                  │
│  Layer 2: Transport Encryption (TLS)                    │
│  ┌────────────────────────────────────────────────────┐   │
│  │ Data encrypted IN TRANSIT (HTTPS)                │   │
│  │ Protocol: TLS 1.3                                │   │
│  │ Cipher suite: TLS_AES_256_GCM_SHA384             │   │
│  └────────────────────────────────────────────────────┘   │
│                          │                                  │
│                          ▼                                  │
│  Layer 3: Storage Encryption                              │
│  ┌────────────────────────────────────────────────────┐   │
│  │ Data encrypted AT REST                           │   │
│  │ Algorithm: AES-256-GCM                           │   │
│  │ Keys: Stored in HSM (separate from data)         │   │
│  └────────────────────────────────────────────────────┘   │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Key Management

```
┌─────────────────────────────────────────────────────────────┐
│              KEY MANAGEMENT ARCHITECTURE                     │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  1. Master Key (MK)                                       │
│     ├─ Stored ONLY in Hardware Security Module (HSM)         │
│     ├─ Used to encrypt all Data Encryption Keys (DEKs)      │
│     └─ Never exposed outside HSM                              │
│                                                              │
│  2. Data Encryption Keys (DEKs)                             │
│     ├─ One per participant                                   │
│     ├─ Generated: cryptographically secure random              │
│     ├─ Encrypted with MK, stored alongside data               │
│     └─ Auto-rotated annually                                 │
│                                                              │
│  3. Key Derivation                                         │
│     ├─ Participant ID → DEK lookup                           │
│     ├─ HSM decrypts DEK using MK                            │
│     ├─ DEK returned to application over TLS                  │
│     └─ DEK used to encrypt/decrypt participant data          │
│                                                              │
│  4. Key Access Log                                         │
│     ├─ ALL key accesses logged in HSM                        │
│     ├─ Log includes: who, when, what key, purpose           │
│     ├─ Logs exported to SIEM for monitoring                    │
│     └─ Quarterly review by security team                      │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Access Control

### Role-Based Access Control (RBAC)

```
┌─────────────────────────────────────────────────────────────┐
│                  ROLE-BASED ACCESS CONTROL                   │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │    PI       │  │   Co-PI     │  │ Data Analyst  │ │
│  │ (All Data)  │  │ (All Data)  │  │ (De-identified)│
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘ │
│         │                   │                   │          │
└─────────┼───────────────────┼───────────────────┼──────────┘
          │                   │                   │
┌─────────┼───────────────────┼───────────────────┼──────────┐
│         ▼                   ▼                   ▼          │
│  ┌──────────────────────────────────────────────────────┐ │
│  │           AUTHENTICATION & AUTHORIZATION        │ │
│  │  ├─ Multi-factor authentication (MFA)        │ │
│  │  ├─ Single Sign-On (SSO) with Okta/Cloud │ │
│  │  ├─ Just-in-time access (JIT) provisioning  │ │
│  │  └─ Privileged Access Management (PAM)     │ │
│  └──────────────────────────────────────────────────────┘ │
│                          │                                  │
│                          ▼                                  │
│  ┌──────────────────────────────────────────────────────┐ │
│  │              LEAST PRIVILEGE ACCESS           │ │
│  │  ├─ PI: Read/write all data                    │ │
│  │  ├─ Co-PI: Read/write all data                │ │
│  │  ├─ Data Analyst: Read de-identified only   │ │
│  │  └─ Research Assistant: Read assigned only   │ │
│  └──────────────────────────────────────────────────────┘ │
│                          │                                  │
│                          ▼                                  │
│  ┌──────────────────────────────────────────────────────┐ │
│  │          DATABASE & STORAGE ACCESS             │ │
│  │  ├─ Connection via bastion host only         │ │
│  │  ├─ Database: RBC (role-based controls)   │ │
│  │  ├─ Storage: IAM policies + bucket policies │ │
│  │  └─ HSM: Only security team can access     │ │
│  └──────────────────────────────────────────────────────┘ │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

### Access Levels

| Role | Raw Data | De-ID Data | Identifying Info | Keys | Admin |
|------|----------|------------|------------------|------|-------|
| **PI** | ✓ | ✓ | ✓ | ✓ | ✓ |
| **Co-PI** | ✓ | ✓ | ✓ | ✗ | ✓ |
| **Data Analyst** | ✗ | ✓ | ✗ | ✗ | ✗ |
| **Research Assistant** | ✗ | ✓ (assigned only) | ✗ | ✗ | ✗ |
| **Security Team** | ✗ | ✗ | ✗ | ✓ | ✓ |
| **DevOps** | ✗ | ✗ | ✗ | ✗ | ✓ (infra only) |

---

## Network Security

### Network Segmentation

```
┌─────────────────────────────────────────────────────────────┐
│               VPC / NETWORK SEGMENTATION                    │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌────────────────────────────────────────────┐            │
│  │        PUBLIC SUBNETS                   │            │
│  │  ├─ Load balancers                       │            │
│  │  ├─ NAT gateways                        │            │
│  │  └─ Public endpoints                    │            │
│  └────────────────────────────────────────────┘            │
│                       │                                    │
│  ┌────────────────────────────────────────────┐            │
│  │       PRIVATE SUBNETS                  │            │
│  │  ├─ Application servers                  │            │
│  │  ├─ API gateway                        │            │
│  │  └─ Microservices                     │            │
│  └────────────────────────────────────────────┘            │
│                       │                                    │
│  ┌────────────────────────────────────────────┐            │
│  │        DATA SUBNETS                    │            │
│  │  ├─ Database (PostgreSQL)               │            │
│  │  ├─ Object storage (S3)                 │            │
│  │  └─ Backups                             │            │
│  └────────────────────────────────────────────┘            │
│                       │                                    │
│  ┌────────────────────────────────────────────┐            │
│  │       ISOLATED SUBNET                 │            │
│  │  ├─ HSM                                 │            │
│  │  ├─ Key management                     │            │
│  │  └─ Security tools                     │            │
│  └────────────────────────────────────────────┘            │
│                                                              │
│  Flow Rules:                                                  │
│  ├─ Public → Private: Only via load balancer (HTTPS)      │
│  ├─ Private → Data: Only via application layer (no direct)  │
│  ├─ Private → Isolated: NO ACCESS (except security team)    │
│  └─ All subnets: Egress-only via NAT                      │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Firewall Rules

| Source | Destination | Protocol | Port | Purpose |
|--------|-------------|----------|------|---------|
| **0.0.0.0/0** | Public subnets | TCP | 443 | HTTPS inbound |
| **Public subnets** | Private subnets | TCP | 8080 | App communication |
| **Private subnets** | Data subnets | TCP | 5432 | PostgreSQL |
| **Private subnets** | Data subnets | TCP | 443 | S3 API |
| **Bastion host** | Private subnets | TCP | 22 | SSH (admin only) |
| **Security team** | Isolated subnets | TCP | 2222 | HSM access |
| **All subnets** | NAT | TCP | Any | Egress |
| **All** | All | ICMP | Any | Blocked (except monitoring) |

---

## Audit & Monitoring

### Logging Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                  LOGGING & MONITORING                       │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌────────────────────────────────────────────┐            │
│  │           LOG SOURCES                   │            │
│  │  ├─ Application logs                      │            │
│  │  ├─ Authentication/authorization logs     │            │
│  │  ├─ Database access logs                │            │
│  │  ├─ HSM access logs                     │            │
│  │  ├─ Network flow logs (VPC)             │            │
│  │  ├─ API gateway logs                   │            │
│  │  └─ System logs (OS)                    │            │
│  └────────────────────────────────────────────┘            │
│                       │                                    │
│                       ▼                                    │
│  ┌────────────────────────────────────────────┐            │
│  │       LOG AGGREGATION (CloudWatch / etc)  │            │
│  └────────────────────────────────────────────┘            │
│                       │                                    │
│                       ├──────────────┬───────────────┐      │
│                       ▼              ▼               │      │
│  ┌──────────────────┐  ┌──────────────────┐│      │
│  │   SIEM           │  │   Long-term       ││      │
│  │ (Security     │  │   Storage         ││      │
│  │  monitoring)  │  │   (S3 Glacier)    ││      │
│  └──────────────────┘  └──────────────────┘│      │
│                                        │      │
└────────────────────────────────────────┴──────────┘
```

### Alert Rules

| Alert | Severity | Trigger | Action |
|-------|----------|---------|--------|
| **Multiple failed logins** | High | >5 failures from same IP in 5 min | Block IP, notify security |
| **Unauthorized data access** | Critical | Access to raw data without approval | Immediate revocation, incident response |
| **HSM access** | High | Any HSM key access | Log for review (normal) |
| **Large data export** | Critical | >1GB downloaded in 1 hour | Revoke access, notify PI |
| **Unusual access pattern** | Medium | Access at unusual time/location | Notify user (MFA re-auth) |
| **Encryption key exposure** | Critical | Key found outside HSM | Immediate key rotation, incident response |

---

## Data Residency & Compliance

### Geographic Distribution

| Region | Data Stored | Reason |
|--------|-------------|--------|
| **US (us-east-1)** | All participant data | Primary region |
| **EU (eu-west-1)** | EU participants only (optional) | GDPR compliance |
| **Backup (us-west-2)** | Encrypted backups only | Disaster recovery |

### Data Transfer

| Transfer Type | Mechanism | Compliance |
|-------------|----------|-------------|
| **US → US** | Direct | No restrictions |
| **US ↔ EU** | Standard Contractual Clauses (SCC) | GDPR Article 46 |
| **US ↔ Other** | SCC + adequacy determination | GDPR + local laws |

---

## Backup & Disaster Recovery

### Backup Strategy

```
┌─────────────────────────────────────────────────────────────┐
│                    BACKUP STRATEGY                           │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Daily Backups:                                               │
│  ├─ Database: Point-in-time recovery (PITR) snapshots      │
│  ├─ Storage: Cross-region replication (us-east-1 → us-west-2) │
│  ├─ Encrypted: Backups encrypted with separate keys       │
│  └─ Retention: 30 days (automatic), 5 years (requested)   │
│                                                              │
│  Weekly Backups:                                             │
│  ├─ Full export: All data exported to cold storage       │
│  ├─ Location: Separate cloud provider (GCP/Azure)      │
│  ├─ Encrypted: Separate encryption keys                  │
│  └─ Retention: 5 years                                 │
│                                                              │
│  Restoration Testing:                                        │
│  ├─ Monthly: Restore test from daily backup                 │
│  ├─ Quarterly: Restore test from weekly backup               │
│  └─ Annual: Full disaster recovery test (failover)        │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### RTO / RPO

| Metric | Target | Actual |
|--------|--------|--------|
| **RTO** (Recovery Time Objective) | 4 hours | 2 hours |
| **RPO** (Recovery Point Objective) | 1 hour | 15 min |

---

## Vulnerability Management

### Security Testing

| Test Type | Frequency | Tools |
|----------|-----------|-------|
| **Static Analysis (SAST)** | Every commit | SonarQube, CodeQL |
| **Dependency Scanning** | Daily | Dependabot, Snyk |
| **Dynamic Analysis (DAST)** | Weekly | OWASP ZAP, Burp Suite |
| **Penetration Testing** | Quarterly | External firm |
| **Security Review** | Annual | Third-party audit |

### Patch Management

| Severity | SLA | Example |
|----------|-----|---------|
| **Critical** | Patch within 24 hours | CVE score 9.0+ |
| **High** | Patch within 72 hours | CVE score 7.0-8.9 |
| **Medium** | Patch within 2 weeks | CVE score 4.0-6.9 |
| **Low** | Patch within 1 month | CVE score <4.0 |

---

## Incident Response

### Incident Classification

| Class | Description | Example |
|-------|-------------|---------|
| **C1** | Critical data breach | Unauthorized access to participant data |
| **C2** | System compromise | Malware/ransomware on production systems |
| **C3** | Significant disruption | Service down >4 hours |
| **C4** | Minor disruption | Service down <4 hours |
| **C5** | Policy violation | Inappropriate data access (no exfiltration) |

### Response Playbooks

#### C1/C2: Data Breach / System Compromise

```
1. DETECT (0-15 min)
   ├─ Alert triggered (SIEM, monitoring)
   └─ On-call security engineer paged

2. CONTAIN (15-60 min)
   ├─ Isolate affected systems
   ├─ Revoke all access credentials
   ├─ Preserve evidence (forensics)
   └─ Initiate incident bridge

3. ERADICATE (1-4 hours)
   ├─ Identify root cause
   ├─ Eliminate threat
   ├─ Patch vulnerability
   └─ Verify clean systems

4. RECOVER (4-24 hours)
   ├─ Restore from clean backups
   ├─ Rotate all encryption keys
   ├─ Force password reset for all users
   └─ Resume normal operations

5. POST-MORTEM (within 7 days)
   ├─ Document incident timeline
   ├─ Identify process failures
   ├─ Implement corrective actions
   └─ Report to IRB and affected participants
```

---

## DOCUMENT CONTROL

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-02-14 | Initial version for IRB submission |

---

**Document Version:** 1.0.0
**IRB Protocol Number:** PCP-AUTH-2026-001
**Status:** Ready for IRB Review
**Last Updated:** 2026-02-14
