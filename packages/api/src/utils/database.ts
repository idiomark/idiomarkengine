/**
 * Database utility functions
 */

import { v4 as uuidv4 } from 'uuid';

export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
}

/**
 * Initialize database tables
 */
export const initDatabase = async (pg: any) => {
  const client = await pg.connect();
  try {
    // Create users table with unified auth support
    // Supports: email/password, OAuth (GitHub, etc.), or both
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        last_active_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

        -- Auth methods (at least one required)
        email VARCHAR(255) UNIQUE,
        password_hash VARCHAR(255),
        oauth_provider VARCHAR(50),
        oauth_id VARCHAR(255),

        -- Profile
        display_name VARCHAR(255),
        avatar_url TEXT,

        -- Reputation (unified across ecosystem)
        karma INTEGER DEFAULT 0,
        trust_score DECIMAL(3,2) DEFAULT 0.50,
        bounty_earnings INTEGER DEFAULT 0,
        hall_of_fame_rank INTEGER,

        -- GDPR/Consent
        gdpr_consent_at TIMESTAMP WITH TIME ZONE,
        marketing_consent_at TIMESTAMP WITH TIME ZONE,

        CONSTRAINT has_auth_method CHECK (
          (email IS NOT NULL AND password_hash IS NOT NULL) OR
          (oauth_provider IS NOT NULL AND oauth_id IS NOT NULL)
        )
      )
    `);

    // Add new columns to existing users table if they don't exist
    await client.query(`DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'display_name') THEN
          ALTER TABLE users ADD COLUMN display_name VARCHAR(255);
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'avatar_url') THEN
          ALTER TABLE users ADD COLUMN avatar_url TEXT;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'last_active_at') THEN
          ALTER TABLE users ADD COLUMN last_active_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'karma') THEN
          ALTER TABLE users ADD COLUMN karma INTEGER DEFAULT 0;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'trust_score') THEN
          ALTER TABLE users ADD COLUMN trust_score DECIMAL(3,2) DEFAULT 0.50;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'bounty_earnings') THEN
          ALTER TABLE users ADD COLUMN bounty_earnings INTEGER DEFAULT 0;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'hall_of_fame_rank') THEN
          ALTER TABLE users ADD COLUMN hall_of_fame_rank INTEGER;
        END IF;
      END $$;
    `);

    // Fix refresh_tokens token_hash column if it's too small (VARCHAR(64) -> TEXT)
    await client.query(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name = 'refresh_tokens'
          AND column_name = 'token_hash'
          AND data_type = 'character varying'
          AND character_maximum_length = 64
        ) THEN
          ALTER TABLE refresh_tokens ALTER COLUMN token_hash TYPE TEXT;
        END IF;
      END $$;
    `);

    // Create profiles table
    await client.query(`
      CREATE TABLE IF NOT EXISTS profiles (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        pcp_version VARCHAR(20) NOT NULL,
        personality_data TEXT NOT NULL,
        cloud_id UUID UNIQUE DEFAULT gen_random_uuid(),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        is_public BOOLEAN DEFAULT FALSE,
        share_token VARCHAR(64) UNIQUE,
        share_expires_at TIMESTAMP WITH TIME ZONE
      )
    `);

    // Create indexes separately for better compatibility
    await client.query(`CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON profiles(user_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_profiles_cloud_id ON profiles(cloud_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_profiles_share_token ON profiles(share_token)`);

    // Add public_key column to profiles table for self-sovereign identity
    await client.query(`DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'public_key') THEN
          ALTER TABLE profiles ADD COLUMN public_key TEXT UNIQUE;
        END IF;
      END $$;
    `);

    // Create unique index for public_key lookups (partial - only non-null values)
    await client.query(`CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_public_key ON profiles(public_key) WHERE public_key IS NOT NULL`);

    // Create refresh_tokens table
    await client.query(`
      CREATE TABLE IF NOT EXISTS refresh_tokens (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token_hash TEXT NOT NULL UNIQUE,
        expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `);

    // Create indexes for refresh_tokens
    await client.query(`CREATE INDEX IF NOT EXISTS idx_refresh_tokens_token_hash ON refresh_tokens(token_hash)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id ON refresh_tokens(user_id)`);

    // Create user_encryption_keys table
    await client.query(`
      CREATE TABLE IF NOT EXISTS user_encryption_keys (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        key TEXT NOT NULL,
        algorithm VARCHAR(50) NOT NULL DEFAULT 'aes-256-gcm',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        UNIQUE(user_id)
      )
    `);

    // Create index for user_encryption_keys
    await client.query(`CREATE INDEX IF NOT EXISTS idx_user_encryption_keys_user_id ON user_encryption_keys(user_id)`);

    // Create threads_connections table
    await client.query(`
      CREATE TABLE IF NOT EXISTS threads_connections (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        access_token TEXT NOT NULL,
        threads_user_id VARCHAR(255),
        threads_username VARCHAR(255),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        UNIQUE(user_id)
      )
    `);

    // Create indexes for threads_connections
    await client.query(`CREATE INDEX IF NOT EXISTS idx_threads_connections_user_id ON threads_connections(user_id)`);

    // Create threads table
    await client.query(`
      CREATE TABLE IF NOT EXISTS threads (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        thread_id VARCHAR(255) NOT NULL,
        text TEXT NOT NULL,
        media_type VARCHAR(20) NOT NULL,
        media_url TEXT,
        permalink TEXT NOT NULL,
        timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
        metrics JSONB DEFAULT '{"likes": 0, "comments": 0, "quotes": 0}'::jsonb,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        UNIQUE(user_id, thread_id)
      )
    `);

    // Create indexes for threads
    await client.query(`CREATE INDEX IF NOT EXISTS idx_threads_user_id ON threads(user_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_threads_timestamp ON threads(timestamp DESC)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_threads_thread_id ON threads(thread_id)`);

    // Create posts table
    await client.query(`
      CREATE TABLE IF NOT EXISTS posts (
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
      )
    `);

    // Create indexes for posts
    await client.query(`CREATE INDEX IF NOT EXISTS idx_posts_user_id ON posts(user_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_posts_platform ON posts(platform)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at DESC)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_posts_user_platform ON posts(user_id, platform)`);

    // Create robot_profiles table
    await client.query(`
      CREATE TABLE IF NOT EXISTS robot_profiles (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        manufacturer VARCHAR(255) NOT NULL,
        model VARCHAR(255) NOT NULL,
        robot_persona JSONB NOT NULL,
        capabilities JSONB DEFAULT '[]'::jsonb,
        performance_metrics JSONB,
        cloud_id UUID UNIQUE DEFAULT gen_random_uuid(),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        is_public BOOLEAN DEFAULT TRUE
      )
    `);

    // Create indexes for robot_profiles
    await client.query(`CREATE INDEX IF NOT EXISTS idx_robot_profiles_user_id ON robot_profiles(user_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_robot_profiles_manufacturer ON robot_profiles(manufacturer)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_robot_profiles_model ON robot_profiles(model)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_robot_profiles_cloud_id ON robot_profiles(cloud_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_robot_profiles_is_public ON robot_profiles(is_public)`);
    // GIN index for JSONB queries on capabilities
    await client.query(`CREATE INDEX IF NOT EXISTS idx_robot_profiles_capabilities ON robot_profiles USING GIN(capabilities)`);
    // GIN index for JSONB queries on robot_persona constraints
    await client.query(`CREATE INDEX IF NOT EXISTS idx_robot_persona_constraints ON robot_profiles USING GIN((robot_persona->'constraints'))`);

    // Create activity_events table for unified tracking
    await client.query(`
      CREATE TABLE IF NOT EXISTS activity_events (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        event_type VARCHAR(100) NOT NULL,
        service VARCHAR(50),
        title VARCHAR(255),
        description TEXT,
        points INTEGER DEFAULT 0,
        metadata JSONB DEFAULT '{}',
        ip_address VARCHAR(45),
        user_agent TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `);

    // Add Hall of Fame columns to activity_events if they don't exist
    await client.query(`DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'activity_events' AND column_name = 'title') THEN
          ALTER TABLE activity_events ADD COLUMN title VARCHAR(255);
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'activity_events' AND column_name = 'description') THEN
          ALTER TABLE activity_events ADD COLUMN description TEXT;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'activity_events' AND column_name = 'points') THEN
          ALTER TABLE activity_events ADD COLUMN points INTEGER DEFAULT 0;
        END IF;
      END $$;
    `);

    // Create indexes for activity_events
    await client.query(`CREATE INDEX IF NOT EXISTS idx_activity_events_user_id ON activity_events(user_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_activity_events_event_type ON activity_events(event_type)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_activity_events_created_at ON activity_events(created_at DESC)`);

    // Create service_connections table for cross-service auth
    await client.query(`
      CREATE TABLE IF NOT EXISTS service_connections (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        service VARCHAR(30) NOT NULL,
        connected_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        metadata JSONB DEFAULT '{}',
        UNIQUE(user_id, service)
      )
    `);

    // Create index for service_connections
    await client.query(`CREATE INDEX IF NOT EXISTS idx_service_connections_user_id ON service_connections(user_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_service_connections_service ON service_connections(service)`);

    // Create service_tokens table for service-to-service authentication
    // This allows tracking and revoking service tokens if needed
    await client.query(`
      CREATE TABLE IF NOT EXISTS service_tokens (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        service_id VARCHAR(50) NOT NULL,
        token_hash TEXT NOT NULL UNIQUE,
        issued_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
        revoked_at TIMESTAMP WITH TIME ZONE,
        issued_by VARCHAR(50),
        metadata JSONB DEFAULT '{}'
      )
    `);

    // Create indexes for service_tokens
    await client.query(`CREATE INDEX IF NOT EXISTS idx_service_tokens_service_id ON service_tokens(service_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_service_tokens_token_hash ON service_tokens(token_hash)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_service_tokens_expires_at ON service_tokens(expires_at)`);

    // ============================================
    // Crystal Protocol Tables
    // ============================================

    // Crystal wallet balances
    await client.query(`
      CREATE TABLE IF NOT EXISTS crystal_wallets (
        user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        sparkle_balance BIGINT DEFAULT 0,
        crystal_balance BIGINT DEFAULT 0,
        prism_balance BIGINT DEFAULT 0,
        orb_balance BIGINT DEFAULT 0,
        star_balance BIGINT DEFAULT 0,
        total_earned BIGINT DEFAULT 0,
        total_spent BIGINT DEFAULT 0,
        total_sent BIGINT DEFAULT 0,
        total_received BIGINT DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `);

    // Crystal ledger blocks
    await client.query(`
      CREATE TABLE IF NOT EXISTS crystal_blocks (
        block_number BIGSERIAL PRIMARY KEY,
        previous_hash VARCHAR(64) NOT NULL,
        merkle_root VARCHAR(64) NOT NULL,
        block_hash VARCHAR(64) NOT NULL UNIQUE,
        timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        metadata JSONB DEFAULT '{}'
      )
    `);

    // Crystal transactions
    await client.query(`
      CREATE TABLE IF NOT EXISTS crystal_transactions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        block_number BIGINT REFERENCES crystal_blocks(block_number),
        tx_type VARCHAR(20) NOT NULL,
        from_user_id UUID REFERENCES users(id),
        to_user_id UUID REFERENCES users(id) NOT NULL,
        crystal_type VARCHAR(20) NOT NULL,
        amount BIGINT NOT NULL,
        reference_type VARCHAR(50),
        reference_id VARCHAR(255),
        note TEXT,
        is_public BOOLEAN DEFAULT true,
        signature TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `);

    // Crystal streaks (daily check-in)
    await client.query(`
      CREATE TABLE IF NOT EXISTS crystal_streaks (
        user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        current_streak INTEGER DEFAULT 0,
        longest_streak INTEGER DEFAULT 0,
        last_checkin_at TIMESTAMP WITH TIME ZONE,
        streak_freeze_available BOOLEAN DEFAULT true,
        total_checkins INTEGER DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `);

    // Crystal rules (admin configurable)
    await client.query(`
      CREATE TABLE IF NOT EXISTS crystal_rules (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        event_type VARCHAR(100) NOT NULL,
        crystal_type VARCHAR(20) NOT NULL,
        amount INTEGER NOT NULL,
        multiplier DECIMAL(3,2) DEFAULT 1.0,
        is_active BOOLEAN DEFAULT true,
        campaign_name VARCHAR(100),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `);

    // Create indexes for crystal tables
    await client.query(`CREATE INDEX IF NOT EXISTS idx_crystal_transactions_block ON crystal_transactions(block_number)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_crystal_transactions_to ON crystal_transactions(to_user_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_crystal_transactions_from ON crystal_transactions(from_user_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_crystal_blocks_hash ON crystal_blocks(block_hash)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_crystal_rules_event ON crystal_rules(event_type)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_crystal_rules_active ON crystal_rules(is_active)`);

    console.log('Crystal Protocol tables initialized successfully');

    console.log('Database tables initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  } finally {
    client.release();
  }
};

