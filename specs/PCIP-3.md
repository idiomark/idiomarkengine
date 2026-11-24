---
pcip: 3
title: "Security Model"
status: Draft
type: Core
created: "2026-02-18"
---

# Abstract

This PCIP defines the security model for Idiomark, including threat analysis, security guarantees, privacy properties, and trust assumptions. It provides guidance for implementers on security best practices and user protection.

# Motivation

Personality data is sensitive. Users need confidence that:
1. Their data won't be stolen or tampered with
2. Their privacy will be protected
3. They maintain control over their identity
4. The system resists common attacks

A clear security model enables trust and adoption.

# Specification

## Threat Model

### Attackers

| Attacker | Motivation | Capabilities |
|----------|------------|--------------|
| **Platform Operator** | Lock in users, monetize data | Full access to platform data |
| **Data Broker** | Profile users for profit | Purchase data, scrape public info |
| **Adversary** | Impersonate, damage reputation | Network access, social engineering |
| **Malicious AI** | Manipulate users, extract info | AI capabilities, platform access |
| **Nation State** | Surveillance, control | Advanced persistent threats |

### Attack Surfaces

1. **Extraction Phase**
   - OAuth token theft
   - API response manipulation
   - Platform data poisoning

2. **Storage Phase**
   - File theft
   - Unauthorized access
   - Ransomware

3. **Transmission Phase**
   - Man-in-the-middle attacks
   - Replay attacks
   - Data interception

4. **Usage Phase**
   - Unauthorized AI inference
   - Personality cloning
   - Impersonation

### Attack Scenarios

#### Scenario 1: Token Theft
```
Attacker steals OAuth token → Extracts personality → Creates clone
```
**Mitigation:** Short-lived tokens, user consent per extraction, revocation

#### Scenario 2: File Tampering
```
Attacker modifies .idiomark file → Changes personality values → User misrepresented
```
**Mitigation:** Cryptographic signatures, integrity checks

#### Scenario 3: Impersonation
```
Attacker copies .idiomark file → Uses with AI services → Acts as victim
```
**Mitigation:** Proof of identity binding, challenge-response

#### Scenario 4: Data Exfiltration
```
Malicious app requests .idiomark → Sends to attacker server → Privacy violated
```
**Mitigation:** User consent per access, audit logs, revocation

## Security Guarantees

### Guarantee 1: User Ownership

**Promise:** Users own their personality data.

**Mechanism:**
- Files stored on user devices
- No central database required
- User controls all access

**Verification:**
- User can delete file anytime
- User can revoke all access
- No backdoor access exists

### Guarantee 2: Data Integrity

**Promise:** Personality data cannot be tampered with undetected.

**Mechanism:**
- Cryptographic signatures
- Hash verification
- Version tracking

**Verification:**
```typescript
function verifyFile(file: IdiomarkFile, publicKey: string): boolean {
  const hash = sha256(JSON.stringify(file.personality));
  return verifySignature(file.signature, hash, publicKey);
}
```

### Guarantee 3: Consent Required

**Promise:** No extraction or access without explicit user consent.

**Mechanism:**
- OAuth flow for platform access
- Per-use consent prompts
- Consent audit log

**Verification:**
```json
{
  "consent_log": [
    {
      "timestamp": "2026-02-18T00:00:00Z",
      "action": "extract",
      "source": "twitter",
      "user_consent": true
    }
  ]
}
```

### Guarantee 4: Revocability

**Promise:** Users can revoke any access at any time.

**Mechanism:**
- OAuth token revocation
- Access key rotation
- Deletion requests

**Verification:**
- Revoked tokens fail immediately
- Deleted data is unrecoverable
- Third parties notified of revocation

## Privacy Properties

### Property 1: Data Minimization

**Principle:** Collect only what's necessary.

**Implementation:**
- Sample size limits (max 10K words recommended)
- Configurable extraction depth
- Optional field exclusion

### Property 2: Purpose Limitation

**Principle:** Data used only for stated purpose.

**Implementation:**
- Purpose field in consent
- Audit trail of usage
- Violation detection

### Property 3: User Control

**Principle:** Users control their data lifecycle.

**Implementation:**
- Export (always available)
- Delete (complete removal)
- Modify (update any field)

### Property 4: Transparency

**Principle:** Users know what's collected and why.

**Implementation:**
- Clear consent prompts
- Metadata includes sources
- Explainable personality values

## Trust Assumptions

### Trusted Components

| Component | Trust Level | Rationale |
|-----------|-------------|-----------|
| **User Device** | Full | User controls |
| **User's Keys** | Full | Generated locally |
| **Platform APIs** | Partial | Rate-limited, OAuth |
| **Third-party AI** | Minimal | Verify, don't trust |

### Untrusted Components

| Component | Risk | Mitigation |
|-----------|------|------------|
| **Network** | Interception | TLS, signatures |
| **Cloud Storage** | Data theft | Encryption |
| **Third-party Apps** | Misuse | Consent, audit |

### Trust Boundary

```
┌─────────────────────────────────────────────┐
│              TRUSTED ZONE                   │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐    │
│  │  User   │  │  .idiomark   │  │  Keys   │    │
│  │ Device  │  │  File   │  │         │    │
│  └─────────┘  └─────────┘  └─────────┘    │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │         Consent Log                 │   │
│  └─────────────────────────────────────┘   │
└─────────────────────────────────────────────┘
          │
          │ Signed requests only
          ▼
┌─────────────────────────────────────────────┐
│            UNTRUSTED ZONE                   │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐    │
│  │Platform │  │   AI    │  │  Third  │    │
│  │   API   │  │Services │  │  Party  │    │
│  └─────────┘  └─────────┘  └─────────┘    │
└─────────────────────────────────────────────┘
```

