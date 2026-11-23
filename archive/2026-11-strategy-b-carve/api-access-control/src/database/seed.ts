/**
 * Database Seed Script
 * Populates the database with sample data for development and testing
 */

import postgres from 'pg';
import { v4 as uuidv4 } from 'uuid';

const { Pool } = postgres;

const connectionString = process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/pcp_access_control';

const pool = new Pool({
  connectionString,
});

async function seed() {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Create sample users
    const adminUserId = uuidv4();
    const regularUserId = uuidv4();
    const teamOwnerId = uuidv4();

    await client.query(`
      INSERT INTO users (id, email, name) VALUES
        ($1, 'admin@example.com', 'Admin User'),
        ($2, 'user@example.com', 'Regular User'),
        ($3, 'teamowner@example.com', 'Team Owner')
      ON CONFLICT (email) DO NOTHING
    `, [adminUserId, regularUserId, teamOwnerId]);

    // Create sample permissions
    await client.query(`
      INSERT INTO permissions (user_id, resource, action, conditions) VALUES
        ($1, 'profile', 'read', '{"priority": "high"}'),
        ($1, 'profile', 'write', '{"priority": "high"}'),
        ($1, 'team', 'create', '{}'),
        ($2, 'profile', 'read', '{}'),
        ($2, 'profile', 'write', '{"requires_approval": true}'),
        ($3, 'profile', 'read', '{}'),
        ($3, 'profile', 'write', '{}'),
        ($3, 'team', 'create', '{}'),
        ($3, 'team', 'delete', '{}')
      ON CONFLICT (user_id, resource, action) DO NOTHING
    `, [adminUserId, regularUserId, teamOwnerId]);

    // Create sample teams
    const teamId = uuidv4();
    await client.query(`
      INSERT INTO teams (id, owner_id, name, description, settings) VALUES
        ($1, $2, 'Engineering Team', 'Platform engineering team', '{"max_members": 50}')
    `, [teamId, teamOwnerId]);

    // Add team members
    await client.query(`
      INSERT INTO team_members (team_id, user_id, role, permissions) VALUES
        ($1, $2, 'owner', '{"can_delete": true}'),
        ($1, $3, 'admin', '{"can_delete": false}'),
        ($1, $4, 'member', '{}')
      ON CONFLICT (team_id, user_id) DO NOTHING
    `, [teamId, teamOwnerId, adminUserId, regularUserId]);

    // Create sample profile ACLs
    const profileId = uuidv4();
    await client.query(`
      INSERT INTO profile_acls (profile_id, granted_to, grantee_type, permission_level, granted_by, conditions) VALUES
        ($1, $2, 'user', 'admin', $2, NULL),
        ($1, $3, 'user', 'read', $2, NULL),
        ($1, $4, 'team', 'write', $2, '{"expires_at": "2025-12-31T23:59:59Z"}')
      ON CONFLICT (profile_id, granted_to, grantee_type) DO NOTHING
    `, [profileId, adminUserId, regularUserId, teamId]);

    // Create sample selective disclosure settings
    await client.query(`
      INSERT INTO selective_disclosure (profile_id, field_path, visibility, allowed_grantees) VALUES
        ($1, 'personality.traits.openness', 'public', '[]'),
        ($1, 'personality.traits.conscientiousness', 'shared', $2::jsonb),
        ($1, 'personality.traits.extraversion', 'private', '[]'),
        ($1, 'contact.email', 'shared', $3::jsonb)
      ON CONFLICT (profile_id, field_path) DO NOTHING
    `, [profileId, JSON.stringify([adminUserId, teamOwnerId]), JSON.stringify([adminUserId])]);

    // Create sample enterprise SSO config
    const ssoConfigId = uuidv4();
    await client.query(`
      INSERT INTO enterprise_sso_configs (id, provider, organization_id, config, enabled) VALUES
        ($1, 'okta', $2, '{"domain": "example.okta.com", "client_id": "test-client"}', true)
    `, [ssoConfigId, uuidv4()]);

    // Create sample enterprise SSO user mapping
    await client.query(`
      INSERT INTO enterprise_sso_users (sso_config_id, external_user_id, user_id, email, attributes) VALUES
        ($1, 'okta-user-123', $2, 'admin@example.com', '{"department": "engineering", "title": "developer"}')
      ON CONFLICT (sso_config_id, external_user_id) DO NOTHING
    `, [ssoConfigId, adminUserId]);

    // Create sample audit logs
    await client.query(`
      INSERT INTO audit_logs (user_id, action, resource_type, resource_id, result, reason, metadata, ip_address) VALUES
        ($1, 'create_permission', 'permission', $3, 'allowed', 'User has admin role', '{"permission": "profile:write"}', '192.168.1.1'),
        ($1, 'add_team_member', 'team', $4, 'allowed', 'User is team owner', '{"new_member": "' || $2 || '"}', '192.168.1.1'),
        ($2, 'view_profile', 'profile', $5, 'denied', 'Insufficient permissions', '{"attempted_profile": "' || $5 || '"}', '192.168.1.2')
    `, [adminUserId, regularUserId, uuidv4(), teamId, profileId]);

    await client.query('COMMIT');
    console.log('Database seeded successfully');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error seeding database:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch(console.error);
