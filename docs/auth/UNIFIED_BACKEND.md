# Unified Backend Architecture

> Implementation Date: 2026-02-15
> Status: Phase 1 Complete (Auth + Developer Hub)

## Overview

This document describes the unified backend architecture for the PCP Protocol ecosystem. The goal is **ONE login** across all services (Forum, Bounties, Hall of Fame, Enterprise, PCP Fun) with a GitHub-style activity feed tracking all contributions.

## Architecture Decision: The Zuck-Elon Hybrid

### Approach
1. **Ship with GitHub OAuth first** (temporary identity layer)
2. **Build PCP Auth in parallel** (the real identity layer)
3. **Migrate users when ready** (seamless transition)

### Database Choice: Neon Postgres
- **Serverless** - Works for both local dev AND production
- **Branching** - Create dev/staging branches without affecting production
- **Free tier** - Generous limits for development
- **No local Postgres needed** - One less thing to maintain

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    VERCEL (Web - Next.js)                   │
│                   pcp-protocol.org                          │
└─────────────────────────────────────────────────────────────┘
                            │
         ┌──────────────────┼──────────────────┐
         ▼                  ▼                  ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│   Main API      │ │   Forum API     │ │   Fun API       │
│   (Fastify)     │ │   (Fastify)     │ │   (Hono)        │
│   Port 3000     │ │   Port 3002     │ │   Port 3004     │
└─────────────────┘ └─────────────────┘ └─────────────────┘
         │                  │                  │
         └──────────────────┼──────────────────┘
                            │
         ┌──────────────────┴──────────────────┐
         ▼                                     ▼
┌─────────────────┐                   ┌─────────────────┐
│  Neon Postgres  │                   │  Upstash Redis  │
│  (Users, Data)  │                   │  (Sessions)     │
└─────────────────┘                   └─────────────────┘
```

---

## Authentication Flow

### GitHub OAuth Flow

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  User    │     │   Web    │     │   API    │     │  GitHub  │
│          │     │  Login   │     │          │     │   OAuth  │
└────┬─────┘     └────┬─────┘     └────┬─────┘     └────┬─────┘
     │                │                │                │
     │ Click "Login   │                │                │
     │ with GitHub"   │                │                │
     │───────────────▶│                │                │
     │                │                │                │
     │                │ Redirect to    │                │
     │                │ GitHub OAuth   │                │
     │◀───────────────│                │                │
     │                │                │                │
     │ Authorize on   │                │                │
     │ GitHub         │                │                │
     │────────────────────────────────────────────────▶│
     │                │                │                │
     │                │                │   Callback     │
     │                │                │◀───────────────│
     │                │                │   with code    │
     │                │                │                │
     │                │                │ Exchange code  │
     │                │                │ for token      │
     │                │                │───────────────▶│
     │                │                │                │
     │                │                │   Access token │
     │                │                │◀───────────────│
     │                │                │                │
     │                │                │ Fetch user     │
     │                │                │ from GitHub    │
     │                │                │───────────────▶│
     │                │                │                │
     │                │                │   User info    │
     │                │                │◀───────────────│
     │                │                │                │
     │                │                │ Create/update  │
     │                │                │ user in DB     │
     │                │                │                │
     │                │                │ Generate JWT   │
     │                │                │                │
     │ Redirect with  │                │                │
     │ session        │                │                │
     │◀───────────────────────────────│                │
     │                │                │                │
```

### Token Structure

**JWT Claims:**
```json
{
  "userId": "uuid",
  "email": "user@example.com",
  "oauthProvider": "github",
  "iat": 1708000000,
  "exp": 1708604800
}
```

**Session Cookie:**
- Name: `session_token`
- HttpOnly: true
- Secure: production only
- SameSite: lax
- MaxAge: 7 days

---

## Database Schema

### Users Table (Unified)

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_active_at TIMESTAMPTZ DEFAULT NOW(),

  -- Auth methods (at least one required)
  email VARCHAR(255) UNIQUE,
  password_hash VARCHAR(255),
  oauth_provider VARCHAR(50),        -- 'github', 'google', etc.
  oauth_id VARCHAR(255),

  -- Profile
  display_name VARCHAR(255),
  avatar_url TEXT,

  -- Reputation (unified across ecosystem)
  karma INTEGER DEFAULT 0,
  trust_score DECIMAL(3,2) DEFAULT 0.50,
  bounty_earnings INTEGER DEFAULT 0,
  hall_of_fame_rank INTEGER,

  -- GDPR/Consent
  gdpr_consent_at TIMESTAMPTZ,
  marketing_consent_at TIMESTAMPTZ,

  CONSTRAINT has_auth_method CHECK (
    (email IS NOT NULL AND password_hash IS NOT NULL) OR
    (oauth_provider IS NOT NULL AND oauth_id IS NOT NULL)
  )
);
```

### Activity Events Table

```sql
CREATE TABLE activity_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_type VARCHAR(50) NOT NULL,   -- 'bounty_claimed', 'forum_post', etc.
  service VARCHAR(30) NOT NULL,      -- 'main', 'forum', 'fun', 'enterprise'
  title VARCHAR(255) NOT NULL,
  description TEXT,
  metadata JSONB DEFAULT '{}',
  points_earned INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_activity_user ON activity_events(user_id, created_at DESC);
