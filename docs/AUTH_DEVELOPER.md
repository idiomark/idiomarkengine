# Authentication & Encryption Developer Guide

**Version:** 1.0.0
**Last Updated:** 2025-02-13
**Target Audience:** Contributors, Maintainers

---

## Contributing Guidelines

### Code Review Process

All changes to authentication/encryption code require:

1. **Security Review** (automatic: security reviewer)
2. **Spec Compliance** (automatic: spec reviewer)
3. **Implementation** (maintainer approval)

### PR Checklist

- [ ] Tests added/updated (100% coverage required)
- [ ] Documentation updated
- [ ] Security impact assessed
- [ ] Migrations included (if schema change)
- [ ] Backward compatibility verified (unless major version)

---

## Project Structure

```
packages/api/src/
├── lib/                      # Core libraries
│   ├── crypto.ts              # Password hashing (scrypt)
│   ├── session-store.ts        # Guest session CRUD (Redis)
│   ├── totp.ts                # TOTP generation/verification
│   └── user-store.ts          # User CRUD (PostgreSQL)
│
├── middleware/                 # Request middleware
│   ├── auth.middleware.ts     # JWT verification
│   └── guest-rate-limit.ts    # Rate limiting (Redis INCR)
│
├── routes/                     # API endpoints
│   └── api/
│       ├── auth/
│       │   ├── signup.ts      # User registration
│       │   ├── login.ts       # User login
│       │   └── logout.ts      # User logout
│       └── guest-session.ts  # Guest sessions
│
├── services/                   # Business logic
│   └── profile-encrypted.service.ts  # Encrypted profile CRUD
│
├── utils/                      # Utilities
│   ├── aes-gcm.ts            # AES-256-GCM encryption
│   └── encryption.ts         # Legacy libsodium (deprecated)
│
└── __tests__/                  # Test suites
    ├── utils/aes-gcm.test.ts
    ├── middleware/guest-rate-limit.test.ts
    └── api/...

web/
├── app/
│   ├── account/page.tsx       # Settings & Billing
│   ├── signup/page.tsx        # User registration
│   └── providers/
│       └── auth-provider.tsx  # Auth context & hooks
│
└── components/
    └── playground/
        └── save-button.tsx    # Auth-aware save component
```

---

## Core Concepts

### Guest Session Lifecycle

```typescript
// 1. Create guest session
const session = await createGuestSession({
  pcpData: myPersonalityData,
  results: extractionResults,
})

// 2. Update during usage
await updateGuestSession(session.id, {
  results: newResults,
})

// 3. Migrate to user account (on signup)
const user = await createUser(email, passwordHash, consents)
const migrated = await saveMigratedData(user.id, {
  pcpData: session.pcpData,
  results: session.results,
})
await expireGuestSession(session.id)

// 4. Session auto-expires after 1 hour (Redis TTL)
```

**Key Points:**
- Sessions stored in Redis (not database)
- 1-hour TTL with automatic expiration
- Migrated to PostgreSQL on user signup
- Data encrypted with user's key during migration

---

### User Authentication Flow

```typescript
// 1. User signs up
const { userId, sessionToken } = await signup(email, password, consents)

// 2. JWT stored in httpOnly cookie
reply.cookie('session_token', sessionToken, {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60, // 7 days
})

// 3. Subsequent requests verified by middleware
fastify.addHook('onRequest', authenticateToken)

// 4. Protected routes access user
const { userId } = request.user
```

**Key Points:**
- Passwords hashed with scrypt (N=16384)
- JWT tokens expire after 30 days
- httpOnly prevents XSS access
- SameSite=lax prevents CSRF

---

### Per-User Encryption

```typescript
// 1. User signup generates unique encryption key
const encryptionKey = generateEncryptionKey() // 32 random bytes
await pg.query(
  'INSERT INTO user_encryption_keys (user_id, key, algorithm) VALUES ($1, $2, $3)',
  [user.id, encryptionKey, 'aes-256-gcm']
)

// 2. Profile data encrypted with user's key
const encrypted = encrypt(personalityData, userKey)
await pg.query(
  'INSERT INTO profiles (user_id, personality_encrypted, iv, tag) VALUES ($1, $2, $3, $4)',
  [userId, encrypted.ciphertext, encrypted.iv, encrypted.tag]
)

// 3. Data decrypted on access (only for user)
const userKey = await getUserEncryptionKey(userId)
const decrypted = decrypt({ iv, ciphertext, tag }, userKey)
```

