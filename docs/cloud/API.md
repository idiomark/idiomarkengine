# Idiomark Cloud - API Integration

How the frontend connects to backend APIs.

## Architecture

```
┌─────────────────┐     ┌─────────────────┐
│   Web Frontend  │────▶│    API Server   │
│  (Next.js)      │     │   (Fastify)     │
└─────────────────┘     └─────────────────┘
        │                       │
        │                       │
        ▼                       ▼
┌─────────────────┐     ┌─────────────────┐
│   Extension     │     │   PostgreSQL    │
│   (Chrome/FF)   │────▶│   Database      │
└─────────────────┘     └─────────────────┘
```

## Authentication Flow

### Initial Signup

```
1. User clicks adapter button
2. Frontend calls /api/v1/auth/adapter-signup
3. Backend generates Ed25519 key pair
4. Private key returned ONCE to frontend
5. User authenticates with OAuth provider
6. Backend stores public key, user ID, provider
7. JWT token issued
```

### Returning User

```
1. User clicks adapter button
2. Frontend requests challenge from /api/v1/auth/challenge
3. Backend returns random challenge string
4. Frontend signs challenge with stored private key
5. Frontend sends signature to /api/v1/auth/verify-challenge
6. Backend verifies signature against public key
7. JWT token issued
```

## API Endpoints

### Authentication

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/auth/adapter-signup` | POST | Create account via OAuth |
| `/api/v1/auth/challenge` | POST | Get challenge for signing |
| `/api/v1/auth/verify-challenge` | POST | Verify signed challenge |
| `/api/v1/auth/me` | GET | Get current user info |
| `/api/v1/auth/logout` | POST | End session |

### Profiles

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/profiles` | GET | List user's profiles |
| `/api/v1/profiles` | POST | Create new profile |
| `/api/v1/profiles/:id` | GET | Get specific profile |
| `/api/v1/profiles/:id` | PUT | Update profile |
| `/api/v1/profiles/:id` | DELETE | Delete profile |
| `/api/v1/profiles/:id/share` | POST | Generate share token |

## Request/Response Examples

### Signup

**Request:**
```http
POST /api/v1/auth/adapter-signup
Content-Type: application/json

{
  "provider": "github",
  "code": "abc123-oauth-code"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "profile": {
      "id": "user_abc123",
      "identity": {
        "publicKey": "MCowBQYDK2VwAyEA...",
        "privateKey": "MC4CAQAwBQYDK2VwBS..."  // ONLY on signup!
      }
    },
    "isNewUser": true
  }
}
```

### Challenge

**Request:**
```http
POST /api/v1/auth/challenge
Content-Type: application/json

{
  "publicKey": "MCowBQYDK2VwAyEA..."
}
```

**Response:**
```json
{
  "challenge": "idiomark-challenge-1234567890-abc-xyz"
}
```

### Verify Challenge

**Request:**
```http
POST /api/v1/auth/verify-challenge
Content-Type: application/json

{
  "publicKey": "MCowBQYDK2VwAyEA...",
  "signature": "signature-base64-string"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

## Error Handling

All errors follow this format:

```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE"
}
```

Common error codes:

| Code | Description |
|------|-------------|
| `INVALID_PROVIDER` | OAuth provider not supported |
| `INVALID_CODE` | OAuth code invalid or expired |
| `CHALLENGE_EXPIRED` | Challenge has expired |
| `INVALID_SIGNATURE` | Signature verification failed |
| `USER_NOT_FOUND` | Public key not associated with any user |

## Token Usage

Include JWT in Authorization header:

```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

Token expires in 7 days. Refresh by re-authenticating via challenge flow.
