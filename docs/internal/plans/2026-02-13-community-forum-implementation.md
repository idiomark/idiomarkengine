# PCP Community Forum Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a custom community forum where PCP ID authentication serves as both access control and rich profile system, with real-time features and dual experiences (Developer Hub + Consumer Lounge).

**Architecture:** Next.js 15 frontend + Hono backend + Postgres with JSONB for PCP storage, Socket.io for real-time, PCP-based trust scoring for auto-moderation. Reuses existing @idiomark/core for validation and personality injection.

**Tech Stack:** Next.js 15, React 19, Socket.io, Hono, Drizzle ORM, Postgres + Supabase Realtime, Tailwind, shadcn/ui, @idiomark/core

---

## Project Structure

```
packages/community-forum/
├── frontend/                    # Next.js app
│   ├── app/
│   │   ├── (auth)/             # Auth flows
│   │   ├── (developer)/         # Developer Hub
│   │   ├── (consumer)/          # Consumer Lounge
│   │   └── api/                # Route handlers
│   ├── components/
│   │   ├── ui/                 # shadcn components
│   │   ├── forum/              # Forum-specific components
│   │   └── real-time/          # Socket.io client
│   └── lib/
│       └── pcp.ts              # PCP utilities
├── backend/                     # Hono server
│   ├── src/
│   │   ├── routes/
│   │   │   ├── threads.ts
│   │   │   ├── posts.ts
│   │   │   ├── auth.ts
│   │   │   └── ws.ts          # WebSocket handler
│   │   ├── middleware/
│   │   │   └── pcp-auth.ts    # PCP ID validation
│   │   ├── services/
│   │   │   ├── trust-score.ts # Auto-mod logic
│   │   │   └── search.ts
│   │   └── index.ts
│   └── db/
│       └── schema.ts           # Drizzle schema
├── shared/                      # Shared types
│   └── types.ts
└── package.json
```

---

## Phase 1: Foundation (Weeks 1-4)

### Task 1: Initialize Monorepo Package

**Files:**
- Create: `packages/community-forum/package.json`
- Create: `packages/community-forum/tsconfig.json`
- Create: `packages/community-forum/turbo.json`

**Step 1: Create package.json**

```json
{
  "name": "@idiomark/community-forum",
  "version": "0.1.0",
  "private": true,
  "workspaces": [
    "frontend",
    "backend",
    "shared"
  ],
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "test": "turbo run test",
    "lint": "turbo run lint"
  },
  "devDependencies": {
    "turbo": "^2.0.0"
  }
}
```

