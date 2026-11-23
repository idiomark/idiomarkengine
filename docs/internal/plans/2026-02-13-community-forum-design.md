# PCP Community Forum - Design Document

**Status:** Approved
**Date:** 2026-02-13
**Version:** 1.0.0
**Authors:** PCP Protocol Contributors

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Vision & Differentiation](#vision--differentiation)
3. [Architecture](#architecture)
4. [Data Model](#data-model)
5. [Real-Time System](#real-time-system)
6. [PCP-Based Auto-Mod](#pcp-based-auto-mod)
7. [User Experience](#user-experience)
8. [System Integration](#system-integration)
9. [Future-Proofing & Compatibility](#future-proofing--compatibility)
10. [Implementation Phases](#implementation-phases)
11. [Open Questions](#open-questions)

---

## Executive Summary

**PCP Community Forum** is a custom-built community platform where PCP ID authentication serves as both access control and rich profile system. Unlike traditional forums (email/password), every user arrives with a validated personality profile that shapes their experience.

**Key Decisions:**
- ✅ **Real-time from day 1** - Live typing indicators, instant updates
- ❌ **No anonymous posting** - PCP ID required to participate (quality filter)
- 🤖 **PCP-based auto-mod** - Trust scores from personality data, human oversight

**Audience Split:** Two experiences, one platform
| Experience | Purpose | Vibe |
|-----------|---------|------|
| **Developer Hub** | Technical discussions, bug reports, adapter requests | Stack Overflow meets Hacker News |
| **Consumer Lounge** | Share results, ask questions, show off personalities | Reddit meets Discord |

---

## Vision & Differentiation

### The Problem with Traditional Forums

| Issue | Traditional Forum | PCP Forum |
|-------|------------------|-----------|
| **Cold start problem** | Empty bio, no context | Rich personality profile from day 1 |
| **Identity is cheap** | Email/password = spam/bots | PCP ID = validated digital identity |
| **No reputation portability** | Karma locked to one platform | Reputation follows PCP ID across tools |
| **Generic experience** | Same UI for everyone | UI adapted to personality traits |

### The "Zuckerberg Play" - Reddit Mechanics + PCP Identity

```
Reddit's voting/karma mechanics (proven engagement)
+
PCP ID authentication (quality filter, rich profiles)
+
Unified reputation (forum + bounties + Hall of Fame)
=
Community platform where "who you are" matters more than "how many times you've posted"
```

---

## Architecture

### Technology Stack

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         PCP Community Platform                         │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐     │
│  │   Frontend      │  │   Backend        │  │   Database       │     │
│  │   Next.js 15    │  │   Hono + Drizzle │  │   Postgres +     │     │
│  │   + Socket.io   │  │   + WebSocket   │  │   Supabase Realtime │   │
│  │                 │  │                 │  │                 │     │
│  │  • React 19     │  │  • REST API     │  │  • Threads      │     │
│  │  • Framer Motion│  │  • WS Gateway   │  │  • Posts        │     │
│  │  • Tailwind     │  │  • PCP Auth     │  │  • Users        │     │
│  │  • shadcn/ui    │  │  • Auto-mod     │  │  • PCP files    │     │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘     │
│          │                    │                    │                  │
│          └────────────────────┼────────────────────┘                  │
│                             │                                       │
│                    ┌──────────▼──────────┐                            │
│                    │    @idiomark/core        │                            │
│                    │    (reuse existing)  │                            │
│                    └─────────────────────┘                            │
└─────────────────────────────────────────────────────────────────────────┘
```

**Why this stack:**
- **Next.js**: Already used in web app, SSR for SEO, great DX
- **Hono**: Fast, typed, works with existing TypeScript stack
- **Postgres + JSONB**: Native support for PCP files as structured data
- **Socket.io**: Mature real-time with fallbacks for mobile

---

## Data Model

### Core Tables

```sql
-- Users (one per PCP ID)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pcp_id TEXT UNIQUE NOT NULL,              -- "pcp_xyz123"
  pcp_file JSONB NOT NULL,                  -- Full validated PCP profile
  pcp_version TEXT NOT NULL,                -- "1.0.0" or "2.0.0-beta"
  pcp_schema_hash TEXT,                     -- Git hash of schema used
  pcp_migrated_from TEXT[],                -- ["1.0.0"] if upgraded
  pcp_raw JSONB,                          -- Raw file for re-processing

  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_active TIMESTAMPTZ DEFAULT NOW(),

  -- Reputation (unified across forum, bounties, Hall of Fame)
  karma INTEGER DEFAULT 0,
  bounty_earnings INTEGER DEFAULT 0,
  hall_of_fame_rank INTEGER,

  -- Auto-mod flags
  trust_score DECIMAL(3,2) DEFAULT 0.5,  -- Calculated from PCP traits
  moderation_flags TEXT[] DEFAULT '{}',    -- [], ['limited'], ['watched']

  INDEX idx_users_pcp_id (pcp_id),
  INDEX idx_users_trust_score (trust_score)
);

-- Threads
CREATE TABLE threads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID NOT NULL REFERENCES users(id),
  category_id UUID NOT NULL REFERENCES categories(id),

  title TEXT NOT NULL,
  content TEXT NOT NULL,
  tags TEXT[],

  -- Audience filtering
  audience TEXT NOT NULL CHECK (audience IN ('developer', 'consumer', 'both')),

  -- Reddit-style metrics
  upvotes INTEGER DEFAULT 0,
  view_count INTEGER DEFAULT 0,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  INDEX idx_threads_category (category_id),
  INDEX idx_threads_audience (audience),
  INDEX idx_threads_updated (updated_at DESC)
);

-- Posts (replies)
CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id UUID NOT NULL REFERENCES threads(id),
  author_id UUID NOT NULL REFERENCES users(id),
  parent_id UUID REFERENCES posts(id),     -- For threaded replies

  content TEXT NOT NULL,
  upvotes INTEGER DEFAULT 0,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  edited_at TIMESTAMPTZ,

  INDEX idx_posts_thread (thread_id),
  INDEX idx_posts_parent (parent_id)
);

-- Categories (organized by audience)
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  audience TEXT NOT NULL CHECK (audience IN ('developer', 'consumer', 'both')),
  color TEXT,
  icon TEXT,
  parent_id UUID REFERENCES categories(id),

  -- Moderation rules (PCP-based)
  min_trust_score DECIMAL(3,2) DEFAULT 0.0,

  INDEX idx_categories_audience (audience)
);

-- Achievements (unified system)
CREATE TABLE achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  type TEXT NOT NULL CHECK (type IN ('forum', 'bounty', 'hall_of_fame')),
  badge_id TEXT NOT NULL,                  -- 'first_post', 'bounty_hunter', etc.
  earned_at TIMESTAMPTZ DEFAULT NOW(),

  INDEX idx_achievements_user (user_id),
  INDEX idx_achievements_type (type)
);
```

### Search Index (Full-text)

```sql
-- Separate search index for performance and flexibility
CREATE TABLE threads_search_idx (
  thread_id UUID PRIMARY KEY REFERENCES threads(id),
  document TSVECTOR GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(content, '')), 'B')
  ) STORED,

  audience TEXT NOT NULL,
  category_id UUID NOT NULL,

  -- Boost by upvotes + recency
  ranking_score FLOAT GENERATED ALWAYS AS (
    upvotes * 0.7 +
    view_count * 0.2 -
    EXTRACT(EPOCH FROM (NOW() - created_at)) * 0.1
  ) STORED
);

CREATE INDEX threads_search_gin_idx ON threads_search_idx USING gin(document);
CREATE INDEX threads_search_ranking_idx ON threads_search_idx (ranking_score DESC, audience);
```

---

## Real-Time System

### WebSocket Events (Socket.io)

| Event | Direction | Payload |
|-------|-----------|---------|
| `thread:subscribe` | Client → Server | `{ threadId: uuid }` |
| `thread:unsubscribe` | Client → Server | `{ threadId: uuid }` |
| `thread:new_reply` | Server → Client | `{ postId, author, content, pcpSummary }` |
| `thread:user_viewing` | Server → Client | `{ count, viewers: [{username, avatar}] }` |
| `thread:typing_start` | Server → Client | `{ userId, username }` |
| `thread:typing_stop` | Server → Client | `{ userId, username }` |
| `vote:cast` | Client → Server | `{ targetId, type ('thread'|'post'), value: 1 }` |
| `vote:update` | Server → Client | `{ targetId, newCount }` |

### Presence System

```typescript
// When user opens a thread
socket.on('thread:subscribe', async ({ threadId }) => {
  socket.join(`thread:${threadId}`)

  // Announce presence
  socket.to(`thread:${threadId}`).emit('thread:user_joined', {
    userId: currentUser.id,
    username: currentUser.pcp_file.metadata.entity.name || currentUser.pcp_id,
    pcpSummary: getPcpSummary(currentUser.pcp_file)
    // "Senior Dev • TypeScript • Iterative problem-solver"
  })

  // Send current viewer list
  const viewers = await getViewersInThread(threadId)
  socket.emit('thread:presence', { count: viewers.length, viewers })
})

// Typing indicators (debounced)
socket.on('thread:typing', async ({ threadId }) => {
  socket.to(`thread:${threadId}`).emit('thread:typing_start', {
    userId: currentUser.id,
    username: currentUser.pcp_file.metadata.entity.name || currentUser.pcp_id
  })

  // Auto-stop after 3 seconds of no events
  debounce(() => {
    socket.to(`thread:${threadId}`).emit('thread:typing_stop', {
      userId: currentUser.id
    })
  }, 3000)
})
```

### Fallback Strategy

For clients without WebSocket:
1. Server-Sent Events (SSE) for one-way updates
2. Polling fallback (5s interval)
3. Graceful degradation warnings in UI

---

## PCP-Based Auto-Mod

### Trust Score Calculation

```typescript
function calculateTrustScore(pcpFile: PCPFile): number {
  let score = 0.5 // Base score

  // Boost for GitHub/Twitter extraction (real online presence)
  const sources = pcpFile.metadata.entity.sources || []
  if (sources.includes('github')) score += 0.1
  if (sources.includes('twitter')) score += 0.05

  // Boost for larger sample sizes (more data = more reliable)
  const sampleSize = pcpFile.metadata.extraction?.sample_size || 0
  if (sampleSize > 1000) score += 0.1
  if (sampleSize > 5000) score += 0.15

  // Boost for account age
  const accountAge = Date.now() - new Date(pcpFile.metadata.created).getTime()
  if (accountAge > 30 * 24 * 60 * 60 * 1000) score += 0.05 // 30 days

  // V2 traits: Higher conscientiousness = more reliable
  if (pcpFile.personality_v2?.big_five?.conscientiousness) {
    score += pcpFile.personality_v2.big_five.conscientiousness * 0.1
  }

  return Math.min(Math.max(score, 0), 1)
}
```

### Trust Tier Actions

| Trust Score | Restrictions | Rationale |
|------------|-------------|-----------|
| 0.0 - 0.3 | Read-only, must verify additional identity sources | Unverified accounts |
| 0.3 - 0.5 | Rate-limited (1 post/5min), posts go to mod queue | Prove quality first |
| 0.5 - 0.7 | Full posting, new threads flagged for review | Probationary period |
| 0.7 - 1.0 | Full access, trusted user, can bypass some filters | Established community member |

### Content Flagging

```typescript
async function flagContent(content: string, authorPCP: PCPFile): Promise<{
  flagged: boolean
  reason?: string
  autoAction?: 'hide' | 'queue' | 'allow'
}> {
  // Check against author's stated values (V2)
  if (authorPCP.personality_v2?.values) {
    const contradiction = await detectValueContradiction(
      content,
      authorPCP.personality_v2.values
    )
    if (contradiction.severity > 0.8) {
      return { flagged: true, reason: 'Value mismatch', autoAction: 'queue' }
    }
  }

  // Toxicity detection
  const toxicity = await checkToxicity(content)
  if (toxicity > 0.7) {
    return { flagged: true, reason: 'High toxicity', autoAction: 'hide' }
  }

  // Spam detection
  const spam = await detectSpam(content)
  if (spam > 0.8) {
    return { flagged: true, reason: 'Spam', autoAction: 'hide' }
  }

  return { flagged: false, autoAction: 'allow' }
}
```

### Rate Limiting by Trust Tier

```typescript
interface RateLimitTier {
  trust_score_range: [number, number]
  limits: {
    posts_per_minute: number
    posts_per_day: number
    votes_per_minute: number
    threads_per_day: number
  }
}

const RATE_LIMIT_TIERS: RateLimitTier[] = [
  {
    trust_score_range: [0.0, 0.3],
    limits: { posts_per_minute: 0, posts_per_day: 0, votes_per_minute: 1, threads_per_day: 0 }
  },
  {
    trust_score_range: [0.3, 0.5],
    limits: { posts_per_minute: 0.2, posts_per_day: 3, votes_per_minute: 2, threads_per_day: 1 }
  },
  {
    trust_score_range: [0.5, 0.7],
    limits: { posts_per_minute: 1, posts_per_day: 20, votes_per_minute: 5, threads_per_day: 3 }
  },
  {
    trust_score_range: [0.7, 1.0],
    limits: { posts_per_minute: 2, posts_per_day: 50, votes_per_minute: 10, threads_per_day: 10 }
  }
]
```

---

## User Experience

### Join Flow

```
┌─────────────────────────────────────────────────────────┐
│  Welcome to PCP Community                               │
│  ───────────────────────────────────────────────────    │
│                                                       │
│  Join developers and enthusiasts building the future    │
│  of AI personality.                                    │
│                                                       │
│  ┌─────────────────────────────────────────────────┐   │
│  │  Enter your PCP ID or paste your PCP file:      │   │
│  │  ┌─────────────────────────────────────────────┐ │   │
│  │  │ [pcp_xyz123 or paste PCP JSON]              │ │   │
│  │  └─────────────────────────────────────────────┘ │   │
│  │                                                  │   │
│  │  [ Verify & Create Account ]  [ I need a PCP ]  │   │
│  └─────────────────────────────────────────────────┘   │
│                                                       │
│  Already have an account? [Sign in]                    │
└─────────────────────────────────────────────────────────┘
```

### Developer Hub (Thread List)

```
┌─────────────────────────────────────────────────────────────────────┐
│  PCP Community               [Developer Hub ▼]    [New Post]        │
├─────────────────────────────────────────────────────────────────────┤
│                                                                    │
│  [Adapters] [Bugs] [Features] [Show & Tell]                        │
│                                                                    │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │ Adapter: Reddit extraction timing out after 500 posts       │   │
│  │ [reddit] • @alice_dev • 2 hours ago                         │   │
│  │ [v] 23 upvotes • 5 replies • 142 views • 3 viewing         │   │
│  └──────────────────────────────────────────────────────────────┘   │
│                                                                    │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │ Feature Request: Add LinkedIn adapter                        │   │
│  │ [feature-request] • @bob_contributor • 5h ago               │   │
│  │ [v] 47 upvotes • 12 replies • 312 views                    │   │
│  └──────────────────────────────────────────────────────────────┘   │
│                                                                    │
└─────────────────────────────────────────────────────────────────────┘
```

### Reply View (Real-Time)

```
┌─────────────────────────────────────────────────────────────────────┐
│  Adapter: Reddit extraction timing out after 500 posts                 │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  alice_dev is typing...                                              │
│                                                                      │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │ @alice_dev  • Senior Dev • TS • Iterative      [v] 12          │ │
│  │                                                            [▲] │ │
│  │ This might be a rate limit issue. Have you tried adding        │ │
│  │ delays between batches? Here's what worked for me...           │ │
│  │                                                            [↓] │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                      │
│  [Reply with markdown...]                                            │
│                                                                      │
│  Also viewing: @maintainer_bot, @curious_cat                         │
└─────────────────────────────────────────────────────────────────────┘
```

---

## System Integration

### Unified Profile System

```typescript
interface UserProfile {
  user: User
  forumStats: {
    totalPosts: number
    totalUpvotes: number
    topCategories: string[]
  }
  bountyStats: {
    completed: number
    earnings: number
    inProgress: number
  }
  hallOfFame: {
    rank: number | null
    badges: Achievement[]
  }
  personality: PCPSummary // "@alice • Senior Dev • TypeScript"
}
```

**Shared badges flow both ways:**
- Complete bounty → Get forum badge automatically
- Reach karma threshold → Unlock bounty privileges
- Hall of Fame ranking → Forum flair display

---

## Future-Proofing & Compatibility

### PCP Version Compatibility

```sql
-- Version tracking in users table
pcp_version TEXT NOT NULL,              -- "1.0.0", "2.0.0-beta", "1.1.0"
pcp_schema_hash TEXT,                  -- Git hash of validation schema
pcp_migrated_from TEXT[],              -- Track version history
pcp_raw JSONB,                        -- Store raw file for re-processing
pcp_processed JSONB,                  -- Current processed version
```

### Migration System

```typescript
interface PCPMigration {
  from: string          // "1.0.0"
  to: string            // "2.0.0-beta"
  migrate: (pcp: PCPFile) => Promise<PCPFile>
  description: string   // Human-readable explanation
}

// Available migrations
const PCP_MIGRATIONS: PCPMigration[] = [
  {
    from: "1.0.0",
    to: "2.0.0-beta",
    description: "Adds Big Five traits and linguistic markers",
    migrate: async (pcp) => { /* migration logic */ }
  }
]

// Prompt user on login if migration available
async function checkPendingMigrations(user: User): Promise<PCPMigration[]> {
  return PCP_MIGRATIONS.filter(m => m.from === user.pcp_version)
}
```

### Backward Compatibility Policies

**For PCP Files:**
| Policy | Rule |
|--------|------|
| **Unknown fields** | Store in `pcp_raw`, preserve in `pcp_processed` |
| **Removed fields** | Keep for 90 days, warn user to re-extract |
| **Schema changes** | Never auto-migrate without user consent |
| **Breaking changes** | Bump major version, support both for 6 months |

**For Forum API:**
| Policy | Rule |
|--------|------|
| **Additions** | Always additive, never remove endpoints |
| **Deprecations** | 6-month notice period, document alternative |
| **Breaking changes** | Versioned URLs (`/api/v1/` → `/api/v2/`) |

**For Database Schema:**
| Policy | Rule |
|--------|------|
| **Columns** | Additive only, never drop |
| **Indexes** | Additive, drop only after 6 months |
| **Migrations** | Versioned, reversible when possible |

### PCP Update Flow

```
┌─────────────────────────────────────────────────────────┐
│  Your PCP Profile                                      │
│  ───────────────────────────────────────────────────    │
│                                                       │
│  Last updated: 2 months ago                            │
│  Version: 1.0.0                                      │
│                                                       │
│  Your personality may have changed since then.           │
│                                                       │
│  [ Extract Fresh Profile ]  [ Keep Current ]            │
└─────────────────────────────────────────────────────────┘
```

### Public API for Third-Party Tools

```typescript
// RESTful API following PCP patterns
interface PCPForumAPI {
  // Threads
  GET    /api/v1/threads?audience=developer&sort=top
  GET    /api/v1/threads/:id
  POST   /api/v1/threads (auth: PCP ID)

  // Posts
  GET    /api/v1/threads/:threadId/posts
  POST   /api/v1/threads/:threadId/posts (auth: PCP ID)

  // Users (PCP-based)
  GET    /api/v1/users/:pcpId
  GET    /api/v1/users/:pcpId/pcp (returns PCP file)

  // Real-time (WebSocket upgrade)
  WS     /api/v1/realtime

  // Search
  GET    /api/v1/search?q=adapter+timeout&audience=developer

  // Export (GDPR)
  GET    /api/v1/users/:pcpId/export (auth: PCP ID)
}
```

### Search Architecture

```typescript
interface SearchQuery {
  q: string                      // Full-text search
  audience?: 'developer' | 'consumer' | 'both'
  categories?: string[]
  sort?: 'relevance' | 'recent' | 'top'
  time_range?: 'day' | 'week' | 'month' | 'year' | 'all'
}

interface SearchResult {
  thread: ThreadSummary
  relevance: number
  snippet: string                 // AI-generated summary
  author_pcp_summary: string      // "@alice • Senior Dev • TS"
}
```

### Data Export (GDPR Compliance)

```typescript
interface UserDataExport {
  user: {
    id: string
    pcp_id: string
    created_at: string
    last_active: string
  }
  pcp_file: any                 // Full PCP JSON
  forum_activity: {
    threads: Thread[]
    posts: Post[]
    votes: Vote[]
  }
  bounty_data: {
    completed: Bounty[]
    earnings: number
    in_progress: Bounty[]
  }
  achievements: Achievement[]
  exported_at: string
}

// Returns ZIP with JSON + media attachments
```

### Mobile-Ready Design

**API architecture supports future native apps:**
- WebSocket works over native WS libraries
- All UI components portable to React Native
- Future: `packages/mobile-apps/` (iOS/Android)

---

## Implementation Phases

### Phase 1: Foundation (Weeks 1-4)

**Deliverables:**
- Next.js + Hono + Postgres scaffold
- PCP ID auth (fetch, validate, create account)
- Basic posting (markdown, preview, submit)
- Threaded comments (Reddit-style)
- WebSocket infrastructure

**Success criteria:**
- Users can join with PCP ID
- Posts appear in real-time
- PCP files validate against schema

### Phase 2: Dual Experience (Weeks 5-8)

**Deliverables:**
- Developer Hub categories
- Consumer Lounge categories
- Voting system with karma
- User profiles with PCP data display
- Search (basic full-text)

**Success criteria:**
- Devs and consumers see different categories
- Voting works and updates in real-time
- Search returns relevant threads

### Phase 3: Integration (Weeks 9-12)

**Deliverables:**
- Connect to bounties system
- Connect to Hall of Fame
- Unified profile view
- Achievement badges
- Auto-mod with trust scores

**Success criteria:**
- One profile shows forum + bounties + Hall of Fame
- Auto-mod flags problematic content
- Trust scores calculated from PCP traits

### Phase 4: Polish & Launch (Weeks 13-16)

**Deliverables:**
- Mobile responsive design
- Advanced search with ranking
- Data export (GDPR)
- Rate limiting by trust tier
- Public API documentation

**Success criteria:**
- Mobile UX is "awesome"
- Search is fast and relevant
- GDPR export works
- API is documented and versioned

---

## Open Questions

### Questions Requiring Research

1. **Moderation queue UI** - How do human mods review flagged content efficiently?
2. **PCP trait weighting** - Which personality traits most strongly correlate with good community behavior?
3. **Search ranking algorithm** - How do we balance recency vs upvotes vs karma?

### Questions Requiring Validation

1. **Category structure** - Are Developer Hub / Consumer Lounge sufficient, or do we need subcategories?
2. **Achievement types** - What badges motivate your specific community?
3. **Mobile app demand** - Is mobile web sufficient, or is native iOS/Android needed?

---

## Appendix A: PCP Summary Display

```typescript
function getPcpSummary(pcp: PCPFile): string {
  const name = pcp.metadata.entity.name || pcp.pcp_id.slice(0, 8)

  // Dev-focused summary
  const languages = pcp.personality.domains
    ?.filter(d => d.type === 'programming_language')
    .slice(0, 2)
    .map(d => d.name)
    .join(' • ') || ''

  // Cognitive style (V2)
  const cognitive = pcp.personality_v2?.cognitive_patterns
    ?.problem_solving?.[0] || ''

  return `${cognitive} • ${languages}`.replace(' • ', ' • ')
  // "Iterative • TypeScript • Go"
}
```

---

## Appendix B: Design Decisions Log

| Decision | Evidence | Rationale |
|----------|----------|----------|
| **Custom build, not fork** | PCP ID auth in core, not bolted on | Full control over identity system |
| **Real-time from day 1** | "Awesome" requires live feel | Competitive with Discord/Slack |
| **No anonymous posting** | Quality filter via PCP ID | Prevents spam, ensures rich profiles |
| **Unified reputation** | Forum + bounties + Hall of Fame | Incentivizes cross-system participation |
| **Auto-mod + human** | PCP trust scores + oversight | Scale moderation without losing nuance |

---

**Next Steps:**
1. ✅ Design approved
2. ✅ Invoke writing-plans skill for implementation plan
3. ⏳ Begin Phase 1 implementation
