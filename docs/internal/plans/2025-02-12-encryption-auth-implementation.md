# Encryption & Authentication Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use @superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Implement zero-friction guest-mode playground with progressive auth enhancement, server-side encryption for commercial features, and tiered access controls.

**Architecture:** Single-page playground UI (`/`) with auth-aware features. Guests get full extraction/chat experience; login unlocks cloud save, auto-updates, and team features. Session data carries over on signup. Server-managed AES-256 encryption for stored profiles.

**Tech Stack:**
- Auth: NextAuth.js or Clerk (TBD)
- Session storage: Redis with TTL (guests), JWT (logged-in)
- Encryption: crypto (Node.js built-in), AES-256-GCM
- Rate limiting: upstash/ratelimit or custom middleware
- Database: Supabase or PostgreSQL with Prisma

---

## Milestone 1: Guest-Mode Playground Foundation

**Duration:** 1-2 days | **Deliverable:** Working playground without auth gates

### Task 1: Create guest session management

**Files:**
- Create: `packages/api/src/middleware/guest-session.ts`
- Create: `packages/api/src/lib/session-store.ts`
- Create: `packages/api/src/routes/api/guest-session.ts`

**Step 1: Write failing test**

```typescript
// packages/api/src/__tests__/guest-session.test.ts
import { describe, it, expect } from 'vitest'
import { createGuestSession, getGuestSession, expireGuestSession } from '../lib/guest-session'

describe('Guest Session Management', () => {
  it('should create a guest session with TTL', async () => {
    const session = await createGuestSession()
    expect(session.id).toBeDefined()
    expect(session.expiresAt).toBeGreaterThan(Date.now())
  })

  it('should retrieve guest session by ID', async () => {
    const created = await createGuestSession()
    const retrieved = await getGuestSession(created.id)
    expect(retrieved).toEqual(created)
  })

  it('should expire sessions after TTL', async () => {
    const session = await createGuestSession()
    await expireGuestSession(session.id)
    const retrieved = await getGuestSession(session.id)
    expect(retrieved).toBeNull()
  })
})
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @idiomark/api test guest-session`
Expected: FAIL with "cannot find module"

**Step 3: Implement session store with Redis**

```typescript
// packages/api/src/lib/session-store.ts
import { Redis } from 'ioredis'

const redis = new Redis(process.env.REDIS_URL)
const GUEST_TTL = 3600 // 1 hour

export interface GuestSession {
  id: string
  pcpData?: any
  results?: any
  createdAt: number
}

export async function createGuestSession(): Promise<GuestSession> {
  const id = `guest_${crypto.randomUUID()}`
  const session: GuestSession = {
    id,
    createdAt: Date.now()
  }

  await redis.setex(id, GUEST_TTL, JSON.stringify(session))
  return session
}

export async function getGuestSession(id: string): Promise<GuestSession | null> {
  const data = await redis.get(id)
  return data ? JSON.parse(data) : null
}

export async function updateGuestSession(id: string, updates: Partial<GuestSession>): Promise<void> {
  const current = await getGuestSession(id)
  if (!current) throw new Error('Session not found')
  const updated = { ...current, ...updates }
  await redis.setex(id, GUEST_TTL, JSON.stringify(updated))
}

export async function expireGuestSession(id: string): Promise<void> {
  await redis.del(id)
}
```

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @idiomark/api test guest-session`
Expected: PASS

**Step 5: Commit**

```bash
git add packages/api/src/lib/session-store.ts packages/api/src/__tests__/guest-session.test.ts
git commit -m "feat: add guest session management with Redis TTL"
```

---

### Task 2: Add guest session API endpoints

**Files:**
- Create: `packages/api/src/routes/api/guest-session.ts`
- Create: `packages/api/src/middleware/guest-rate-limit.ts`

**Step 1: Write failing test**

```typescript
// packages/api/src/__tests__/api/guest-session.test.ts
import { describe, it, expect } from 'vitest'
import { testContext } from '../../../test/helpers'
import guestSessionHandler from '../routes/api/guest-session'

