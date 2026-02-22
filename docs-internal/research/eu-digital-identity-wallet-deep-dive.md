# EU Digital Identity Wallet (eIDAS 2.0) - Deep Dive Research Brief

**Status:** EU-wide digital identity framework
**Operator:** European Commission + Member States
**Scale:** 450 million EU citizens (target)
**Launch:** eIDAS 1.0 (2014), eIDAS 2.0 (2024), Wallet rollout (2025-2027)
**Purpose:** Cross-border digital identity with privacy protection

---

## Why This Matters for PCP

The EU Digital Identity Wallet is the **privacy-first alternative** to China's surveillance model. It proves that **government systems can be user-controlled and privacy-preserving**.

| Dimension | China SCS | EU Digital Identity Wallet | PCP |
|-----------|-----------|---------------------------|-----|
| **Who controls data?** | State | User | User |
| **Selective disclosure?** | ❌ No | ✅ Yes | ✅ Yes |
| **ZK proofs?** | ❌ No | ✅ Yes | ✅ Yes |
| **Mandatory?** | Yes | No | No |
| **Cross-border?** | No | ✅ Yes (EU-wide) | ✅ Yes (global) |

**Key insight:** PCP and the EU Wallet share the same philosophy - user control, privacy-preserving, selective disclosure. The EU version proves this model works at government scale.

---

## What eIDAS Is

### The Evolution

```
┌─────────────────────────────────────────────────────────────────────┐
│                    eIDAS EVOLUTION                                 │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  eIDAS 1.0 (2014)                                                    │
│  ────────────────                                                    │
│  • Electronic signatures, seals, timestamps                          │
│  • Cross-border recognition of national eIDs                        │
│  • Trust services framework                                         │
│  • Limited: Mostly B2B and e-government                              │
│                                                                      │
│                           │                                          │
│                           ▼                                          │
│  eIDAS 2.0 (2024)                                                    │
│  ────────────────                                                    │
│  • European Digital Identity Wallet                                 │
│  • Mobile wallet for all citizens                                   │
│  • Selective disclosure (reveal only what's needed)                 │
│  • User control and consent                                         │
│  • Qualified electronic signatures (QES)                            │
│  • Full EU interoperability                                         │
│                                                                      │
│  TARGET: 2025-2027 rollout                                          │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### What eIDAS Stands For

**eIDAS** = **electronic IDentification, Authentication and trust Services**

It's an EU regulation that:
1. Creates a framework for electronic identification across EU
2. Establishes trust services (signatures, seals, timestamps)
3. Enables cross-border recognition of national eID systems
4. Protects consumers and businesses in digital transactions

---

## The Digital Identity Wallet

### What It Is

| Aspect | Details |
|--------|---------|
| **Form factor** | Mobile app (iOS/Android) |
| **Storage** | User device (encrypted) |
| **Control** | User-owned (not government-controlled) |
| **Contents** | National eID + additional credentials |
| **Purpose** | Identity verification, e-signatures, age verification |

### What's Inside the Wallet

```
┌─────────────────────────────────────────────────────────────────────┐
│                    EU DIGITAL IDENTITY WALLET                      │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  CORE IDENTITY                                                       │
│  ────────────                                                        │
│  • National eID (from member state)                                 │
│  • Personal identification number                                   │
│  • Biometric data (stored securely)                                 │
│                                                                      │
│  ADDITIONAL CREDENTIALS                                             │
│  ─────────────────────────                                          │
│  • Driver's license                                                 │
│  • Passport                                                         │
│  • Academic degrees                                                 │
│  • Professional qualifications                                      │
│  • Medical certificates (optional)                                  │
│  • Address registration                                             │
│                                                                      │
│  CRYPTOGRAPHIC KEYS                                                 │
│  ───────────────────                                                │
│  • Master key (user-controlled)                                     │
│  • Signing keys (for QES)                                           │
│  • Authentication keys                                              │
│                                                                      │
│  CONSENT RECORDS                                                    │
│  ─────────────────                                                  │
│  • Audit trail of all disclosures                                   │
│  • Per-attribute consent history                                    │
│  • Revocation status                                                │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Selective Disclosure: The Key Privacy Feature

### What It Means

**Traditional identity verification:**
- Show ID card → Reveals name, DOB, address, photo, document number
- Over-disclosure: The merchant sees everything

**Selective disclosure:**
- Prove only what's needed → "I am over 18" without revealing DOB
- Minimal disclosure: The merchant sees only what's required

### Examples