**Key Points:**
- Each user has their own 32-byte key
- Even admins can't decrypt user data
- AES-256-GCM provides authenticated encryption
- Keys stored in separate table (user_encryption_keys)

---

## Common Tasks

### Adding a New API Endpoint

**File:** `packages/api/src/routes/feature/`

```typescript
// routes/feature/routes.ts
import { FastifyInstance } from 'fastify'
import { authenticateToken } from '../../middleware/auth.middleware'

export async function featureRoutes(fastify: FastifyInstance) {
  // Require authentication
  fastify.addHook('onRequest', authenticateToken)

  // GET /feature
  fastify.get('/', async (request, reply) => {
    const { userId } = request as any).user

    // Business logic here
    const data = await getFeatureData(userId)

    reply.send(data)
  })
}
```

**Register in main server:**

```typescript
// server.ts
import { featureRoutes } from './routes/feature/routes'

async function startServer() {
  await fastify.register(featureRoutes)
}
```

---

### Adding Rate Limiting

**File:** `packages/api/src/middleware/feature-rate-limit.ts`

```typescript
import type { Context } from 'fastify'

interface RateLimitConfig {
  endpoint: string
  limit: number
  window: number // seconds
}

export async function featureRateLimit(
  config: RateLimitConfig
) {
  return async (request: any, reply: any) => {
    const redis = request.server.redis
    const ip = request.ip

    const key = `rate:${config.endpoint}:${ip}`
    const result = await redis.incr(key)

    if (result === 1) {
      await redis.expire(key, config.window)
    }

    reply.header('X-RateLimit-Limit', config.limit.toString())
    reply.header('X-RateLimit-Remaining', Math.max(0, config.limit - result).toString())
    reply.header('X-RateLimit-Reset', (Date.now() + config.window * 1000).toString())

    if (result > config.limit) {
      return reply.status(429).send({
        error: 'Rate limit exceeded',
        message: 'Too many requests. Please try again later.',
        retryAfter: config.window,
      })
    }
  }
}
```

**Usage:**

```typescript
import { featureRateLimit } from '../../middleware/feature-rate-limit'

export async function featureRoutes(fastify: FastifyInstance) {
  fastify.addHook('onRequest', featureRateLimit({
    endpoint: 'feature',
    limit: 100,
    window: 3600, // 1 hour
  }))

  // ... routes
}
```

---

### Adding Database Migrations

**File:** `packages/api/src/db/migrations/002_feature.sql`

```sql
-- Migration: Add feature columns
-- Author: Your Name <you@example.com>
-- Date: 2025-02-13

-- Add new table
CREATE TABLE IF NOT EXISTS user_features (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  feature_key VARCHAR(100) NOT NULL,
  feature_value TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, feature_key)
);

-- Create index
CREATE INDEX IF NOT EXISTS idx_user_features_user_id ON user_features(user_id);
```

**Run migration:**

```bash
cd packages/api
pnpm db:migrate
```

**Rollback (if needed):**

```sql
DROP TABLE IF EXISTS user_features CASCADE;
```

---

### Extending the Auth Provider

**File:** `web/app/providers/auth-provider.tsx`

```typescript
// Add new function to context
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

// Add new capability
const loginWithMFA = async (email: string, password: string, code: string) => {
  setIsLoading(true)
  setError(null)

  try {
    const response = await fetch(`${authConfig.endpoints.login}/mfa`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password, code }),
    })

    if (!response.ok) {
      throw new Error(await response.json().error)
    }

    // Update state...
  } catch (err: any) {
    setError(err.message)
  } finally {
    setIsLoading(false)
  }
}

// Expose in context value
<AuthContext.Provider value={{ ..., loginWithMFA }}>
  {children}
</AuthContext.Provider>
```

**Usage in component:**

```typescript
import { useAuth } from '@/app/providers/auth-provider'

function MyComponent() {
  const { loginWithMFA, isAuthenticated } = useAuth()

  const handleLogin = async () => {
    await loginWithMFA('user@example.com', 'password', '123456')
  }

  return <button onClick={handleLogin}>Login with MFA</button>
}
```

---

## Testing Guidelines

### Unit Tests

**File:** `packages/api/src/__tests__/lib/crypto.test.ts`

