# Idiomark Cloud Implementation Summary

**Date:** 2026-02-19
**Status:** V1 Complete

---

## Overview

Idiomark Cloud provides self-sovereign identity infrastructure for the Idiomark. Users own their cryptographic keys and can authenticate across any AI platform using a single identity.

---

## Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Web Frontend  │────▶│    API Server   │────▶│   PostgreSQL    │
│  (Next.js)      │     │   (Fastify)     │     │   Database      │
└─────────────────┘     └─────────────────┘     └─────────────────┘
        │                       │
        │                       │
        ▼                       ▼
┌─────────────────┐     ┌─────────────────┐
│   Extension     │────▶│   Cabinet API   │
│   (Chrome/FF)   │     │   (Profile Sync)│
└─────────────────┘     └─────────────────┘
```

---

## Components Built

### 1. Backend API (`packages/api`)

| Component | File | Description |
|-----------|------|-------------|
| Identity Generation | `lib/identity.ts` | Ed25519 key generation, signing, verification |
| Adapter Signup | `routes/api/auth/adapter-signup.ts` | OAuth-based account creation |
| Challenge Auth | `routes/api/auth/challenge.ts` | Challenge-response authentication |
| GitHub OAuth | `routes/api/auth/oauth-github.ts` | Real GitHub OAuth flow |
| Profile Service | `services/profile.service.ts` | CRUD operations for profiles |

### 2. Web Frontend (`web/app/cloud`)

| Page | Route | Description |
|------|-------|-------------|
| Dashboard | `/cloud` | Adapter signup with extension status |
| Dashboard | `/cloud/dashboard` | OAuth callback handler |
| Profile | `/cloud/profile` | View/edit personality profile |
| Account | `/cloud/account` | Identity and adapter management |
| Layout | `layout.tsx` | Shared navigation with logout |

### 3. Browser Extension (`packages/browser-extension`)

| Component | Description |
|-----------|-------------|
| `cloud-api.ts` | API client with challenge-response auth |
| `background.ts` | Extension background worker |
| `idiomark-web.ts` | Content script for web app communication |

### 4. Documentation (`docs/cloud`)

| Document | Description |
|----------|-------------|
| `README.md` | User guide |
| `API.md` | Developer integration |
| `DEVELOPER.md` | Technical implementation |
| `SECURITY.md` | Security measures |

---

## Security Features

### Authentication

| Feature | Implementation |
|---------|---------------|
| Self-sovereign identity | Ed25519 keys generated client-side |
| Private key storage | Browser extension chrome.storage |
| Challenge-response | Passwordless authentication |
| JWT sessions | 7-day expiration |
| Logout | Clears session, redirects home |

### Protection Measures

| Feature | Implementation |
|---------|---------------|
| Delete confirmation | Must type "DELETE MY IDENTITY" |
| Raw JSON toggle | Hidden by default |
| Origin validation | Only authorized origins for postMessage |
| Session cookies | httpOnly, secure in production |

---

## User Flows

### New User Signup

```
1. User visits /cloud
2. Clicks GitHub adapter
3. Redirects to GitHub OAuth
4. Authorizes on GitHub
5. Redirects to /cloud/dashboard
6. Identity created, session stored
7. Extension receives identity via postMessage
```

### Returning User

```
1. User visits /cloud
2. Extension detected, shows "connected" status
3. Extension auto-authenticates via challenge-response
4. Profile synced from Cabinet API
```

### Profile Creation

```
1. User visits /cloud/profile (no profile)
2. Clicks "Create Profile"
3. Redirects to /extract
4. Selects platforms, authenticates
5. Personality extracted
6. Profile saved to cloud
```

---

## Environment Variables

### Backend (`packages/api/.env`)

```bash
# GitHub OAuth
GITHUB_CLIENT_ID=your-client-id
GITHUB_CLIENT_SECRET=your-client-secret

# URLs
FRONTEND_URL=http://localhost:3001

# Auth
JWT_SECRET=your-jwt-secret
COOKIE_SECRET=your-cookie-secret