| Scenario | Traditional | Selective Disclosure |
|----------|------------|---------------------|
| **Age verification** | Show ID (reveals DOB, name, address) | Prove "age ≥ 18" (ZK proof) |
| **Nationality** | Show passport (reveals passport number) | Prove "EU citizen" |
| **Address** | Show utility bill (reveals full address) | Prove "resides in Germany" |
| **Qualifications** | Show diploma (reveals university, date) | Prove "has engineering degree" |
| **Income** | Show tax return (reveals exact income) | Prove "income > €50K" |

### Technical Implementation

```typescript
// Selective Disclosure Example

// 1. User's credential (stored in wallet)
const credential = {
  id: "cred_123",
  issuer: "German Government",
  subject: "did:eu:de:abc123",
  attributes: {
    firstName: "Hans",
    lastName: "Muller",
    dateOfBirth: "1990-05-15",
    nationality: "DE",
    address: "Berlin, Germany"
  },
  signature: "..."
}

// 2. Service requests specific attributes
const request = {
  requester: "wine-merchant.de",
  purpose: "age_verification",
  requiredAttributes: ["age_over_18"]
}

// 3. Wallet generates selective disclosure
const disclosure = selectiveDisclosure(credential, request)
// Output: {
//   proof: "ZK_PROOF_...",
//   disclosed: { age_over_18: true },
//   credentialHash: "abc123"
// }

// 4. Service verifies proof
const verified = verifyProof(disclosure.proof)
// Returns: true (user is over 18, without revealing DOB)
```

---

## Privacy Features

### GDPR Compliance Built In

| GDPR Principle | eIDAS 2.0 Implementation |
|----------------|-------------------------|
| **Data minimization** | Selective disclosure reveals only necessary attributes |
| **Purpose limitation** | Per-purpose consent, limited to specific use |
| **User consent** | Explicit, granular consent for each disclosure |
| **Right to erasure** | Users can delete wallet contents |
| **Data portability** | Export credentials to other wallets |
| **Transparency** | Full audit trail of all disclosures |
| **Security** | Encryption, secure enclave for keys |

### Zero-Knowledge Proof Elements

The EU Wallet uses ZK-style proofs for privacy:

```
┌─────────────────────────────────────────────────────────────────────┐
│                    ZERO-KNOWLEDGE PROOF EXAMPLE                    │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  SCENARIO: Buying alcohol online                                     │
│                                                                      │
│  Traditional:                                                        │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────────────────┐   │
│  │ User        │───▶│ Upload ID   │───▶│ Merchant sees:          │   │
│  │             │    │             │    │ • Full name             │   │
│  │ Hans Muller │    │ Scan card   │    │ • DOB: 1990-05-15       │   │
│  │ 1990-05-15  │    │             │    │ • Address               │   │
│  └─────────────┘    └─────────────┘    │ • Document number       │   │
│                                         │ • Photo                 │   │
│                                         └─────────────────────────┘   │
│                                                                      │
│  Selective Disclosure (ZK Proof):                                   │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────────────────┐   │
│  │ User        │───▶│ ZK Proof    │───▶│ Merchant sees:          │   │
│  │             │    │             │    │ • age ≥ 18: true ✓      │   │
│  │ Hans Muller │    │ Prove       │    │ • Proof valid: true ✓   │   │
│  │ [hidden]    │    │ age ≥ 18    │    │ • NOTHING ELSE          │   │
│  └─────────────┘    └─────────────┘    └─────────────────────────┘   │
│                                                                      │
│  BENEFIT: Merchant learns only what they need, nothing more         │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Architecture

### Technical Stack

```
┌─────────────────────────────────────────────────────────────────────┐
│                    EU WALLET TECHNICAL ARCHITECTURE                 │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  LAYER 1: USER INTERFACE                                            │
│  ────────────────────                                                │
│  • Mobile app (iOS, Android)                                         │
│  • Biometric authentication (FaceID, fingerprint)                   │
│  • Consent dashboard                                                 │
│  • Credential manager                                               │
│                                                                      │
│  LAYER 2: CONSENT & PREFERENCE ENGINE                                │
│  ────────────────────────────────────                                │
│  • Per-attribute consent control                                     │
│  • Time-limited permissions                                          │
│  • Purpose-based policies                                           │
│  • Revocation handling                                               │
│                                                                      │
│  LAYER 3: ZERO-KNOWLEDGE PROOF LAYER                                 │
│  ───────────────────────────────                                     │
│  • Selective disclosure proofs                                       │
│  • Attribute-based credential presentation                           │
│  • Privacy-preserving verification                                   │
│                                                                      │
│  LAYER 4: CRYPTOGRAPHIC SERVICES                                     │
│  ────────────────────────────                                        │
│  • Key generation and storage (secure enclave)                       │
│  • Signature creation (QES)                                          │
│  • Encryption/decryption                                            │
│                                                                      │
│  LAYER 5: TRUST SERVICE PROVIDERS (TSPs)                             │
│  ────────────────────────────────────                                │
│  • Credential issuers (governments)                                  │
│  • Credential validators                                            │
│  • Trust anchors                                                     │
│                                                                      │
│  LAYER 6: NATIONAL eID SYSTEMS                                       │
│  ───────────────────────────                                         │
│  • Germany (Ausweis)                                                 │
│  • Estonia (ID-kaart)                                                │
│ • Spain (DNIe)                                                      │
│  • Italy (SPID)                                                      │
│  • ... (all 27 member states)                                        │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### Cross-Border Federation