**Step 2: Create tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  }
}
```

**Step 3: Create turbo.json**

```json
{
  "$schema": "https://turbo.build/schema.json",
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": [".next/**", "!.next/cache/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    }
  }
}
```

**Step 4: Update root package.json**

Modify: `e:\dev\projects\pcp-protocol\package.json`

Add to `workspaces` array:
```json
{
  "workspaces": [
    "packages/*",
    "packages/community-forum/*"
  ]
}
```

**Step 5: Install dependencies**

Run: `cd e:\dev\projects\pcp-protocol && pnpm install`
Expected: No errors, lock file updated

**Step 6: Commit**

```bash
git add packages/community-forum/package.json packages/community-forum/tsconfig.json packages/community-forum/turbo.json package.json
git commit -m "feat(forum): initialize monorepo package structure"
```

---

### Task 2: Initialize Frontend (Next.js)

**Files:**
- Create: `packages/community-forum/frontend/package.json`
- Create: `packages/community-forum/frontend/next.config.js`
- Create: `packages/community-forum/frontend/tailwind.config.ts`
- Create: `packages/community-forum/frontend/app/layout.tsx`
- Create: `packages/community-forum/frontend/app/page.tsx`

**Step 1: Create frontend package.json**

```json
{
  "name": "@idiomark/community-forum-frontend",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "next": "^15.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "socket.io-client": "^4.7.0",
    "@idiomark/core": "workspace:*",
    "zustand": "^4.5.0",
    "framer-motion": "^11.0.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "typescript": "^5.0.0",
    "tailwindcss": "^3.4.0",
    "postcss": "^8.4.0",
    "autoprefixer": "^10.4.0",
    "eslint": "^8.0.0",
    "eslint-config-next": "^15.0.0"
  }
}
```

**Step 2: Create next.config.js**

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@idiomark/core'],
  env: {
    NEXT_PUBLIC_WS_URL: process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001'
  }
}
module.exports = nextConfig
```

**Step 3: Create tailwind.config.ts**

```ts
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    extend: {
      colors: {
        pcp: {
          50: '#f5f3ff',
          500: '#8b5cf6',
          900: '#4c1d95'
        }
      }
    }
  },
  plugins: []
}
export default config
```

**Step 4: Create app layout**

Create: `packages/community-forum/frontend/app/layout.tsx`

```tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'PCP Community',
  description: 'Where personality drives conversation'
}

export default function RootLayout({
  children
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50">{children}</body>
    </html>
  )
}
```

**Step 5: Create landing page**

Create: `packages/community-forum/frontend/app/page.tsx`

```tsx
export default function HomePage() {
  return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-pcp-900 mb-4">
          Welcome to PCP Community
        </h1>
        <p className="text-gray-600">
          The forum where your personality is your pass to the conversation
        </p>
      </div>
    </main>
  )
}
```

**Step 6: Create tsconfig**

Create: `packages/community-forum/frontend/tsconfig.json`

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "jsx": "preserve",
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx"],
  "exclude": ["node_modules"]
}
```

**Step 7: Install and verify**

Run: `cd packages/community-forum/frontend && pnpm install`
Then: `pnpm dev`
Expected: Next.js dev server starts on http://localhost:3000

**Step 8: Commit**

```bash
git add packages/community-forum/frontend/
git commit -m "feat(forum): initialize Next.js frontend with Tailwind"
```

---

### Task 3: Initialize Backend (Hono)

**Files:**
- Create: `packages/community-forum/backend/package.json`
- Create: `packages/community-forum/backend/src/index.ts`
- Create: `packages/community-forum/backend/src/routes/health.ts`

**Step 1: Create backend package.json**

```json
{
  "name": "@idiomark/community-forum-backend",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsup",
    "start": "node dist/index.js",
    "test": "vitest"
  },
  "dependencies": {
    "hono": "^4.0.0",
    "@hono/node-server": "^1.8.0",
    "socket.io": "^4.7.0",
    "drizzle-orm": "^0.29.0",
    "postgres": "^3.4.0",
    "@idiomark/core": "workspace:*",
    "zod": "^3.22.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "tsx": "^4.7.0",
    "tsup": "^8.0.0",
    "vitest": "^1.0.0"
  }
}
```

**Step 2: Create main server**

Create: `packages/community-forum/backend/src/index.ts`

```ts
import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { healthRouter } from './routes/health'

const app = new Hono()

app.use('*', logger())
app.use('*', cors({
  origin: ['http://localhost:3000'],
  credentials: true
}))

app.route('/health', healthRouter)

const port = parseInt(process.env.PORT || '3001')

console.log(`Server starting on port ${port}`)

serve({
  fetch: app.fetch,
  port
})
```

**Step 3: Create health check router**

Create: `packages/community-forum/backend/src/routes/health.ts`

```ts
import { Hono } from 'hono'

export const healthRouter = new Hono()

healthRouter.get('/', (c) => {
  return c.json({ status: 'healthy', timestamp: new Date().toISOString() })
})
```

**Step 4: Create tsconfig**

Create: `packages/community-forum/backend/tsconfig.json`

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

**Step 5: Install and verify**

Run: `cd packages/community-forum/backend && pnpm install`
Then: `pnpm dev`
Expected: Server starts on port 3001

**Step 6: Test health endpoint**

Run: `curl http://localhost:3001/health`
Expected: `{"status":"healthy","timestamp":"..."}`

**Step 7: Commit**

```bash
git add packages/community-forum/backend/
git commit -m "feat(forum): initialize Hono backend with health check"
```

---

### Task 4: Initialize Shared Types

**Files:**
- Create: `packages/community-forum/shared/package.json`
- Create: `packages/community-forum/shared/src/types.ts`

**Step 1: Create shared package.json**

```json
{
  "name": "@idiomark/community-forum-shared",
  "version": "0.1.0",
  "private": true,
  "main": "./dist/types.js",
  "types": "./dist/types.d.ts",
  "scripts": {
    "build": "tsup"
  },
  "dependencies": {
    "@idiomark/core": "workspace:*"
  },
  "devDependencies": {
    "tsup": "^8.0.0",
    "typescript": "^5.0.0"
  }
}
```

**Step 2: Create shared types**

Create: `packages/community-forum/shared/src/types.ts`

```ts
import type { PCPFile } from '@idiomark/core'

export interface User {
  id: string
  pcp_id: string
  pcp_file: PCPFile
  pcp_version: string
  trust_score: number
  karma: number
  created_at: Date
  last_active: Date
}

export interface Thread {
  id: string
  author_id: string
  category_id: string
  title: string
  content: string
  tags: string[]
  audience: 'developer' | 'consumer' | 'both'
  upvotes: number
  view_count: number
  created_at: Date
  updated_at: Date
}

export interface Post {
  id: string
  thread_id: string
  author_id: string
  parent_id: string | null
  content: string
  upvotes: number
  created_at: Date
  edited_at: Date | null
}

export interface Category {
  id: string
  name: string
  description: string
  audience: 'developer' | 'consumer' | 'both'
  color: string
  icon: string
  parent_id: string | null
  min_trust_score: number
}

export type CreateThreadInput = {
  category_id: string
  title: string
  content: string
  tags: string[]
  audience: 'developer' | 'consumer' | 'both'
}

export type CreatePostInput = {
  thread_id: string
  parent_id?: string
  content: string
}
```

**Step 3: Create tsconfig**

Create: `packages/community-forum/shared/tsconfig.json`

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "outDir": "./dist",
    "declaration": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

**Step 4: Create tsup config**

Create: `packages/community-forum/shared/tsup.config.ts`

```ts
import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/types.ts'],
  format: ['esm'],
  dts: true,
  clean: true
})
```

**Step 5: Build and verify**

Run: `cd packages/community-forum/shared && pnpm install && pnpm build`
Expected: dist/ folder created with types.js and types.d.ts

**Step 6: Commit**

```bash
git add packages/community-forum/shared/
git commit -m "feat(forum): add shared types package"
```

---

### Task 5: Setup Database Schema (Drizzle)

**Files:**
- Create: `packages/community-forum/backend/db/schema.ts`
- Create: `packages/community-forum/backend/db/migrations/001_initial.sql`
- Modify: `packages/community-forum/backend/package.json` (add drizzle-kit)

**Step 1: Add Drizzle dependencies**

Modify: `packages/community-forum/backend/package.json`

Add to dependencies:
```json
"drizzle-orm": "^0.29.0"
```

Add to devDependencies:
```json
"@types/pg": "^8.11.0",
"drizzle-kit": "^0.20.0"
```

**Step 2: Create schema**

Create: `packages/community-forum/backend/db/schema.ts`

```ts
import { pgTableCreator, serial, text, timestamp, uuid, integer, jsonb, decimal, index } from 'drizzle-orm/pg-core'
import { sql } from 'drizzle-orm'

export const users = pgTableCreator('users', (t) => ({
  id: uuid('id').primaryKey().defaultRandom(),
  pcp_id: text('pcp_id').notNull().unique(),
  pcp_file: jsonb('pcp_file').notNull(),
  pcp_version: text('pcp_version').notNull(),
  pcp_schema_hash: text('pcp_schema_hash'),
  pcp_migrated_from: jsonb('pcp_migrated_from').$type<string[]>(),
  pcp_raw: jsonb('pcp_raw'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  last_active: timestamp('last_active').defaultNow().notNull(),
  karma: integer('karma').default(0).notNull(),
  bounty_earnings: integer('bounty_earnings').default(0).notNull(),
  hall_of_fame_rank: integer('hall_of_fame_rank'),
  trust_score: decimal('trust_score', { precision: 3, scale: 2 }).default('0.5').notNull(),
  moderation_flags: jsonb('moderation_flags').$type<string[]>().default(sql`'{}'`),
}))

export const categories = pgTableCreator('categories', (t) => ({
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  description: text('description'),
  audience: text('audience').notNull(),
  color: text('color'),
  icon: text('icon'),
  parent_id: uuid('parent_id').references(() => categories.id),
  min_trust_score: decimal('min_trust_score', { precision: 3, scale: 2 }).default('0.0').notNull(),
}))

export const threads = pgTableCreator('threads', (t) => ({
  id: uuid('id').primaryKey().defaultRandom(),
  author_id: uuid('author_id').notNull().references(() => users.id),
  category_id: uuid('category_id').notNull().references(() => categories.id),
  title: text('title').notNull(),
  content: text('content').notNull(),
  tags: jsonb('tags').$type<string[]>(),
  audience: text('audience').notNull(),
  upvotes: integer('upvotes').default(0).notNull(),
  view_count: integer('view_count').default(0).notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
}))

export const posts = pgTableCreator('posts', (t) => ({
  id: uuid('id').primaryKey().defaultRandom(),
  thread_id: uuid('thread_id').notNull().references(() => threads.id),
  author_id: uuid('author_id').notNull().references(() => users.id),
  parent_id: uuid('parent_id').references(() => posts.id),
  content: text('content').notNull(),
  upvotes: integer('upvotes').default(0).notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
  edited_at: timestamp('edited_at'),
}))

export const achievements = pgTableCreator('achievements', (t) => ({
  id: uuid('id').primaryKey().defaultRandom(),
  user_id: uuid('user_id').notNull().references(() => users.id),
  type: text('type').notNull(),
  badge_id: text('badge_id').notNull(),
  earned_at: timestamp('earned_at').defaultNow().notNull(),
}))
```

**Step 3: Create migration**

Create: `packages/community-forum/backend/db/migrations/001_initial.sql`

```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pcp_id TEXT UNIQUE NOT NULL,
  pcp_file JSONB NOT NULL,
  pcp_version TEXT NOT NULL,
  pcp_schema_hash TEXT,
  pcp_migrated_from TEXT[],
  pcp_raw JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  last_active TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  karma INTEGER DEFAULT 0 NOT NULL,
  bounty_earnings INTEGER DEFAULT 0 NOT NULL,
  hall_of_fame_rank INTEGER,
  trust_score DECIMAL(3,2) DEFAULT 0.5 NOT NULL,
  moderation_flags TEXT[] DEFAULT '{}'
);

CREATE INDEX idx_users_pcp_id ON users(pcp_id);
CREATE INDEX idx_users_trust_score ON users(trust_score);

-- Categories table
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  audience TEXT NOT NULL CHECK (audience IN ('developer', 'consumer', 'both')),
  color TEXT,
  icon TEXT,
  parent_id UUID REFERENCES categories(id),
  min_trust_score DECIMAL(3,2) DEFAULT 0.0 NOT NULL
);

CREATE INDEX idx_categories_audience ON categories(audience);

-- Threads table
CREATE TABLE threads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID NOT NULL REFERENCES users(id),
  category_id UUID NOT NULL REFERENCES categories(id),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  tags TEXT[],
  audience TEXT NOT NULL CHECK (audience IN ('developer', 'consumer', 'both')),
  upvotes INTEGER DEFAULT 0 NOT NULL,
  view_count INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_threads_category ON threads(category_id);
CREATE INDEX idx_threads_audience ON threads(audience);
CREATE INDEX idx_threads_updated ON threads(updated_at DESC);

-- Posts table
CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id UUID NOT NULL REFERENCES threads(id),
  author_id UUID NOT NULL REFERENCES users(id),
  parent_id UUID REFERENCES posts(id),
  content TEXT NOT NULL,
  upvotes INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  edited_at TIMESTAMPTZ
);

CREATE INDEX idx_posts_thread ON posts(thread_id);
CREATE INDEX idx_posts_parent ON posts(parent_id);

-- Achievements table
CREATE TABLE achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  type TEXT NOT NULL CHECK (type IN ('forum', 'bounty', 'hall_of_fame')),
  badge_id TEXT NOT NULL,
  earned_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_achievements_user ON achievements(user_id);
CREATE INDEX idx_achievements_type ON achievements(type);
```

**Step 4: Create Drizzle config**

Create: `packages/community-forum/backend/drizzle.config.ts`

```ts
import type { Config } from 'drizzle-kit'

export default {
  schema: './db/schema.ts',
  out: './db/migrations',
  driver: 'pg',
  dbCredentials: {
    connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/pcp_forum'
  }
} satisfies Config
```

**Step 5: Install and setup**

Run: `cd packages/community-forum/backend && pnpm install`

Run: `pnpm drizzle-kit push`
Expected: Tables created in Postgres

**Step 6: Commit**

```bash
git add packages/community-forum/backend/
git commit -m "feat(forum): setup database schema with Drizzle ORM"
```

---

### Task 6: PCP Authentication Service

**Files:**
- Create: `packages/community-forum/backend/src/services/pcp-auth.ts`
- Create: `packages/community-forum/backend/src/routes/auth.ts`

**Step 1: Create PCP auth service**

Create: `packages/community-forum/backend/src/services/pcp-auth.ts`

```ts
import { PCPFile, loadPCPFile, validatePCP } from '@idiomark/core'
import { db } from '../db'
import { users } from '../db/schema'
import { eq } from 'drizzle-orm'

export interface AuthResult {
  success: boolean
  user?: {
    id: string
    pcp_id: string
    pcp_file: PCPFile
    trust_score: number
  }
  error?: string
}

/**
 * Authenticate user by PCP ID (fetch from public URL or validate pasted file)
 */
export async function authenticateByPCPID(pcpInput: string): Promise<AuthResult> {
  let pcpFile: PCPFile

  try {
    // Try to load as PCP ID (fetch from public sources)
    if (pcpInput.startsWith('pcp_')) {
      pcpFile = await loadPCPFile(pcpInput)
    } else {
      // Try to parse as URL or direct JSON
      try {
        pcpFile = await loadPCPFile(pcpInput)
      } catch {
        // Try parsing as JSON
        pcpFile = JSON.parse(pcpInput)
      }
    }

    // Validate PCP structure
    const validation = validatePCP(pcpFile)
    if (!validation.valid) {
      return { success: false, error: validation.error }
    }
  } catch (error) {
    return { success: false, error: `Failed to load PCP: ${error}` }
  }

  // Check if user exists
  const existing = await db.select().from(users).where(eq(users.pcp_id, pcpInput)).limit(1)

  if (existing.length > 0) {
    const user = existing[0]
    await db.update(users).set({
      last_active: new Date()
    }).where(eq(users.pcp_id, pcpInput))

    return {
      success: true,
      user: {
        id: user.id,
        pcp_id: user.pcp_id,
        pcp_file: user.pcp_file as PCPFile,
        trust_score: Number(user.trust_score)
      }
    }
  }

  // Create new user
  const trustScore = calculateTrustScore(pcpFile)
  const [newUser] = await db.insert(users).values({
    pcp_id: pcpInput,
    pcp_file: pcpFile,
    pcp_version: pcpFile.pcp,
    trust_score: trustScore.toString(),
    pcp_raw: pcpFile,
    moderation_flags: []
  }).returning()

  return {
    success: true,
    user: {
      id: newUser.id,
      pcp_id: newUser.pcp_id,
      pcp_file: newUser.pcp_file as PCPFile,
      trust_score: Number(newUser.trust_score)
    }
  }
}

function calculateTrustScore(pcp: PCPFile): number {
  let score = 0.5

  const sources = pcp.metadata?.entity?.sources || []
  if (sources.includes('github')) score += 0.1
  if (sources.includes('twitter')) score += 0.05

  const sampleSize = pcp.metadata?.extraction?.sample_size || 0
  if (sampleSize > 1000) score += 0.1
  if (sampleSize > 5000) score += 0.15

  return Math.min(Math.max(score, 0), 1)
}
```

**Step 2: Create auth routes**

Create: `packages/community-forum/backend/src/routes/auth.ts`

```ts
import { Hono } from 'hono'
import { z } from 'zod'
import { authenticateByPCPID } from '../services/pcp-auth'

export const authRouter = new Hono()

const authSchema = z.object({
  pcp_input: z.string().min(1)
})

authRouter.post('/login', async (c) => {
  try {
    const body = await c.req.json()
    const { pcp_input } = authSchema.parse(body)

    const result = await authenticateByPCPID(pcp_input)

    if (!result.success) {
      return c.json({ error: result.error }, 401)
    }

    // In production, return JWT or session token
    return c.json({
      user: {
        id: result.user!.id,
        pcp_id: result.user!.pcp_id,
        trust_score: result.user!.trust_score
      }
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return c.json({ error: 'Invalid input', details: error.errors }, 400)
    }
    return c.json({ error: 'Internal server error' }, 500)
  }
})
```

**Step 3: Register auth router**

Modify: `packages/community-forum/backend/src/index.ts`

```ts
import { authRouter } from './routes/auth'

const app = new Hono()

// ... existing middleware ...

app.route('/api/auth', authRouter)
app.route('/health', healthRouter)

// ... rest of file ...
```

**Step 4: Test auth endpoint**

Run: `curl -X POST http://localhost:3001/api/auth/login -H "Content-Type: application/json" -d '{"pcp_input":"pcp_test123"}'`
Expected: User object or error

**Step 5: Commit**

```bash
git add packages/community-forum/backend/
git commit -m "feat(forum): add PCP authentication service"
```

---

### Task 7: WebSocket Infrastructure

**Files:**
- Create: `packages/community-forum/backend/src/routes/ws.ts`
- Create: `packages/community-forum/frontend/components/real-time/SocketProvider.tsx`
- Modify: `packages/community-forum/backend/src/index.ts`

**Step 1: Create WebSocket handler**

Create: `packages/community-forum/backend/src/routes/ws.ts`

```ts
import { Server as HTTPServer } from 'http'
import { Server as SocketIOServer } from 'socket.io'
import { authenticateByPCPID } from '../services/pcp-auth'

export function setupWebSocket(httpServer: HTTPServer) {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      credentials: true
    }
  })

  io.use(async (socket, next) => {
    const pcpInput = socket.handshake.auth.pcp_id

    if (!pcpInput) {
      return next(new Error('No PCP ID provided'))
    }

    const result = await authenticateByPCPID(pcpInput)

    if (!result.success) {
      return next(new Error('Invalid PCP ID'))
    }

    socket.data.user = result.user
    socket.data.pcpSummary = getPcpSummary(result.user!.pcp_file)
    next()
  })

  io.on('connection', (socket) => {
    const user = socket.data.user

    console.log(`User connected: ${user.pcp_id}`)

    socket.on('thread:subscribe', ({ threadId }) => {
      socket.join(`thread:${threadId}`)

      socket.to(`thread:${threadId}`).emit('thread:user_joined', {
        userId: user.id,
        username: user.pcp_file.metadata?.entity?.name || user.pcp_id,
        pcpSummary: socket.data.pcpSummary
      })
    })

    socket.on('thread:unsubscribe', ({ threadId }) => {
      socket.leave(`thread:${threadId}`)
    })

    socket.on('thread:typing', async ({ threadId }) => {
      socket.to(`thread:${threadId}`).emit('thread:typing_start', {
        userId: user.id,
        username: user.pcp_file.metadata?.entity?.name || user.pcp_id
      })

      // Auto-stop after 3 seconds
      setTimeout(() => {
        socket.to(`thread:${threadId}`).emit('thread:typing_stop', {
          userId: user.id
        })
      }, 3000)
    })

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${user.pcp_id}`)
    })
  })

  return io
}