/**
 * Generate a UUID
 */
export function generateId(): string {
  return uuidv4();
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Check whether a string is a valid UUID.
 * Route params are arbitrary strings; passing a non-UUID to a uuid column
 * makes Postgres throw invalid_input_syntax (22P02), so callers should
 * short-circuit to their not-found response instead of querying.
 */
export function isUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

/**
 * Convert database row to Profile object
 */
export function rowToProfile(row: any): any {
  if (!row) return null;
  return {
    id: row.id,
    user_id: row.user_id,
    name: row.name,
    pcp_version: row.pcp_version,
    personality_data: row.personality_data,
    cloud_id: row.cloud_id,
    created_at: row.created_at,
    updated_at: row.updated_at,
    is_public: row.is_public,
    share_token: row.share_token,
    share_expires_at: row.share_expires_at,
  };
}

// ============================================
// Activity Events Types
// ============================================

/**
 * Supported event types for activity tracking
 */
export type ActivityEventType =
  | 'login'
  | 'logout'
  | 'pcp_created'
  | 'pcp_updated'
  | 'pcp_deleted'
  | 'pcp_shared'
  | 'adapter_used'
  | 'api_key_created'
  | 'api_key_revoked'
  | 'profile_updated'
  | 'avatar_changed'
  | 'password_changed'
  | 'oauth_connected'
  | 'oauth_disconnected'
  | 'email_verified'
  | 'account_deleted'
  | 'bounty_created'
  | 'bounty_completed'
  | 'bounty_claimed'
  | 'forum_post_created'
  | 'forum_reply_created'
  | 'hall_of_fame_entry';

/**
 * Supported services in the PCP ecosystem
 */
export type ActivityService =
  | 'forum'
  | 'bounties'
  | 'hall_of_fame'
  | 'api'
  | 'web'
  | 'cli';

/**
 * Activity event metadata structure - flexible for event-specific data
 */
export interface ActivityEventMetadata {
  [key: string]: string | number | boolean | null | undefined;
}

/**
 * Activity event database row type
 */
export interface ActivityEvent {
  id: string;
  user_id: string;
  event_type: ActivityEventType | string;
  service: ActivityService | string;
  metadata: ActivityEventMetadata;
  ip_address: string | null;
  user_agent: string | null;
  created_at: Date;
}

/**
 * Input type for creating a new activity event
 */
export interface CreateActivityEventInput {
  user_id: string;
  event_type: ActivityEventType | string;
  service: ActivityService | string;
  metadata?: ActivityEventMetadata;
  ip_address?: string | null;
  user_agent?: string | null;
}

/**
 * Convert database row to ActivityEvent object
 */
export function rowToActivityEvent(row: any): ActivityEvent | null {
  if (!row) return null;
  return {
    id: row.id,
    user_id: row.user_id,
    event_type: row.event_type,
    service: row.service,
    metadata: row.metadata || {},
    ip_address: row.ip_address,
    user_agent: row.user_agent,
    created_at: row.created_at,
  };
}
