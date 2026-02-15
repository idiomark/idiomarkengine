# Posts API Documentation

The Posts API provides a unified interface for storing, managing, and analyzing posts from multiple social media platforms including Twitter/X, Bluesky, Mastodon, Threads, LinkedIn, Reddit, and more.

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

The Posts API enables you to:

- **Store** posts from any supported platform
- **Bulk import** up to 100 posts at once
- **Filter** posts by platform, date range, and pagination
- **Analyze** engagement metrics across platforms
- **Update** post metadata and metrics
- **Get aggregated statistics** by platform

### Supported Platforms

| Platform | Identifier | Description |
|----------|------------|-------------|
| Twitter/X | `twitter` | X (formerly Twitter) posts and replies |
| Bluesky | `bluesky` | Bluesky social network posts |
| Mastodon | `mastodon` | Fediverse posts |
| Threads | `threads` | Meta Threads posts |
| LinkedIn | `linkedin` | LinkedIn posts and articles |
| Reddit | `reddit` | Reddit posts and comments |

### Features

- Unified post schema across all platforms
- Automatic deduplication by `user_id`, `platform`, and `post_id`
- Flexible metadata storage with JSONB
- Full-text search capabilities
- Engagement metrics tracking (likes, shares, replies, views)
- Bulk operations for efficient data import

---

## Authentication

All Posts API endpoints require a valid JWT access token. Include the token in the `Authorization` header:

```bash
Authorization: Bearer YOUR_JWT_TOKEN
```

### Obtaining a JWT Token

See the [Authentication API Documentation](./AUTH_API_REFERENCE.md) for details on obtaining JWT tokens via OAuth.

---

## Base URL

```
https://api.pcp.cloud/api/v1/posts
```

For development:
```
http://localhost:3000/api/v1/posts
```

---

## Endpoints

### 1. Store Single Post

Store a single post from any platform. If a post with the same `user_id`, `platform`, and `post_id` already exists, it will be updated instead.

**Endpoint:** `POST /api/v1/posts`

**Authentication:** Required

#### Request Body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `platform` | string | Yes | Platform identifier (see supported platforms) |
| `post_id` | string | Yes | Platform-specific post ID |
| `text` | string | Yes | Post text content |
| `author_id` | string | Yes | Platform-specific author ID |
| `author_username` | string | Yes | Author's username/handle |
| `author_name` | string | Yes | Author's display name |
| `created_at` | ISO 8601 | Yes | Post creation timestamp |
| `metrics` | object | No | Engagement metrics |
| `metrics.likes` | integer | No | Number of likes |
| `metrics.shares` | integer | No | Number of shares/retweets |
| `metrics.replies` | integer | No | Number of replies/comments |
| `metrics.views` | integer | No | Number of views |
| `metadata` | object | No | Additional platform-specific metadata |
| `raw` | object | No | Raw API response data |

#### Response 201 (Created)

```json
{
  "id": "uuid-new-post",
  "user_id": "uuid-user",
  "platform": "twitter",
  "post_id": "1234567890",
  "text": "Just shipped a new feature! 🚀 #coding #startup",
  "author_id": "9876543210",
  "author_username": "johndoe",
  "author_name": "John Doe",
  "created_at": "2025-02-14T10:00:00.000Z",
  "metrics": {
    "likes": 42,
    "shares": 5,
    "replies": 3
  },
  "metadata": {
    "hashtags": ["coding", "startup"],
    "mentions": []
  },
  "raw": {},
  "stored_at": "2025-02-14T10:30:00.000Z",
  "updated_at": "2025-02-14T10:30:00.000Z"
}
```

#### Response 200 (OK) - Existing Post Updated

If the post already exists, returns `200 OK` with the updated post data.

#### Error Responses

- `400 Bad Request` - Missing required fields
- `400 Bad Request` - Invalid platform
- `401 Unauthorized` - Invalid or expired JWT token

#### Example

```bash
curl -X POST http://localhost:3000/api/v1/posts \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "platform": "twitter",
    "post_id": "1234567890",
    "text": "Just shipped a new feature! 🚀 #coding #startup",
    "author_id": "9876543210",
    "author_username": "johndoe",
    "author_name": "John Doe",
    "created_at": "2025-02-14T10:00:00.000Z",
    "metrics": {
      "likes": 42,
      "shares": 5,
      "replies": 3,
      "views": 1500
    },
    "metadata": {
      "hashtags": ["coding", "startup"],
      "mentions": []
    }
  }'
```