function getPcpSummary(pcp: any): string {
  const name = pcp.metadata?.entity?.name || 'Unknown'
  const domains = pcp.personality?.domains || []
  const languages = domains
    ?.filter((d: any) => d.type === 'programming_language')
    .slice(0, 2)
    .map((d: any) => d.name)
    .join(' • ') || ''

  return languages ? `${name} • ${languages}` : name
}
```

**Step 2: Integrate WebSocket with main server**

Modify: `packages/community-forum/backend/src/index.ts`

```ts
import { createServer } from 'http'
import { setupWebSocket } from './routes/ws'

const app = new Hono()
// ... existing setup ...

const httpServer = createServer()
const io = setupWebSocket(httpServer)

serve({
  fetch: app.fetch,
  createServer: () => httpServer
})

console.log(`WebSocket server initialized`)
```

**Step 3: Create Socket.io client provider**

Create: `packages/community-forum/frontend/components/real-time/SocketProvider.tsx`

```tsx
'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { io, Socket } from 'socket.io-client'

interface SocketContextType {
  socket: Socket | null
  connected: boolean
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  connected: false
})

export function useSocket() {
  return useContext(SocketContext)
}

export function SocketProvider({ children, pcpId }: { children: React.ReactNode, pcpId: string }) {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    if (!pcpId) return

    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001'
    const newSocket = io(wsUrl, {
      auth: { pcp_id: pcpId },
      transports: ['websocket', 'polling']
    })

    newSocket.on('connect', () => {
      console.log('Connected to WebSocket')
      setConnected(true)
    })

    newSocket.on('disconnect', () => {
      console.log('Disconnected from WebSocket')
      setConnected(false)
    })

    setSocket(newSocket)

    return () => {
      newSocket.disconnect()
    }
  }, [pcpId])

  return (
    <SocketContext.Provider value={{ socket, connected }}>
      {children}
    </SocketContext.Provider>
  )
}
```

**Step 4: Test WebSocket connection**

Create test page: `packages/community-forum/frontend/app/test-socket/page.tsx`

```tsx
'use client'

