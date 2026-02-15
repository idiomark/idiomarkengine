# Authentication & Encryption API Reference

**Version:** 1.0.0
**Base URL:** `http://localhost:3000/api/v1`
**Authentication:** JWT Token (httpOnly cookie) or Guest Session (cookie)

---

## Table of Contents

- [Guest Session Endpoints](#guest-session-endpoints)
- [Authentication Endpoints](#authentication-endpoints)
- [Profile Endpoints](#profile-endpoints)
- [MFA Endpoints](#mfa-endpoints)
- [Error Codes](#error-codes)
- [Rate Limiting](#rate-limiting)

---

## Guest Session Endpoints

Guest sessions provide temporary storage for unauthenticated users. Sessions expire after **1 hour** of inactivity.

### POST /guest-sessions

Create a new guest session. No authentication required.

**Request:**
```http
POST /api/v1/guest-sessions
Content-Type: application/json
```

```json
{
  "pcpData": { ... },
  "results": { ... }
}
```

**Response (201 Created):**
```json
{
  "id": "guest_abc123...",
  "pcpData": { ... },
  "results": { ... },
  "createdAt": "2025-02-13T10:00:00.000Z",
  "expiresAt": "2025-02-13T11:00:00.000Z"
}
```

**Rate Limit:** 5 requests/hour per IP address

---

### GET /guest-sessions/:id

Retrive a guest session by ID.

**Request:**
```http
GET /api/v1/guest-sessions/:id
Cookie: guest_session_id=:id
```

**Response (200 OK):**
```json
{
  "id": "guest_abc123...",
  "pcpData": { ... },
  "results": { ... },
  "createdAt": "2025-02-13T10:00:00.000Z",
  "expiresAt": "2025-02-13T11:00:00.000Z"
}
```

**Error Response (404 Not Found):**
```json
{
  "error": "Guest session not found",
  "message": "The session does not exist or has expired"
}
```

---

### PATCH /guest-sessions/:id

Update a guest session. Automatically extends expiration.

**Request:**
```http
PATCH /api/v1/guest-sessions/:id
Content-Type: application/json
Cookie: guest_session_id=:id
```

```json
{
  "pcpData": { ... },
  "results": { ... }
}
```

**Response (200 OK):**
```json
{
  "id": "guest_abc123...",
  "pcpData": { ... },
  "results": { ... },
  "updatedAt": "2025-02-13T10:30:00.000Z",
  "expiresAt": "2025-02-13T11:30:00.000Z"
}
```

**Rate Limit:** 20 requests/hour per IP address

---

### DELETE /guest-sessions/:id

Expire a guest session immediately.

**Request:**
```http
DELETE /api/v1/guest-sessions/:id
Cookie: guest_session_id=:id
```

**Response (204 No Content)**

---

## Authentication Endpoints

### POST /auth/signup

Create a new user account. Supports guest session migration.

**Request:**
```http
POST /api/v1/auth/signup
Content-Type: application/json
Cookie: guest_session_id=optional_guest_id
```

```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "consents": {
    "dataProcessing": true,
    "marketing": false
  }
}
```

**Fields:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| email | string | ✅ | Valid email address |
| password | string | ✅ | Min 8 characters |
| consents.dataProcessing | boolean | ✅ | GDPR consent (must be true) |
| consents.marketing | boolean | ❌ | Marketing emails consent |

**Response (201 Created):**
```json
{
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "sessionToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "migratedData": {
    "pcpData": { ... },
    "results": { ... }
  }
}
```

**Cookies Set:**
- `session_token` (httpOnly, secure, 30-day maxAge)
- `guest_session_id` (cleared if migration occurred)

**Guest Handoff:**
If `guest_session_id` cookie is present:
1. Guest data retrieved from Redis
2. Encrypted with user's encryption key
3. Saved as profile in database
4. Guest session expired
5. Data included in response

**Error Responses:**

| Code | Error | Description |
|------|-------|-------------|
| 400 | Email, password, and consents are required | Missing required fields |
| 400 | Invalid email format | Email regex validation failed |
| 400 | Password must be at least 8 characters | Password too short |
| 400 | Data processing consent is required | GDPR checkbox not checked |
| 409 | User with this email already exists | Email already registered |

**Rate Limit:** 5 requests/hour per IP address

---

### POST /auth/login

Authenticate with email/password and create session.

**Request:**
```http
POST /api/v1/auth/login
Content-Type: application/json
```

```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response (200 OK):**
```json
{
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "email": "user@example.com",
  "sessionToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Cookies Set:**
- `session_token` (httpOnly, secure, 30-day maxAge)

**Error Responses:**

| Code | Error | Description |
|------|-------|-------------|
| 400 | Email and password are required | Missing fields |
| 401 | Invalid email or password | scrypt verification failed |
| 500 | Internal server error during login | Database/crypto error |

**Rate Limit:** 20 requests/hour per IP address

---

### POST /auth/logout

Clear user session.

**Request:**
```http
POST /api/v1/auth/logout
Cookie: session_token=:token
```

**Response (200 OK):**
```json
{
  "message": "Logged out successfully"
}
```

**Cookies Cleared:**
- `session_token`

---

## Profile Endpoints

All profile endpoints require **authentication** via `session_token` cookie.

### GET /profiles

List all profiles for authenticated user.

**Request:**
```http
GET /api/v1/profiles
Cookie: session_token=:token
```

**Response (200 OK):**
```json
{
  "profiles": [
    {
      "id": "550e8400-...",
      "cloud_id": "pcp_550e8400_1234567890",
      "name": "My Personality Profile",
      "pcp_version": "1.0.0",
      "created_at": "2025-02-13T10:00:00.000Z",
      "updated_at": "2025-02-13T10:30:00.000Z",
      "is_public": false
    }
  ],
  "count": 1
}
```

**Note:** Personality data NOT included in list view (bandwidth optimization).

---

### GET /profiles/:id

Get a single profile with decrypted personality data.

**Request:**
```http
GET /api/v1/profiles/:id
Cookie: session_token=:token
```

**Response (200 OK):**
```json
{
  "id": "550e8400-...",
  "cloud_id": "pcp_550e8400_1234567890",
  "name": "My Personality Profile",
  "pcp_version": "1.0.0",
  "personality": {
    "voice": { "tone": "casual" },
    "values": [ ... ]
  },
  "created_at": "2025-02-13T10:00:00.000Z",
  "updated_at": "2025-02-13T10:30:00.000Z",
  "is_public": false
}
```

**Decryption Flow:**
1. User's encryption key retrieved from `user_encryption_keys`
2. AES-256-GCM decryption with stored IV and auth tag
3. Authentication tag verified (data integrity)
4. Decrypted personality data included in response

**Error Responses:**

| Code | Error | Description |
|------|-------|-------------|
| 404 | Profile not found | Invalid ID or not owned by user |
| 500 | Encryption key not found | User encryption key missing |

---

### POST /profiles

Create a new encrypted profile.

**Request:**
```http
POST /api/v1/profiles
Content-Type: application/json
Cookie: session_token=:token
```

```json
{
  "name": "My Personality Profile",
  "pcp_version": "1.0.0",
  "personality": {
    "voice": { "tone": "casual" },
    "values": [ ... ]
  },
  "is_public": false
}
```

**Encryption Flow:**
1. User's encryption key retrieved from `user_encryption_keys`
2. AES-256-GCM encryption with random IV
3. Authentication tag generated
4. Only encrypted data stored in database

**Response (201 Created):**
```json
{
  "id": "550e8400-...",
  "cloud_id": "pcp_550e8400_1234567890",
  "name": "My Personality Profile",
  "pcp_version": "1.0.0",
  "created_at": "2025-02-13T10:00:00.000Z",
  "updated_at": "2025-02-13T10:00:00.000Z",
  "is_public": false,
  "personality": { ... }
}
```

**Note:** Personality returned in response for confirmation; NOT stored in plaintext.

---

### PUT /profiles/:id

Update an existing profile.

**Request:**
```http
PUT /api/v1/profiles/:id
Content-Type: application/json
Cookie: session_token=:token
```

```json
{
  "name": "Updated Name",
  "personality": { ... },
  "is_public": true
}
```

**Partial Updates:** All fields optional. Only provided fields updated.

**Response (200 OK):**
```json
{
  "id": "550e8400-...",
  "cloud_id": "pcp_550e8400_1234567890",
  "name": "Updated Name",
  "updated_at": "2025-02-13T11:00:00.000Z",
  "is_public": true
}
```

---

### DELETE /profiles/:id

Delete a profile permanently.

**Request:**
```http
DELETE /api/v1/profiles/:id
Cookie: session_token=:token
```

**Response (204 No Content)**

**GDPR Compliance:** This is the "right to erasure" endpoint. All profile data permanently removed.

---

### POST /profiles/:id/share

Generate a share token for profile import.

**Request:**
```http
POST /api/v1/profiles/:id/share
Content-Type: application/json
Cookie: session_token=:token
```

```json
{
  "expires_in": 86400
}
```

**Fields:**
| Field | Type | Description |
|-------|------|-------------|
| expires_in | number | Optional seconds until expiration (default: never) |

**Response (200 OK):**
```json
{
  "share_token": "abc123def456...",
  "expires_at": "2025-02-14T10:00:00.000Z",
  "import_url": "/api/v1/profiles/import/abc123def456..."
}
```

---

### GET /profiles/import/:token

Import a shared profile (requires authentication).

**Request:**
```http
GET /api/v1/profiles/import/:token
Cookie: session_token=:token
```

**Import Flow:**
1. Share token looked up (must be valid and not expired)
2. Source profile retrieved with source user's encryption key
3. Personality data decrypted
4. Re-encrypted with YOUR user's encryption key
5. New profile created in your account

**Response (201 Created):**
```json
{
  "id": "new-profile-id",
  "cloud_id": "pcp_sourceUserId_migrated",
  "name": "Source Name (imported)",
  "personality": { ... },
  "created_at": "2025-02-13T10:00:00.000Z"
}
```

**Error Responses:**

| Code | Error | Description |
|------|-------|-------------|
| 404 | Invalid or expired share token | Token lookup failed |
| 409 | Profile already imported | You already have this profile |
| 500 | Source encryption key not found | Source user key missing |

---

## MFA Endpoints

Multi-Factor Authentication using TOTP (Time-based One-Time Password), compatible with Google Authenticator, Authy, etc.

### GET /mfa/status

Check if MFA is enabled for authenticated user.

**Request:**
```http
GET /api/v1/mfa/status
Cookie: session_token=:token
```

**Response (200 OK) - MFA Disabled:**
```json
{
  "enabled": false
}
```

**Response (200 OK) - MFA Enabled:**
```json
{
  "enabled": true,
  "verifiedAt": "2025-02-13T10:00:00.000Z"
}
```

---

### POST /mfa/setup

Initiate MFA setup. Sends verification token to user's email.

**Request:**
```http
POST /api/v1/mfa/setup
Content-Type: application/json
Cookie: session_token=:token
```

```json
{
  "token": "verification_token_from_email"
}
```

**Response (200 OK):**
```json
{
  "message": "Verification token sent to your email",
  "token": "abc123...",
  "hint": "Use this token to confirm MFA setup"
}
```

**Note:** In production, token sent via email. Development mode returns token in response.

---

### POST /mfa/enable

Complete MFA setup with verification token.

**Request:**
```http
POST /api/v1/mfa/enable
Content-Type: application/json
Cookie: session_token=:token
```

```json
{
  "token": "verification_token_from_email",
  "code": "123456"
}
```

**Fields:**
| Field | Type | Description |
|-------|------|-------------|
| token | string | Verification token from /setup |
| code | string | 6-digit TOTP code from authenticator app |

**Response (200 OK):**
```json
{
  "secret": "encrypted_secret_for_client_storage",
  "uri": "otpauth://totp/...",
  "backupCodes": ["12345678", "98765432", ...]
}
```

**QR Code URI:** Format for QR code generation:
```
otpauth://totp/PCP%20Protocol:userId?secret=BASE32SECRET&algorithm=SHA1&digits=6&period=30&issuer=PCP%20Protocol
```

**Backup Codes:** 10 codes provided, each 8 digits. Save these for account recovery.

**Error Responses:**

| Code | Error | Description |
|------|-------|-------------|
| 400 | MFA already enabled | 2FA already active on account |
| 400 | Invalid or expired token | Verification token invalid |

---

### POST /mfa/disable

Disable MFA. Requires current password for verification.

**Request:**
```http
POST /api/v1/mfa/disable
Content-Type: application/json
Cookie: session_token=:token
```

```json
{
  "password": "currentPassword123"
}
```

**Response (200 OK):**
```json
{
  "message": "Two-factor authentication has been disabled"
}
```

**Error Responses:**

| Code | Error | Description |
|------|-------|-------------|
| 400 | Password required | Password not provided |
| 401 | Invalid password | scrypt verification failed |

---

### POST /mfa/verify

Verify TOTP code (called during login with MFA enabled).

**Request:**
```http
POST /api/v1/mfa/verify
Content-Type: application/json
Cookie: session_token=:token
```

```json
{
  "code": "123456"
}
```

**Verification Flow:**
1. User's encrypted TOTP secret retrieved from `user_mfa`
2. Current TOTP code generated (30-second window)
3. User's code compared with tolerance of ±1 time step (±30 seconds)

**Response (200 OK):**
```json
{
  "message": "Authentication successful",
  "verified": true
}
```

**Error Responses:**

| Code | Error | Description |
|------|-------|-------------|
| 400 | TOTP code required | Code not provided |
| 401 | Invalid TOTP code | Code verification failed |
| 404 | MFA not enabled | MFA not active on account |

---

## Error Codes

All error responses follow this format:

```json
{
  "error": "Error message",
  "message": "Detailed description"
}
```

### HTTP Status Codes

| Code | Category | Description |
|------|----------|-------------|
| 200 | Success | Request succeeded |
| 201 | Created | Resource created successfully |
| 204 | No Content | Success, no response body |
| 400 | Bad Request | Invalid request data |
| 401 | Unauthorized | Authentication failed |
| 404 | Not Found | Resource not found |
| 409 | Conflict | Resource already exists |
| 500 | Server Error | Internal server error |

### Specific Error Messages

**Authentication:**
- `Email, password, and consents are required` - Missing signup fields
- `Invalid email or password` - Login failed
- `User with this email already exists` - Duplicate signup
- `Data processing consent is required` - GDPR checkbox required

**Profiles:**
- `Profile not found` - Invalid profile ID
- `Encryption key not found` - User key missing (data recovery needed)
- `Invalid or expired share token` - Share token lookup failed

**MFA:**
- `Invalid TOTP code` - Code verification failed
- `MFA not enabled` - MFA not active on account

---

## Rate Limiting

Rate limiting uses **Redis INCR** for atomic operations across multiple server instances.

### Guest Endpoints

| Endpoint | Limit | Window | Scope |
|----------|-------|--------|-------|
| POST /guest-sessions | 5/hour | 1 hour | IP address |
| PATCH /guest-sessions/:id | 20/hour | 1 hour | IP address |
| GET /guest-sessions/:id | 20/hour | 1 hour | IP address |
| DELETE /guest-sessions/:id | 20/hour | 1 hour | IP address |

### Auth Endpoints

| Endpoint | Limit | Window | Scope |
|----------|-------|--------|-------|
| POST /auth/signup | 5/hour | 1 hour | IP address |
| POST /auth/login | 20/hour | 1 hour | IP address |

### Rate Limit Response Headers

```http
X-RateLimit-Limit: 5
X-RateLimit-Remaining: 3
X-RateLimit-Reset: 1739462400
```

### Rate Limit Error Response (429 Too Many Requests)

```json
{
  "error": "Rate limit exceeded",
  "message": "Too many requests. Please try again later.",
  "retryAfter": 1739462400
}
```

---

## SDK Examples

### JavaScript/TypeScript

```typescript
import { PCPAuthClient } from '@pcol/protocol-sdk'

const auth = new PCPAuthClient({
  apiURL: 'http://localhost:3000/api/v1',
  sessionToken: getSessionToken(),
})

// Signup
const { userId, sessionToken } = await auth.signup({
  email: 'user@example.com',
  password: 'securePassword123',
  consents: {
    dataProcessing: true,
    marketing: false,
  },
})

// Create encrypted profile
const profile = await auth.createProfile({
  name: 'My Personality',
  pcp_version: '1.0.0',
  personality: myPCPData,
})

// List profiles
const profiles = await auth.listProfiles()
```

### cURL

```bash
# Signup
curl -X POST http://localhost:3000/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securePassword123",
    "consents": {
      "dataProcessing": true,
      "marketing": false
    }
  }' \
  -c cookies.txt

# Create profile
curl -X POST http://localhost:3000/api/v1/profiles \
  -H "Content-Type: application/json" \
  -H "Cookie: session_token=$(cat session_token)" \
  -d '{
    "name": "My Personality",
    "pcp_version": "1.0.0",
    "personality": {...}
  }'
```

---

## WebSocket Support (Planned)

Future versions will support WebSocket subscriptions for real-time updates:

```javascript
const ws = new WebSocket('wss://api.pcp.org/v1/stream')

ws.onopen = () => {
  ws.send(JSON.stringify({
    action: 'authenticate',
    token: getSessionToken(),
  }))
}

ws.onmessage = (event) => {
  const data = JSON.parse(event.data)
  // Handle real-time profile updates
}
```

---

## Changelog

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2025-02-13 | Initial API documentation |