---

### 2. Bulk Store Posts

Store multiple posts in a single request. More efficient for importing data from multiple platforms.

**Endpoint:** `POST /api/v1/posts/bulk`

**Authentication:** Required

#### Request Body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `posts` | array | Yes | Array of post objects (max 100) |

Each post object follows the same schema as [Store Single Post](#1-store-single-post).

#### Response 200 (OK)

```json
{
  "created": 75,
  "updated": 20,
  "failed": 5,
  "errors": [
    {
      "index": 10,
      "error": "Missing required fields"
    },
    {
      "index": 25,
      "error": "Invalid platform"
    }
  ]
}
```

#### Error Responses

- `400 Bad Request` - `posts` is not an array or is empty
- `400 Bad Request` - More than 100 posts in array
- `401 Unauthorized` - Invalid or expired JWT token

#### Example

```bash
curl -X POST http://localhost:3000/api/v1/posts/bulk \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
  "posts": [
    {
      "platform": "twitter",
      "post_id": "1234567890",
      "text": "First post",
      "author_id": "author-1",
      "author_username": "user1",
      "author_name": "User One",
      "created_at": "2025-02-14T10:00:00.000Z"
    },
    {
      "platform": "bluesky",
      "post_id": "34567890123",
      "text": "Second post",
      "author_id": "author-2",
      "author_username": "user2.bsky.social",
      "author_name": "User Two",
      "created_at": "2025-02-14T11:00:00.000Z"
    }
  ]
}'
```

---

### 3. List Posts

Get a paginated list of stored posts with filtering options.

**Endpoint:** `GET /api/v1/posts`

**Authentication:** Required

#### Query Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `platform` | string | All | Filter by platform identifier |
| `limit` | integer | 50 | Posts per page (1-100) |
| `offset` | integer | 0 | Number of posts to skip |
| `start_date` | ISO 8601 | All | Only posts after this date |
| `end_date` | ISO 8601 | All | Only posts before this date |
| `sort_by` | string | `created_at` | Field to sort by |
| `sort_order` | string | `DESC` | `ASC` or `DESC` |

**Valid `sort_by` values:** `created_at`, `stored_at`, `text`, `platform`

#### Response 200 (OK)

```json
{
  "posts": [
    {
      "id": "uuid-1",
      "user_id": "uuid-user",
      "platform": "twitter",
      "post_id": "1234567890",
      "text": "Just shipped a new feature! 🚀",
      "author_id": "9876543210",
      "author_username": "johndoe",
      "author_name": "John Doe",
      "created_at": "2025-02-14T10:00:00.000Z",
      "metrics": {
        "likes": 42,
        "shares": 5,
        "replies": 3
      },
      "metadata": {},
      "raw": {},
      "stored_at": "2025-02-14T10:30:00.000Z",
      "updated_at": "2025-02-14T10:30:00.000Z"
    }
  ],
  "total": 150,
  "limit": 50,
  "offset": 0
}
```

#### Examples

```bash
# List all posts
curl "http://localhost:3000/api/v1/posts" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# List only Twitter posts
curl "http://localhost:3000/api/v1/posts?platform=twitter" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# List posts from February 2025
curl "http://localhost:3000/api/v1/posts?start_date=2025-02-01T00:00:00Z&end_date=2025-02-28T23:59:59Z" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# List posts sorted by creation date (oldest first)
curl "http://localhost:3000/api/v1/posts?sort_by=created_at&sort_order=ASC" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Pagination
curl "http://localhost:3000/api/v1/posts?limit=20&offset=40" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

### 4. Get Posts Statistics

Get aggregated statistics for all stored posts, broken down by platform.

**Endpoint:** `GET /api/v1/posts/stats`

**Authentication:** Required

#### Response 200 (OK)

```json
{
  "total_posts": 500,
  "platforms_count": 4,
  "total_likes": 12500,
  "total_shares": 3200,
  "total_replies": 1800,
  "total_views": 125000,
  "earliest_post": "2024-01-15T08:30:00.000Z",
  "latest_post": "2025-02-14T10:00:00.000Z",
  "by_platform": [
    {
      "platform": "twitter",
      "count": 300,
      "total_likes": 9000
    },
    {
      "platform": "bluesky",
      "count": 100,
      "total_likes": 2500
    },
    {
      "platform": "mastodon",
      "count": 75,
      "total_likes": 750
    },
    {
      "platform": "threads",
      "count": 25,
      "total_likes": 250
    }
  ]
}
```

#### Example

```bash
curl "http://localhost:3000/api/v1/posts/stats" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

### 5. Get Specific Post

Retrieve a single stored post by its internal UUID.

**Endpoint:** `GET /api/v1/posts/:id`

**Authentication:** Required

#### URL Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | UUID | The internal UUID of the post |

#### Response 200 (OK)

```json
{
  "id": "uuid-1",
  "user_id": "uuid-user",
  "platform": "twitter",
  "post_id": "1234567890",
  "text": "Just shipped a new feature! 🚀",
  "author_id": "9876543210",
  "author_username": "johndoe",
  "author_name": "John Doe",
  "created_at": "2025-02-14T10:00:00.000Z",
  "metrics": {
    "likes": 42,
    "shares": 5,
    "replies": 3,
    "views": 1500
  },
  "metadata": {},
  "raw": {},
  "stored_at": "2025-02-14T10:30:00.000Z",
  "updated_at": "2025-02-14T10:30:00.000Z"
}
```

#### Error Responses

- `401 Unauthorized` - Invalid or expired JWT token
- `404 Not Found` - Post not found

#### Example

```bash
curl "http://localhost:3000/api/v1/posts/uuid-1" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

### 6. Update Post

Update an existing post's text, metrics, or metadata.

**Endpoint:** `PUT /api/v1/posts/:id`

**Authentication:** Required

#### URL Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | UUID | The internal UUID of the post |

#### Request Body

At least one field must be provided.

| Field | Type | Description |
|-------|------|-------------|
| `text` | string | Updated post text |
| `metrics` | object | Updated engagement metrics |
| `metrics.likes` | integer | Updated like count |
| `metrics.shares` | integer | Updated share count |
| `metrics.replies` | integer | Updated reply count |
| `metrics.views` | integer | Updated view count |
| `metadata` | object | Updated or additional metadata |

#### Response 200 (OK)

```json
{
  "id": "uuid-1",
  "user_id": "uuid-user",
  "platform": "twitter",
  "post_id": "1234567890",
  "text": "Updated post text with new metrics",
  "author_id": "9876543210",
  "author_username": "johndoe",
  "author_name": "John Doe",
  "created_at": "2025-02-14T10:00:00.000Z",
  "metrics": {
    "likes": 100,
    "shares": 15,
    "replies": 10,
    "views": 2000
  },
  "metadata": {},
  "raw": {},
  "stored_at": "2025-02-14T10:30:00.000Z",
  "updated_at": "2025-02-14T11:00:00.000Z"
}
```

#### Error Responses

- `400 Bad Request` - No update fields provided
- `401 Unauthorized` - Invalid or expired JWT token
- `404 Not Found` - Post not found

#### Example

```bash
curl -X PUT "http://localhost:3000/api/v1/posts/uuid-1" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
  "metrics": {
    "likes": 100,
    "shares": 15,
    "replies": 10,
    "views": 2000
  },
  "metadata": {
    "updated_at": "2025-02-14T11:00:00.000Z"
  }
}'
```

---

### 7. Delete Post

Permanently delete a stored post.

**Endpoint:** `DELETE /api/v1/posts/:id`

**Authentication:** Required

#### URL Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | UUID | The internal UUID of the post |

#### Response 200 (OK)

```json
{
  "message": "Post deleted successfully"
}
```

#### Error Responses

- `401 Unauthorized` - Invalid or expired JWT token
- `404 Not Found` - Post not found

#### Example

```bash
curl -X DELETE "http://localhost:3000/api/v1/posts/uuid-1" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Database Schema

