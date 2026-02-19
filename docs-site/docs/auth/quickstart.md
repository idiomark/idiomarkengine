# Authentication & Encryption Quick Start

**Version:** 1.0.0
**Last Updated:** 2025-02-13
**Time to Read:** ~10 minutes

---

## Overview

The PCP Protocol implements a **custom authentication and encryption system** with these core features:

| Feature | Implementation |
|----------|----------------|
| **Guest Mode** | Redis sessions (1-hour TTL) |
| **Authentication** | scrypt password hashing + JWT tokens |
| **Encryption** | AES-256-GCM (per-user keys) |
| **MFA** | TOTP (RFC 6238) - Google Authenticator compatible |
| **Compliance** | GDPR, BIPA, CCPA compliant by design |

**Key Design Decision:** Per-user encryption means **even we can't read user data**.

---

## 5-Minute Setup

### 1. Clone & Install

```bash
git clone https://github.com/your-org/pcp-protocol.git
cd pcp-protocol
pnpm install
```

### 2. Start Services (Docker)

```bash
docker-compose up -d
# Starts PostgreSQL (port 5432) and Redis (port 6379)
```

### 3. Initialize Database

```bash
cd packages/api
pnpm db:migrate
pnpm db:seed
```

### 4. Start Dev Servers

```bash
# Terminal 1: API server (port 3000)
cd packages/api && pnpm dev

# Terminal 2: Web app (port 3001)
cd web && pnpm dev
```

### 5. Verify Setup

```bash
# Check API health
curl http://localhost:3000/api/health

# Open web app
open http://localhost:3001
```

---

## Core Concepts (in 5 minutes)

### Guest Flow

```
User uploads PCP file
    ↓
Guest session created (Redis, 1hr TTL)
    ↓
Personality extracted
    ↓
Results saved to guest session
    ↓
Prompt: "Create account to save"
    ↓
[User clicks signup → Migration]
```

**Guest sessions** are temporary storage in Redis. When users sign up, their data is:
1. Migrated to PostgreSQL
2. Encrypted with their personal key
3. Guest session expired

---

### Authentication Flow

```
User enters email/password
    ↓
scrypt verification (N=16384)
    ↓
JWT token generated (30-day expiry)
    ↓
Token stored in httpOnly cookie
    ↓
Subsequent requests verified
```

