/**
 * Encrypted Profile Service
 *
 * Handles CRUD operations for user profiles with per-user encryption.
 * Each user has their own AES-256-GCM encryption key for their profiles.
 * This provides true privacy - even the server cannot read profile data.
 */

import { FastifyRequest, FastifyReply } from 'fastify'
import { getUserEncryptionKey } from '../lib/user-store'
import { encrypt, decrypt, encryptProfile, decryptProfile } from '../utils/aes-gcm'

/**
 * Encrypted profile data from database
 */
interface StoredProfile {
  id: string
  user_id: string
  cloud_id: string
  name: string
  pcp_version: string
  personality_encrypted: string // AES-256-GCM encrypted data
  iv: string // Initialization vector
  tag: string // Authentication tag
  encrypted_at: string
  is_public: boolean
  share_token: string | null
  share_expires_at: Date | null
  created_at: Date
  updated_at: Date
}

/**
 * Profile response (with decrypted personality data)
 */
export interface ProfileResponse {
  id: string
  cloud_id: string
  name: string
  pcp_version: string
  personality: any
  created_at: Date
  updated_at: Date
  is_public: boolean
  share_token?: string
  share_expires_at?: Date | null
}

/**
 * Request to create a new profile
 */
export interface CreateProfileRequest {
  name: string
  pcp_version: string
  personality: any
  is_public?: boolean
}

/**
 * Request to update a profile
 */
export interface UpdateProfileRequest {
  name?: string
  personality?: any
  is_public?: boolean
}

/**
 * Convert database row to profile response
 */
function rowToProfile(row: any): ProfileResponse {
  return {
    id: row.id,
    cloud_id: row.cloud_id,
    name: row.name,
    pcp_version: row.pcp_version,
    created_at: row.created_at,
    updated_at: row.updated_at,
    is_public: row.is_public,
    share_token: row.share_token,
    share_expires_at: row.share_expires_at,
  }
}

export class ProfileEncryptedService {
  /**
   * List all profiles for the authenticated user
   */
  static async listProfiles(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { userId } = (request as any).user
      const { pg } = request.server as any
      const result = await pg.query(
        `SELECT id, cloud_id, name, pcp_version, created_at, updated_at,
                is_public, share_token, share_expires_at
         FROM profiles
         WHERE user_id = $1
         ORDER BY updated_at DESC`,
        [userId]
      )

      const profiles: ProfileResponse[] = result.map((row: any) => ({
        ...rowToProfile(row),
        personality: {}, // Don't return full personality data in list view
      }))

      reply.send({ profiles, count: profiles.length })
    } catch (error: any) {
      request.log.error(error)
      reply.status(500).send({
        error: 'Failed to list profiles',
        message: error.message,
      })
    }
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
      const { id } = request.params as { id: string }
      const { userId } = (request as any).user

      const { pg } = request.server as any
      const row = await pg.queryOne(
        `SELECT * FROM profiles WHERE id = $1 AND user_id = $2`,
        [id, userId]
      )

      if (!row) {
        return reply.status(404).send({
          error: 'Profile not found',
          message: 'The requested profile does not exist or you do not have access to it',
        })
      }

      const profile = rowToProfile(row)

      // Get user's encryption key and decrypt personality data
      const userKey = await getUserEncryptionKey(userId)
      if (!userKey) {
        return reply.status(500).send({
          error: 'Encryption key not found',
          message: 'User encryption key not found. Please contact support.',
        })
      }

      const encryptedData = {
        iv: row.iv,
        ciphertext: row.personality_encrypted,
        tag: row.tag,
      }

      const decryptedPersonality = decrypt(encryptedData, userKey)

