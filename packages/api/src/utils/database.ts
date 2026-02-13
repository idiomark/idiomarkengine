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
    // Create users table with email/password support
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        oauth_provider VARCHAR(50),
        oauth_id VARCHAR(255),
        email VARCHAR(255) UNIQUE,
        password_hash VARCHAR(255),
        gdpr_consent_at TIMESTAMP WITH TIME ZONE,
        marketing_consent_at TIMESTAMP WITH TIME ZONE,
        CONSTRAINT auth_method_check CHECK (
          (oauth_provider IS NOT NULL AND oauth_id IS NOT NULL AND email IS NULL AND password_hash IS NULL) OR
          (oauth_provider IS NULL AND oauth_id IS NULL AND email IS NOT NULL AND password_hash IS NOT NULL)
        )
      )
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

    // Create refresh_tokens table
    await client.query(`
      CREATE TABLE IF NOT EXISTS refresh_tokens (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token_hash VARCHAR(64) NOT NULL UNIQUE,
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