describe('Guest Session API', () => {
  it('POST /api/guest-session creates session', async () => {
    const response = await testContext.fetch('/api/guest-session', { method: 'POST' })
    expect(response.status).toBe(200)
    expect(response.body.id).toBeDefined()
  })

  it('GET /api/guest-session/:id retrieves session', async () => {
    const created = await testContext.createGuestSession()
    const response = await testContext.fetch(`/api/guest-session/${created.id}`)
    expect(response.status).toBe(200)
    expect(response.body.id).toBe(created.id)
  })
})
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @idiomark/api test guest-session-api`
Expected: FAIL with route not found

**Step 3: Implement guest session routes**

```typescript
// packages/api/src/routes/api/guest-session.ts
import { Hono } from 'hono'
import { createGuestSession, getGuestSession, updateGuestSession } from '../../lib/session-store'
import { guestRateLimit } from '../../middleware/guest-rate-limit'

const app = new Hono()

app.post('/', async (c) => {
  const rateLimitResult = await guestRateLimit(c)
  if (!rateLimitResult.success) {
    return c.json({ error: 'Rate limit exceeded' }, 429)
  }

  const session = await createGuestSession()

  // Set session cookie
  c.res.cookies.set('guest_session', session.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 3600
  })

  return c.json(session)
})

app.get('/:id', async (c) => {
  const sessionId = c.req.param('id')
  const session = await getGuestSession(sessionId)

  if (!session) {
    return c.json({ error: 'Session not found' }, 404)
  }

  return c.json(session)
})

app.patch('/:id', async (c) => {
  const sessionId = c.req.param('id')
  const { pcpData, results } = await c.req.json()

  await updateGuestSession(sessionId, { pcpData, results })
  const updated = await getGuestSession(sessionId)

  return c.json(updated)
})

export default app
```

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @idiomark/api test guest-session-api`
Expected: PASS

**Step 5: Commit**

```bash
git add packages/api/src/routes/api/guest-session.ts
git commit -m "feat: add guest session API endpoints"
```

---

### Task 3: Implement guest rate limiting

**Files:**
- Create: `packages/api/src/middleware/guest-rate-limit.ts`

**Step 1: Write failing test**

```typescript
// packages/api/src/__tests__/middleware/guest-rate-limit.test.ts
import { describe, it, expect } from 'vitest'
import { guestRateLimit } from '../middleware/guest-rate-limit'

describe('Guest Rate Limiting', () => {
  it('allows 5 extract requests per hour per IP', async () => {
    const ip = '192.168.1.1'

    for (let i = 0; i < 5; i++) {
      const result = await guestRateLimit({ ip })
      expect(result.success).toBe(true)
    }

    // 6th request should fail
    const result = await guestRateLimit({ ip })
    expect(result.success).toBe(false)
  })

  it('allows 20 chat requests per hour per IP', async () => {
    const ip = '192.168.1.2'

    for (let i = 0; i < 20; i++) {
      const result = await guestRateLimit({ ip, endpoint: 'chat' })
      expect(result.success).toBe(true)
    }

    // 21st request should fail
    const result = await guestRateLimit({ ip, endpoint: 'chat' })
    expect(result.success).toBe(false)
  })
})
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @idiomark/api test guest-rate-limit`
Expected: FAIL with middleware not found

**Step 3: Implement rate limiting middleware**

