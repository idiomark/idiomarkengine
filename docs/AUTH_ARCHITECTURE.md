# Authentication & Encryption Architecture

**Version:** 1.0.0
**Last Updated:** 2025-02-13
**Status:** Production-Ready

## Overview

This document describes the **custom authentication and encryption architecture** for PCP Protocol. We chose to build from scratch rather than using managed services (Clerk, NextAuth.js, Auth0) for maximum control, security compliance, and long-term independence.

### Key Design Decisions

| Decision | Rationale |
|----------|------------|
| **Custom NextAuth.js v5** | Full control over session management, JWT implementation, and OAuth integration points |
| **AES-256-GCM Encryption** | Industry-standard authenticated encryption; compatible with Node.js built-in crypto (no libsodium dependency issues) |
| **Per-User Encryption Keys** | Even we can't read user data; GDPR/BIPA compliant by design |
| **Guest-to-User Migration** | Zero-friction launch: users extract personality as guests, migrate to paid account seamlessly |
| **Redis for Guest Sessions** | Fast, TTL-based sessions with automatic expiration; rate limiting compatible |
| **PostgreSQL for Persistent Data** | ACID compliance, JSON support, mature ecosystem |

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐       │
│  │   Next.js     │  │   Next.js     │  │   Next.js     │       │
│  │   Web App     │  │   Web App     │  │   Web App     │       │
│  │   (Playground) │  │   (Signup)    │  │   (Account)    │       │
│  └───────┬───────┘  └───────┬───────┘  └───────┬───────┘       │
│          │                     │                     │                     │
│          │ useAuth() Hook      │ authConfig          │ useAuth() Hook      │
│          │                     │                     │                     │
└──────────┼─────────────────────┼─────────────────────┼─────────────────────┘
           │                     │                     │
           ▼                     ▼                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        API GATEWAY                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌──────────┐  │