```
┌─────────────────────────────────────────────────────────────────────┐
│                    CROSS-BORDER RECOGNITION                         │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│                         EU NETWORK                                  │
│                     ┌─────────────────┐                             │
│                     │   eIDAS Node    │                             │
│                     │  (Federation)   │                             │
│                     └────────┬────────┘                             │
│                              │                                      │
│     ┌────────────────────────┼────────────────────────┐            │
│     │                        │                        │            │
│     ▼                        ▼                        ▼            │
│  ┌────────┐             ┌────────┐             ┌────────┐          │
│  │Germany │             │ France │             │Estonia │          │
│  │ eID    │             │  eID   │             │  eID   │          │
│  └────────┘             └────────┘             └────────┘          │
│                                                                      │
│  Scenario: French citizen visits German service                     │
│  1. User presents French eID                                        │
│  2. German service verifies via eIDAS network                       │
│  3. French TSP responds with validation                             │
│  4. Service accepted, user logs in                                  │
│                                                                      │
│  KEY: Mutual recognition treaty - all EU eIDs work in all EU        │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Qualified Electronic Signatures (QES)

### What QES Is

| Signature Type | Legal Status | Use Case |
|----------------|--------------|----------|
| **Simple** | Low | Email sign-off |
| **Advanced (AdES)** | Medium | Contract acceptance |
| **Qualified (QES)** | **Equivalent to handwritten** | Legal documents, property, marriage |

### How QES Works with the Wallet

```
┌─────────────────────────────────────────────────────────────────────┐
│                    QUALIFIED ELECTRONIC SIGNATURE                  │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  1. USER OPENS DOCUMENT                                             │
│     ┌───────────────────┐                                           │
│     │ Rental agreement  │                                           │
│     │ (PDF)             │                                           │
│     └─────────┬─────────┘                                           │
│               │                                                     │
│               ▼                                                     │
│  2. WALLET AUTHENTICATES USER                                      │
│     ┌───────────────────┐                                           │
│     │ Biometric auth    │                                           │
│     │ (FaceID, fingerprint)                                       │
│     └─────────┬─────────┘                                           │
│               │                                                     │
│               ▼                                                     │
│  3. WALLET CREATES SIGNATURE                                       │
│     ┌───────────────────┐                                           │
│     │ Hash document     │                                           │
│     │ Sign with QES key │                                           │
│     │ Add timestamp     │                                           │
│     └─────────┬─────────┘                                           │
│               │                                                     │
│               ▼                                                     │
│  4. SIGNATURE ATTACHED TO DOCUMENT                                 │
│     ┌───────────────────┐                                           │
│     │ PDF + signature   │                                           │
│     │ (Legally binding) │                                           │
│     └───────────────────┘                                           │
│                                                                      │
│  RESULT: Same legal validity as pen-and-paper signature             │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## User Control & Consent

### Granular Consent System

The EU Wallet provides fine-grained control over data disclosure:

```typescript
interface ConsentRecord {
  id: string;
  credentialId: string;
  requester: string;           // Who is asking
  purpose: string;             // Why they need it
  requestedAttributes: string[]; // What they want
  grantedAttributes: string[];   // What user approved
  timestamp: Date;
  expires?: Date;              // Time-limited consent
  status: 'granted' | 'denied' | 'revoked';
}
```

### Consent Dashboard

| Feature | Description |
|---------|-------------|
| **View all disclosures** | Complete audit trail |
| **Revoke consent** | Immediate revocation of any permission |
| **Time limits** | Consent expires after set time |
| **Purpose tracking** | See why data was shared |
| **Category grouping** | Organize by service type |
| **One-click revoke** | Revoke all consents from a requester |

