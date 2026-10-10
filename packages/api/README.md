# PCP Cloud API

Backend service for PCP profile storage and authentication.

## Features

- OAuth 2.0 Authentication (GitHub, Google, Discord)
- Profile CRUD Operations
- Profile Sharing with Tokens
- Libsodium Encryption
- PostgreSQL Storage
- Redis Caching
- Swagger API Documentation

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Redis 7+

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Edit .env with your configuration
```

### Running Locally

```bash
# Development mode with hot reload
npm run dev

# Build for production
npm run build

# Run production server
npm start
```

The API will be available at `http://localhost:3000`
API documentation at `http://localhost:3000/docs`

## API Endpoints

### Authentication

```
POST   /api/v1/auth/oauth          - OAuth token exchange
POST   /api/v1/auth/refresh        - Refresh access token
GET    /api/v1/auth/verify         - Verify token validity
```

### Profiles

```
GET    /api/v1/profiles            - List user profiles
GET    /api/v1/profiles/:id        - Get specific profile
POST   /api/v1/profiles            - Create profile
PUT    /api/v1/profiles/:id        - Update profile
DELETE /api/v1/profiles/:id        - Delete profile
POST   /api/v1/profiles/:id/share  - Generate share token
GET    /api/v1/profiles/import/:token - Import shared profile
```

### Health

```
GET    /health                     - Check service health
```

## Database Schema

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  oauth_provider VARCHAR(50) NOT NULL,
  oauth_id VARCHAR(255) NOT NULL,
  UNIQUE(oauth_provider, oauth_id)
);

CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  pcp_version VARCHAR(20) NOT NULL,
  personality_data TEXT NOT NULL, -- Encrypted JSON
  cloud_id UUID UNIQUE DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_public BOOLEAN DEFAULT FALSE,
  share_token VARCHAR(64) UNIQUE,
  share_expires_at TIMESTAMP WITH TIME ZONE
);
```

## Testing

### Database-backed tests (vitest)

The API tests exercise real PostgreSQL-backed behavior. Start the local test
database before running them (from `packages/api`):

```bash
# Start local postgres (postgres:16-alpine on localhost:5432, db `pcp_cloud`)
docker compose up -d

# Run the tests (from the repo root or packages/api)
pnpm exec vitest run packages/api
```

Notes:

- The compose file (`docker-compose.yml`) matches the default
  `DATABASE_URL` the server and tests fall back to
  (`postgres://postgres:postgres@localhost:5432/pcp_cloud`, same as
  `.env.example`). Data persists in the named volume `pcp_api_pgdata`; the
  container is safe to leave running between test sessions.
- Tests pin `DATABASE_URL` to this local database via
  `src/__tests__/setup.ts` and refuse to run against a cloud database host,
  so a shell-exported or `.env` cloud URL can never leak into a test run.
  The app's graceful in-memory fallback (used when postgres is unreachable)
  still works for dev without docker, but the DB-backed tests require the
  local postgres to be up.
- The database persists between runs; tests generate run-unique emails and
  identifiers, so they are safe to re-run without resetting it.

### Manual Testing with cURL

```bash
# Health check
curl http://localhost:3000/health

# OAuth exchange (mock flow in development)
curl -X POST http://localhost:3000/api/v1/auth/oauth \
  -H "Content-Type: application/json" \
  -d '{"provider":"github","code":"test-code","redirect_uri":"http://localhost:3000"}'

# List profiles (requires JWT token)
curl http://localhost:3000/api/v1/profiles \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Create profile
curl -X POST http://localhost:3000/api/v1/profiles \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My Profile",
    "pcp_version": "1.0.0",
    "personality": {
      "traits": ["friendly", "curious"],
      "interests": ["coding", "music"]
    }
  }'
```

## Development Notes

- Mock OAuth is used for development (no real OAuth calls made)
- Encryption key defaults to a test key - change in production
- CORS is enabled for all origins for browser extension access

## Production Deployment

1. Set strong `JWT_SECRET`
2. Generate secure `ENCRYPTION_KEY` with:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
3. Configure real OAuth provider credentials
4. Set up PostgreSQL with proper indexes
5. Configure Redis with persistence
6. Enable HTTPS/TLS
7. Set up proper monitoring and logging