```typescript
// packages/api/src/middleware/guest-rate-limit.ts
import { Redis } from 'ioredis'

const redis = new Redis(process.env.REDIS_URL)

interface RateLimitConfig {
  endpoint?: 'extract' | 'chat'
}

interface Context {
  ip: string
}

const LIMITS = {
  extract: { requests: 5, window: 3600 }, // 5/hour
  chat: { requests: 20, window: 3600 }    // 20/hour
}

export async function guestRateLimit(
  c: Context & { ip: string },
  config: RateLimitConfig = {}
): Promise<{ success: boolean; resetAt?: number }> {
  const endpoint = config.endpoint || 'extract'
  const limit = LIMITS[endpoint]
  const key = `ratelimit:${endpoint}:${c.ip}`

  const current = await redis.incr(key)

  if (current === 1) {
    await redis.expire(key, limit.window)
  }

  if (current > limit.requests) {
    const ttl = await redis.ttl(key)
    return {
      success: false,
      resetAt: Date.now() + (ttl * 1000)
    }
  }

  return { success: true }
}
```

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @idiomark/api test guest-rate-limit`
Expected: PASS

**Step 5: Commit**

```bash
git add packages/api/src/middleware/guest-rate-limit.ts
git commit -m "feat: add guest rate limiting by IP and endpoint"
```

---

### Task 4: Update web playground for guest mode

**Files:**
- Modify: `web/app/page.tsx`
- Create: `web/components/playground/pcp-uploader.tsx`
- Create: `web/components/playground/results-display.tsx`
- Create: `web/components/playground/save-prompt.tsx`
- Create: `web/lib/guest-session.ts`

**Step 1: Update playground page structure**

```tsx
// web/app/page.tsx
import { PCPUploader } from '@/components/playground/pcp-uploader'
import { ResultsDisplay } from '@/components/playground/results-display'
import { SavePrompt } from '@/components/playground/save-prompt'

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <nav>
        <Logo />
        <Link href="/playground">Playground</Link>
        <Link href="/docs">Docs</Link>
        <Link href="/signup">Sign up</Link>
      </nav>

      <section className="playground">
        <PCPUploader />
        <ResultsDisplay />
        <SavePrompt /> {/* Only shows for guests */}
      </section>
    </main>
  )
}
```

**Step 2: Create guest session client**

```typescript
// web/lib/guest-session.ts
interface GuestSession {
  id: string
  pcpData?: any
  results?: any
}

const GUEST_SESSION_KEY = 'guest_session'

export function getGuestSession(): GuestSession | null {
  if (typeof window === 'undefined') return null

  const stored = localStorage.getItem(GUEST_SESSION_KEY)
  return stored ? JSON.parse(stored) : null
}

export function setGuestSession(session: GuestSession): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(GUEST_SESSION_KEY, JSON.stringify(session))
}

export function updateGuestSession(updates: Partial<GuestSession>): void {
  const current = getGuestSession()
  if (!current) return
  setGuestSession({ ...current, ...updates })
}

export function clearGuestSession(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(GUEST_SESSION_KEY)
}
```

**Step 3: Create save prompt component**

```tsx
// web/components/playground/save-prompt.tsx
'use client'

import { useSession } from 'next-auth/react'
import { getGuestSession } from '@/lib/guest-session'

export function SavePrompt() {
  const { data: session } = useSession()
  const guestSession = getGuestSession()

  // Don't show if logged in
  if (session?.user) return null

  // Don't show if no data to save
  if (!guestSession?.results) return null

  return (
    <div className="save-prompt">
      <p>Save your profile to access it from anywhere</p>
      <Link href="/signup">
        <button>Create free account to save</button>
      </Link>
    </div>
  )
}
```

**Step 4: Test guest flow**

```bash
cd web && pnpm dev
# Test: Upload PCP, view results, see save prompt
```

**Step 5: Commit**

```bash
git add web/app/page.tsx web/components/playground/ web/lib/
git commit -m "feat: add guest-mode playground with save prompt"
```

---

## Milestone 2: Authentication System

**Duration:** 2-3 days | **Deliverable:** Working signup/login with session handoff

### Task 5: Choose and configure auth provider

**Research Required:** Choose between NextAuth.js vs Clerk

| Provider | Pros | Cons |
|----------|------|------|
| NextAuth.js | Open source, full control, widely adopted | More setup required |
| Clerk | Faster setup, managed service, great UX | Vendor lock-in, costs at scale |

**Decision point:** Select auth provider based on:
- Time to launch
- Development resources
- Long-term control requirements

**Files:**
- Create: `web/auth.ts` (NextAuth) or `packages/api/src/routes/api/auth/` (Clerk)

**Step 1: Install and configure**

```bash
# If NextAuth.js
pnpm add next-auth @auth/core

# If Clerk
pnpm add @clerk/nextjs
```

```typescript
// web/auth.ts (NextAuth example)
import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        // Verify with API
      }
    })
  ],
  session: { strategy: 'jwt' },
  pages: { signIn: '/signup' }
}
```

**Step 2: Commit**

```bash
git add web/auth.ts package.json
git commit -m "feat: configure auth provider"
```

---

### Task 6: Implement signup API with session handoff

**Files:**
- Create: `packages/api/src/routes/api/auth/signup.ts`
- Create: `packages/api/src/lib/user-store.ts`
- Create: `packages/api/src/lib/crypto.ts`

**Step 1: Write failing test**

```typescript
// packages/api/src/__tests__/api/auth/signup.test.ts
import { describe, it, expect } from 'vitest'
import { testContext } from '../../../test/helpers'