---

## Rollout Status (2024-2025)

### Implementation Timeline

| Phase | Period | Status |
|-------|--------|--------|
| **eIDAS 1.0** | 2014-2023 | Complete (all EU) |
| **eIDAS 2.0 regulation** | 2023 | Adopted |
| **Pilot programs** | 2023-2024 | Ongoing in multiple countries |
| **Technical specifications** | 2024 | Finalized |
| **Member state implementation** | 2024-2026 | In progress |
| **Full EU rollout** | 2025-2027 | Target |

### Country Readiness

| Status | Countries |
|--------|-----------|
| **Early adopters (pilots running)** | Germany, Estonia, Spain, Italy, Finland |
| **Implementation phase** | France, Netherlands, Belgium, Portugal |
| **Planning stage** | Austria, Greece, Ireland, others |
| **Cautious approach** | Some member states evaluating privacy concerns |

### Adoption Challenges

| Challenge | Description |
|-----------|-------------|
| **Privacy concerns** | Some citizens wary of government digital ID |
| **Technical complexity** | Integrating 27 different national systems |
| **User education** | Explaining benefits vs. risks |
| **Vendor lock-in** | Concerns about wallet providers |
| **Cross-border coordination** | Ensuring all countries interoperate |

---

## Comparison to Other Systems

### EU Digital Identity Wallet vs. China SCS

| Dimension | EU Wallet | China SCS |
|-----------|-----------|-----------|
| **Control** | User-controlled | State-controlled |
| **Purpose** | Identity verification | Social scoring |
| **Selective disclosure** | ✅ Yes | ❌ No |
| **ZK proofs** | ✅ Yes | ❌ No |
| **Consent** | Per-attribute, granular | None |
| **Revocation** | User can revoke anytime | No opt-out |
| **Appeals** | Built-in | Limited |
| **Transparency** | Full audit trail | Opaque algorithm |
| **Cross-border** | ✅ EU-wide | ❌ China only |
| **Privacy** | GDPR-compliant | Surveillance |
| **Mandatory** | ❌ Voluntary | ✅ De facto |

### EU Digital Identity Wallet vs. PCP

| Dimension | EU Wallet | PCP |
|-----------|-----------|-----|
| **Focus** | Identity/credentials | Personality/AI |
| **Primary use** | Verification, signatures | AI personality generation |
| **Data stored** | Government credentials | Personality profiles |
| **Selective disclosure** | ✅ Yes | ✅ Yes (ZK proofs) |
| **User control** | ✅ Yes | ✅ Yes |
| **Cross-border** | EU-only | Global |
| **AI integration** | No | Native (LLM consumption) |
| **Personality focus** | ❌ No | ✅ Yes (core) |
| **Platform adapters** | Government only | 50+ platforms |
| **Open source** | Partial (specs) | ✅ Yes |

---

## Key Insights for PCP

### What the EU Wallet Does Right (Steal These Ideas)

| Feature | Why It Works | PCP Adaptation |
|---------|--------------|----------------|
| **Selective disclosure** | Privacy-preserving | ✅ ZK proofs (already have) |
| **Granular consent** | User control | ✅ Per-claim policies |
| **Revocation** | User can say "no more" | ✅ Consent engine |
| **Audit trail** | Transparency | ✅ Could implement |
| **Cross-border federation** | Interoperability | ⚠️ Could adopt for PCP |
| **Mobile wallet** | User-friendly | ⚠️ Mobile app consideration |
| **QES (signatures)** | Legal validity | ⚠️ PCP personality signatures? |

### What the EU Wallet Doesn't Do (PCP's Opportunity)

| Gap | Why It Matters |
|-----|----------------|
| **No personality data** | Doesn't capture how you write/think |
| **No AI integration** | Can't make ChatGPT sound like you |
| **No cross-platform data** | Only government credentials |
| **EU-only** | Not globally portable |
| **No social reputation** | Just identity, not reputation |
| **No personality consumption** | Can't generate responses |

---

## PCP + EU Wallet: Potential Integration

