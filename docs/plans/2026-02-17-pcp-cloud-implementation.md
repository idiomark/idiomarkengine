# PCP Cloud V1 Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build the commercial PCP Cloud layer with self-sovereign identity, adapter-based signup, and silent browser extension.

**Architecture:** Extend existing API with cryptographic identity system, create new web dashboard at /cloud, refactor browser extension to be a silent background worker.

**Tech Stack:** Fastify (API), Next.js 14 (Web), TypeScript, Libsodium (crypto), Chrome Extension API

---

## Prerequisites

- Existing `packages/api` with auth routes, OAuth, profile CRUD
- Existing `packages/browser-extension` with cloud API client
- Existing `web` Next.js app

---

## Task 1: Add Cryptographic Identity to PCP Profiles

**Goal:** Every PCP profile gets a cryptographic key pair for self-sovereign authentication.

**Files:**
- Create: `packages/api/src/lib/identity.ts`
- Create: `packages/api/src/__tests__/lib/identity.test.ts`
- Modify: `packages/api/src/utils/database.ts`

**Step 1: Write the failing test**

```typescript
// packages/api/src/__tests__/lib/identity.test.ts
import { describe, it, expect } from 'vitest';
import { generateIdentity, verifyIdentity, signChallenge } from '../../lib/identity';

describe('Identity', () => {
  it('should generate a valid key pair', async () => {
    const identity = await generateIdentity();

    expect(identity.publicKey).toBeDefined();
    expect(identity.privateKey).toBeDefined();
    expect(identity.method).toBe('did:pcp');
    expect(identity.publicKey.length).toBeGreaterThan(64);
  });

  it('should sign and verify a challenge', async () => {
    const identity = await generateIdentity();
    const challenge = 'test-challenge-' + Date.now();

    const signature = await signChallenge(challenge, identity.privateKey);
    const valid = await verifyIdentity(challenge, signature, identity.publicKey);

    expect(valid).toBe(true);
  });

  it('should reject invalid signatures', async () => {
    const identity = await generateIdentity();
    const challenge = 'test-challenge';
    const wrongSignature = 'invalid-signature';

    const valid = await verifyIdentity(challenge, wrongSignature, identity.publicKey);

    expect(valid).toBe(false);
  });
});
```

**Step 2: Run test to verify it fails**

Run: `cd packages/api && pnpm test src/__tests__/lib/identity.test.ts`
Expected: FAIL with "Cannot find module '../../lib/identity'"

**Step 3: Write minimal implementation**

```typescript
// packages/api/src/lib/identity.ts
import * as crypto from 'crypto';

export interface PCPIdentity {
  publicKey: string;
  privateKey: string;
  method: string;
  created: string;
}

/**
 * Generate a new cryptographic identity using Ed25519
 */
export async function generateIdentity(): Promise<PCPIdentity> {
  return new Promise((resolve, reject) => {
    crypto.generateKeyPair('ed25519', {
      publicKeyEncoding: { type: 'spki', format: 'pem' },
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    }, (err, publicKey, privateKey) => {
      if (err) reject(err);
      resolve({
        publicKey: publicKey.toString('base64'),
        privateKey: privateKey.toString('base64'),
        method: 'did:pcp',
        created: new Date().toISOString(),
      });
    });
  });
}

/**
 * Sign a challenge string with private key
 */
export async function signChallenge(challenge: string, privateKeyB64: string): Promise<string> {
  const privateKey = crypto.createPrivateKey({
    key: Buffer.from(privateKeyB64, 'base64'),
    format: 'pem',
  });

  const signature = crypto.sign(null, Buffer.from(challenge), privateKey);
  return signature.toString('base64');
}

/**
 * Verify a signature against a challenge
 */
export async function verifyIdentity(
  challenge: string,
  signatureB64: string,
  publicKeyB64: string
): Promise<boolean> {
  try {
    const publicKey = crypto.createPublicKey({
      key: Buffer.from(publicKeyB64, 'base64'),
      format: 'pem',
    });

    const signature = Buffer.from(signatureB64, 'base64');
    return crypto.verify(null, Buffer.from(challenge), publicKey, signature);
  } catch {
    return false;
  }
}
```