describe('Signup API', () => {
  it('creates user account', async () => {
    const response = await testContext.fetch('/api/auth/signup', {
      method: 'POST',
      body: { email: 'test@example.com', password: 'secure123' }
    })

    expect(response.status).toBe(201)
    expect(response.body.userId).toBeDefined()
    expect(response.body.sessionToken).toBeDefined()
  })

  it('carries over guest session data on signup', async () => {
    const guestSession = await testContext.createGuestSession({
      pcpData: { test: 'data' },
      results: { personality: 'friendly' }
    })

    const response = await testContext.fetch('/api/auth/signup', {
      method: 'POST',
      body: { email: 'test@example.com', password: 'secure123' },
      cookies: { guest_session: guestSession.id }
    })

    expect(response.status).toBe(201)
    expect(response.body.migratedData).toEqual({ test: 'data' })
  })
})
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @idiomark/api test auth-signup`
Expected: FAIL with route not found

**Step 3: Implement user store**

```typescript
// packages/api/src/lib/user-store.ts
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function createUser(email: string, passwordHash: string) {
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      createdAt: new Date()
    }
  })

  // Create encryption key for this user
  const encryptionKey = crypto.randomBytes(32).toString('base64')
  await prisma.userEncryptionKey.create({
    data: {
      userId: user.id,
      key: encryptionKey,
      algorithm: 'aes-256-gcm'
    }
  })

  return user
}

export async function getUserByEmail(email: string) {
  return await prisma.user.findUnique({ where: { email } })
}

export async function verifyPassword(email: string, password: string): Promise<boolean> {
  const user = await getUserByEmail(email)
  if (!user) return false

  // Compare with bcrypt
  return await compare(password, user.passwordHash)
}
```

**Step 4: Implement signup route with session handoff**

```typescript
// packages/api/src/routes/api/auth/signup.ts
import { Hono } from 'hono'
import { createUser } from '../../lib/user-store'
import { getGuestSession, updateGuestSession } from '../../lib/session-store'
import { hash, compare } from 'bcrypt'

const app = new Hono()

app.post('/', async (c) => {
  const { email, password } = await c.req.json()

  // Check if user exists
  const existing = await getUserByEmail(email)
  if (existing) {
    return c.json({ error: 'User already exists' }, 409)
  }

  // Create user
  const passwordHash = await hash(password, 10)
  const user = await createUser(email, passwordHash)

  // Check for guest session handoff
  const guestSessionCookie = c.req.header('cookie')?.guest_session
  let migratedData = null

  if (guestSessionCookie) {
    const guestSession = await getGuestSession(guestSessionCookie)
    if (guestSession?.pcpData || guestSession?.results) {
      migratedData = {
        pcpData: guestSession.pcpData,
        results: guestSession.results
      }

      // Save to user's account
      await migrateGuestDataToUser(user.id, guestSession)
      await expireGuestSession(guestSessionCookie)
    }
  }

  // Create session token
  const token = createSessionToken(user.id)

  return c.json({
    userId: user.id,
    sessionToken: token,
    migratedData // Return so frontend can carry over
  }, 201)
})

export default app
```

**Step 5: Run test to verify it passes**

Run: `pnpm --filter @idiomark/api test auth-signup`
Expected: PASS

**Step 6: Commit**

```bash
git add packages/api/src/lib/user-store.ts packages/api/src/routes/api/auth/signup.ts
git commit -m "feat: implement signup with guest session handoff"
```

---

### Task 7: Implement login API

**Files:**
- Create: `packages/api/src/routes/api/auth/login.ts`

**Step 1: Write failing test**

```typescript
// packages/api/src/__tests__/api/auth/login.test.ts
import { describe, it, expect } from 'vitest'