import { SocketProvider, useSocket } from '../../components/real-time/SocketProvider'

function TestSocket() {
  const { socket, connected } = useSocket()

  return (
    <div>
      <p>Status: {connected ? 'Connected' : 'Disconnected'}</p>
      <button onClick={() => socket?.emit('thread:subscribe', { threadId: 'test' })}>
        Join Test Thread
      </button>
    </div>
  )
}

export default function TestPage() {
  return (
    <SocketProvider pcpId="test_user">
      <TestSocket />
    </SocketProvider>
  )
}
```

**Step 5: Commit**

```bash
git add packages/community-forum/
git commit -m "feat(forum): add WebSocket infrastructure"
```

---

### Task 8: Create Threads API

**Files:**
- Create: `packages/community-forum/backend/src/routes/threads.ts`
- Create: `packages/community-forum/backend/src/services/threads.ts`

**Step 1: Create threads service**

Create: `packages/community-forum/backend/src/services/threads.ts`

```ts
import { db } from '../db'
import { threads, users, categories } from '../db/schema'
import { eq, desc, and } from 'drizzle-orm'

export async function getThreads(filters: {
  audience?: 'developer' | 'consumer' | 'both'
  category_id?: string
  limit?: number
  offset?: number
}) {
  const query = db.select({
    id: threads.id,
    title: threads.title,
    content: threads.content,
    tags: threads.tags,
    audience: threads.audience,
    upvotes: threads.upvotes,
    view_count: threads.view_count,
    created_at: threads.created_at,
    updated_at: threads.updated_at,
    author: {
      id: users.id,
      pcp_id: users.pcp_id,
      pcp_file: users.pcp_file,
      trust_score: users.trust_score
    },
    category: {
      id: categories.id,
      name: categories.name,
      audience: categories.audience
    }
  })
  .from(threads)
  .leftJoin(users, eq(threads.author_id, users.id))
  .leftJoin(categories, eq(threads.category_id, categories.id))
  .orderBy(desc(threads.updated_at))
  .limit(filters.limit || 50)
  .offset(filters.offset || 0)

  const conditions = []

  if (filters.audience && filters.audience !== 'both') {
    conditions.push(eq(threads.audience, filters.audience))
  }

  if (filters.category_id) {
    conditions.push(eq(threads.category_id, filters.category_id))
  }

  if (conditions.length > 0) {
    query.where(and(...conditions))
  }

  return await query
}

