# Threads API Documentation

The Threads API provides integration with Meta's Threads.net platform, enabling users to connect their Threads accounts, fetch their content, and store thread data for personality analysis.

## Table of Contents

- [Overview](#overview)
- [Authentication](#authentication)
- [Base URL](#base-url)
- [Endpoints](#endpoints)
- [Database Schema](#database-schema)
- [Examples](#examples)
- [Error Responses](#error-responses)

---

## Overview

The Threads API allows you to:

- **Connect** Threads accounts using OAuth access tokens
- **Fetch** posts, replies, quotes, and media from Threads
- **Store** thread data locally for analysis
- **Manage** stored thread data with full CRUD operations
- **Filter** and **paginate** through thread collections

### Features

- OAuth 2.0 integration with Threads.net
- Automatic thread data fetching and parsing
- Support for text, image, video, and carousel media types
- Reply and quote post tracking
- Engagement metrics (likes, comments, quotes)
- Full-text search and filtering capabilities

---

## Authentication

All Threads API endpoints require a valid JWT access token. Include the token in the `Authorization` header:

```bash
Authorization: Bearer YOUR_JWT_TOKEN
```

### Obtaining a JWT Token

See the [Authentication API Documentation](./AUTH_API_REFERENCE.md) for details on obtaining JWT tokens via OAuth.

### Threads Access Tokens

To connect a Threads account, you need a Threads access token from Meta's OAuth flow. This token is stored securely and used to fetch data on behalf of the user.

---

## Base URL

```
https://api.pcp.cloud/api/v1/threads
```

For development:
```
http://localhost:3000/api/v1/threads
```

---

## Endpoints

### 1. Connect Threads Account

Store a Threads OAuth connection for the authenticated user.

**Endpoint:** `POST /api/v1/threads/connect`

**Authentication:** Required

#### Request Body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `access_token` | string | Yes | Threads OAuth access token |
| `user_id` | string | No | Threads user ID (if known) |
| `username` | string | No | Threads username (if known) |

#### Response 201 (Created)

```json
{
  "message": "Threads account connected successfully",
  "threads_user": {
    "id": "1234567890",
    "username": "johndoe_threads"
  }
}
```

#### Error Responses

- `400 Bad Request` - Missing `access_token`
- `401 Unauthorized` - Invalid or expired JWT token
- `401 Unauthorized` - Invalid Threads access token

#### Example

```bash
curl -X POST http://localhost:3000/api/v1/threads/connect \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "access_token": "THREADS_ACCESS_TOKEN",
    "user_id": "1234567890",
    "username": "johndoe_threads"
  }'
```

---

### 2. Get Connection Status

Check if the authenticated user has a connected Threads account.

**Endpoint:** `GET /api/v1/threads/status`

**Authentication:** Required

#### Response 200 (OK)

```json
{
  "connected": true,
  "threads_user": {
    "id": "1234567890",
    "username": "johndoe_threads"
  },
  "connected_at": "2025-02-14T10:30:00.000Z",
  "updated_at": "2025-02-14T10:30:00.000Z"
}
```

#### Error Responses

- `401 Unauthorized` - Invalid or expired JWT token
- `404 Not Found` - No Threads account connected

#### Example

```bash
curl http://localhost:3000/api/v1/threads/status \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

### 3. Disconnect Threads Account

Remove the Threads OAuth connection for the authenticated user.

**Endpoint:** `DELETE /api/v1/threads/disconnect`

**Authentication:** Required

#### Response 200 (OK)

```json
{
  "message": "Threads account disconnected successfully"
}
```

#### Example

```bash
curl -X DELETE http://localhost:3000/api/v1/threads/disconnect \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

### 4. Fetch Threads Data

Fetch fresh thread data from the Threads API using the stored connection.

**Endpoint:** `GET /api/v1/threads/fetch`

**Authentication:** Required

#### Query Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `limit` | integer | 100 | Maximum number of posts to fetch (1-500) |
| `start_date` | ISO 8601 | 90 days ago | Only fetch posts after this date |
| `end_date` | ISO 8601 | now | Only fetch posts before this date |
| `include_replies` | boolean | false | Include reply posts |
| `include_quotes` | boolean | false | Include quoted posts |
| `include_media` | boolean | false | Include media metadata |

#### Response 200 (OK)

```json
{
  "rawContent": [
    "This is my first thread!",
    "Another day, another post about coding.",
    "Just shipped a new feature! #coding #startup"
  ],
  "metadata": {
    "sampleSize": 150,
    "timeframe": {
      "from": "2024-11-16T00:00:00.000Z",
      "to": "2025-02-14T00:00:00.000Z"
    },
    "sources": ["threads"],
    "postCount": 100,
    "replyCount": 40,
    "quoteCount": 10,
    "mediaCount": 25
  },
  "personalitySignals": {
    "voice": {
      "hashtags": ["coding", "startup", "tech", "ai"],
      "emojiUsage": [
        {"emoji": "🚀", "count": 15},
        {"emoji": "💻", "count": 12}
      ],
      "commonPhrases": [
        "just shipped",
        "new feature",
        "coding life"
      ]
    },
    "communication": {
      "threadCount": 25,
      "replyCount": 40,
      "selfReplyCount": 25,
      "averagePostLength": 87.5
    },
    "interests": {
      "hashtags": ["coding", "startup", "tech", "ai"],
      "mentions": ["jane", "mike", "startup"],
      "topics": ["coding", "startup", "tech", "ai", "shipping"]
    },
    "values": {
      "likedTopics": [],
      "sharedTopics": ["coding", "startup", "tech"]
    },
    "media": {
      "imageCount": 15,
      "videoCount": 8,
      "carouselCount": 2
    }
  }
}
```

#### Error Responses

- `401 Unauthorized` - Invalid or expired JWT token
- `404 Not Found` - No Threads account connected
- `500 Internal Server Error` - Threads API error or rate limit

#### Example

```bash
curl "http://localhost:3000/api/v1/threads/fetch?limit=50&include_replies=true&include_quotes=true" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

### 5. List Stored Threads

Get a paginated list of stored threads for the authenticated user.

**Endpoint:** `GET /api/v1/threads`

**Authentication:** Required

#### Query Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `limit` | integer | 50 | Number of threads per page (1-100) |
| `offset` | integer | 0 | Number of threads to skip |

#### Response 200 (OK)

```json
{
  "threads": [
    {
      "id": "uuid-1",
      "user_id": "uuid-user",
      "thread_id": "1234567890-thread-1",
      "text": "This is my first thread!",
      "media_type": "TEXT",
      "media_url": null,
      "permalink": "https://threads.net/t/1234567890/thread-1",
      "timestamp": "2025-02-14T10:00:00.000Z",
      "metrics": {
        "likes": 42,
        "comments": 5,
        "quotes": 2
      },
      "created_at": "2025-02-14T10:30:00.000Z"
    }
  ],
  "total": 150,
  "limit": 50,
  "offset": 0
}
```

#### Example

```bash
curl "http://localhost:3000/api/v1/threads?limit=20&offset=0" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

### 6. Get Specific Thread

Retrieve a single stored thread by ID.

**Endpoint:** `GET /api/v1/threads/:id`

**Authentication:** Required

#### URL Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | UUID | The internal UUID of the thread |

#### Response 200 (OK)

```json
{
  "id": "uuid-1",
  "user_id": "uuid-user",
  "thread_id": "1234567890-thread-1",
  "text": "This is my first thread!",
  "media_type": "TEXT",
  "media_url": null,
  "permalink": "https://threads.net/t/1234567890/thread-1",
  "timestamp": "2025-02-14T10:00:00.000Z",
  "metrics": {
    "likes": 42,
    "comments": 5,
    "quotes": 2
  },
  "created_at": "2025-02-14T10:30:00.000Z"
}
```

#### Error Responses

- `401 Unauthorized` - Invalid or expired JWT token
- `404 Not Found` - Thread not found

#### Example

```bash
curl http://localhost:3000/api/v1/threads/uuid-1 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

### 7. Delete Thread

Permanently delete a stored thread.

**Endpoint:** `DELETE /api/v1/threads/:id`

**Authentication:** Required

#### URL Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | UUID | The internal UUID of the thread |

#### Response 200 (OK)

```json
{
  "message": "Thread deleted successfully"
}
```

#### Error Responses

- `401 Unauthorized` - Invalid or expired JWT token
- `404 Not Found` - Thread not found

#### Example

```bash
curl -X DELETE http://localhost:3000/api/v1/threads/uuid-1 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Database Schema

### threads_connections Table

Stores OAuth connections to Threads accounts.

```sql
CREATE TABLE threads_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  access_token TEXT NOT NULL,
  threads_user_id VARCHAR(255),
  threads_username VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);
```

**Indexes:**
- `idx_threads_connections_user_id` on `user_id`

### threads Table

Stores fetched thread data.

```sql
CREATE TABLE threads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  thread_id VARCHAR(255) NOT NULL,
  text TEXT NOT NULL,
  media_type VARCHAR(20) NOT NULL, -- 'TEXT', 'IMAGE', 'VIDEO', 'CAROUSEL'
  media_url TEXT,
  permalink TEXT NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
  metrics JSONB DEFAULT '{"likes": 0, "comments": 0, "quotes": 0}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, thread_id)
);
```

**Indexes:**
- `idx_threads_user_id` on `user_id`
- `idx_threads_timestamp` on `timestamp DESC`
- `idx_threads_thread_id` on `thread_id`

---

## Examples

### Complete Workflow: Connect, Fetch, and Analyze

```bash
# 1. Connect Threads account
curl -X POST http://localhost:3000/api/v1/threads/connect \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "access_token": "THREADS_ACCESS_TOKEN"
  }'

# 2. Fetch recent threads with personality analysis
curl "http://localhost:3000/api/v1/threads/fetch?limit=100&include_replies=true" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -o threads_response.json

# 3. List stored threads
curl "http://localhost:3000/api/v1/threads?limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# 4. Get a specific thread
curl "http://localhost:3000/api/v1/threads/THREAD_UUID" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Fetch with Date Range

```bash
curl "http://localhost:3000/api/v1/threads/fetch?start_date=2025-01-01T00:00:00Z&end_date=2025-02-14T23:59:59Z&limit=200" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Pagination Through Stored Threads

```bash
# First page
curl "http://localhost:3000/api/v1/threads?limit=50&offset=0" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Second page
curl "http://localhost:3000/api/v1/threads?limit=50&offset=50" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Error Responses

All errors follow this format:

```json
{
  "error": "Error Type",
  "message": "Human-readable error message",
  "statusCode": 400
}
```

### Common Error Codes

| Status | Error | Description |
|--------|-------|-------------|
| 400 | Bad Request | Missing or invalid request parameters |
| 401 | Unauthorized | Missing, invalid, or expired JWT token |
| 404 | Not Found | Resource not found |
| 429 | Too Many Requests | Rate limit exceeded (from Threads API) |
| 500 | Internal Server Error | Server error or Threads API failure |

---

## Rate Limiting

The Threads API respects Meta's rate limits:
- **200 requests per hour** per Threads application
- Automatic retry with exponential backoff when rate limited
- Requests are queued and retried automatically

---

## See Also

- [Posts API](./POSTS_API.md) - For storing posts from multiple platforms
- [Authentication API](./AUTH_API_REFERENCE.md) - For obtaining JWT tokens
- [PCP Core Documentation](../packages/core/README.md) - For personality analysis