describe('Login API', () => {
  it('authenticates valid credentials', async () => {
    const response = await testContext.fetch('/api/auth/login', {
      method: 'POST',
      body: { email: 'test@example.com', password: 'correct' }
    })

    expect(response.status).toBe(200)
    expect(response.body.sessionToken).toBeDefined()
  })

  it('rejects invalid credentials', async () => {
    const response = await testContext.fetch('/api/auth/login', {
      method: 'POST',
      body: { email: 'test@example.com', password: 'wrong' }
    })

    expect(response.status).toBe(401)
    expect(response.body.error).toBe('Invalid credentials')
  })
})
```

**Step 2: Implement login route**

```typescript
// packages/api/src/routes/api/auth/login.ts
import { Hono } from 'hono'
import { getUserByEmail, verifyPassword } from '../../lib/user-store'
import { createSessionToken } from '../../lib/session-tokens'

const app = new Hono()

app.post('/', async (c) => {
  const { email, password } = await c.req.json()

  const user = await getUserByEmail(email)
  if (!user) {
    return c.json({ error: 'Invalid credentials' }, 401)
  }

  const valid = await verifyPassword(email, password)
  if (!valid) {
    return c.json({ error: 'Invalid credentials' }, 401)
  }

  const token = createSessionToken(user.id)

  // Set session cookie
  c.res.cookies.set('session_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict'
  })

  return c.json({ userId: user.id, sessionToken: token })
})

export default app
```

**Step 3: Commit**

```bash
git add packages/api/src/routes/api/auth/login.ts
git commit -m "feat: implement login API"
```

---

### Task 8: Create account management page

**Files:**
- Create: `web/app/account/page.tsx`
- Create: `web/components/account/settings.tsx`
- Create: `web/components/account/billing.tsx`

**Step 1: Create account page**

```tsx
// web/app/account/page.tsx
import { useSession } from 'next-auth/react'
import { redirect } from 'next/navigation'

export default function AccountPage() {
  const { data: session } = useSession()

  if (!session?.user) {
    redirect('/signup')
  }

  return (
    <main>
      <h1>Account</h1>
      <Settings user={session.user} />
      <Billing userId={session.user.id} />
    </main>
  )
}
```

**Step 2: Create settings component**

```tsx
// web/components/account/settings.tsx
'use client'

import { useState } from 'react'
import { signOut } from 'next-auth/react'

export function Settings({ user }: { user: any }) {
  const [email, setEmail] = useState(user.email)

  return (
    <section className="settings">
      <h2>Settings</h2>
      <div>
        <label>Email</label>
        <input type="email" value={email} disabled />
        <button onClick={() => signOut()}>Sign out</button>
      </div>
    </section>
  )
}
```

**Step 3: Commit**

```bash
git add web/app/account/ web/components/account/
git commit -m "feat: add account management page"
```

---

## Milestone 3: Server-Side Encryption

**Duration:** 2-3 days | **Deliverable:** Encrypted PCP file storage

### Task 9: Implement encryption utilities

**Files:**
- Create: `packages/api/src/lib/encryption.ts`

**Step 1: Write failing test**

```typescript
// packages/api/src/__tests__/lib/encryption.test.ts
import { describe, it, expect } from 'vitest'
import { encryptPCP, decryptPCP } from '../lib/encryption'

describe('PCP Encryption', () => {
  const samplePCP = {
    pcp: '1.0.0',
    personality: {
      voice: { tone: 'casual' }
    }
  }

  it('encrypts PCP file with AES-256-GCM', async () => {
    const encrypted = await encryptPCP(samplePCP, 'test-key')

    expect(encrypted.algorithm).toBe('aes-256-gcm')
    expect(encrypted.ciphertext).toBeDefined()
    expect(encrypted.iv).toBeDefined()
    expect(encrypted.authTag).toBeDefined()
  })

  it('decrypts PCP file correctly', async () => {
    const encrypted = await encryptPCP(samplePCP, 'test-key')
    const decrypted = await decryptPCP(encrypted, 'test-key')

    expect(decrypted).toEqual(samplePCP)
  })

  it('throws error with wrong key', async () => {
    const encrypted = await encryptPCP(samplePCP, 'test-key')

    await expect(
      decryptPCP(encrypted, 'wrong-key')
    ).rejects.toThrow('Invalid key')
  })
})
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @idiomark/api test encryption`
Expected: FAIL with module not found

**Step 3: Implement AES-256-GCM encryption**

```typescript
// packages/api/src/lib/encryption.ts
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'crypto'