```

### Service Connections Table

```sql
CREATE TABLE service_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  service VARCHAR(30) NOT NULL,      -- 'forum', 'fun', 'enterprise'
  connected_at TIMESTAMPTZ DEFAULT NOW(),
  metadata JSONB DEFAULT '{}',
  UNIQUE(user_id, service)
);
```

---

## File Structure

### New Files Created

```
packages/
├── shared-auth/                    # NEW: Shared auth middleware
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts               # Core auth functions
│       ├── fastify.ts             # Fastify middleware
│       └── hono.ts                # Hono middleware
│
├── api/
│   └── src/
│       ├── routes/
│       │   └── api/auth/
│       │       └── oauth-github.ts  # NEW: GitHub OAuth routes
│       └── utils/
│           └── database.ts          # MODIFIED: Unified schema
│
web/
├── app/
│   ├── login/
│   │   └── page.tsx                 # NEW: Login page
│   ├── dev/
│   │   └── page.tsx                 # NEW: Developer hub
│   └── account/
│       └── page.tsx                 # MODIFIED: OAuth callback handling
│
├── components/
│   └── dev/
│       └── activity-feed.tsx        # NEW: Activity feed component
│
├── lib/
│   └── auth-session.ts              # MODIFIED: OAuth support
│
└── auth.ts                          # MODIFIED: OAuth config
```

---

## API Endpoints

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/auth/oauth/github` | Initiate GitHub OAuth flow |
| GET | `/api/v1/auth/oauth/github/callback` | Handle GitHub callback |
| POST | `/api/v1/auth/login` | Email/password login |
| POST | `/api/v1/auth/signup` | Create new account |
| POST | `/api/v1/auth/logout` | End session |
| POST | `/api/v1/auth/refresh` | Refresh access token |
| GET | `/api/v1/auth/verify` | Verify current token |

### Activity Endpoints (Planned)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/activity` | User's activity feed |
| GET | `/api/v1/activity/public` | Public feed (homepage) |
| POST | `/api/v1/activity` | Record new event |
| GET | `/api/v1/activity/leaderboard` | Hall of Fame data |

---

## Shared Auth Middleware Usage

### Fastify Integration

```typescript
import { createFastifyAuthMiddleware } from '@idiomark/shared-auth/fastify'

const authMiddleware = createFastifyAuthMiddleware({
  jwtPublicKeyUrl: 'https://api.pcp-protocol.org/.well-known/jwks.json',
  jwtIssuer: 'pcp-protocol.org',
  publicRoutes: ['/health', '/api/v1/auth'],
  optionalRoutes: ['/api/v1/public'],
})

// Register as preHandler
fastify.addHook('preHandler', authMiddleware)
```

### Hono Integration

```typescript
import { createHonoAuthMiddleware, getAuthUser } from '@idiomark/shared-auth/hono'

const app = new Hono()

app.use('*', createHonoAuthMiddleware({
  jwtPublicKeyUrl: 'https://api.pcp-protocol.org/.well-known/jwks.json',
  publicRoutes: ['/health', '/api/v1/auth'],
}))

app.get('/protected', (c) => {
  const user = getAuthUser(c)
  return c.json({ user })
})
```

---

## Environment Variables

### API Server (packages/api/.env)

```bash
# Required
DATABASE_URL=postgresql://user:pass@host/db?sslmode=require
JWT_SECRET=your-jwt-secret-min-32-characters-long
COOKIE_SECRET=your-cookie-secret-min-32-characters-long

# OAuth
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret

# Optional
REDIS_HOST=localhost
REDIS_PORT=6379
FRONTEND_URL=http://localhost:3001
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
```

### Web App (web/.env.local)

```bash
# API
NEXT_PUBLIC_API_URL=http://localhost:3000

# OAuth
NEXT_PUBLIC_GITHUB_CLIENT_ID=your-github-client-id
```

---

## Developer Hub (/dev)

The developer hub at `/dev` is a React.dev-inspired page featuring:

### Components
1. **Hero Section** - "Build the Future of Identity"
2. **Project Metrics** - Profiles, adapters, contributors, forum posts
3. **Live Activity Feed** - Real-time community activity
4. **Contributor Spotlight** - Rotating Hall of Fame members
5. **Quick Start Links** - CLI, adapters, spec, community
6. **Learn Section Preview** - Tutorial cards

### Design Principles
- Fortune 500 professionalism with edge
- Dark mode default
- Clean typography, consistent spacing
- Accessible colors

---

## Phase 1 Checklist

- [x] Login page with GitHub OAuth
- [x] GitHub OAuth backend routes
- [x] Auth session handling for OAuth
- [x] Unified user schema migration
- [x] Developer hub page at /dev
- [x] Activity feed component
- [x] Shared auth middleware package
- [ ] Neon database setup
- [ ] GitHub OAuth app creation
- [ ] Environment configuration
- [ ] End-to-end testing

---

## Next Steps (Phase 2)

1. **Cross-Service Auth** - Connect Forum and Fun to unified auth
2. **Activity System** - Real API for activity tracking
3. **Hall of Fame** - Real leaderboard data
4. **Bounties Database** - Replace mock with real data
5. **Mobile SDK Auth** - iOS/Android OAuth PKCE flows

---

## Troubleshooting

### Common Issues

**OAuth callback fails with "invalid_state"**
- Check that cookies are enabled
- Verify the callback URL matches GitHub OAuth app settings

**JWT verification fails**
- Ensure JWT_SECRET matches between services
- Check token expiration (7 days default)

**Database migration fails**
- Run migrations manually: `npm run db:migrate`
- Check Neon connection string format

---

## Related Documentation

- [AUTH_ARCHITECTURE.md](./AUTH_ARCHITECTURE.md) - Detailed auth flows
- [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) - Full schema reference
- [API_REFERENCE.md](./API_REFERENCE.md) - API endpoint documentation