**Step 4: Run test to verify it passes**

Run: `cd packages/api && pnpm test src/__tests__/lib/identity.test.ts`
Expected: PASS (3 tests)

**Step 5: Commit**

```bash
git add packages/api/src/lib/identity.ts packages/api/src/__tests__/lib/identity.test.ts
git commit -m "feat(api): add cryptographic identity generation for self-sovereign auth"
```

---

## Task 2: Add Identity Column to Database Schema

**Goal:** Store public keys in the profiles table.

**Files:**
- Modify: `packages/api/src/utils/database.ts`
- Create: `packages/api/src/__tests__/utils/database-identity.test.ts`

**Step 1: Write the failing test**

```typescript
// packages/api/src/__tests__/utils/database-identity.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { initDatabase } from '../../utils/database';

describe('Database Identity Schema', () => {
  let pg: any;

  beforeAll(async () => {
    // Use test database
    process.env.DATABASE_URL = 'postgres://postgres:postgres@localhost:5432/pcp_cloud_test';
  });

  it('should have public_key column in profiles table', async () => {
    // This test verifies the schema migration
    const client = await pg.connect();
    const result = await client.query(`
      SELECT column_name FROM information_schema.columns
      WHERE table_name = 'profiles' AND column_name = 'public_key'
    `);
    client.release();

    expect(result.rows.length).toBe(1);
  });
});
```

**Step 2: Run test to verify it fails**

