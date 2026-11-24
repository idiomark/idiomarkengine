# Idiomark Web API Documentation

This document describes the API endpoints for the Idiomark web application.

## Base URL

```
http://localhost:3000/api
```

## Endpoints

### 1. POST /api/extract

Main extraction endpoint for generating Idiomark personality profiles.

**Request Body:**
```json
{
  "platforms": string[],    // Required: ["twitter", "github", "reddit"]
  "sampleSize": number,     // Required: 10-10000
  "filename": string        // Required: Output filename (will add .idiomark if missing)
}
```

**Response (202 Accepted):**
```json
{
  "jobId": "job_1234567890_abc123",
  "status": "processing"
}
```

**Error Responses:**
- `400 Bad Request` - Invalid parameters
- `500 Internal Server Error` - Server error

**Example:**
```bash
curl -X POST http://localhost:3000/api/extract \
  -H "Content-Type: application/json" \
  -d '{
    "platforms": ["twitter", "github"],
    "sampleSize": 1000,
    "filename": "my-personality"
  }'
```

---

### 2. GET /api/jobs/[jobId]

Job status polling endpoint. Returns the current status of an extraction job.

**URL Parameters:**
- `jobId` (string) - The job ID returned from /api/extract

**Response (200 OK):**
```json
{
  "status": "processing" | "completed" | "failed",
  "platforms": ["twitter", "github"],
  "sampleSize": 1000,
  "filename": "my-personality.idiomark",
  "createdAt": "2025-02-10T14:30:00.000Z",
  "result": { ... },    // Only included when status is "completed"
  "error": "message"    // Only included when status is "failed"
}
```

**Error Responses:**
- `404 Not Found` - Job not found
- `500 Internal Server Error` - Server error

**Example:**
```bash
curl http://localhost:3000/api/jobs/job_1234567890_abc123
```

---

### 3. POST /api/oauth/twitter

Initiates Twitter OAuth 2.0 authorization flow with PKCE.

**Response (200 OK):**
```json
{
  "authUrl": "https://twitter.com/i/oauth2/authorize?...",
  "state": "random_state_string"
}
```

**Error Responses:**
- `500 Internal Server Error` - Twitter OAuth not configured or server error

**Environment Variables Required:**
- `TWITTER_CLIENT_ID`
- `TWITTER_CLIENT_SECRET`
- `TWITTER_CALLBACK_URL`

**Example:**
```bash
curl -X POST http://localhost:3000/api/oauth/twitter
```

---

### 4. POST /api/oauth/github

Initiates GitHub OAuth authorization flow.

**Response (200 OK):**
```json
{
  "authUrl": "https://github.com/login/oauth/authorize?...",
  "state": "random_state_string"
}
```

**Error Responses:**
- `500 Internal Server Error` - GitHub OAuth not configured or server error

**Environment Variables Required:**
- `GITHUB_CLIENT_ID`
- `GITHUB_CLIENT_SECRET`
- `GITHUB_CALLBACK_URL`

**Example:**
```bash
curl -X POST http://localhost:3000/api/oauth/github
```

---

## Implementation Notes

### In-Memory Job Storage

The current implementation uses in-memory job storage via `lib/job-storage.ts`. This is sufficient for development but should be replaced with persistent storage (Redis, PostgreSQL, etc.) for production.

### OAuth Callbacks

OAuth callback endpoints are not yet implemented. These will need to be created at:
- `GET /api/oauth/twitter/callback`
- `GET /api/oauth/github/callback`

### Idiomark Core Package

The API imports from `@idiomark/core` workspace package. The `IdiomarkExtractor` class handles the actual personality extraction logic.

### TODO

- [ ] Add OAuth callback endpoints
- [ ] Implement persistent job storage
- [ ] Add rate limiting
- [ ] Add authentication/authorization
- [ ] Add request logging
- [ ] Add API documentation with OpenAPI/Swagger