export async function getThreadById(id: string) {
  const [thread] = await db.select()
    .from(threads)
    .leftJoin(users, eq(threads.author_id, users.id))
    .leftJoin(categories, eq(threads.category_id, categories.id))
    .where(eq(threads.id, id))
    .limit(1)

  if (!thread) {
    throw new Error('Thread not found')
  }

  // Increment view count
  await db.update(threads)
    .set({
      view_count: sql`${threads.view_count} + 1`
    })
    .where(eq(threads.id, id))

  return thread
}

export async function createThread(input: {
  author_id: string
  category_id: string
  title: string
  content: string
  tags: string[]
  audience: 'developer' | 'consumer' | 'both'
}) {
  const [thread] = await db.insert(threads).values({
    author_id: input.author_id,
    category_id: input.category_id,
    title: input.title,
    content: input.content,
    tags: input.tags,
    audience: input.audience
  }).returning()

  return thread
}
```

**Step 2: Create threads routes**

Create: `packages/community-forum/backend/src/routes/threads.ts`

```ts
import { Hono } from 'hono'
import { z } from 'zod'
import * as threadsService from '../services/threads'

export const threadsRouter = new Hono()

const createThreadSchema = z.object({
  category_id: z.string().uuid(),
  title: z.string().min(1).max(200),
  content: z.string().min(1).max(10000),
  tags: z.array(z.string()).default([]),
  audience: z.enum(['developer', 'consumer', 'both'])
})

