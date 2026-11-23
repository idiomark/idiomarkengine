# Encryption & Authentication Architecture Design

**Status:** Approved | **Date:** 2025-02-12 | **Author:** PCP Protocol Team

---

## Executive Summary

This design establishes PCP's encryption and authentication architecture across two complementary products: the **Open Source Protocol** and the **Commercial Service**. The architecture prioritizes zero-friction user experience while maintaining security for commercial features.

### Key Decisions

| Decision | Choice |
|----------|--------|
| **Product Strategy** | Two-product model: Open Protocol + Commercial Service |
| **Web Launch Strategy** | Zero friction—no signup gate |
| **Signup Trigger** | Contextual: Only on "Save" action |
| **Encryption (Open)** | Client-side key, optional, unencrypted mode allowed for local dev |
| **Encryption (Commercial)** | Server-managed AES-256, account-based |
| **Web Architecture** | Progressive enhancement: Single UI with auth-aware features |

---

## 1. Product Architecture: Two Products, One Codebase

### 1.1 The Two-Product Model

```
┌─────────────────────────────────────────────────────────────────┐
│                    OPEN SOURCE PROTOCOL                         │
│  • MIT License                                                  │
│  • Anyone can implement, fork, modify                          │
│  • Core: extraction, validation, inference                      │
│  • CLI tools for local use                                     │
│  • Public API documentation                                    │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    COMMERCIAL SERVICE                           │
│  • Hosted infrastructure (PCP Cloud)                            │
│  • Encrypted cloud storage                                     │
│  • Auto-update service (re-scrape + re-analyze)                │
│  • Team collaboration (RBAC)                                   │
│  • Inference API                                               │
│  • Priority support                                            │
└─────────────────────────────────────────────────────────────────┘
```

### 1.2 Revenue Model

| Tier | Features | Price |
|------|----------|-------|
| **Free** | Local extraction, playground access (guest mode) | $0 |
| **Pro** | Cloud storage, auto-updates, inference API | $X/mo |
| **Team** | Multi-user, RBAC, shared profiles | $X/user/mo |
| **Enterprise** | Custom limits, SLA, dedicated support | Custom |

---

## 2. Encryption Strategy

### 2.1 Open Source / Local Usage

| Aspect | Specification |
|--------|---------------|
| **Encryption Standard** | AES-256-GCM (when enabled) |
| **Key Management** | User-controlled (passphrase or key file) |
| **Default Mode** | Unencrypted for local development |
| **Flag** | `--encrypt` / `--key <passphrase>` for CLI |

```bash
# Unencrypted (default, local dev)
pcp extract --twitter --github -o profile.pcp

# Encrypted (user provides key)
pcp extract --twitter --github --encrypt -o profile.pcp
# Prompts: "Enter encryption passphrase:"
```

### 2.2 Commercial Service

| Aspect | Specification |
|--------|---------------|
| **Encryption Standard** | AES-256 for data at rest |
| **Key Management** | Server-managed per account |
| **Data in Transit** | TLS 1.3 |
| **Compliance** | GDPR Article 9 (explicit consent), CCPA |

```json
// Stored PCP file (encrypted at rest)
{
  "pcp": "1.0.0",
  "encrypted": true,
  "algorithm": "aes-256-gcm",
  "account_id": "acct_123",
  "ciphertext": "base64-encoded-encrypted-pcp-data",
  "metadata": {
    "entity": { "name": "John Doe", ... },
    "created": "2025-02-12T00:00:00Z"
  }
}
```

### 2.3 Legal Compliance

| Regulation | Requirement | PCP Implementation |
|------------|-------------|-------------------|
| **GDPR Article 9** | Explicit consent for special category data | Checkbox during extraction: "I consent to processing my personality data" |
| **GDPR Article 32** | Encryption and pseudonymization | AES-256 at rest, TLS in transit |
| **CCPA** | Reasonable security practices | Industry-standard encryption |
| **BIPA (IL)** | Written notice and consent for biometric data | If biometric features added, explicit consent required |

---

## 3. Web Application Architecture

### 3.1 Progressive Enhancement Model

**Single UI (`/`)** with auth-aware features:

```
┌─────────────────────────────────────────────────────────────────┐
│  PCP Web Application (Single Route: /)                          │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  Navbar: [Logo] [Playground] [Docs] [Sign up →]         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  PLAYGROUND                                              │   │
│  │                                                          │   │
│  │  [Upload PCP] [Extract from Sources]                    │   │
│  │                                                          │   │
│  │  Results Display:                                        │   │
│  │  • Voice & Tone                                          │   │
│  │  • Communication Patterns                                │   │
│  │  • Domain Expertise                                       │   │
│  │  • Values & Beliefs                                      │   │
│  │                                                          │   │
│  │  [Chat with Personality]                                 │   │
│  │                                                          │   │
│  │  ┌────────────────────────────────────────────────┐     │   │
│  │  │ GUEST MODE:                                     │     │   │
│  │  │ ✗ Save Profile to Cloud                         │     │   │
│  │  │ ✗ Auto-Updates                                  │     │   │
│  │  │                                                  │     │   │
│  │  │ [Sign up to save →] ← Only appears here         │     │   │
│  │  └────────────────────────────────────────────────┘     │   │
│  │                                                          │   │
│  │  ┌────────────────────────────────────────────────┐     │   │
│  │  │ LOGGED IN MODE:                                 │     │   │
│  │  │ ✓ Save Profile to Cloud                         │     │   │
│  │  │ ✓ Auto-Updates (Pro tier)                       │     │   │
│  │  │ ✓ Team Collaboration                            │     │   │
│  │  └────────────────────────────────────────────────┘     │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  /account (Separate route for account management)               │
│  • Settings                                                     │
│  • Billing / Subscription                                      │
│  • Profile Management                                           │
│  • Team Management (if applicable)                              │
└─────────────────────────────────────────────────────────────────┘
```