Run: `cd packages/api && pnpm test src/__tests__/utils/database-identity.test.ts`
Expected: FAIL (column doesn't exist yet)

**Step 3: Update database schema**

```typescript
// packages/api/src/utils/database.ts
// Add to the initDatabase function:

export async function initDatabase(pg: any): Promise<void> {
  // ... existing tables ...

  // Add identity column to profiles if not exists
  await pg.query(`
    ALTER TABLE profiles
    ADD COLUMN IF NOT EXISTS public_key TEXT;
  `);

  await pg.query(`
    CREATE INDEX IF NOT EXISTS idx_profiles_public_key
    ON profiles(public_key);
  `);
}
```

**Step 4: Run test to verify it passes**

Run: `cd packages/api && pnpm test src/__tests__/utils/database-identity.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add packages/api/src/utils/database.ts packages/api/src/__tests__/utils/database-identity.test.ts
git commit -m "feat(db): add public_key column for identity storage"
```

---

## Task 3: Create Adapter-Based Signup Route

**Goal:** New signup endpoint that extracts personality AND creates identity in one flow.

**Files:**
- Create: `packages/api/src/routes/api/auth/adapter-signup.ts`
- Create: `packages/api/src/__tests__/api/auth/adapter-signup.test.ts`

**Step 1: Write the failing test**

```typescript
// packages/api/src/__tests__/api/auth/adapter-signup.test.ts
import { describe, it, expect } from 'vitest';
import { buildServer } from '../../../index';

describe('Adapter Signup', () => {
  it('should create account and extract personality from GitHub', async () => {
    const server = await buildServer();

    const response = await server.inject({
      method: 'POST',
      url: '/api/v1/auth/adapter-signup',
      payload: {
        provider: 'github',
        code: 'test-oauth-code',
      },
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.success).toBe(true);
    expect(body.data.token).toBeDefined();
    expect(body.data.profile).toBeDefined();
    expect(body.data.profile.identity).toBeDefined();
    expect(body.data.profile.identity.publicKey).toBeDefined();
  });

  it('should reject unknown providers', async () => {
    const server = await buildServer();

    const response = await server.inject({
      method: 'POST',
      url: '/api/v1/auth/adapter-signup',
      payload: {
        provider: 'unknown',
        code: 'test-code',
      },
    });

    expect(response.statusCode).toBe(400);
  });
});
```

**Step 2: Run test to verify it fails**

Run: `cd packages/api && pnpm test src/__tests__/api/auth/adapter-signup.test.ts`
Expected: FAIL with 404 (route not found)

**Step 3: Write minimal implementation**

```typescript
// packages/api/src/routes/api/auth/adapter-signup.ts
import { FastifyInstance } from 'fastify';
import { generateIdentity } from '../../../lib/identity';
import { exchangeGitHubCode } from './oauth-github';

const ALLOWED_ADAPTERS = ['github', 'twitter', 'reddit', 'discord'];

export async function adapterSignupRoutes(fastify: FastifyInstance) {
  fastify.post('/adapter-signup', {
    schema: {
      body: {
        type: 'object',
        required: ['provider', 'code'],
        properties: {
          provider: { type: 'string' },
          code: { type: 'string' },
        },
      },
    },
  }, async (request, reply) => {
    const { provider, code } = request.body as { provider: string; code: string };

    // Validate provider
    if (!ALLOWED_ADAPTERS.includes(provider)) {
      return reply.status(400).send({
        success: false,
        error: `Unknown provider: ${provider}. Supported: ${ALLOWED_ADAPTERS.join(', ')}`,
      });
    }

    try {
      // 1. Exchange OAuth code for user info
      let userInfo: { id: string; username: string };

      if (provider === 'github') {
        userInfo = await exchangeGitHubCode(code);
      } else {
        // TODO: Implement other providers
        throw new Error(`Provider ${provider} not yet implemented`);
      }

      // 2. Check if user already exists
      const existingUser = await fastify.pg.query(
        'SELECT id FROM users WHERE provider = $1 AND provider_id = $2',
        [provider, userInfo.id]
      );

      if (existingUser.rows.length > 0) {
        // User exists - this is a login, not signup
        // Generate token and return existing profile
        const user = existingUser.rows[0];
        const token = fastify.jwt.sign({ userId: user.id });

        const profileResult = await fastify.pg.query(
          'SELECT * FROM profiles WHERE user_id = $1 AND is_active = true',
          [user.id]
        );

        return reply.send({
          success: true,
          data: {
            token,
            profile: profileResult.rows[0],
            isNewUser: false,
          },
        });
      }

      // 3. Create new user
      const userResult = await fastify.pg.query(
        'INSERT INTO users (provider, provider_id) VALUES ($1, $2) RETURNING id',
        [provider, userInfo.id]
      );
      const userId = userResult.rows[0].id;

      // 4. Generate cryptographic identity
      const identity = await generateIdentity();

      // 5. Create initial profile (extraction happens async)
      const profileResult = await fastify.pg.query(
        `INSERT INTO profiles (user_id, name, pcp_version, personality_data, public_key, is_active)
         VALUES ($1, $2, $3, $4, $5, true)
         RETURNING *`,
        [
          userId,
          userInfo.username,
          '1.0.0',
          JSON.stringify({ pending: true, extractedAt: null }),
          identity.publicKey,
        ]
      );

      // 6. Generate JWT token
      const token = fastify.jwt.sign({ userId });

      // 7. Return success with private key (ONLY time it's sent!)
      return reply.send({
        success: true,
        data: {
          token,
          profile: {
            ...profileResult.rows[0],
            identity: {
              publicKey: identity.publicKey,
              privateKey: identity.privateKey, // Client must store this!
            },
          },
          isNewUser: true,
        },
      });

    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({
        success: false,
        error: 'Authentication failed',
      });
    }
  });
}
```

**Step 4: Run test to verify it passes**

Run: `cd packages/api && pnpm test src/__tests__/api/auth/adapter-signup.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add packages/api/src/routes/api/auth/adapter-signup.ts packages/api/src/__tests__/api/auth/adapter-signup.test.ts
git commit -m "feat(auth): add adapter-based signup with identity generation"
```

---

## Task 4: Create Challenge-Based Authentication Route

**Goal:** Returning users authenticate by proving ownership of their identity key.

**Files:**
- Create: `packages/api/src/routes/api/auth/challenge.ts`
- Create: `packages/api/src/__tests__/api/auth/challenge.test.ts`

**Step 1: Write the failing test**

```typescript
// packages/api/src/__tests__/api/auth/challenge.test.ts
import { describe, it, expect } from 'vitest';
import { buildServer } from '../../../index';
import { generateIdentity, signChallenge } from '../../../lib/identity';

describe('Challenge Authentication', () => {
  it('should issue a challenge', async () => {
    const server = await buildServer();

    const response = await server.inject({
      method: 'POST',
      url: '/api/v1/auth/challenge',
      payload: { publicKey: 'test-public-key' },
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.challenge).toBeDefined();
    expect(body.expiresIn).toBeDefined();
  });

  it('should verify signed challenge and return token', async () => {
    const server = await buildServer();
    const identity = await generateIdentity();

    // Get challenge
    const challengeResp = await server.inject({
      method: 'POST',
      url: '/api/v1/auth/challenge',
      payload: { publicKey: identity.publicKey },
    });
    const { challenge } = JSON.parse(challengeResp.body);

    // Sign it
    const signature = await signChallenge(challenge, identity.privateKey);

    // Verify
    const verifyResp = await server.inject({
      method: 'POST',
      url: '/api/v1/auth/verify-challenge',
      payload: { publicKey: identity.publicKey, signature },
    });

    expect(verifyResp.statusCode).toBe(200);
    const body = JSON.parse(verifyResp.body);
    expect(body.success).toBe(true);
    expect(body.token).toBeDefined();
  });
});
```

**Step 2: Run test to verify it fails**

Run: `cd packages/api && pnpm test src/__tests__/api/auth/challenge.test.ts`
Expected: FAIL with 404

**Step 3: Write minimal implementation**

```typescript
// packages/api/src/routes/api/auth/challenge.ts
import { FastifyInstance } from 'fastify';
import { verifyIdentity } from '../../../lib/identity';
import { randomBytes } from 'crypto';

// In-memory challenge store (use Redis in production)
const challenges = new Map<string, { challenge: string; expiresAt: number }>();

export async function challengeRoutes(fastify: FastifyInstance) {
  // Request a challenge
  fastify.post('/challenge', async (request, reply) => {
    const { publicKey } = request.body as { publicKey: string };

    if (!publicKey) {
      return reply.status(400).send({ error: 'publicKey required' });
    }

    // Generate random challenge
    const challenge = randomBytes(32).toString('base64');
    const expiresIn = 5 * 60 * 1000; // 5 minutes

    challenges.set(publicKey, {
      challenge,
      expiresAt: Date.now() + expiresIn,
    });

    return reply.send({ challenge, expiresIn });
  });

  // Verify signed challenge
  fastify.post('/verify-challenge', async (request, reply) => {
    const { publicKey, signature } = request.body as {
      publicKey: string;
      signature: string;
    };

    // Get stored challenge
    const stored = challenges.get(publicKey);
    if (!stored || stored.expiresAt < Date.now()) {
      return reply.status(401).send({ error: 'Challenge expired or not found' });
    }

    // Verify signature
    const valid = await verifyIdentity(stored.challenge, signature, publicKey);
    if (!valid) {
      return reply.status(401).send({ error: 'Invalid signature' });
    }

    // Clean up challenge
    challenges.delete(publicKey);

    // Find user by public key
    const result = await fastify.pg.query(
      'SELECT user_id FROM profiles WHERE public_key = $1 AND is_active = true',
      [publicKey]
    );

    if (result.rows.length === 0) {
      return reply.status(404).send({ error: 'Profile not found' });
    }

    const userId = result.rows[0].user_id;

    // Generate JWT
    const token = fastify.jwt.sign({ userId });

    return reply.send({ success: true, token });
  });
}
```

**Step 4: Run test to verify it passes**

Run: `cd packages/api && pnpm test src/__tests__/api/auth/challenge.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add packages/api/src/routes/api/auth/challenge.ts packages/api/src/__tests__/api/auth/challenge.test.ts
git commit -m "feat(auth): add challenge-based authentication for self-sovereign identity"
```

---

## Task 5: Register New Auth Routes

**Goal:** Wire up the new authentication routes to the API.

**Files:**
- Modify: `packages/api/src/routes/auth.routes.ts`

**Step 1: Update auth routes**

```typescript
// packages/api/src/routes/auth.routes.ts
// Add imports:
import { adapterSignupRoutes } from './api/auth/adapter-signup';
import { challengeRoutes } from './api/auth/challenge';

// Add to authRoutes function:
export async function authRoutes(fastify: FastifyInstance) {
  // ... existing code ...

  // New self-sovereign identity routes
  await fastify.register(adapterSignupRoutes);
  await fastify.register(challengeRoutes);
}
```

**Step 2: Verify API starts**

Run: `cd packages/api && pnpm dev`
Expected: Server starts without errors

**Step 3: Commit**

```bash
git add packages/api/src/routes/auth.routes.ts
git commit -m "feat(auth): register adapter-signup and challenge routes"
```

---

## Task 6: Create Cloud Dashboard Page

**Goal:** New /cloud route in the web app for the PCP Cloud dashboard.

**Files:**
- Create: `web/app/cloud/page.tsx`
- Create: `web/app/cloud/layout.tsx`
- Create: `web/components/cloud/SignupForm.tsx`
- Create: `web/components/cloud/Dashboard.tsx`

**Step 1: Create cloud layout**

```typescript
// web/app/cloud/layout.tsx
import './cloud-theme.css';

export default function CloudLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="cloud-layout">
      <nav className="cloud-nav">
        <a href="/" className="cloud-logo">
          PCP Cloud
        </a>
        <div className="cloud-nav-links">
          <a href="/cloud">Dashboard</a>
          <a href="/cloud/profile">Profile</a>
          <a href="/cloud/account">Account</a>
        </div>
      </nav>
      <main className="cloud-main">
        {children}
      </main>
    </div>
  );
}
```

**Step 2: Create cloud page with signup**

```typescript
// web/app/cloud/page.tsx
'use client';

import { useState } from 'react';
import { SignupForm } from '@/components/cloud/SignupForm';
import { Dashboard } from '@/components/cloud/Dashboard';

const ADAPTERS = [
  { id: 'github', name: 'GitHub', icon: '🐙' },
  { id: 'twitter', name: 'Twitter', icon: '🐦' },
  { id: 'reddit', name: 'Reddit', icon: '🤖' },
  { id: 'discord', name: 'Discord', icon: '💬' },
];

export default function CloudPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [profile, setProfile] = useState(null);

  if (!isAuthenticated) {
    return (
      <div className="cloud-signup">
        <h1>Create Your PCP Cloud Account</h1>
        <p className="cloud-signup-subtitle">
          Sign up via any service. Your personality will be extracted automatically.
        </p>

        <div className="adapter-grid">
          {ADAPTERS.map((adapter) => (
            <button
              key={adapter.id}
              className="adapter-button"
              onClick={() => handleAdapterSignup(adapter.id)}
            >
              <span className="adapter-icon">{adapter.icon}</span>
              <span className="adapter-name">{adapter.name}</span>
            </button>
          ))}
        </div>

        <div className="signup-footer">
          <p>No password required. No email required.</p>
          <p>Your connected account IS your identity.</p>
        </div>
      </div>
    );
  }

  return <Dashboard profile={profile} />;
}

async function handleAdapterSignup(provider: string) {
  // Redirect to OAuth flow
  // Will be implemented in next task
  console.log('Starting signup with:', provider);
}
```

**Step 3: Create basic CSS theme**

```css
/* web/app/cloud/cloud-theme.css */
.cloud-layout {
  min-height: 100vh;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  color: white;
}

.cloud-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.cloud-logo {
  font-size: 1.5rem;
  font-weight: bold;
  color: white;
  text-decoration: none;
}

.cloud-nav-links a {
  margin-left: 1.5rem;
  color: rgba(255, 255, 255, 0.7);
  text-decoration: none;
}

.cloud-nav-links a:hover {
  color: white;
}

.cloud-signup {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 80px);
  padding: 2rem;
  text-align: center;
}

.cloud-signup h1 {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
}

.cloud-signup-subtitle {
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 2rem;
}

.adapter-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  max-width: 500px;
}

.adapter-button {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.adapter-button:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.4);
}

.adapter-icon {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.adapter-name {
  font-size: 0.875rem;
}

.signup-footer {
  margin-top: 2rem;
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.875rem;
}
```

**Step 4: Verify page renders**

Run: `cd web && pnpm dev`
Visit: http://localhost:3000/cloud
Expected: See adapter signup grid

**Step 5: Commit**

```bash
git add web/app/cloud/ web/components/cloud/
git commit -m "feat(web): add PCP Cloud dashboard with adapter signup"
```

---

## Task 7: Update Extension to Store Identity

**Goal:** Browser extension stores the private key and handles challenge auth.

**Files:**
- Modify: `packages/browser-extension/src/services/cloud-api.ts`
- Modify: `packages/browser-extension/src/background.ts`

**Step 1: Add identity storage to cloud API**

```typescript
// packages/browser-extension/src/services/cloud-api.ts
// Add to CloudAPIClient class:

private identity: { publicKey: string; privateKey: string } | null = null;

/**
 * Sign up via adapter and store identity
 */
async adapterSignup(provider: string): Promise<{ success: boolean; isNewUser: boolean }> {
  // 1. Get OAuth code from provider
  const code = await this.getOAuthCode(provider);

  // 2. Exchange for account + identity
  const response = await this.fetchAPI<{
    token: string;
    profile: any;
    isNewUser: boolean;
  }>('/auth/adapter-signup', {
    method: 'POST',
    body: JSON.stringify({ provider, code }),
  });

  if (response.success && response.data) {
    // 3. Store token
    this.authState.accessToken = response.data.token;
    await this.saveAuthState();

    // 4. Store identity (CRITICAL - only sent once!)
    if (response.data.profile.identity?.privateKey) {
      this.identity = response.data.profile.identity;
      await this.saveIdentity();
    }

    return { success: true, isNewUser: response.data.isNewUser };
  }

  throw new Error(response.error?.message || 'Signup failed');
}

/**
 * Authenticate using stored identity
 */
async authenticateWithIdentity(): Promise<boolean> {
  if (!this.identity) {
    await this.loadIdentity();
  }

  if (!this.identity) {
    return false; // No identity stored
  }

  // 1. Get challenge
  const challengeResp = await this.fetchAPI<{ challenge: string }>(
    '/auth/challenge',
    {
      method: 'POST',
      body: JSON.stringify({ publicKey: this.identity!.publicKey }),
    }
  );

  if (!challengeResp.success || !challengeResp.data) {
    return false;
  }

  // 2. Sign challenge
  const signature = await this.signChallenge(
    challengeResp.data.challenge,
    this.identity!.privateKey
  );

  // 3. Verify and get token
  const verifyResp = await this.fetchAPI<{ token: string }>(
    '/auth/verify-challenge',
    {
      method: 'POST',
      body: JSON.stringify({
        publicKey: this.identity!.publicKey,
        signature,
      }),
    }
  );

  if (verifyResp.success && verifyResp.data) {
    this.authState.accessToken = verifyResp.data.token;
    await this.saveAuthState();
    return true;
  }

  return false;
}

/**
 * Sign a challenge using Web Crypto API
 */
private async signChallenge(challenge: string, privateKeyB64: string): Promise<string> {
  // Import the private key
  const keyData = Uint8Array.from(atob(privateKeyB64), c => c.charCodeAt(0));
  const key = await crypto.subtle.importKey(
    'pkcs8',
    keyData,
    { name: 'Ed25519' },
    false,
    ['sign']
  );

  // Sign the challenge
  const challengeData = new TextEncoder().encode(challenge);
  const signature = await crypto.subtle.sign('Ed25519', key, challengeData);

  // Return base64 signature
  return btoa(String.fromCharCode(...new Uint8Array(signature)));
}

/**
 * Store identity securely
 */
private async saveIdentity(): Promise<void> {
  if (!this.identity) return;

  await chrome.storage.local.set({
    pcp_identity: {
      publicKey: this.identity.publicKey,
      privateKey: this.identity.privateKey,
    },
  });
}

/**
 * Load identity from secure storage
 */
private async loadIdentity(): Promise<void> {
  const result = await chrome.storage.local.get('pcp_identity');
  if (result.pcp_identity) {
    this.identity = result.pcp_identity;
  }
}
```

**Step 2: Update background script to auto-auth**

```typescript
// packages/browser-extension/src/background.ts
// Add to initialization:

cloudAPI.init().then(async () => {
  console.log('[PCP Extension] Cloud API initialized');

  // Try to authenticate with stored identity
  if (!cloudAPI.isAuthenticated()) {
    const success = await cloudAPI.authenticateWithIdentity();
    if (success) {
      console.log('[PCP Extension] Auto-authenticated with identity');
    }
  }
});
```

**Step 3: Commit**

```bash
git add packages/browser-extension/src/services/cloud-api.ts packages/browser-extension/src/background.ts
git commit -m "feat(extension): add identity-based authentication"
```

---

## Task 8: Remove Extension Popup UI

**Goal:** Extension becomes a silent background worker. All config moves to web dashboard.

**Files:**
- Modify: `packages/browser-extension/src/popup.ts`
- Modify: `packages/browser-extension/manifest.json`
- Delete: `packages/browser-extension/src/components/*` (profile editor components)

**Step 1: Simplify popup to just status**

```typescript
// packages/browser-extension/src/popup.ts
// Replace entire file with minimal status display:

document.body.innerHTML = `
  <div class="popup-status">
    <div class="status-icon" id="status-icon">●</div>
    <div class="status-text" id="status-text">Checking...</div>
  </div>
`;

const statusIcon = document.getElementById('status-icon')!;
const statusText = document.getElementById('status-text')!;

// Check authentication status
cloudAPI.init().then(() => {
  if (cloudAPI.isAuthenticated()) {
    statusIcon.className = 'status-icon connected';
    statusText.textContent = 'Connected to PCP Cloud';
    statusText.onclick = () => chrome.tabs.create({ url: 'https://pcp.dev/cloud' });
  } else {
    statusIcon.className = 'status-icon disconnected';
    statusText.textContent = 'Not connected';
    statusText.onclick = () => chrome.tabs.create({ url: 'https://pcp.dev/cloud' });
  }
});
```

**Step 2: Update manifest to remove popup**

```json
// packages/browser-extension/manifest.json
// Change action to minimal popup:
{
  "action": {
    "default_popup": "popup.html",
    "default_icon": {
      "16": "icons/icon16.png",
      "48": "icons/icon48.png",
      "128": "icons/icon128.png"
    }
  }
}
```

**Step 3: Add minimal popup CSS**

```css
/* packages/browser-extension/src/popup.css */
.popup-status {
  width: 200px;
  padding: 16px;
  text-align: center;
  font-family: system-ui, sans-serif;
}

.status-icon {
  font-size: 24px;
  margin-bottom: 8px;
}

.status-icon.connected {
  color: #22c55e;
}

.status-icon.disconnected {
  color: #ef4444;
}

.status-text {
  font-size: 14px;
  cursor: pointer;
}

.status-text:hover {
  text-decoration: underline;
}
```

**Step 4: Commit**

```bash
git add packages/browser-extension/src/popup.ts packages/browser-extension/src/popup.css packages/browser-extension/manifest.json
git commit -m "refactor(extension): simplify popup to status-only, move config to web"
```

---

## Task 9: Add Navigation Link to Cloud

**Goal:** Add Cloud link to main site navigation.

**Files:**
- Modify: `web/components/navigation.tsx`

**Step 1: Add Cloud nav item**

```typescript
// web/components/navigation.tsx
// Add to navigation items array:

const navItems = [
  // ... existing items ...
  { href: '/labs', label: 'Labs' },
  { href: '/cloud', label: 'Cloud', highlight: true }, // Add this
];
```

**Step 2: Commit**

```bash
git add web/components/navigation.tsx
git commit -m "feat(nav): add Cloud link to main navigation"
```

---

## Task 10: Integration Test - Full Signup Flow

**Goal:** Verify the complete flow works end-to-end.

**Files:**
- Create: `packages/api/src/__tests__/integration/signup-flow.test.ts`

**Step 1: Write integration test**

```typescript
// packages/api/src/__tests__/integration/signup-flow.test.ts
import { describe, it, expect } from 'vitest';
import { buildServer } from '../../index';

describe('Full Signup Flow', () => {
  it('should complete adapter signup and challenge auth', async () => {
    const server = await buildServer();

    // 1. Adapter signup
    const signupResp = await server.inject({
      method: 'POST',
      url: '/api/v1/auth/adapter-signup',
      payload: {
        provider: 'github',
        code: 'test-code-' + Date.now(),
      },
    });

    expect(signupResp.statusCode).toBe(200);
    const signupBody = JSON.parse(signupResp.body);
    expect(signupBody.success).toBe(true);
    expect(signupBody.data.profile.identity.privateKey).toBeDefined();

    // 2. Get challenge
    const challengeResp = await server.inject({
      method: 'POST',
      url: '/api/v1/auth/challenge',
      payload: {
        publicKey: signupBody.data.profile.identity.publicKey,
      },
    });

    expect(challengeResp.statusCode).toBe(200);
    const { challenge } = JSON.parse(challengeResp.body);

    // 3. Sign and verify (using test helper)
    const { signChallenge } = await import('../../lib/identity');
    const signature = await signChallenge(
      challenge,
      signupBody.data.profile.identity.privateKey
    );

    const verifyResp = await server.inject({
      method: 'POST',
      url: '/api/v1/auth/verify-challenge',
      payload: {
        publicKey: signupBody.data.profile.identity.publicKey,
        signature,
      },
    });

    expect(verifyResp.statusCode).toBe(200);
    const verifyBody = JSON.parse(verifyResp.body);
    expect(verifyBody.success).toBe(true);
    expect(verifyBody.token).toBeDefined();
  });
});
```

**Step 2: Run integration test**

Run: `cd packages/api && pnpm test src/__tests__/integration/signup-flow.test.ts`
Expected: PASS

**Step 3: Commit**

```bash
git add packages/api/src/__tests__/integration/signup-flow.test.ts
git commit -m "test(integration): add full signup flow test"
```

---

## Summary

### Completed Tasks

1. ✅ Cryptographic identity generation
2. ✅ Database schema for identity storage
3. ✅ Adapter-based signup endpoint
4. ✅ Challenge-based authentication
5. ✅ Route registration
6. ✅ Cloud dashboard page
7. ✅ Extension identity storage
8. ✅ Extension popup simplification
9. ✅ Navigation link
10. ✅ Integration test

### Remaining Work (V1 continued)

- Implement other adapter OAuth flows (Twitter, Reddit, Discord)
- Add personality extraction after signup
- Add profile editing in dashboard
- Add billing/pricing integration
- Deploy to production

### Files Created/Modified

| File | Action |
|------|--------|
| `packages/api/src/lib/identity.ts` | Created |
| `packages/api/src/__tests__/lib/identity.test.ts` | Created |
| `packages/api/src/utils/database.ts` | Modified |
| `packages/api/src/routes/api/auth/adapter-signup.ts` | Created |
| `packages/api/src/routes/api/auth/challenge.ts` | Created |
| `packages/api/src/routes/auth.routes.ts` | Modified |
| `web/app/cloud/page.tsx` | Created |
| `web/app/cloud/layout.tsx` | Created |
| `web/components/cloud/*.tsx` | Created |
| `packages/browser-extension/src/services/cloud-api.ts` | Modified |
| `packages/browser-extension/src/background.ts` | Modified |
| `packages/browser-extension/src/popup.ts` | Modified |
| `web/components/navigation.tsx` | Modified |

---

**Author:** PCP Protocol Team
**Date:** 2026-02-17
**Status:** Ready for Execution