// List threads
threadsRouter.get('/', async (c) => {
  const audience = c.req.query('audience')
  const category_id = c.req.query('category_id')
  const limit = parseInt(c.req.query('limit') || '50')
  const offset = parseInt(c.req.query('offset') || '0')

  const result = await threadsService.getThreads({
    audience: audience as any,
    category_id,
    limit,
    offset
  })

  return c.json(result)
})

// Get single thread
threadsRouter.get('/:id', async (c) => {
  const id = c.req.param('id')

  try {
    const thread = await threadsService.getThreadById(id)
    return c.json(thread)
  } catch (error) {
    return c.json({ error: 'Thread not found' }, 404)
  }
})

// Create thread
threadsRouter.post('/', async (c) => {
  try {
    const body = await c.req.json()
    const input = createThreadSchema.parse(body)

    // TODO: Get author_id from auth middleware
    const author_id = 'temp-user-id'

    const thread = await threadsService.createThread({
      author_id,
      ...input
    })

    return c.json(thread, 201)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return c.json({ error: 'Invalid input', details: error.errors }, 400)
    }
    return c.json({ error: 'Internal server error' }, 500)
  }
})
```

**Step 3: Register threads router**

Modify: `packages/community-forum/backend/src/index.ts`

```ts
import { threadsRouter } from './routes/threads'