**Key points:**
- Passwords hashed with **scrypt** (memory-hard, brute-force resistant)
- JWT tokens stored in **httpOnly cookies** (XSS can't steal them)
- Tokens expire after **30 days**

---

### Encryption Flow

```
User signup
    ↓
Unique 32-byte encryption key generated
    ↓
Key stored in user_encryption_keys table
    ↓
[User creates profile]
    ↓
Personality data encrypted with user's key
    ↓
Only ciphertext stored in database
    ↓
[User logs in later]
    ↓
Data decrypted with user's key
```

**Critical:** Each user has their own key. Even database admins can't read personality data.

---

## Common Tasks (copy-paste)

### Create a Guest Session

```typescript
// packages/api/src/lib/session-store.ts
import { createGuestSession } from './session-store'

const session = await createGuestSession({
  pcpData: { ... },
  results: { ... },
})

// Response:
{
  "id": "guest_abc123...",
  "expiresAt": "2025-02-13T11:00:00.000Z"
}
```

**API Endpoint:** `POST /api/v1/guest-sessions`

---

### Sign Up a User

```bash
curl -X POST http://localhost:3000/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securePassword123",
    "consents": {
      "dataProcessing": true,
      "marketing": false
    }
  }'
```

**Response:**
```json
{
  "userId": "550e8400-...",
  "sessionToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Guest Handoff:** Include `Cookie: guest_session_id=<id>` to migrate guest data.

---

### Log In a User

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securePassword123"
  }'
```

**Response:** Sets `session_token` cookie (httpOnly)

---

### Create an Encrypted Profile

```typescript
// packages/api/src/utils/aes-gcm.ts
import { encrypt, generateKey } from './aes-gcm'

// Get user's encryption key
const userKey = await getUserEncryptionKey(userId)

// Encrypt personality data
const encrypted = encrypt(personalityData, userKey)

// Store in database
await pg.query(
  'INSERT INTO profiles (user_id, personality_encrypted, iv, tag) VALUES ($1, $2, $3, $4)',
  [userId, encrypted.ciphertext, encrypted.iv, encrypted.tag]
)
```

**API Endpoint:** `POST /api/v1/profiles` (requires auth)

---

### Enable MFA (TOTP)

```bash
# Step 1: Initiate setup
curl -X POST http://localhost:3000/api/v1/mfa/setup \
  -H "Cookie: session_token=<token>"

# Response: { "token": "verification_token_from_email" }

# Step 2: Complete setup (with TOTP code)
curl -X POST http://localhost:3000/api/v1/mfa/enable \
  -H "Content-Type: application/json" \
  -H "Cookie: session_token=<token>" \
  -d '{
    "token": "verification_token_from_email",
    "code": "123456"
  }'
```

**Response:**
```json
{
  "secret": "encrypted_secret...",
  "uri": "otpauth://totp/...",
  "backupCodes": ["12345678", ...]
}
```

---

## Frontend Integration

### Use Auth Context

```typescript
// web/app/page.tsx
'use client'

import { useAuth } from '@/app/providers/auth-provider'

export default function MyPage() {
  const { user, isAuthenticated, isLoading } = useAuth()

  if (isLoading) return <div>...</div>
  if (!isAuthenticated) return <div>Please sign in</div>

  return <div>Welcome, {user.email}</div>
}
```

### Auth-Aware Save Button

```typescript
// web/components/playground/save-button.tsx
import { SaveButton } from '@/components/playground/save-button'

<SaveButton
  pcpData={myPersonalityData}
  filename="my-profile.pcp.json"
/>
```

**Behavior:**
- **Guests:** Download prompt + account creation CTA
- **Logged-in:** Save to encrypted cloud storage

---

## Environment Variables

**Minimum for development:**

```bash
# Database
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=pcp_protocol
POSTGRES_USER=pcp_user
POSTGRES_PASSWORD=dev_password_123

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=dev_password_123
REDIS_DB=0

# API
API_PORT=3000
NODE_ENV=development
JWT_SECRET=dev_jwt_secret_minimum_32_characters

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:3000
```

**Generate secrets:**

```bash
# JWT Secret (32+ bytes)
openssl rand -base64 32

# Database password (24+ bytes)
openssl rand -base64 24

# Redis password (24+ bytes)
openssl rand -base64 24
```

---

## Database Schema

### users

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  gdpr_consent_at TIMESTAMPTZ,
  marketing_consent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### user_encryption_keys

```sql
CREATE TABLE user_encryption_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  key TEXT NOT NULL,          -- Base64-encoded 32-byte key
  algorithm VARCHAR(50) NOT NULL DEFAULT 'aes-256-gcm',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### profiles

```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  cloud_id VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  pcp_version VARCHAR(50) NOT NULL,
  personality_encrypted TEXT NOT NULL,  -- AES-256-GCM ciphertext
  iv VARCHAR(255) NOT NULL,               -- Initialization vector
  tag VARCHAR(255) NOT NULL,              -- Authentication tag
  encrypted_at TIMESTAMPTZ NOT NULL,
  is_public BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### user_mfa

```sql
CREATE TABLE user_mfa (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  secret_encrypted TEXT NOT NULL,     -- TOTP secret (encrypted)
  uri_encrypted TEXT NOT NULL,        -- otpauth:// URI (encrypted)
  backup_codes_encrypted TEXT,       -- Backup codes (encrypted)
  iv VARCHAR(255) NOT NULL,
  tag VARCHAR(255) NOT NULL,
  verified_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

## API Endpoints Quick Reference

### Guest Sessions

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/v1/guest-sessions | ❌ | Create guest session |
| GET | /api/v1/guest-sessions/:id | ❌ | Get guest session |
| PATCH | /api/v1/guest-sessions/:id | ❌ | Update guest session |
| DELETE | /api/v1/guest-sessions/:id | ❌ | Expire guest session |

### Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/v1/auth/signup | ❌ | Create account |
| POST | /api/v1/auth/login | ❌ | Log in |
| POST | /api/v1/auth/logout | ❌ | Log out |

### Profiles

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/v1/profiles | ✅ | List profiles |
| GET | /api/v1/profiles/:id | ✅ | Get profile (decrypts) |
| POST | /api/v1/profiles | ✅ | Create profile (encrypts) |
| PUT | /api/v1/profiles/:id | ✅ | Update profile |
| DELETE | /api/v1/profiles/:id | ✅ | Delete profile |
| POST | /api/v1/profiles/:id/share | ✅ | Generate share token |
| GET | /api/v1/profiles/import/:token | ✅ | Import shared profile |

### MFA

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/v1/mfa/status | ✅ | Check MFA enabled |
| POST | /api/v1/mfa/setup | ✅ | Initiate MFA setup |
| POST | /api/v1/mfa/enable | ✅ | Complete MFA setup |
| POST | /api/v1/mfa/disable | ✅ | Disable MFA |
| POST | /api/v1/mfa/verify | ✅ | Verify TOTP code |

---

## Rate Limits

| Endpoint | Limit | Window | Scope |
|----------|-------|--------|-------|
| POST /auth/signup | 5/hour | 1 hour | IP address |
| POST /auth/login | 20/hour | 1 hour | IP address |
| POST /guest-sessions | 5/hour | 1 hour | IP address |
| PATCH /guest-sessions/:id | 20/hour | 1 hour | IP address |

**Response headers (when limited):**
```http
X-RateLimit-Limit: 5
X-RateLimit-Remaining: 3
X-RateLimit-Reset: 1739462400
```

---

## Security Checklist

### Development

- [ ] Environment variables set (use `.env` locally)
- [ ] PostgreSQL password NOT `dev_password_123` (generate new)
- [ ] Redis password NOT `dev_password_123` (generate new)
- [ ] JWT_SECRET NOT `dev_jwt_secret_...` (generate new)
- [ ] `NODE_ENV=development` (prevents production flags)

### Production

- [ ] `NODE_ENV=production`
- [ ] Database password: 24+ random bytes
- [ ] Redis password: 24+ random bytes
- [ ] JWT_SECRET: 32+ random bytes
- [ ] HTTPS enabled (SSL/TLS certificate)
- [ ] firewall configured (UFW or cloud provider)
- [ ] backups automated (daily)
- [ ] monitoring configured (Datadog/NewRelic)
- [ ] fail2ban installed (brute force protection)
- [ ] CSP headers configured
- [ ] database access restricted (IP whitelist)

---

## Troubleshooting

### "Module not found" Error

**Cause:** Circular dependencies

**Solution:** Use dynamic import
```typescript
// Before
import { encrypt } from './utils/aes-gcm'

// After
const { encrypt } = await import('./utils/aes-gcm')
```

---

### "Rate limit exceeded" During Testing

**Cause:** Redis not flushed between tests

**Solution:**
```typescript
afterEach(async () => {
  await redis.flushall() // Clear all keys
})
```

---

### "Guest session not found" Error

**Cause:** Session expired (1-hour TTL) or invalid ID

**Debug:**
```bash
redis-cli
> GET guest:abc123...
(nil)  # Session doesn't exist
```

---

### "Authentication tag mismatch" Error

**Cause:** Data tampering OR wrong encryption key

**Debug:**
```typescript
// Verify key retrieval
const userKey = await getUserEncryptionKey(userId)
console.log('Key found:', !!userKey)

// Verify IV format
const ivBuffer = Buffer.from(encrypted.iv, 'base64')
console.log('IV length:', ivBuffer.length) // Should be 12
```

---

## Next Steps

1. **Read Architecture** - [Full architecture documentation](./AUTH_ARCHITECTURE.md)
2. **Review API** - [Complete API reference](./AUTH_API_REFERENCE.md)
3. **Understand Security** - [Security analysis](./AUTH_SECURITY.md)
4. **Deploy** - [Deployment guide](./AUTH_DEPLOYMENT.md)
5. **Contribute** - [Developer guidelines](./AUTH_DEVELOPER.md)

---

## Support

- 📧 **Issues:** [GitHub Issues](https://github.com/your-org/pcp-protocol/issues)
- 💬 **Discord:** `#pcp-protocol` channel
- 📧 **Email:** dev@pcol.org

---

## Changelog

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2025-02-13 | Initial quick start guide |
