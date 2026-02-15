/**
 * Profile Service
 *
 * Handles CRUD operations for user profiles
 */

import { FastifyRequest, FastifyReply } from 'fastify';
import { ProfileResponse, CreateProfileRequest, UpdateProfileRequest } from '../types';
import { rowToProfile, generateId } from '../utils/database';
import { encrypt, decrypt, generateShareToken, hashToken } from '../utils/encryption';

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'a'.repeat(64); // 32 bytes in hex

export class ProfileService {
  /**
   * List all profiles for the authenticated user
   */
  static async listProfiles(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { userId } = (request as any).user;

      const { pg } = request.server as any;
      const result = await pg.query(
        'SELECT id, cloud_id, name, pcp_version, created_at, updated_at, is_public FROM profiles WHERE user_id = $1 ORDER BY updated_at DESC',
        [userId]
      );

      const profiles: ProfileResponse[] = result.map((row: any) => ({
        id: row.id,
        cloud_id: row.cloud_id,
        name: row.name,
        pcp_version: row.pcp_version,
        personality: {}, // Don't return full personality data in list view
        created_at: row.created_at,
        updated_at: row.updated_at,
        is_public: row.is_public,
      }));

      reply.send({ profiles, count: profiles.length });
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to list profiles',
        message: error.message,
      });
    }
  }

  /**
   * Get a single profile by ID
   */
  static async getProfile(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { id } = request.params as { id: string };
      const { userId } = (request as any).user;

      const { pg } = request.server as any;
      const row = await pg.queryOne(
        'SELECT * FROM profiles WHERE id = $1 AND user_id = $2',
        [id, userId]
      );

      if (!row) {
        return reply.status(404).send({
          error: 'Profile not found',
          message: 'The requested profile does not exist or you do not have access to it',
        });
      }

      const profile = rowToProfile(row);
      const decryptedPersonality = decrypt(row.personality_data, ENCRYPTION_KEY);

      reply.send({
        id: profile.id,
        cloud_id: profile.cloud_id,
        name: profile.name,
        pcp_version: profile.pcp_version,
        personality: decryptedPersonality,
        created_at: profile.created_at,
        updated_at: profile.updated_at,
        is_public: profile.is_public,
      });
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to get profile',
        message: error.message,
      });
    }
  }

  /**
   * Create a new profile
   */
  static async createProfile(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { userId } = (request as any).user;
      const body = request.body as CreateProfileRequest;

      if (!body.name || !body.pcp_version || !body.personality) {
        return reply.status(400).send({
          error: 'Missing required fields',
          message: 'name, pcp_version, and personality are required',
        });
      }

      const { pg } = request.server as any;

      // Encrypt the personality data
      const encryptedPersonality = encrypt(body.personality, ENCRYPTION_KEY);

      const result = await pg.queryOne(
        `INSERT INTO profiles (user_id, name, pcp_version, personality_data, is_public)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [userId, body.name, body.pcp_version, encryptedPersonality, body.is_public || false]
      );

      const profile = rowToProfile(result);

      reply.status(201).send({
        id: profile.id,
        cloud_id: profile.cloud_id,
        name: profile.name,
        pcp_version: profile.pcp_version,
        created_at: profile.created_at,
        updated_at: profile.updated_at,
        is_public: profile.is_public,
      });
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to create profile',
        message: error.message,
      });
    }
  }

  /**
   * Update an existing profile
   */
  static async updateProfile(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { id } = request.params as { id: string };
      const { userId } = (request as any).user;
      const body = request.body as UpdateProfileRequest;

      const { pg } = request.server as any;

      // Check if profile exists and belongs to user
      const existing = await pg.queryOne(
        'SELECT * FROM profiles WHERE id = $1 AND user_id = $2',
        [id, userId]
      );

      if (!existing) {
        return reply.status(404).send({
          error: 'Profile not found',
          message: 'The requested profile does not exist or you do not have access to it',
        });
      }

      // Build update query
      const updates: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (body.name) {
        updates.push(`name = $${paramIndex++}`);
        values.push(body.name);
      }

      if (body.personality) {
        updates.push(`personality_data = $${paramIndex++}`);
        values.push(encrypt(body.personality, ENCRYPTION_KEY));
      }

      if (typeof body.is_public === 'boolean') {
        updates.push(`is_public = $${paramIndex++}`);
        values.push(body.is_public);
      }

      updates.push(`updated_at = NOW()`);

      if (updates.length === 1) {
        return reply.status(400).send({
          error: 'No updates provided',
          message: 'At least one field must be provided for update',
        });
      }

      values.push(id, userId);

      const result = await pg.queryOne(
        `UPDATE profiles SET ${updates.join(', ')} WHERE id = $${paramIndex++} AND user_id = $${paramIndex++} RETURNING *`,
        values
      );

      const profile = rowToProfile(result);

      reply.send({
        id: profile.id,
        cloud_id: profile.cloud_id,
        name: profile.name,
        pcp_version: profile.pcp_version,
        created_at: profile.created_at,
        updated_at: profile.updated_at,
        is_public: profile.is_public,
      });
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to update profile',
        message: error.message,
      });
    }
  }

  /**
   * Delete a profile
   */
  static async deleteProfile(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { id } = request.params as { id: string };
      const { userId } = (request as any).user;

      const { pg } = request.server as any;

      const result = await pg.queryOne(
        'DELETE FROM profiles WHERE id = $1 AND user_id = $2 RETURNING id',
        [id, userId]
      );

      if (!result) {
        return reply.status(404).send({
          error: 'Profile not found',
          message: 'The requested profile does not exist or you do not have access to it',
        });
      }

      reply.status(204).send();
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to delete profile',
        message: error.message,
      });
    }
  }

  /**
   * Generate a share token for a profile
   */
  static async generateShareToken(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { id } = request.params as { id: string };
      const { userId } = (request as any).user;
      const { expires_in } = request.body as { expires_in?: number };

      const { pg } = request.server as any;

      // Check if profile exists and belongs to user
      const profile = await pg.queryOne(
        'SELECT * FROM profiles WHERE id = $1 AND user_id = $2',
        [id, userId]
      );

      if (!profile) {
        return reply.status(404).send({
          error: 'Profile not found',
          message: 'The requested profile does not exist or you do not have access to it',
        });
      }

      // Generate share token
      const token = generateShareToken();
      const tokenHash = hashToken(token);
      const expiresAt = expires_in
        ? new Date(Date.now() + expires_in * 1000)
        : null;

      // Update profile with share token
      await pg.query(
        `UPDATE profiles
         SET share_token = $1, share_expires_at = $2
         WHERE id = $3`,
        [tokenHash, expiresAt, id]
      );

      reply.send({
        share_token: token,
        expires_at: expiresAt?.toISOString() || null,
        import_url: `/api/v1/profiles/import/${token}`,
      });
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to generate share token',
        message: error.message,
      });
    }
  }

  /**
   * Import a profile using a share token
   */
  static async importProfile(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { token } = request.params as { token: string };
      const { userId } = (request as any).user;

      const { pg } = request.server as any;
      const tokenHash = hashToken(token);

      // Find profile by share token
      const profile = await pg.queryOne(
        `SELECT * FROM profiles
         WHERE share_token = $1
         AND (share_expires_at IS NULL OR share_expires_at > NOW())`,
        [tokenHash]
      );

      if (!profile) {
        return reply.status(404).send({
          error: 'Invalid or expired share token',
          message: 'The share token is invalid or has expired',
        });
      }

      // Check if user already has a profile with this cloud_id
      const existingImport = await pg.queryOne(
        'SELECT id FROM profiles WHERE user_id = $1 AND cloud_id = $2',
        [userId, profile.cloud_id]
      );

      if (existingImport) {
        return reply.status(409).send({
          error: 'Profile already imported',
          message: 'You have already imported this profile',
        });
      }

      // Decrypt personality data from source profile
      const personality = decrypt(profile.personality_data, ENCRYPTION_KEY);

      // Create new profile for user
      const newProfile = await pg.queryOne(
        `INSERT INTO profiles (user_id, name, pcp_version, personality_data, is_public, cloud_id)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [userId, `${profile.name} (imported)`, profile.pcp_version, encrypt(personality, ENCRYPTION_KEY), false, generateId()]
      );

      reply.status(201).send({
        id: newProfile.id,
        cloud_id: newProfile.cloud_id,
        name: newProfile.name,
        pcp_version: newProfile.pcp_version,
        created_at: newProfile.created_at,
        updated_at: newProfile.updated_at,
        is_public: newProfile.is_public,
      });
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to import profile',
        message: error.message,
      });
    }
  }
}