app.route('/api/threads', threadsRouter)
```

**Step 4: Test threads API**

Run: `curl http://localhost:3001/api/threads`
Expected: Empty array `[]`

**Step 5: Commit**

```bash
git add packages/community-forum/backend/
git commit -m "feat(forum): add threads API endpoints"
```

---

### Task 9: Create Posts API

**Files:**
- Create: `packages/community-forum/backend/src/routes/posts.ts`
- Create: `packages/community-forum/backend/src/services/posts.ts`

**Step 1: Create posts service**

Create: `packages/community-forum/backend/src/services/posts.ts`

```ts
import { db } from '../db'
import { posts, users } from '../db/schema'
import { eq, asc } from 'drizzle-orm'

export async function getPostsByThread(threadId: string) {
  return await db.select({
    id: posts.id,
    content: posts.content,
    upvotes: posts.upvotes,
    created_at: posts.created_at,
    edited_at: posts.edited_at,
    parent_id: posts.parent_id,
    author: {
      id: users.id,
      pcp_id: users.pcp_id,
      pcp_file: users.pcp_file
    }
  })
  .from(posts)
  .leftJoin(users, eq(posts.author_id, users.id))
  .where(eq(posts.thread_id, threadId))
  .orderBy(asc(posts.created_at))
}

export async function createPost(input: {
  thread_id: string
  author_id: string
  parent_id?: string
  content: string
}) {
  const [post] = await db.insert(posts).values({
    thread_id: input.thread_id,
    author_id: input.author_id,
    parent_id: input.parent_id || null,
    content: input.content
  }).returning()

  // Update thread's updated_at
  await db.update(threads)
    .set({ updated_at: new Date() })
    .where(eq(threads.id, input.thread_id))

  return post
}
```

**Step 2: Create posts routes**

Create: `packages/community-forum/backend/src/routes/posts.ts`

```ts
import { Hono } from 'hono'
import { z } from 'zod'
import * as postsService from '../services/posts'

export const postsRouter = new Hono()

const createPostSchema = z.object({
  thread_id: z.string().uuid(),
  parent_id: z.string().uuid().optional(),
  content: z.string().min(1).max(10000)
})

// Get posts for thread
postsRouter.get('/:threadId/posts', async (c) => {
  const threadId = c.req.param('threadId')

  const posts = await postsService.getPostsByThread(threadId)
  return c.json(posts)
})

// Create post
postsRouter.post('/', async (c) => {
  try {
    const body = await c.req.json()
    const input = createPostSchema.parse(body)

    // TODO: Get author_id from auth middleware
    const author_id = 'temp-user-id'

    const post = await postsService.createPost({
      author_id,
      ...input
    })

    // Emit real-time event
    // TODO: Access io instance to emit

    return c.json(post, 201)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return c.json({ error: 'Invalid input', details: error.errors }, 400)
    }
    return c.json({ error: 'Internal server error' }, 500)
  }
})
```

**Step 3: Register posts router**

Modify: `packages/community-forum/backend/src/index.ts`

```ts
import { postsRouter } from './routes/posts'

app.route('/api/posts', postsRouter)
```

**Step 4: Commit**

```bash
git add packages/community-forum/backend/
git commit -m "feat(forum): add posts API endpoints"
```

---

### Task 10: Auth Middleware

**Files:**
- Create: `packages/community-forum/backend/src/middleware/auth.ts`
- Modify: `packages/community-forum/backend/src/routes/threads.ts`
- Modify: `packages/community-forum/backend/src/routes/posts.ts`

**Step 1: Create auth middleware**

Create: `packages/community-forum/backend/src/middleware/auth.ts`