interface EncryptedPCP {
  algorithm: 'aes-256-gcm'
  ciphertext: string
  iv: string
  authTag: string
}

const ALGORITHM = 'aes-256-gcm'

export async function deriveKey(password: string, salt: string): Promise<Buffer> {
  return scryptSync(password, salt, {
    cost: 16384,
    blockSize: 8,
    parallelization: 1,
    keySize: 32
  })
}

export async function encryptPCP(
  pcpData: any,
  userEncryptionKey: string
): Promise<EncryptedPCP> {
  const key = Buffer.from(userEncryptionKey, 'base64')
  const iv = randomBytes(16)

  const cipher = createCipheriv(ALGORITHM, key, iv)

  const plaintext = JSON.stringify(pcpData)
  const ciphertext = Buffer.concat([
    cipher.update(plaintext, 'utf8'),
    cipher.final()
  ])

  const authTag = cipher.getAuthTag()

  return {
    algorithm: 'aes-256-gcm',
    ciphertext: ciphertext.toString('base64'),
    iv: iv.toString('base64'),
    authTag: authTag.toString('base64')
  }
}

export async function decryptPCP(
  encrypted: EncryptedPCP,
  userEncryptionKey: string
): Promise<any> {
  const key = Buffer.from(userEncryptionKey, 'base64')
  const iv = Buffer.from(encrypted.iv, 'base64')
  const authTag = Buffer.from(encrypted.authTag, 'base64')
  const ciphertext = Buffer.from(encrypted.ciphertext, 'base64')

  const decipher = createDecipheriv(ALGORITHM, key, iv, {
    authTagLength: 16
  })

  decipher.setAuthTag(authTag)

  const decrypted = Buffer.concat([
    decipher.update(ciphertext),
    decipher.final()
  ])

  return JSON.parse(decrypted.toString('utf8'))
}
```

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @idiomark/api test encryption`
Expected: PASS

**Step 5: Commit**

```bash
git add packages/api/src/lib/encryption.ts packages/api/src/__tests__/lib/encryption.test.ts
git commit -m "feat: implement AES-256-GCM encryption for PCP files"
```

---

### Task 10: Implement encrypted profile storage

**Files:**
- Create: `packages/api/src/routes/api/profiles.ts`
- Create: `packages/storage/` (storage abstraction layer)

**Step 1: Write failing test**

```typescript
// packages/api/src/__tests__/api/profiles.test.ts
import { describe, it, expect } from 'vitest'

describe('Profiles API', () => {
  it('saves encrypted PCP file for authenticated user', async () => {
    const user = await testContext.createTestUser()
    const pcpData = { pcp: '1.0.0', personality: {} }

    const response = await testContext.fetch('/api/profiles', {
      method: 'POST',
      body: { pcpData },
      auth: user.sessionToken
    })

    expect(response.status).toBe(201)
    expect(response.body.id).toBeDefined()
  })

  it('returns only user profiles for authenticated user', async () => {
    const user = await testContext.createTestUser()
    const otherUser = await testContext.createTestUser()

    await testContext.createProfile(user.id, { name: 'profile1' })
    await testContext.createProfile(otherUser.id, { name: 'profile2' })

    const response = await testContext.fetch('/api/profiles', {
      auth: user.sessionToken
    })

    expect(response.status).toBe(200)
    expect(response.body).toHaveLength(1)
    expect(response.body[0].name).toBe('profile1')
  })
})
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @idiomark/api test profiles-api`
Expected: FAIL with route not found

**Step 3: Implement profiles API with encryption**