### posts Table

Stores posts from all platforms with unified schema.

```sql
CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  platform VARCHAR(20) NOT NULL,
  post_id VARCHAR(255) NOT NULL,
  text TEXT NOT NULL,
  author_id VARCHAR(255) NOT NULL,
  author_username VARCHAR(255) NOT NULL,
  author_name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL,
  metrics JSONB DEFAULT '{}'::jsonb,
  metadata JSONB DEFAULT '{}'::jsonb,
  raw JSONB DEFAULT '{}'::jsonb,
  stored_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, platform, post_id)
);
```

**Indexes:**
- `idx_posts_user_id` on `user_id`
- `idx_posts_platform` on `platform`
- `idx_posts_created_at` on `created_at DESC`
- `idx_posts_user_platform` on `(user_id, platform)`

---

## Examples

### Complete Workflow: Store and Analyze

```bash
# 1. Store a single post
curl -X POST http://localhost:3000/api/v1/posts \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
  "platform": "twitter",
  "post_id": "1234567890",
  "text": "Just shipped a new feature! 🚀 #coding",
  "author_id": "9876543210",
  "author_username": "johndoe",
  "author_name": "John Doe",
  "created_at": "2025-02-14T10:00:00.000Z",
  "metrics": {
    "likes": 42,
    "shares": 5,
    "replies": 3
  }
}'

# 2. Bulk store multiple posts
curl -X POST http://localhost:3000/api/v1/posts/bulk \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d @posts_batch.json

# 3. Get statistics
curl "http://localhost:3000/api/v1/posts/stats" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# 4. Filter by platform
curl "http://localhost:3000/api/v1/posts?platform=twitter&limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# 5. Update metrics for a post
curl -X PUT "http://localhost:3000/api/v1/posts/POST_UUID" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
  "metrics": {
    "likes": 50,
    "shares": 8
  }
}'
```

