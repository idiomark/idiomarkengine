/**
 * Access Control API Tests
 *
 * Run with: npm test
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { buildServer } from '../src/index.js';
import { v4 as uuidv4 } from 'uuid';

describe('PCP Access Control API', () => {
  let server: any;
  let testUserId: string;
  let authToken: string;
  let testTeamId: string;
  let testProfileId: string;

  beforeAll(async () => {
    server = await buildServer();
    await server.ready();
  });

  afterAll(async () => {
    await server.close();
  });

  beforeEach(async () => {
    // Create a test user and get auth token
    testUserId = uuidv4();

    // Insert test user
    await server.pg.query(
      'INSERT INTO users (id, email, name) VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING',
      [testUserId, `test-${testUserId}@example.com`, 'Test User']
    );

    // Generate auth token
    authToken = server.jwt.sign({ userId: testUserId, email: `test-${testUserId}@example.com` });
  });

  describe('Health Check', () => {
    it('should return healthy status', async () => {
      const response = await server.inject({
        method: 'GET',
        url: '/health',
      });

      expect(response.statusCode).toBe(200);
      expect(response.json().status).toBe('healthy');
    });
  });

  describe('Root Endpoint', () => {
    it('should return API information', async () => {
      const response = await server.inject({
        method: 'GET',
        url: '/',
      });

      expect(response.statusCode).toBe(200);
      expect(response.json().name).toBe('PCP Access Control API');
      expect(response.json().endpoints).toBeDefined();
    });
  });

  describe('Permissions', () => {
    let permissionId: string;

    it('should create a permission', async () => {
      const response = await server.inject({
        method: 'POST',
        url: '/api/v1/permissions',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
        payload: {
          userId: testUserId,
          resource: 'profile',
          action: 'read',
          conditions: { priority: 'high' },
        },
      });

      expect(response.statusCode).toBe(201);
      expect(response.json().userId).toBe(testUserId);
      expect(response.json().resource).toBe('profile');
      expect(response.json().action).toBe('read');

      permissionId = response.json().id;
    });

    it('should get user permissions', async () => {
      const response = await server.inject({
        method: 'GET',
        url: '/api/v1/permissions/user',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      expect(response.json().data).toBeInstanceOf(Array);
    });

    it('should check permission', async () => {
      const response = await server.inject({
        method: 'POST',
        url: '/api/v1/permissions/check',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
        payload: {
          resource: 'profile',
          action: 'read',
        },
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toHaveProperty('allowed');
    });
  });

  describe('Teams', () => {
    it('should create a team', async () => {
      const response = await server.inject({
        method: 'POST',
        url: '/api/v1/teams',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
        payload: {
          name: 'Test Team',
          description: 'A test team for unit testing',
          settings: { maxMembers: 50 },
        },
      });

      expect(response.statusCode).toBe(201);
      expect(response.json().name).toBe('Test Team');
      expect(response.json().ownerId).toBe(testUserId);

      testTeamId = response.json().id;
    });

    it('should get user teams', async () => {
      const response = await server.inject({
        method: 'GET',
        url: '/api/v1/teams',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      expect(response.json().data).toBeInstanceOf(Array);
      expect(response.json().data.length).toBeGreaterThan(0);
    });

    it('should get team by ID', async () => {
      const response = await server.inject({
        method: 'GET',
        url: `/api/v1/teams/${testTeamId}`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      expect(response.json().id).toBe(testTeamId);
    });

    it('should update team', async () => {
      const response = await server.inject({
        method: 'PUT',
        url: `/api/v1/teams/${testTeamId}`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
        payload: {
          name: 'Updated Test Team',
        },
      });

      expect(response.statusCode).toBe(200);
      expect(response.json().name).toBe('Updated Test Team');
    });

    it('should add team member', async () => {
      const newUserId = uuidv4();

      await server.pg.query(
        'INSERT INTO users (id, email, name) VALUES ($1, $2, $3)',
        [newUserId, `test-${newUserId}@example.com`, 'New Member']
      );

      const response = await server.inject({
        method: 'POST',
        url: `/api/v1/teams/${testTeamId}/members`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
        payload: {
          userId: newUserId,
          role: 'member',
        },
      });

      expect(response.statusCode).toBe(201);
      expect(response.json().userId).toBe(newUserId);
      expect(response.json().role).toBe('member');
    });

    it('should get team members', async () => {
      const response = await server.inject({
        method: 'GET',
        url: `/api/v1/teams/${testTeamId}/members`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      expect(response.json().data).toBeInstanceOf(Array);
    });
  });

  describe('Profile ACL', () => {
    testProfileId = uuidv4();

    it('should set profile ACL', async () => {
      const response = await server.inject({
        method: 'POST',
        url: `/api/v1/profiles/${testProfileId}/acl`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
        payload: {
          grantedTo: testUserId,
          granteeType: 'user',
          permissionLevel: 'read',
        },
      });

      expect(response.statusCode).toBe(201);
      expect(response.json().profileId).toBe(testProfileId);
      expect(response.json().permissionLevel).toBe('read');
    });

    it('should get profile ACL', async () => {
      const response = await server.inject({
        method: 'GET',
        url: `/api/v1/profiles/${testProfileId}/acl`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toBeInstanceOf(Array);
    });

    it('should check profile access', async () => {
      const response = await server.inject({
        method: 'GET',
        url: `/api/v1/profiles/${testProfileId}/check?action=read`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toHaveProperty('allowed');
    });

    it('should set selective disclosure', async () => {
      const response = await server.inject({
        method: 'POST',
        url: `/api/v1/profiles/${testProfileId}/disclosure`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
        payload: {
          fieldPath: 'personality.traits.openness',
          visibility: 'public',
          allowedGrantees: [],
        },
      });

      expect(response.statusCode).toBe(201);
      expect(response.json().fieldPath).toBe('personality.traits.openness');
      expect(response.json().visibility).toBe('public');
    });

    it('should get selective disclosures', async () => {
      const response = await server.inject({
        method: 'GET',
        url: `/api/v1/profiles/${testProfileId}/disclosure`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toBeInstanceOf(Array);
    });
  });

  describe('Enterprise SSO', () => {
    let ssoConfigId: string;

    it('should create SSO configuration', async () => {
      const organizationId = uuidv4();

      const response = await server.inject({
        method: 'POST',
        url: '/api/v1/enterprise/sso/config',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
        payload: {
          provider: 'okta',
          organizationId,
          config: {
            clientId: 'test-client-id',
            clientSecret: 'test-client-secret',
            redirectUri: 'http://localhost:3000/callback',
            oktaDomain: 'example.okta.com',
          },
        },
      });

      expect(response.statusCode).toBe(201);
      expect(response.json().provider).toBe('okta');
      expect(response.json().organizationId).toBe(organizationId);

      ssoConfigId = response.json().id;
    });

    it('should get SSO configuration', async () => {
      const response = await server.inject({
        method: 'GET',
        url: `/api/v1/enterprise/sso/config/${ssoConfigId}`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      expect(response.json().id).toBe(ssoConfigId);
    });

    it('should update SSO configuration', async () => {
      const response = await server.inject({
        method: 'PUT',
        url: `/api/v1/enterprise/sso/config/${ssoConfigId}`,
        headers: {
          authorization: `Bearer ${authToken}`,
        },
        payload: {
          enabled: false,
        },
      });

      expect(response.statusCode).toBe(200);
      expect(response.json().enabled).toBe(false);
    });
  });

  describe('Authentication', () => {
    it('should reject requests without auth token', async () => {
      const response = await server.inject({
        method: 'GET',
        url: '/api/v1/permissions/user',
      });

      expect(response.statusCode).toBe(401);
    });

    it('should reject requests with invalid auth token', async () => {
      const response = await server.inject({
        method: 'GET',
        url: '/api/v1/permissions/user',
        headers: {
          authorization: 'Bearer invalid-token',
        },
      });

      expect(response.statusCode).toBe(401);
    });
  });

  describe('Audit Logging', () => {
    it('should log access control decisions', async () => {
      // Make a request that triggers logging
      await server.inject({
        method: 'POST',
        url: '/api/v1/permissions/check',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
        payload: {
          resource: 'profile',
          action: 'read',
        },
      });

      // Check that audit log was created
      const response = await server.inject({
        method: 'GET',
        url: '/api/v1/audit-logs',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      });

      // Note: This endpoint may not exist yet, but the log should be in the database
      const result = await server.pg.query(
        'SELECT * FROM audit_logs WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1',
        [testUserId]
      );

      expect(result.rowCount).toBeGreaterThan(0);
    });
  });
});