## Cryptographic Mechanisms

### Signing Algorithm

**Recommended:** Ed25519

**Why Ed25519:**
- Fast signature generation
- Small key sizes (32 bytes)
- Strong security guarantees
- Wide library support

**Alternative:** ECDSA with P-256

### Hash Algorithm

**Required:** SHA-256

**Usage:**
- File integrity
- Signature input
- Version fingerprinting

### Key Derivation

**For user keys:**
```typescript
// From seed phrase
const seed = bip39.mnemonicToSeed(mnemonic);
const keyPair = ed25519.fromSeed(seed.slice(0, 32));

// From random
const keyPair = ed25519.generateKeyPair();
```

### Encryption (Optional)

**For sensitive files:**
- AES-256-GCM for encryption
- X25519 for key exchange
- PBKDF2 for key derivation from password

## Security Best Practices

### For Extractors

1. **Never store OAuth tokens longer than needed**
2. **Use PKCE for OAuth flows**
3. **Validate all API responses**
4. **Rate limit extractions**
5. **Log all access attempts**

### For File Storage

1. **Sign files by default**
2. **Encrypt sensitive files**
3. **Use secure deletion**
4. **Backup with encryption**
5. **Never store in public cloud without encryption**

### For AI Integration

1. **Verify file signatures before use**
2. **Respect revocation**
3. **Log all inference requests**
4. **Don't cache longer than needed**
5. **Provide user audit access**

## Security Review Checklist

### Before Release

- [ ] All OAuth tokens expire within 24 hours
- [ ] Files are signed by default
- [ ] Revocation works immediately
- [ ] No secrets in code
- [ ] Dependencies audited
- [ ] Penetration testing passed
- [ ] Security documentation complete

### For Each Release

- [ ] Dependency updates reviewed
- [ ] New code security-reviewed
- [ ] API changes documented
- [ ] Breaking changes communicated

## Vulnerability Disclosure

### Reporting

Email: security@docs.idiomark.org

### Response Timeline

| Time | Action |
|------|--------|
| 24 hours | Acknowledge receipt |
| 7 days | Initial assessment |
| 30 days | Fix or mitigation |
| 90 days | Public disclosure (if fixed) |

### Bug Bounty

(To be established)

## Compliance Considerations

### GDPR (EU)

- Right to access: ✅ Export supported
- Right to rectification: ✅ Edit supported
- Right to erasure: ✅ Delete supported
- Data portability: ✅ Standard format

### CCPA (California)

- Right to know: ✅ Metadata included
- Right to delete: ✅ Full deletion
- Right to opt-out: ✅ Consent required

### Future Regulations

Idiomark's user-owned model is designed to be regulation-agnostic:
- User controls data
- User grants access
- User can revoke

# Personality Impact

This PCIP protects personality data through:
- Cryptographic signatures
- Consent requirements
- Revocation mechanisms
- Privacy-preserving design

# Rationale

**Why Ed25519 over RSA?**
- Smaller keys, faster operations
- Modern, well-audited
- Sufficient security for personality data

**Why not blockchain for storage?**
- Unnecessary complexity
- Privacy concerns (public ledger)
- User-owned files are simpler

**Why consent per access?**
- Prevents silent exfiltration
- Gives users control
- Builds trust

# Backwards Compatibility

This PCIP introduces new security requirements. Existing implementations should:
1. Add signature support
2. Implement consent logging
3. Add revocation capability

# Reference Implementation

- Crypto utilities: `@idiomark/crypto` (planned)
- Consent manager: `@idiomark/consent` (planned)

# Security Considerations

This document IS the security specification.

# Test Cases

## Signature Verification

```typescript
describe('Security', () => {
  it('should verify valid signatures', () => {
    const file = createSignedFile(personality, keyPair);
    expect(verifyFile(file, keyPair.publicKey)).toBe(true);
  });

  it('should reject tampered files', () => {
    const file = createSignedFile(personality, keyPair);
    file.personality.voice.formality = 0.99; // Tamper
    expect(verifyFile(file, keyPair.publicKey)).toBe(false);
  });

  it('should reject files signed with wrong key', () => {
    const file = createSignedFile(personality, keyPair1);
    expect(verifyFile(file, keyPair2.publicKey)).toBe(false);
  });
});
```

## Consent Verification

```typescript
it('should require consent for extraction', async () => {
  const extractor = new IdiomarkExtractor();
  await expect(extractor.extract({ source: 'twitter' }))
    .rejects.toThrow('Consent required');
});

it('should log consent', async () => {
  const extractor = new IdiomarkExtractor();
  await extractor.extract({ source: 'twitter', consent: true });
  const log = await extractor.getConsentLog();
  expect(log).toContainEqual(expect.objectContaining({
    action: 'extract',
    source: 'twitter'
  }));
});
```

## Revocation

```typescript
it('should revoke access immediately', async () => {
  const manager = new AccessManager();
  const grant = await manager.grant('app-id', ['read']);
  await manager.revoke(grant.id);
  await expect(manager.checkAccess('app-id', 'read'))
    .resolves.toBe(false);
});
```

# Changelog

- **2026-02-18**: Initial draft

# Copyright

This PCIP is licensed under MIT License.

---

**Authors:** Idiomark Team
