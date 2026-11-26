# Idiomark Data Covenant

> **Status note (2026-11-25):** This is a planning-era normative document. No node or operator infrastructure is implemented anywhere in the repo, so no party is actually bound by these commitments. The commitments below are aspirational design, not operative terms. Kept for heritage.

**Version:** 1.0.0
**Effective Date:** 2026-02-17

---

## Purpose

This covenant establishes binding commitments for any individual or organization operating a Idiomark node or service. By operating a Idiomark node, you agree to these terms.

---

## Core Commitments

### 1. No Cross-Session Correlation

**You agree NOT to:**
- Link user profiles across different guest sessions
- Build longitudinal profiles from ephemeral session data
- Use fingerprinting techniques (browser, device, behavioral) to identify returning guest users
- Share session data with third parties for the purpose of user identification

**You MAY:**
- Correlate sessions for users who have explicitly authenticated (OAuth, account login)
- Retain aggregate, anonymized analytics (e.g., "500 extractions performed today")

### 2. Algorithm Transparency

**If you modify the personality extraction algorithm, you agree to:**
- Publish the modified algorithm's source code within 30 days of deployment
- Clearly document what was changed and why
- Allow third-party security researchers to audit your implementation
- Respond to reported vulnerabilities within 14 days

**For commercial modifications:**
- You may keep business logic proprietary, but extraction logic must be published
- "Extraction logic" = the code that transforms raw data into personality traits
- "Business logic" = pricing, billing, UI, integrations

### 3. Data Minimization

**You agree to:**
- Delete guest session data within 24 hours of session expiration
- Store only data necessary for the service to function
- Never store raw scraped data for guest users (only processed Idiomark files)
- Provide users with a mechanism to request deletion of their data

### 4. Security Requirements

**You agree to:**
- Encrypt all data at rest (AES-256 or equivalent)
- Encrypt all data in transit (TLS 1.3 or equivalent)
- Never log private keys, passwords, or authentication tokens in plaintext
- Implement rate limiting to prevent abuse
- Report security incidents to security@idiomark.protocol within 72 hours

### 5. User Rights

**You agree to honor:**
- Right to access: Users can request a copy of their stored data
- Right to deletion: Users can request all their data be deleted
- Right to portability: Users can export their Idiomark file in standard format
- Right to know: Users can know what data is collected and why

---

## Enforcement

### Self-Certification

To operate a "Covenant-Compliant" Idiomark node, you must:

1. Publish a `/covenant` endpoint returning:
   ```json
   {
     "covenantVersion": "1.0.0",
     "operatorName": "Your Organization",
     "contact": "privacy@yourdomain.com",
     "lastAudit": "2026-01-15",
     "algorithmPublished": true,
     "algorithmUrl": "https://github.com/yourorg/idiomark-extraction"
   }
   ```

2. Respond to compliance inquiries within 14 days

3. Allow one (1) third-party audit per year if processing >10,000 profiles/month

### Violations

**If you violate this covenant:**
- Your node may be removed from official Idiomark directories
- The community may publicly note non-compliance
- Users may be warned before connecting to your service

**This is a social contract, not a legal one.** Enforcement is through community reputation and user choice, not litigation.

---

## Exceptions

### Law Enforcement

If legally compelled to disclose data:
- Notify affected users within 14 days (if legally permitted)
- Provide only the minimum data required by law
- Document the request and response

### Security Research

Security researchers may temporarily violate terms if:
- They are testing for vulnerabilities in good faith
- They report findings responsibly
- They do not access or exfiltrate real user data

---

## Amendments

This covenant may be updated via the Idiomark Enhancement Proposal (PEP) process. Operators will be notified of material changes via the Idiomark mailing list and have 90 days to comply.

---

## Acknowledgment

By operating a Idiomark node, you acknowledge that you have read, understood, and agree to be bound by this covenant.

**Questions?** Contact covenant@idiomark.protocol

---

*Last updated: 2026-02-17*
*Version: 1.0.0*