│  │   Fastify     │  │   Fastify     │  │   Fastify     │  │  Fastify │  │
│  │   /guest/*    │  │   /auth/*     │  │   /profiles/*  │  │  /mfa   │  │
│  │   Routes      │  │   Routes       │  │   Routes       │  │ Routes  │  │
│  └───────┬───────┘  └───────┬───────┘  └───────┬───────┘  └───┬────┘  │
│          │                     │                     │              │        │
│          ▼                     ▼                     ▼              ▼        │
└──────────┼─────────────────────┼─────────────────────┼──────────────┼────────┘
           │                     │                     │              │
           │              ┌─────────────────────────┐       │              │
           │              │  MIDDLEWARE LAYER         │       │              │
           │              │  ┌───────────────────┐ │       │              │
           │              │  │  authenticateToken   │ │       │              │
           │              │  │  guestRateLimit    │ │       │              │
           │              │  └───────────────────┘ │       │              │
           │              └─────────────────────────┘       │              │
           │                                        │              │
┌─────────────────────────────────────────────────────────────────────────┐
│                      DATA LAYER                                   │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌──────────┐  │
│  │  PostgreSQL   │  │    Redis      │  │    Redis      │  │PostgreSQL │  │
│  │  - users       │  │ - guest:*    │  │ - rate:*     │  │ - profiles │  │
│  │  - user_mfa    │  │ Sessions     │  │ Rate Limiting │  │ - user_*  │  │
│  │  - profiles    │  │ (1hr TTL)   │  │ (1hr window)  │  │ Tables   │  │
│  └───────────────┘  └──────────────┘  └──────────────┘  └──────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Data Flow

### Guest Flow (Unauthenticated)

```
User Uploads PCP File
    │
    ▼
┌───────────────────┐
│  Web Playground    │
│  - Guest Session    │
│  - localStorage     │
└────────┬───────────┘
         │
         ▼ POST /api/v1/guest-sessions
┌─────────────────────────────┐
│  Guest Session Middleware     │
│  - Rate Limit Check          │
│  - Create Redis Entry          │
└────────┬────────────────────┘
         │
         ▼ Personality Extraction API
┌──────────────────────────────────┐
│  Core Package                   │
│  - Extract Personality            │
│  - Generate Results             │
└────────┬─────────────────────────┘
         │
         ▼ Save to Guest Session (Redis)
         │
         ▼ Show "Create Account" Prompt
         │
         ▼ User Clicks Signup → Migration Flow
```

### Signup Flow (Guest Handoff)

```
User Submits Signup Form
    │
    ▼ POST /api/v1/auth/signup
┌────────────────────────────────┐
│  Signup Handler                 │
│  1. Validate Email/Password     │
│  2. Hash Password (scrypt)       │
│  3. Create User Record           │
│  4. Generate Encryption Key      │
│  ┌─────────────────────────┐    │
│  │  GUEST SESSION HANDOFF  │    │
│  │  5. Check guest_session  │    │
│  │     cookie              │    │
│  │  6. Get guest data from  │    │
│  │     Redis              │    │
│  │  7. Encrypt with user's │    │
│  │     key               │    │
│  │  8. Create profile      │    │
│  │  9. Expire guest sess  │    │
│  └─────────────────────────┘    │
│  10. Generate JWT Token          │
│  11. Set session_cookie          │
└────────┬───────────────────────┘
         │
         ▼ 201 Created + Redirect to /account
```

### Authenticated User Flow

```
User Logs In
    │
    ▼ POST /api/v1/auth/login
┌────────────────────────────┐
│  Login Handler               │
│  1. scrypt Verify           │
│  2. Generate JWT Token        │
│  3. Set session_cookie        │
└────────┬────────────────────┘
         │
         ▼ Redirect to /account
         │
    ┌──┴─────────────────────────┐
    │  Authenticated User Session  │
    │  - JWT in httpOnly cookie  │
    │  - /account Settings         │
    │  - /account Billing          │
    │  - Cloud Save Button         │
    └──┬─────────────────────────┘
         │
         ▼ POST /api/v1/profiles (Save to Cloud)
┌───────────────────────────────────────┐
│  Profile Service                          │
│  1. authenticateToken Middleware          │
│  2. Get user's encryption key           │
│  3. AES-256-GCM encrypt personality      │
│  4. Store in PostgreSQL                  │
└─────────────────────────────────────────────┘
```

---

## Security Layers

### Layer 1: Network Security
- **Rate Limiting**: IP-based, endpoint-specific (Redis INCR)
- **CORS**: Configured for production domain
- **HTTPonly Cookies**: Session tokens not accessible via XSS
- **Secure Flag**: Cookies only sent over HTTPS (production)

### Layer 2: Authentication
- **Password Hashing**: scrypt with N=16384, 64-byte output
- **JWT Tokens**: 30-day expiration, 24-hour rolling update
- **Session Management**: Server-side validation, httpOnly only
- **MFA Support**: TOTP (RFC 6238) for 2FA

### Layer 3: Encryption
- **Algorithm**: AES-256-GCM (authenticated encryption)
- **Key Management**: Per-user keys (32 bytes, random)
- **IV/Nonce**: 96-bit random IV per encryption
- **Auth Tag**: 128-bit authentication tag (tamper detection)
- **Key Storage**: Encrypted keys in PostgreSQL (user_encryption_keys table)

### Layer 4: Data Protection
- **GDPR Compliance**: User data encrypted, exportable, deletable
- **BIPA Compliance**: Biometric data encrypted, consent tracked
- **Privacy by Design**: Even server can't read personality data
- **Right to be Forgotten**: DELETE /api/v1/profiles/:id removes all data

---

## Threat Model

| Threat | Mitigation |
|--------|------------|
| **Brute Force Password** | scrypt hashing (slow), rate limiting (5/hour) |
| **Session Hijacking** | httpOnly cookies, SameSite=lax, JWT validation |
| **XSS Session Theft** | httpOnly prevents JavaScript access, short token expiration |
| **CSRF Attacks** | SameSite cookie attribute, token validation on state changes |
| **SQL Injection** | Parameterized queries (PostgreSQL $1, $2, etc.) |
| **Data Breach** | Per-user AES-256-GCM encryption (stolen DB = useless) |
| **Insider Threat** | Per-user keys; even admins can't decrypt user data |
| **Replay Attacks** | JWT expiration, TOTP time-windowed verification |
| **MITM Attacks** | HTTPS only, certificate pinning (production) |

---

## Technology Stack

### Frontend
- **Framework**: Next.js 15+ (App Router)
- **UI**: Tailwind CSS + shadcn/ui components
- **State**: React Context (useAuth hook)
- **Storage**: localStorage (guest sessions)

### Backend
- **Runtime**: Node.js 20+
- **Framework**: Fastify 4+
- **Database**: PostgreSQL 16+ (via @fastify/postgres)
- **Cache**: Redis 7+ (via ioredis)
- **Crypto**: Node.js built-in crypto (no external deps)

### Libraries
```json
{
  "dependencies": {
    "fastify": "^4.0.0",
    "@fastify/jwt": "^7.0.0",
    "@fastify/postgres": "^5.0.0",
    "ioredis": "^5.0.0",
    "next": "^15.0.0",
    "react": "^19.0.0"
  }
}
```

---

## Compliance

### GDPR (General Data Protection Regulation)
- ✅ **Lawful Basis**: Explicit consent on signup (required checkbox)
- ✅ **Data Minimization**: Only personality data stored
- ✅ **Right to Access**: GET /api/v1/profiles returns user's data
- ✅ **Right to Portability**: Download .pcp file anytime
- ✅ **Right to Erasure**: DELETE /api/v1/profiles/:id removes all data
- ✅ **Consent Tracking**: gdpr_consent_at, marketing_consent_at timestamps
- ✅ **Encryption**: AES-256-GCM provides appropriate security measures

### BIPA (Biometric Information Privacy Act - Illinois)
- ✅ **Written Consent**: Explicit checkbox on signup
- ✅ **Data Retention**: User can delete anytime
- ✅ **Encryption**: Biometric data encrypted at rest
- ✅ **No Sale**: Marketing consent optional, tracked separately
- ✅ **No Disclosure**: is_public flag defaults to false

### CCPA (California Consumer Privacy Act)
- ✅ **Right to Know**: /account page shows all stored data
- ✅ **Right to Delete**: Account deletion option
- ✅ **Right to Opt-Out**: Marketing consent checkbox
- ✅ **No Sale**: Data never sold to third parties

---

## Related Documentation

- [API Reference](./API_REFERENCE.md) - All endpoints and schemas
- [Security Documentation](./SECURITY.md) - Detailed security analysis
- [Deployment Guide](./DEPLOYMENT.md) - Setup and configuration
- [Developer Guide](./DEVELOPER.md) - Contributing and extending

---

## Change Log

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2025-02-13 | Initial custom auth implementation |