      reply.send({
        ...profile,
        personality: decryptedPersonality,
      })
    } catch (error: any) {
      request.log.error(error)
      reply.status(500).send({
        error: 'Failed to get profile',
        message: error.message,
      })
    }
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
      const { userId } = (request as any).user
      const body = request.body as CreateProfileRequest

      if (!body.name || !body.pcp_version || !body.personality) {
        return reply.status(400).send({
          error: 'Missing required fields',
          message: 'name, pcp_version, and personality are required',
        })
      }

      const { pg } = request.server as any

      // Get user's encryption key
      const userKey = await getUserEncryptionKey(userId)
      if (!userKey) {
        return reply.status(500).send({
          error: 'Encryption key not found',
          message: 'User encryption key not found. Please contact support.',
        })
      }

      // Encrypt the personality data with user's key
      const encrypted = encrypt(body.personality, userKey)

      const result = await pg.queryOne(
        `INSERT INTO profiles (
           user_id, cloud_id, name, pcp_version,
           personality_encrypted, iv, tag, encrypted_at, is_public
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), $8)
         RETURNING *`,
        [
          userId,
          `pcp_${userId}_${Date.now()}`,
          body.name,
          body.pcp_version,
          encrypted.ciphertext,
          encrypted.iv,
          encrypted.tag,
          body.is_public || false,
        ]
      )

      const profile = rowToProfile(result)

      reply.status(201).send({
        ...profile,
        personality: body.personality, // Return unencrypted for confirmation
      })
    } catch (error: any) {
      request.log.error(error)
      reply.status(500).send({
        error: 'Failed to create profile',
        message: error.message,
      })
    }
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
      const { id } = request.params as { id: string }
      const { userId } = (request as any).user
      const body = request.body as UpdateProfileRequest

      const { pg } = request.server as any

      // Check if profile exists and belongs to user
      const existing = await pg.queryOne(
        'SELECT * FROM profiles WHERE id = $1 AND user_id = $2',
        [id, userId]
      )

      if (!existing) {
        return reply.status(404).send({
          error: 'Profile not found',
          message: 'The requested profile does not exist or you do not have access to it',
        })
      }

      // Build update query
      const updates: string[] = []
      const values: any[] = []
      let paramIndex = 1

      if (body.name) {
        updates.push(`name = $${paramIndex++}`)
        values.push(body.name)
      }

      if (body.personality) {
        // Get user's encryption key
        const userKey = await getUserEncryptionKey(userId)
        if (!userKey) {
          return reply.status(500).send({
            error: 'Encryption key not found',
            message: 'User encryption key not found. Please contact support.',
          })
        }

        const encrypted = encrypt(body.personality, userKey)
        updates.push(`personality_encrypted = $${paramIndex++}`)
        values.push(encrypted.ciphertext)
        updates.push(`iv = $${paramIndex++}`)
        values.push(encrypted.iv)
        updates.push(`tag = $${paramIndex++}`)
        values.push(encrypted.tag)
        updates.push(`encrypted_at = NOW()`)
      }

      if (typeof body.is_public === 'boolean') {
        updates.push(`is_public = $${paramIndex++}`)
        values.push(body.is_public)
      }

      updates.push(`updated_at = NOW()`)

      if (updates.length === 1) {
        return reply.status(400).send({
          error: 'No updates provided',
          message: 'At least one field must be provided for update',
        })
      }

      values.push(id, userId)

      const result = await pg.queryOne(
        `UPDATE profiles SET ${updates.join(', ')} WHERE id = $${paramIndex++} AND user_id = $${paramIndex++} RETURNING *`,
        values
      )

      const profile = rowToProfile(result)

      reply.send({
        ...profile,
        personality: body.personality || existing.personality_encrypted,
      })
    } catch (error: any) {
      request.log.error(error)
      reply.status(500).send({
        error: 'Failed to update profile',
        message: error.message,
      })
    }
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
      const { id } = request.params as { id: string }
      const { userId } = (request as any).user

      const { pg } = request.server as any

      const result = await pg.queryOne(
        'DELETE FROM profiles WHERE id = $1 AND user_id = $2 RETURNING id',
        [id, userId]
      )

      if (!result) {
        return reply.status(404).send({
          error: 'Profile not found',
          message: 'The requested profile does not exist or you do not have access to it',
        })
      }

      reply.status(204).send()
    } catch (error: any) {
      request.log.error(error)
      reply.status(500).send({
        error: 'Failed to delete profile',
        message: error.message,
      })
    }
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
      const { id } = request.params as { id: string }
      const { userId } = (request as any).user
      const { expires_in } = request.body as { expires_in?: number }

      const { pg } = request.server as any

      // Check if profile exists and belongs to user
      const profile = await pg.queryOne(
        'SELECT * FROM profiles WHERE id = $1 AND user_id = $2',
        [id, userId]
      )

      if (!profile) {
        return reply.status(404).send({
          error: 'Profile not found',
          message: 'The requested profile does not exist or you do not have access to it',
        })
      }

      // Generate share token (UUID)
      const { generateId } = await import('../utils/database')
      const token = generateId()
      const expiresAt = expires_in
        ? new Date(Date.now() + expires_in * 1000)
        : null

      // Update profile with share token
      await pg.query(
        `UPDATE profiles
         SET share_token = $1, share_expires_at = $2
         WHERE id = $3`,
        [token, expiresAt, id]
      )

      reply.send({
        share_token: token,
        expires_at: expiresAt?.toISOString() || null,
        import_url: `/api/v1/profiles/import/${token}`,
      })
    } catch (error: any) {
      request.log.error(error)
      reply.status(500).send({
        error: 'Failed to generate share token',
        message: error.message,
      })
    }
  }
  }

  /**
   * Import a shared profile
   * Note: This requires authentication but we need to know who is importing
   */
  static async importProfile(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { token } = request.params as { token: string }
      const { userId } = (request as any).user

      const { pg } = request.server as any

      // Find profile by share token
      const profile = await pg.queryOne(
        `SELECT * FROM profiles
         WHERE share_token = $1
         AND (share_expires_at IS NULL OR share_expires_at > NOW())`,
        [token]
      )

      if (!profile) {
        return reply.status(404).send({
          error: 'Invalid or expired share token',
          message: 'The share token is invalid or has expired',
        })
      }

      // Check if user already has a profile with this cloud_id
      const existingImport = await pg.queryOne(
        'SELECT id FROM profiles WHERE user_id = $1 AND cloud_id = $2',
        [userId, profile.cloud_id]
      )

      if (existingImport) {
        return reply.status(409).send({
          error: 'Profile already imported',
          message: 'You have already imported this profile',
        })
      }

      // Get user's encryption key
      const userKey = await getUserEncryptionKey(userId)
      if (!userKey) {
        return reply.status(500).send({
          error: 'Encryption key not found',
          message: 'User encryption key not found. Please contact support.',
        })
      }

      // Decrypt personality data from source profile using THEIR key
      const sourceKey = await getUserEncryptionKey(profile.user_id)
      if (!sourceKey) {
        return reply.status(500).send({
          error: 'Source encryption key not found',
          message: 'Source profile encryption key not found.',
        })
      }

      const encryptedData = {
        iv: profile.iv,
        ciphertext: profile.personality_encrypted,
        tag: profile.tag,
      }

      const personality = decrypt(encryptedData, sourceKey)

      // Re-encrypt with user's key and create new profile
      const encrypted = encrypt(personality, userKey)
      const { generateId } = await import('../utils/database')

      const newProfile = await pg.queryOne(
        `INSERT INTO profiles (
           user_id, cloud_id, name, pcp_version,
           personality_encrypted, iv, tag, encrypted_at, is_public
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), $8)
         RETURNING *`,
        [
          userId,
          profile.cloud_id,
          `${profile.name} (imported)`,
          profile.pcp_version,
          encrypted.ciphertext,
          encrypted.iv,
          encrypted.tag,
          false,
        ]
      )

      const result = rowToProfile(newProfile)

      reply.status(201).send({
        ...result,
        personality, // Return unencrypted for confirmation
      })
    } catch (error: any) {
      request.log.error(error)
      reply.status(500).send({
        error: 'Failed to import profile',
        message: error.message,
      })
    }
  }
}