### 3.2 Guest Experience

| Feature | Availability |
|---------|--------------|
| Upload PCP file | ✅ Yes |
| View extraction results | ✅ Yes |
| Chat with personality | ✅ Yes |
| Download results | ✅ Yes |
| Save to cloud | ❌ Requires signup |
| Auto-updates | ❌ Requires signup + Pro |
| Session persistence | ⚠️ Ephemeral (session storage) |

### 3.3 Logged-In Experience

| Feature | Free | Pro | Team |
|---------|------|-----|------|
| Save to cloud | ✅ | ✅ | ✅ |
| Auto-updates | ❌ | ✅ | ✅ |
| Inference API | ❌ | ✅ | ✅ |
| Team collaboration | ❌ | ❌ | ✅ |
| Priority support | ❌ | ✅ | ✅ |

### 3.4 Signup Flow

```
1. Guest uses playground (no friction)
2. Guest clicks "Save Profile" (or "Sign up" in navbar)
3. Modal appears: "Create free account to save your profile"
4. User completes signup
5. Session data carries over (uploaded PCP, results)
6. User can now save
```

**Critical:** Signup must carry session data forward. No re-upload required.

### 3.5 Conversion Triggers

| Placement | Trigger | Type |
|-----------|---------|------|
| "Save" button | User clicks save action | Modal (contextual) |
| Navbar | Always visible | Link (non-intrusive) |
| Footer | Always visible | Link (non-intrusive) |
| After great result | Successful extraction | Toast: "Love this? Save your profile" |

**No aggressive modals. No interruption of core experience.**

---

## 4. Implementation Components

### 4.1 Packages & Responsibilities

| Package | Type | Owner | Purpose |
|---------|------|-------|---------|
| `@idiomark/core` | Open | Protocol | Extraction, validation, inference engine |
| `@idiomark/adapters/*` | Open | Protocol | Platform integrations |
| `@idiomark/cli` | Open | Protocol | Local CLI tools |
| `@idiomark/storage` | Mixed | Service | Cloud storage abstraction |
| `@idiomark/sync` | Closed | Service | Real-time sync |
| `@idiomark/teams` | Closed | Service | Team collaboration, RBAC |
| `@idiomark/api` | Mixed | Service | API layer |
| `web/` | Mixed | Both | Progressive UI (guest + logged-in) |

### 4.2 API Routes

| Route | Auth Required | Purpose |
|-------|---------------|---------|
| `POST /api/extract` | Optional | Extract personality (guest or logged-in) |
| `POST /api/chat` | Optional | Chat with personality |
| `POST /api/auth/signup` | No | Create account |
| `POST /api/auth/login` | No | Login |
| `POST /api/profiles/save` | Yes | Save profile to cloud |
| `GET /api/profiles` | Yes | List user's profiles |
| `POST /api/profiles/:id/update` | Yes, Pro | Trigger auto-update |
| `POST /api/teams/*` | Yes, Team | Team management |

---

## 5. Security Considerations

### 5.1 Threat Model

| Threat | Mitigation |
|--------|------------|
| Unauthorized access to profiles | Account authentication, per-account encryption keys |
| Data breach | AES-256 at rest, TLS in transit |
| Account takeover | MFA option, session management |
| Abuse from anonymous guests | Rate limiting by IP, file size caps |
| Session hijacking | Secure cookie flags, short-lived tokens |

### 5.2 Rate Limiting

| Tier | Extract Requests | Chat Requests | Storage |
|------|-----------------|---------------|---------|
| **Guest** | 5/hour per IP | 20/hour per IP | None |
| **Free** | 50/day | 500/day | 1 profile |
| **Pro** | 500/day | 5000/day | 100 profiles |
| **Team** | 2000/day | 20000/day | 1000 profiles |

---

## 6. Success Metrics

| Metric | Target | Timeline |
|--------|--------|----------|
| Playground usage (guest) | 1,000 sessions/month | Month 1 |
| Signup conversion | 10% of guests who click "Save" | Month 1 |
| Free → Pro conversion | 5% of free users | Month 3 |
| DAU/MAU ratio | >20% | Month 3 |

---

## 7. Open Questions

| Question | Status | Resolution |
|----------|--------|------------|
| Session storage backend for guests | Open | Use Redis or in-memory with TTL |
| Encryption key rotation strategy | Open | Implement in Phase 2 |
| GDPR Data Processing Agreement | Open | Legal review before EU launch |
| Payment processor | Open | Stripe (standard) |

---

## 8. Next Steps

1. ✅ Design approved
2. ⏭️ Create detailed implementation plan
3. ⏭️ Implement guest-mode playground
4. ⏭️ Add authentication (NextAuth or Clerk)
5. ⏭️ Implement cloud storage with encryption
6. ⏭️ Build Pro tier features (auto-updates)
7. ⏭️ Launch and iterate

---

**Sources:**
- [GDPR Article 9 - Special Category Data](https://gdpr-info.eu/art-9-gdpr/)
- [CCPA Sensitive Personal Information](https://oag.ca.gov/privacy/ccpa)
- [HIPAA Encryption Guidance](https://www.hhs.gov/hipaa/for-professionals/security/encryption/index.html)
- [AES-256 NIST Standard](https://csrc.nist.gov/projects/block-cipher-techniques/bcm)
- [Meta Product Patterns](https://about.meta.com/company-info/)