### Multi-Platform Import

```bash
# Import posts from Twitter, Bluesky, and Mastodon
curl -X POST http://localhost:3000/api/v1/posts/bulk \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
  "posts": [
    {
      "platform": "twitter",
      "post_id": "1234567890",
      "text": "Tweet content here",
      "author_id": "twitter-author-id",
      "author_username": "twitteruser",
      "author_name": "Twitter User",
      "created_at": "2025-02-14T10:00:00.000Z"
    },
    {
      "platform": "bluesky",
      "post_id": "34567890123",
      "text": "Bluesky post content",
      "author_id": "did:plc:author",
      "author_username": "user.bsky.social",
      "author_name": "Bluesky User",
      "created_at": "2025-02-14T11:00:00.000Z"
    },
    {
      "platform": "mastodon",
      "post_id": "1114567890123456",
      "text": "Toot content here",
      "author_id": "mastodon-author-id",
      "author_username": "@user@mastodon.social",
      "author_name": "Mastodon User",
      "created_at": "2025-02-14T12:00:00.000Z"
    }
  ]
}'
```

### Date Range Filtering with Pagination

```bash
# Get all posts from January 2025, paginated
curl "http://localhost:3000/api/v1/posts?start_date=2025-01-01T00:00:00Z&end_date=2025-01-31T23:59:59Z&limit=50&offset=0" \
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
| 400 | Invalid platform | Platform not in supported list |
| 400 | Too many posts | Bulk request exceeds 100 posts |
| 401 | Unauthorized | Missing, invalid, or expired JWT token |
| 404 | Not Found | Post not found |
| 500 | Internal Server Error | Server error or database failure |

---

## Best Practices

### 1. Use Bulk Operations

When importing multiple posts, use the `/bulk` endpoint for better performance:

```bash
# Good: Single bulk request
curl -X POST /api/v1/posts/bulk -d '{"posts": [...100 posts]}'

# Avoid: 100 individual requests
for i in {1..100}; do
  curl -X POST /api/v1/posts -d "{...post $i...}"
done
```

### 2. Include Metrics When Available

Store engagement metrics when available to enable better analysis:

```json
{
  "platform": "twitter",
  "post_id": "123",
  "text": "...",
  "author_id": "...",
  "author_username": "...",
  "author_name": "...",
  "created_at": "2025-02-14T10:00:00.000Z",
  "metrics": {
    "likes": 42,
    "shares": 5,
    "replies": 3,
    "views": 1500
  }
}
```

### 3. Use Platform-Specific Metadata

Store platform-specific data in the `metadata` field:

```json
{
  "platform": "twitter",
  "post_id": "123",
  "text": "...",
  "author_id": "...",
  "author_username": "...",
  "author_name": "...",
  "created_at": "2025-02-14T10:00:00.000Z",
  "metadata": {
    "hashtags": ["coding", "startup"],
    "mentions": ["otheruser"],
    "urls": ["https://example.com"],
    "is_reply": false,
    "is_retweet": false,
    "language": "en"
  }
}
```

### 4. Paginate Large Result Sets

When listing posts, use pagination to avoid timeouts and large responses:

```bash
# First page
curl "/api/v1/posts?limit=50&offset=0"

# Second page
curl "/api/v1/posts?limit=50&offset=50"
```

---

## See Also

- [Threads API](./THREADS_API.md) - For Threads-specific integration
- [Authentication API](./AUTH_API_REFERENCE.md) - For obtaining JWT tokens
- [PCP Core Documentation](../packages/core/README.md) - For personality analysis
