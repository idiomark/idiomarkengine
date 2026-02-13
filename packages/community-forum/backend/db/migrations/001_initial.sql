-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pcp_id TEXT UNIQUE NOT NULL,
  pcp_file JSONB NOT NULL,
  pcp_version TEXT NOT NULL,
  pcp_schema_hash TEXT,
  pcp_migrated_from TEXT[],
  pcp_raw JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  last_active TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  karma INTEGER DEFAULT 0 NOT NULL,
  bounty_earnings INTEGER DEFAULT 0 NOT NULL,
  hall_of_fame_rank INTEGER,
  trust_score DECIMAL(3,2) DEFAULT 0.5 NOT NULL,
  moderation_flags TEXT[] DEFAULT '{}'
);

CREATE INDEX idx_users_pcp_id ON users(pcp_id);
CREATE INDEX idx_users_trust_score ON users(trust_score);

-- Categories table
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  audience TEXT NOT NULL CHECK (audience IN ('developer', 'consumer', 'both')),
  color TEXT,
  icon TEXT,
  parent_id UUID REFERENCES categories(id),
  min_trust_score DECIMAL(3,2) DEFAULT 0.0 NOT NULL
);

CREATE INDEX idx_categories_audience ON categories(audience);

-- Threads table
CREATE TABLE threads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID NOT NULL REFERENCES users(id),
  category_id UUID NOT NULL REFERENCES categories(id),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  tags TEXT[],
  audience TEXT NOT NULL CHECK (audience IN ('developer', 'consumer', 'both')),
  upvotes INTEGER DEFAULT 0 NOT NULL,
  view_count INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_threads_category ON threads(category_id);
CREATE INDEX idx_threads_audience ON threads(audience);
CREATE INDEX idx_threads_updated ON threads(updated_at DESC);

-- Posts table
CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id UUID NOT NULL REFERENCES threads(id),
  author_id UUID NOT NULL REFERENCES users(id),
  parent_id UUID REFERENCES posts(id),
  content TEXT NOT NULL,
  upvotes INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  edited_at TIMESTAMPTZ
);

CREATE INDEX idx_posts_thread ON posts(thread_id);
CREATE INDEX idx_posts_parent ON posts(parent_id);

-- Achievements table
CREATE TABLE achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  type TEXT NOT NULL CHECK (type IN ('forum', 'bounty', 'hall_of_fame')),
  badge_id TEXT NOT NULL,
  earned_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_achievements_user ON achievements(user_id);
CREATE INDEX idx_achievements_type ON achievements(type);