```typescript
import { describe, it, expect } from 'vitest'
import { hashPassword, verifyPassword } from '../../lib/crypto'

describe('Password Hashing', () => {
  it('should hash password correctly', async () => {
    const password = 'securePassword123'
    const hash = await hashPassword(password)

    expect(hash).toBeTruthy()
    expect(hash).toMatch(/^[a-f0-9]+:[a-f0-9]+$/) // salt:hash format
  })

  it('should verify correct password', async () => {
    const password = 'securePassword123'
    const hash = await hashPassword(password)
    const isValid = await verifyPassword(password, hash)

    expect(isValid).toBe(true)
  })

  it('should reject wrong password', async () => {
    const password = 'securePassword123'
    const wrongPassword = 'wrongPassword'
    const hash = await hashPassword(password)
    const isValid = await verifyPassword(wrongPassword, hash)

    expect(isValid).toBe(false)
  })

  it('should generate unique hashes for same password', async () => {
    const password = 'securePassword123'
    const hash1 = await hashPassword(password)
    const hash2 = await hashPassword(password)

    expect(hash1).not.toBe(hash2) // Different salts
  })
})
```

**Run tests:**

```bash
cd packages/api
pnpm test crypto
```

---

### Integration Tests

**File:** `packages/api/src/__tests__/api/auth/login.test.ts`

```typescript
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { buildTestServer } from '../helpers'

describe('POST /api/v1/auth/login', () => {
  let server: any

  beforeAll(async () => {
    server = await buildTestServer()
  })

  afterAll(async () => {
    await server.close()
  })

  it('should login with valid credentials', async () => {
    const response = await server.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      payload: {
        email: 'test@example.com',
        password: 'password123',
      },
    })

    expect(response.statusCode).toBe(200)
    expect(response.json()).toMatchObject({
      userId: expect.any(String),
      email: 'test@example.com',
      sessionToken: expect.any(String),
    })
  })

  it('should reject invalid credentials', async () => {
    const response = await server.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      payload: {
        email: 'test@example.com',
        password: 'wrongpassword',
      },
    })

    expect(response.statusCode).toBe(401)
    expect(response.json()).toMatchObject({
      error: 'Invalid email or password',
    })
  })
})
```

**Run tests:**

```bash
cd packages/api
pnpm test:coverage
```

---

## Security Patterns

### Input Sanitization

```typescript
// BAD: Unsanitized input
const query = `SELECT * FROM users WHERE email = '${email}'`

// GOOD: Parameterized query
const result = await pg.query(
  'SELECT * FROM users WHERE email = $1',
  [email]
)
```

---

### Error Handling

```typescript
// BAD: Exposing internal errors
reply.send({ error: err.message })

// GOOD: Generic error messages, logging details
try {
  await sensitiveOperation()
} catch (error) {
  request.log.error(error) // Log details
  reply.status(500).send({
    error: 'Operation failed',
    message: 'Please try again later',
  })
}
```

---

### Timing-Safe Operations

```typescript
// BAD: Vulnerable to timing attacks
if (user.passwordHash === storedHash) {
  // Login
}

// GOOD: timingSafeEqual (crypto module)
import { timingSafeEqual } from 'crypto'
return timingSafeEqual(user.passwordHash, storedHash)
```

---

## Code Style

### TypeScript Guidelines

**Use strict types:**

```typescript
// BAD: `any`
function processData(data: any) {
  return data.value
}

// GOOD: Explicit types
interface UserData {
  value: string
  timestamp: number
}

function processData(data: UserData): string {
  return data.value
}
```

**Avoid type assertions:**

```typescript
// BAD: Type assertion
const user = data as User

// GOOD: Type guard
function isUser(data: unknown): data is User {
  return typeof data === 'object' &&
    data !== null &&
    'email' in data &&
    'id' in data
}

if (isUser(data)) {
  // TypeScript knows `data` is User
}
```

---

### Naming Conventions

| Type | Convention | Example |
|------|-------------|---------|
| Interfaces | PascalCase | `UserProfile` |
| Types | PascalCase | `SignupRequest` |
| Functions | camelCase | `hashPassword` |
| Constants | SCREAMING_SNAKE | `MAX_LOGIN_ATTEMPTS` |
| Private | Leading underscore | `_internalHelper` |

---

## Performance Optimization

### Database Queries

**Use indexes:**

```sql
-- Add index for common query pattern
CREATE INDEX idx_profiles_user_updated
  ON profiles(user_id, updated_at DESC);
```