# Database
DATABASE_URL=postgres://...
```

### Frontend (`web/.env.local`)

```bash
NEXT_PUBLIC_API_URL=http://localhost:3002
```

---

## Database Schema

### users
```sql
id              UUID PRIMARY KEY
github_id       TEXT UNIQUE
username        TEXT
email           TEXT
avatar_url      TEXT
created_at      TIMESTAMP
```

### profiles
```sql
id              UUID PRIMARY KEY
user_id         UUID REFERENCES users
name            TEXT
personality     JSONB
public_key      TEXT UNIQUE
created_at      TIMESTAMP
updated_at      TIMESTAMP
```

### refresh_tokens
```sql
id              UUID PRIMARY KEY
user_id         UUID REFERENCES users
token           TEXT UNIQUE
expires_at      TIMESTAMP
created_at      TIMESTAMP
```

---

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/adapter-signup` | Create account via OAuth |
| POST | `/api/v1/auth/challenge` | Get challenge for signing |
| POST | `/api/v1/auth/verify-challenge` | Verify signed challenge |
| GET | `/api/v1/auth/me` | Get current user |
| POST | `/api/v1/auth/logout` | End session |
| GET | `/api/v1/auth/oauth/github` | Initiate GitHub OAuth |
| GET | `/api/v1/auth/oauth/github/callback` | OAuth callback |

### Profiles

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/profiles` | List user's profiles |
| POST | `/api/v1/profiles` | Create profile |
| GET | `/api/v1/profiles/:id` | Get profile |
| PUT | `/api/v1/profiles/:id` | Update profile |
| DELETE | `/api/v1/profiles/:id` | Delete profile |
| POST | `/api/v1/profiles/:id/share` | Generate share token |

---

## Extension Communication

### Message Types

| Type | Direction | Description |
|------|-----------|-------------|
| `IDIOMARK_CHECK_EXTENSION` | Web → Extension | Check if installed |
| `IDIOMARK_EXTENSION_READY` | Extension → Web | Extension status |
| `IDIOMARK_IDENTITY_TRANSFER` | Web → Extension | Send identity after OAuth |
| `IDIOMARK_IDENTITY_TRANSFER_RESULT` | Extension → Web | Transfer result |
| `IDIOMARK_REQUEST_SYNC` | Web → Extension | Trigger profile sync |
| `IDIOMARK_SYNC_RESULT` | Extension → Web | Sync result |

---

## Known Limitations

| Limitation | Status | Plan |
|------------|--------|------|
| Only GitHub OAuth | Current | Add Twitter, Discord, etc. |
| No rate limiting | TODO | Add before production |
| In-memory challenge store | Current | Replace with Redis |
| No 2FA | Future | Q2 2026 |
| No session management UI | Future | Show/revoke sessions |

---

## Testing

### Unit Tests

```bash
cd packages/api && pnpm test
```

### E2E Tests

```bash
cd web && pnpm e2e cloud
```

### Manual Testing

1. Start API: `cd packages/api && pnpm dev`
2. Start Web: `cd web && pnpm dev`
3. Visit: http://localhost:3001/cloud
4. Click GitHub → Complete OAuth
5. Verify dashboard shows user info

---

## Deployment Checklist

- [ ] Configure GitHub OAuth App
- [ ] Set environment variables
- [ ] Run database migrations
- [ ] Enable HTTPS
- [ ] Configure CORS origins
- [ ] Set up Redis for challenges
- [ ] Add rate limiting
- [ ] Configure logging

---

## Commit History

| SHA | Description |
|-----|-------------|
| `437d131` | Challenge-based authentication |
| `55e5d5a` | Cloud nav link |
| `a4cb3ad` | Cloud dashboard page |
| `c0788f0` | Extension identity storage |
| `e726621` | Simplified popup UI |
| `982517f` | Integration tests |
| `4d4eb92` | Match main site aesthetic |
| `9097814` | Raw JSON toggle |
| `e5ab0c2` | Logout + delete confirmation |
| `cf5d8c0` | Frontend redesign |

---

## Next Steps

1. **Real OAuth** - Add Twitter, Discord, Bluesky
2. **Rate Limiting** - Protect auth endpoints
3. **Redis** - Replace in-memory challenge store
4. **2FA** - Two-factor authentication
5. **Session Management** - View/revoke sessions
6. **Audit Logging** - Security event tracking
