/**
 * Database Schema for Access Control API
 * PostgreSQL schema definitions for permissions, teams, ACLs, and SSO
 */

export const schema = `
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (references from the main PCP Cloud API)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Permissions table - defines granular permissions
CREATE TABLE IF NOT EXISTS permissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  resource VARCHAR(100) NOT NULL,
  action VARCHAR(50) NOT NULL,
  conditions JSONB,  -- For complex conditions (time-based, location-based, etc.)
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  CONSTRAINT unique_user_resource_action UNIQUE (user_id, resource, action)
);

-- Teams table
CREATE TABLE IF NOT EXISTS teams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Team members table
CREATE TABLE IF NOT EXISTS team_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(50) DEFAULT 'member',  -- 'owner', 'admin', 'member', 'viewer'
  permissions JSONB DEFAULT '{}',  -- Additional role-specific permissions
  joined_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(team_id, user_id)
);

-- Profile Access Control Lists (ACL)
CREATE TABLE IF NOT EXISTS profile_acls (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL,
  granted_to UUID,  -- User ID or team ID (depending on grantee_type)
  grantee_type VARCHAR(20) NOT NULL,  -- 'user' or 'team'
  permission_level VARCHAR(50) NOT NULL,  -- 'read', 'write', 'admin', 'owner'
  conditions JSONB,  -- Time-based, location-based, or custom conditions
  granted_by UUID REFERENCES users(id),
  granted_at TIMESTAMP DEFAULT NOW(),
  expires_at TIMESTAMP,
  UNIQUE(profile_id, granted_to, grantee_type)
);

-- Selective disclosure settings - control which profile data is visible
CREATE TABLE IF NOT EXISTS selective_disclosure (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL,
  field_path VARCHAR(255) NOT NULL,  -- e.g., 'personality.traits.openness'
  visibility VARCHAR(50) DEFAULT 'private',  -- 'public', 'shared', 'private'
  allowed_grantees JSONB DEFAULT '[]',  -- Array of user/team IDs
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(profile_id, field_path)
);

-- Enterprise SSO configurations
CREATE TABLE IF NOT EXISTS enterprise_sso_configs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  provider VARCHAR(50) NOT NULL,  -- 'okta', 'auth0', 'azuread', 'google'
  organization_id UUID NOT NULL,
  config JSONB NOT NULL,  -- Provider-specific config (client_id, domain, etc.)
  enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Enterprise SSO user mappings
CREATE TABLE IF NOT EXISTS enterprise_sso_users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sso_config_id UUID REFERENCES enterprise_sso_configs(id) ON DELETE CASCADE,
  external_user_id VARCHAR(255) NOT NULL,  -- External ID from SSO provider
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  email VARCHAR(255),
  attributes JSONB DEFAULT '{}',  -- Additional SSO attributes
  last_login_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(sso_config_id, external_user_id)
);

-- Audit log for all access control decisions
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(100) NOT NULL,
  resource_type VARCHAR(50) NOT NULL,  -- 'permission', 'team', 'profile', 'sso'
  resource_id UUID,
  result VARCHAR(20) NOT NULL,  -- 'allowed', 'denied', 'error'
  reason TEXT,
  metadata JSONB DEFAULT '{}',
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_permissions_user_id ON permissions(user_id);
CREATE INDEX IF NOT EXISTS idx_permissions_resource ON permissions(resource);
CREATE INDEX IF NOT EXISTS idx_teams_owner_id ON teams(owner_id);
CREATE INDEX IF NOT EXISTS idx_team_members_team_id ON team_members(team_id);
CREATE INDEX IF NOT EXISTS idx_team_members_user_id ON team_members(user_id);
CREATE INDEX IF NOT EXISTS idx_profile_acls_profile_id ON profile_acls(profile_id);
CREATE INDEX IF NOT EXISTS idx_profile_acls_granted_to ON profile_acls(granted_to);
CREATE INDEX IF NOT EXISTS idx_selective_disclosure_profile_id ON selective_disclosure(profile_id);
CREATE INDEX IF NOT EXISTS idx_enterprise_sso_users_user_id ON enterprise_sso_users(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_resource ON audit_logs(resource_type, resource_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers to auto-update updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_permissions_updated_at BEFORE UPDATE ON permissions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_teams_updated_at BEFORE UPDATE ON teams
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_team_members_updated_at BEFORE UPDATE ON team_members
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_selective_disclosure_updated_at BEFORE UPDATE ON selective_disclosure
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_enterprise_sso_configs_updated_at BEFORE UPDATE ON enterprise_sso_configs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
`;

// Migration helper
export async function runMigration(pg: any) {
  try {
    await pg.query(schema);
    console.log('Database schema created successfully');
  } catch (error) {
    console.error('Error running migration:', error);
    throw error;
  }
}

// Rollback helper
export const rollbackSchema = `
-- Drop triggers
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
DROP TRIGGER IF EXISTS update_permissions_updated_at ON permissions;
DROP TRIGGER IF EXISTS update_teams_updated_at ON teams;
DROP TRIGGER IF EXISTS update_team_members_updated_at ON team_members;
DROP TRIGGER IF EXISTS update_selective_disclosure_updated_at ON selective_disclosure;
DROP TRIGGER IF EXISTS update_enterprise_sso_configs_updated_at ON enterprise_sso_configs;

-- Drop function
DROP FUNCTION IF EXISTS update_updated_at_column();

-- Drop tables in correct order (respecting foreign keys)
DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS enterprise_sso_users;
DROP TABLE IF EXISTS enterprise_sso_configs;
DROP TABLE IF EXISTS selective_disclosure;
DROP TABLE IF EXISTS profile_acls;
DROP TABLE IF EXISTS team_members;
DROP TABLE IF EXISTS teams;
DROP TABLE IF EXISTS permissions;
DROP TABLE IF EXISTS users;
`;

export async function rollbackMigration(pg: any) {
  try {
    await pg.query(rollbackSchema);
    console.log('Database schema rolled back successfully');
  } catch (error) {
    console.error('Error rolling back migration:', error);
    throw error;
  }
}
