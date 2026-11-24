# GitHub OAuth Implementation

**Status:** ✅ Complete (2026-02-17)
**Type:** Unified Authentication Backend

## Overview

Implemented GitHub OAuth authentication for the Idiomark ecosystem, enabling ONE login across all services (Forum, Bounties, Hall of Fame, Enterprise, Idiomark Fun).

## Architecture

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Web App   │────▶│   API       │────▶│    Neon     │
│  :3001      │     │   :3002     │     │  Postgres   │
└─────────────┘     └─────────────┘     └─────────────┘
       │                   │
       │                   ▼
       │            ┌─────────────┐
       │            │   GitHub    │
       └───────────▶│   OAuth     │
                    └─────────────┘
```

## Components

### Files Modified/Created

| File | Purpose |
|------|---------|
| `packages/api/src/routes/api/auth/oauth-github.ts` | OAuth routes (initiate + callback) |
| `packages/api/src/utils/database.ts` | User schema + token_hash fix |
| `packages/api/src/index.ts` | SSL config for Neon |
| `web/app/login/page.tsx` | Login UI |
| `web/lib/auth-session.ts` | Session handling |
| `packages/api/.env` | API configuration |
| `web/.env.local` | Web configuration |

### Database Schema

```sql
-- Users table (unified auth)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_active_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  -- Auth methods
  email VARCHAR(255) UNIQUE,
  password_hash VARCHAR(255),
  oauth_provider VARCHAR(50),
  oauth_id VARCHAR(255),

  -- Profile
  display_name VARCHAR(255),
  avatar_url TEXT,

  -- Reputation
  karma INTEGER DEFAULT 0,
  trust_score DECIMAL(3,2) DEFAULT 0.50,
  bounty_earnings INTEGER DEFAULT 0,
  hall_of_fame_rank INTEGER
);

-- Refresh tokens
CREATE TABLE refresh_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,  -- Changed from VARCHAR(64) to TEXT
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Configuration

### Environment Variables

**packages/api/.env:**
```env
PORT=3002
DATABASE_URL=postgresql://...@...neon.tech/neondb?sslmode=require
GITHUB_CLIENT_ID=Ov23li...
GITHUB_CLIENT_SECRET=657598...
FRONTEND_URL=http://localhost:3001
```

**web/.env.local:**
```env
NEXT_PUBLIC_API_URL=http://localhost:3002
NEXT_PUBLIC_GITHUB_CLIENT_ID=Ov23li...
```

### GitHub OAuth App Settings

- **Callback URL:** `http://localhost:3002/api/v1/auth/oauth/github/callback`
- **Permissions:** `read:user`, `user:email`

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/auth/oauth/github` | GET | Initiates OAuth flow |
| `/api/v1/auth/oauth/github/callback` | GET | Handles GitHub callback |

## OAuth Flow

1. User clicks "Login with GitHub" on `/login`
2. Redirects to `/api/v1/auth/oauth/github` (generates state, redirects to GitHub)
3. User authorizes on GitHub
4. GitHub redirects to callback with `code` and `state`
5. API validates state, exchanges code for token
6. API fetches user info from GitHub
7. API creates/updates user in database
8. API generates JWT session token + refresh token
9. API sets `session_token` cookie and redirects to frontend

## Error Handling

Structured error types with user-friendly messages:

| Error Type | HTTP Status | User Message |
|------------|-------------|--------------|
| `invalid_state` | 400 | Security verification failed |
| `missing_code` | 400 | Authorization code not provided |
| `invalid_code` | 401 | Code is invalid or already used |
| `access_denied` | 401 | Access was denied |
| `config_error` | 503 | Service not properly configured |
| `github_api_error` | 502 | Unable to connect to GitHub |
| `database_error` | 503 | Unable to connect to database |

## Bug Fixes Applied

### token_hash Column Size (2026-02-17)

**Issue:** `VARCHAR(64)` was too small for base64-encoded refresh tokens

**Error:**
```
value too long for type character varying(64)
```

**Fix:** Changed to `TEXT` and added migration:
```sql
ALTER TABLE refresh_tokens ALTER COLUMN token_hash TYPE TEXT;
```

## Testing

```bash
# Start API
cd packages/api && npm run dev

# Start Web
cd web && npm run dev

# Test login at
open http://localhost:3001/login
```

## Security Considerations

- ✅ CSRF protection via state parameter
- ✅ State expiration (5 minutes)
- ✅ One-time use state tokens
- ✅ HTTP-only session cookies
- ✅ Secure cookies in production
- ✅ SameSite=lax for CSRF protection
- ✅ Secret redaction in error logs

## Next Steps

1. **Session Validation** - Add middleware to validate JWT on protected routes
2. **Token Refresh** - Implement refresh token flow
3. **Logout** - Add logout endpoint to clear session
4. **Cross-Service Auth** - Enable Forum, Fun, etc. to validate tokens
5. **Activity Tracking** - Record login events in activity_events table
