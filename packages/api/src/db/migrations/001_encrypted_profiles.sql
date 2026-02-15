-- Migration: Add encrypted profile columns
-- This migration adds support for per-user AES-256-GCM encrypted profiles

-- Add encrypted storage columns to profiles table
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS personality_encrypted TEXT NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS iv VARCHAR(255) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS tag VARCHAR(255) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS encrypted_at TIMESTAMPTZ DEFAULT NOW();

-- Add indexes for share token lookups
CREATE INDEX IF NOT EXISTS idx_profiles_share_token ON profiles(share_token, share_expires_at);
CREATE INDEX IF NOT EXISTS idx_profiles_user_cloud ON profiles(user_id, cloud_id);

-- Create user encryption keys table if not exists
CREATE TABLE IF NOT EXISTS user_encryption_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  key TEXT NOT NULL, -- Base64-encoded 32-byte AES-256 key
  algorithm VARCHAR(50) NOT NULL DEFAULT 'aes-256-gcm',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create index for user key lookups
CREATE INDEX IF NOT EXISTS idx_user_encryption_keys_user_id ON user_encryption_keys(user_id);

-- Add comment for documentation
COMMENT ON TABLE user_encryption_keys IS 'Stores per-user encryption keys for profile data. Each user has their own key.';
COMMENT ON COLUMN profiles.personality_encrypted IS 'AES-256-GCM encrypted personality data (base64)';
COMMENT ON COLUMN profiles.iv IS 'Initialization vector for AES-256-GCM (base64)';
COMMENT ON COLUMN profiles.tag IS 'Authentication tag for AES-256-GCM (base64)';
COMMENT ON COLUMN profiles.encrypted_at IS 'Timestamp when personality data was encrypted';