```typescript
// packages/api/src/routes/api/profiles.ts
import { Hono } from 'hono'
import { verifySession } from '../../lib/session-tokens'
import { encryptPCP, decryptPCP } from '../../lib/encryption'
import { getUserEncryptionKey } from '../../lib/user-store'
import { storage } from '@idiomark/storage'

const app = new Hono()

// Auth middleware
app.use('*', async (c, next) => {
  const token = c.req.header('authorization')?.replace('Bearer ', '')
  const userId = await verifySession(token)

  if (!userId) {
    return c.json({ error: 'Unauthorized' }, 401)
  }

  c.set('userId', userId)
  await next()
})

app.post('/', async (c) => {
  const userId = c.get('userId') as string
  const { pcpData, name } = await c.req.json()

  // Get user's encryption key
  const encryptionKey = await getUserEncryptionKey(userId)

  // Encrypt PCP data
  const encrypted = await encryptPCP(pcpData, encryptionKey.key)

  // Store in cloud
  const profile = await storage.saveProfile(userId, {
    name: name || 'Untitled',
    encryptedData: encrypted,
    metadata: {
      pcpVersion: pcpData.pcp,
      createdAt: new Date().toISOString()
    }
  })

  return c.json({ id: profile.id, name: profile.name }, 201)
})

app.get('/', async (c) => {
  const userId = c.get('userId') as string
  const encryptionKey = await getUserEncryptionKey(userId)

  const profiles = await storage.listProfiles(userId)

  // Decrypt all profiles
  const decrypted = await Promise.all(
    profiles.map(async (p) => ({
      ...p,
      data: await decryptPCP(p.encryptedData, encryptionKey.key)
    }))
  )

  return c.json(decrypted)
})

export default app
```

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @idiomark/api test profiles-api`
Expected: PASS

**Step 5: Commit**

```bash
git add packages/api/src/routes/api/profiles.ts
git commit -m "feat: add encrypted profile storage API"
```

---

## Milestone 4: Progressive UI Enhancement

**Duration:** 1-2 days | **Deliverable:** Auth-aware UI components

### Task 11: Create auth-aware save button

**Files:**
- Modify: `web/components/playground/save-prompt.tsx`

**Step 1: Update save prompt with auth states**

```tsx
// web/components/playground/save-prompt.tsx
'use client'

import { useSession } from 'next-auth/react'
import { getGuestSession } from '@/lib/guest-session'

export function SavePrompt() {
  const { data: session, status } = useSession()
  const guestSession = getGuestSession()
  const hasData = guestSession?.results

  // Don't show if loading or no data
  if (status === 'loading' || !hasData) return null

  // Logged in: Direct save button
  if (session?.user) {
    return (
      <div className="save-prompt logged-in">
        <button onClick={saveToCloud}>
          Save to Cloud
        </button>
      </div>
    )
  }

  // Guest: Signup prompt
  return (
    <div className="save-prompt guest">
      <p>Save your profile to access it from anywhere</p>
      <Link href="/signup?migrate=true">
        <button>Create free account to save</button>
      </Link>
    </div>
  )
}
```

**Step 2: Commit**

```bash
git add web/components/playground/save-prompt.tsx
git commit -m "feat: add auth-aware save button"
```

---

### Task 12: Implement session handoff on signup

**Files:**
- Modify: `web/app/signup/page.tsx`
- Create: `web/components/auth/signup-form.tsx`

**Step 1: Handle guest session migration**

```tsx
// web/app/signup/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { signIn } from 'next-auth/react'
import { useSearchParams } from 'next/navigation'
import { getGuestSession, clearGuestSession } from '@/lib/guest-session'
import { SignupForm } from '@/components/auth/signup-form'

export default function SignupPage() {
  const searchParams = useSearchParams()
  const migrateGuest = searchParams.get('migrate') === 'true'
  const guestSession = getGuestSession()

  const handleSignup = async (email: string, password: string) => {
    // Call signup API with guest session cookie
    const result = await signIn('credentials', {
      email,
      password,
      // Pass guest session for migration
      guestSessionId: guestSession?.id
    })

    if (result?.migratedData) {
      // Show success with migration message
      console.log('Your profile has been saved!')
      clearGuestSession()
    }
  }

  return (
    <main>
      <h1>Create Account</h1>
      {migrateGuest && guestSession && (
        <p className="migration-notice">
          We'll save your current profile to your new account
        </p>
      )}
      <SignupForm onSubmit={handleSignup} />
    </main>
  )
}
```

**Step 2: Commit**

```bash
git add web/app/signup/page.tsx web/components/auth/signup-form.tsx
git commit -m "feat: handle guest session migration on signup"
```

---

## Milestone 5: Compliance & Security

**Duration:** 1-2 days | **Deliverable:** GDPR/CCPA compliance

### Task 13: Add GDPR consent checkboxes

**Files:**
- Create: `web/components/auth/consent-checkboxes.tsx`
- Modify: `packages/api/src/routes/api/auth/signup.ts`

**Step 1: Create consent component**

```tsx
// web/components/auth/consent-checkboxes.tsx
'use client'