**Select only needed columns:**

```typescript
// BAD: SELECT *
const result = await pg.query('SELECT * FROM profiles WHERE user_id = $1', [userId])

// GOOD: SELECT specific columns
const result = await pg.query(
  'SELECT id, cloud_id, name, updated_at FROM profiles WHERE user_id = $1',
  [userId]
)
```

---

### Redis Operations

**Use pipelines:**

```typescript
// BAD: Multiple round-trips
await redis.incr(key)
await redis.expire(key, 3600)

// GOOD: Pipeline (single round-trip)
const multi = redis.multi()
multi.incr(key)
multi.expire(key, 3600)
await multi.exec()
```

**Set appropriate TTLs:**

```typescript
// Guest sessions: 1 hour
await redis.setex(sessionKey, JSON.stringify(data), 3600)

// Rate limiting: 1 hour
await redis.setex(rateKey, count, 3600)

// Cache: 5 minutes
await redis.setex(cacheKey, value, 300)
```

---

### Encryption Performance

**Reuse IV generation:**

```typescript
// BAD: Generate IV per character (slow)
for (const char of plaintext) {
  const iv = generateIV() // Too many IVs
}

// GOOD: One IV per encryption
const iv = generateIV()
const cipher = createCipheriv('aes-256-gcm', key, iv)
```

---

## Debugging

### Enable Verbose Logging

```bash
# Set debug environment variable
DEBUG=* pnpm dev
```

### Database Queries

```typescript
// Enable query logging
const pg = fastify.pg
pg.on('query', (query) => {
  console.log('SQL:', query.sql)
  console.log('Params:', query.params)
})
```

### Redis Commands

```bash
# Monitor Redis operations
redis-cli monitor
```

---

## Deployment

### Building for Production

```bash
cd packages/api
pnpm build
```

### Environment Verification

```typescript
// Fail fast if required env vars missing
const required = [
  'POSTGRES_HOST',
  'POSTGRES_PASSWORD',
  'REDIS_HOST',
  'JWT_SECRET',
]

for (const env of required) {
  if (!process.env[env]) {
    throw new Error(`Missing required environment variable: ${env}`)
  }
}
```

### Health Checks

```typescript
// Add to server.ts
fastify.get('/health', async (request, reply) => {
  // Check database
  try {
    await fastify.pg.query('SELECT 1')
  } catch (error) {
    return reply.status(503).send({ status: 'unhealthy', database: 'disconnected' })
  }

  // Check Redis
  try {
    await fastify.redis.ping()
  } catch (error) {
    return reply.status(503).send({ status: 'unhealthy', redis: 'disconnected' })
  }

  reply.send({ status: 'healthy', timestamp: new Date().toISOString() })
})
```

---

## Common Issues

### "Module not found" Error

**Cause:** Circular dependencies

**Solution:**
```typescript
// BAD: Direct import causing cycle
import { encrypt } from './utils/encryption'

// GOOD: Dynamic import
const { encrypt } = await import('./utils/aes-gcm')
```

---

### "JWT verification failed" Error

**Cause:** Token expired or malformed

**Debug:**
```typescript
try {
  const decoded = fastify.jwt.verify(token)
} catch (error: any) {
  console.error('JWT Error:', {
    name: error.name,
    message: error.message,
    expired: error.expiredAt,
  })
}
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

## Resources

### Internal

- [Architecture](./AUTH_ARCHITECTURE.md) - System design
- [API Reference](./AUTH_API_REFERENCE.md) - Endpoint docs
- [Security](./AUTH_SECURITY.md) - Security analysis
- [Deployment](./AUTH_DEPLOYMENT.md) - Setup guide

### External

- [Fastify Docs](https://fastify.io/docs/latest/)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [Redis Docs](https://redis.io/docs/)
- [JWT.io](https://jwt.io/)
- [NIST SP 800-38B](https://csrc.nist.gov/pubs/detail/SP-800-38B)

---

## Getting Help

### Questions?

- 📧 Create GitHub issue (non-security)
- 💬 Join `#pcp-protocol` on Discord
- 📧 Email: dev@pcp.org

### Security Issues?

- 🔒 Email: security@pcp.org
- 🔑 PGP: `0xABCD1234...` (published)
- ⏱️ Disclosure: 90-day window

---

## Changelog

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2025-02-13 | Initial developer guide |