```
┌─────────────────────────────────────────────────────────────────────┐
│                    PCP + EU WALLET INTEGRATION                      │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  EU WALLET                       PCP                                │
│  ┌─────────────┐                ┌─────────────┐                     │
│  │ Identity    │                │ Personality │                     │
│  │ Credentials │                │ Profile     │                     │
│  │ • Name      │                │ • Voice     │                     │
│  │ • DOB       │                │ • Patterns  │                     │
│  │ • Address   │                │ • Expertise │                     │
│  │ • Degree    │                │ • Values    │                     │
│  └──────┬──────┘                └──────┬──────┘                     │
│         │                              │                             │
│         │        COMBINED VERIFICATION │                             │
│         └──────────────┬───────────────┘                             │
│                        ▼                                             │
│              ┌─────────────────┐                                     │
│              │ Complete User   │                                     │
│              │ Profile         │                                     │
│              │                 │                                     │
│              │ ID: Verified by │                                     │
│              │     EU Wallet   │                                     │
│              │ Personality:    │                                     │
│              │     From PCP    │                                     │
│              │                 │                                     │
│              │ Use cases:      │                                     │
│              │ • AI chat that  │                                     │
│              │   sounds like   │                                     │
│              │   you + is      │                                     │
│              │   verified     │                                     │
│              │ • Online       │                                     │
│              │   signatures   │                                     │
│              │   with         │                                     │
│              │   personality  │                                     │
│              └─────────────────┘                                     │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### Integration Scenarios

| Scenario | EU Wallet Role | PCP Role |
|----------|----------------|----------|
| **AI job interview** | Verify identity/credentials | Generate responses in user's voice |
| **Online notary** | QES signature | Personality-based verification |
| **Age-restricted services** | Age proof (ZK) | N/A |
| **Professional networking** | Verify qualifications | Match by expertise/personality |
| **Content creation** | Sign content | Generate in user's style |

---

## Research Questions for PCP Team

### Technical
1. Should PCP adopt W3C Verifiable Credentials standard (like EU Wallet)?
2. Can PCP integrate with EU Wallet for identity verification?
3. Should PCP implement a "consent dashboard" similar to EU Wallet?
4. How can PCP contribute to selective disclosure standards?

### Product
1. Should PCP have a mobile app like the EU Wallet?
2. Can PCP offer "personality signatures" (QES for personality)?
3. Should PCP integrate with government eID systems?
4. What's the PCP equivalent of QES (legally binding personality)?

### Strategic
1. Is the EU Wallet a competitor or complementary?
2. Can PCP position itself as "EU Wallet for personality"?
3. Should PCP seek EU Digital Identity Framework compliance?
4. Can PCP benefit from EU privacy regulations (GDPR) as a selling point?

---

## Sources & Further Reading

### Official EU Sources
- [EU Digital Identity Framework](https://digital-strategy.ec.europa.eu/en/policies/european-digital-identity-wallet)
- [eIDAS Regulation](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32014R910)
- [eIDAS 2.0 Proposal](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=COM:2021:281)

### Technical Standards
- [W3C Verifiable Credentials](https://www.w3.org/TR/vc-data-model/)
- [ETSI Digital Identity Standards](https://www.etsi.org/technologies/digital-identity)
- [ISO/IEC 30107](https://www.iso.org/) - Biometric performance

### Academic & Analysis
- "The EU Digital Identity Wallet: Architecture and Privacy Implications" - Various authors (2023-2024)
- "eIDAS 2.0 and the Future of Digital Identity in Europe" - European Policy Institute (2023)
- "Selective Disclosure in Digital Identity Systems" - Privacy researchers (2022)

### News Coverage
- Politico: "EU's Digital Identity Wallet Explained" (2023)
- Wired UK: "EU Digital Identity: Privacy Savior or Surveillance Tool?" (2023)
- EUobserver: "Digital Identity Wallet Faces Privacy Concerns" (2024)

---

## Key Takeaways

1. **The EU Wallet proves government systems can be privacy-preserving** - Selective disclosure, ZK proofs, user control
2. **eIDAS 2.0 is the gold standard for privacy-first digital identity** - GDPR compliance built in
3. **Cross-border federation works** - 27 countries interoperating
4. **Selective disclosure is essential** - Prove attributes without revealing data
5. **User control is paramount** - Granular consent, revocation, audit trails
6. **PCP and the EU Wallet share philosophy** - User sovereignty, privacy preservation
7. **PCP can integrate** - Combine identity verification (EU) with personality portability (PCP)

**Bottom line:** The EU Digital Identity Wallet is the **good version** of government digital ID. It proves that privacy, user control, and government systems can coexist. PCP should learn from its approach while extending it to the personality domain.

---

**Compiled:** 2026-02-21
**Purpose:** PCP competitive analysis and privacy architecture inspiration