import { useState } from 'react'

interface ConsentState {
  dataProcessing: boolean
  marketingEmails: boolean
}

export function ConsentCheckboxes({
  onChange
}: {
  onChange: (consents: ConsentState) => void
}) {
  const [consents, setConsents] = useState<ConsentState>({
    dataProcessing: false,
    marketingEmails: false
  })

  const handleChange = (key: keyof ConsentState, value: boolean) => {
    const updated = { ...consents, [key]: value }
    setConsents(updated)
    onChange(updated)
  }

  return (
    <div className="consents">
      <h3>Data Processing Consent</h3>
      <p className="consent-text">
        I consent to processing my personality data in accordance with
        <a href="/privacy" target="_blank">GDPR Article 9</a>
      </p>

      <label>
        <input
          type="checkbox"
          checked={consents.dataProcessing}
          onChange={(e) => handleChange('dataProcessing', e.target.checked)}
        />
        I consent to processing my personality data
      </label>

      <label>
        <input
          type="checkbox"
          checked={consents.marketingEmails}
          onChange={(e) => handleChange('marketingEmails', e.target.checked)}
        />
        I agree to receive marketing emails (optional)
      </label>

      {!consents.dataProcessing && (
        <p className="error">Required to continue</p>
      )}
    </div>
  )
}
```

**Step 2: Update signup API to store consents**

```typescript
// Add to packages/api/src/routes/api/auth/signup.ts
app.post('/', async (c) => {
  const { email, password, consents } = await c.req.json()

  // Validate required consents
  if (!consents?.dataProcessing) {
    return c.json({ error: 'Data processing consent required' }, 400)
  }

  // Create user with consent timestamps
  const user = await createUser(email, passwordHash, {
    gdprConsentAt: new Date(),
    marketingConsentAt: consents.marketingEmails ? new Date() : null
  })

  // ... rest of signup logic
})
```

**Step 3: Commit**

```bash
git add web/components/auth/consent-checkboxes.tsx packages/api/src/routes/api/auth/signup.ts
git commit -m "feat: add GDPR consent checkboxes"
```

---

### Task 14: Implement MFA option

**Files:**
- Create: `packages/api/src/routes/api/auth/mfa.ts`
- Create: `web/components/auth/mfa-setup.tsx`

**Step 1: Add TOTP generation**

```typescript
// packages/api/src/lib/totp.ts
import { TOTP } from 'otpauth'

export function generateTOTPSecret(userId: string): string {
  return TOTP.generate({
    issuer: 'PCP Protocol',
    label: userId,
    algorithm: 'SHA1',
    digits: 6,
    period: 30
  }).secret
}

export function verifyTOTP(token: string, secret: string): boolean {
  return TOTP.validate({
    token,
    secret,
    window: 1,
    algorithm: 'SHA1'
  })
}
```

**Step 2: Commit**

```bash
git add packages/api/src/lib/totp.ts packages/api/src/routes/api/auth/mfa.ts
git commit -m "feat: add MFA option for enhanced security"
```

---

## Testing & Launch Checklist

- [ ] Guest mode works without signup
- [ ] Session carries over on signup
- [ ] Authenticated users can save profiles
- [ ] Encrypted profiles decrypt correctly
- [ ] Rate limiting prevents abuse
- [ ] GDPR consent captured
- [ ] MFA setup works (optional)
- [ ] Mobile responsive
- [ ] All tests passing

---

## Success Metrics to Track

| Metric | Baseline | Week 1 | Week 4 |
|--------|----------|---------|---------|
| Guest sessions/day | 0 | 100 | 500 |
| Signup conversion % | N/A | 5% | 10% |
| Free → Pro conversion | N/A | 2% | 5% |
| Avg session duration | N/A | 8 min | 12 min |

---

## Open Questions for Implementation

1. **Storage backend choice:** Supabase vs custom PostgreSQL?
2. **Auth provider final decision:** NextAuth.js or Clerk?
3. **Guest session TTL:** 1 hour, 2 hours, or 24 hours?
4. **Free tier storage limit:** 1 profile or 5 profiles?

---

**Next:** Choose execution method from below.