```ts
import { MiddlewareHandler } from 'hono'
import { verify } from '@idiomark/core'

interface AuthContext {
  user: {
    id: string
    pcp_id: string
    trust_score: number
  }
}

export const authMiddleware: MiddlewareHandler<{
  Variables: AuthContext
}> = async (c, next) => {
  const authHeader = c.req.header('Authorization')

  if (!authHeader) {
    return c.json({ error: 'Missing authorization header' }, 401)
  }

  // TODO: Implement JWT verification
  // For now, use simple Bearer token with PCP ID
  const token = authHeader.replace('Bearer ', '')

  // Simplified: token is PCP ID for now
  // In production, verify JWT and extract PCP ID
  const pcpId = token

  c.set('user', {
    id: 'temp-user-id', // TODO: Get from DB
    pcp_id: pcpId,
    trust_score: 0.5
  })

  await next()
}
```

**Step 2: Apply auth middleware to protected routes**

Modify: `packages/community-forum/backend/src/routes/threads.ts`

```ts
import { authMiddleware } from '../middleware/auth'

// Protect POST endpoint
threadsRouter.post('/', authMiddleware, async (c) => {
  const user = c.get('user')

  const body = await c.req.json()
  const input = createThreadSchema.parse(body)

  const thread = await threadsService.createThread({
    author_id: user.id,
    ...input
  })

  return c.json(thread, 201)
})
```

Modify: `packages/community-forum/backend/src/routes/posts.ts`

```ts
import { authMiddleware } from '../middleware/auth'

// Protect POST endpoint
postsRouter.post('/', authMiddleware, async (c) => {
  const user = c.get('user')

  const body = await c.req.json()
  const input = createPostSchema.parse(body)

  const post = await postsService.createPost({
    author_id: user.id,
    ...input
  })

  return c.json(post, 201)
})
```

**Step 3: Commit**

```bash
git add packages/community-forum/backend/
git commit -m "feat(forum): add authentication middleware"
```

---

## Testing Strategy

### Unit Tests (Vitest)

Each service should have corresponding tests:

**Files to create:**
- `packages/community-forum/backend/src/services/__tests__/pcp-auth.test.ts`
- `packages/community-forum/backend/src/services/__tests__/threads.test.ts`
- `packages/community-forum/backend/src/services/__tests__/posts.test.ts`

Example test structure:

```ts
import { describe, it, expect, beforeAll } from 'vitest'
import { authenticateByPCPID } from '../pcp-auth'

describe('authenticateByPCPID', () => {
  it('should authenticate valid PCP ID', async () => {
    const result = await authenticateByPCPID('pcp_test123')
    expect(result.success).toBe(true)
    expect(result.user).toBeDefined()
  })

  it('should reject invalid PCP ID', async () => {
    const result = await authenticateByPCPID('invalid')
    expect(result.success).toBe(false)
    expect(result.error).toBeDefined()
  })
})
```

### Integration Tests

Test API endpoints end-to-end:

```ts
import { describe, it, expect } from 'vitest'
import { app } from '../../index'

describe('POST /api/threads', () => {
  it('should create thread with valid auth', async () => {
    const response = await app.request('/api/threads', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer test_pcp_id',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        category_id: 'test-category-id',
        title: 'Test Thread',
        content: 'Test content',
        audience: 'developer'
      })
    })

    expect(response.status).toBe(201)
    expect(response.json).toHaveProperty('id')
  })
})
```

---

## Phase 2-4: Subsequent Implementation

After completing Phase 1 (Foundation), continue with:

### Phase 2: Dual Experience
- Developer Hub categories and UI
- Consumer Lounge categories and UI
- Voting system with karma
- Search implementation

### Phase 3: Integration
- Connect to existing bounties system
- Connect to Hall of Fame
- Achievement badges
- Enhanced auto-mod with PCP traits

### Phase 4: Polish
- Mobile responsive design
- Data export (GDPR)
- Rate limiting
- Public API documentation

Each phase should follow the same bite-sized task pattern as Phase 1.

---

## Dependencies Required

Before starting implementation:

1. **Postgres database** running locally or via Supabase
2. **PCP file samples** for testing
3. **Existing packages** built: `pnpm build` in root

---

## Environment Variables

Create: `packages/community-forum/backend/.env`

```env
DATABASE_URL=postgresql://localhost:5432/pcp_forum
PORT=3001
FRONTEND_URL=http://localhost:3000
```

Create: `packages/community-forum/frontend/.env.local`

```env
NEXT_PUBLIC_WS_URL=ws://localhost:3001
NEXT_PUBLIC_API_URL=http://localhost:3001
```

---

## Open Questions Resolved

1. **Moderation queue UI** → Deferred to Phase 3
2. **PCP trait weighting** → Use initial trust score formula, refine with data
3. **Search ranking** → Start with simple upvotes + recency, refine with feedback

---

## Success Criteria

Phase 1 complete when:
- ✅ Users can join with PCP ID
- ✅ Threads can be created and listed
- ✅ Posts can be added to threads
- ✅ Real-time typing indicators work
- ✅ All tests pass

---

**End of Implementation Plan**
