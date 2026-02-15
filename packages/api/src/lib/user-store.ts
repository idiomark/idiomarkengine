/**
 * User Store
 *
 * Manages user data persistence with PostgreSQL database
 * Supports both OAuth and email/password authentication methods
 */

import { hashPassword, verifyPassword, generateEncryptionKey } from './crypto'

// Use any type for database connection to work with both real pg and mock
let pool: any = null

/**
 * Initialize the user store with database connection
 * This should be called when the Fastify Postgres plugin is ready
 */
export function initUserStore(db: any): void {
  pool = db
}

/**
 * Get the database pool, throwing if not initialized
 */
function getPool(): any {
  if (!pool) {
    throw new Error('User store not initialized. Call initUserStore() first.')
  }
  return pool
}

/**
 * User consent data
 */
export interface UserConsents {
  gdprConsentAt?: Date
  marketingConsentAt?: Date | null
}

/**
 * User data structure
 */
export interface User {
  id: string
  email: string
  createdAt: Date
  gdprConsentAt?: Date
  marketingConsentAt?: Date | null
}

/**
 * Create a new user with email and password
 * @param email - User's email address
 * @param passwordHash - Hashed password
 * @param consents - User consents (GDPR, marketing)
 * @returns Promise<User> The created user
 */
export async function createUser(
  email: string,
  passwordHash: string,
  consents?: UserConsents
): Promise<User> {
  const client = getPool()

  const result = await client.query(
    `INSERT INTO users (email, password_hash, gdpr_consent_at, marketing_consent_at)
     VALUES ($1, $2, $3, $4)
     RETURNING id, email, created_at, gdpr_consent_at, marketing_consent_at`,
    [
      email,
      passwordHash,
      consents?.gdprConsentAt || null,
      consents?.marketingConsentAt || null,
    ]
  )

  const user = result.rows[0]

  // Create encryption key for this user
  const encryptionKey = generateEncryptionKey()
  await client.query(
    `INSERT INTO user_encryption_keys (user_id, key, algorithm)
     VALUES ($1, $2, $3)`,
    [user.id, encryptionKey, 'aes-256-gcm']
  )

  return {
    id: user.id,
    email: user.email,
    createdAt: user.created_at,
    gdprConsentAt: user.gdpr_consent_at,
    marketingConsentAt: user.marketing_consent_at,
  }
}

/**
 * Get a user by email
 * @param email - User's email address
 * @returns Promise<User | null> The user if found, null otherwise
 */
export async function getUserByEmail(email: string): Promise<User & { passwordHash: string } | null> {
  const client = getPool()

  const result = await client.query(
    `SELECT id, email, password_hash, created_at, gdpr_consent_at, marketing_consent_at
     FROM users
     WHERE email = $1`,
    [email]
  )

  if (result.rows.length === 0) {
    return null
  }

  const user = result.rows[0]
  return {
    id: user.id,
    email: user.email,
    passwordHash: user.password_hash,
    createdAt: user.created_at,
    gdprConsentAt: user.gdpr_consent_at,
    marketingConsentAt: user.marketing_consent_at,
  }
}

/**
 * Verify a user's password
 * @param email - User's email address
 * @param password - Plain text password to verify
 * @returns Promise<boolean> True if password is correct
 */
export async function verifyUserPassword(email: string, password: string): Promise<boolean> {
  const user = await getUserByEmail(email)
  if (!user) {
    return false
  }

  return await verifyPassword(password, user.passwordHash)
}

/**
 * Get user by ID
 * @param userId - User's UUID
 * @returns Promise<User | null> The user if found, null otherwise
 */
export async function getUserById(userId: string): Promise<User | null> {
  const client = getPool()

  const result = await client.query(
    `SELECT id, email, created_at, gdpr_consent_at, marketing_consent_at
     FROM users
     WHERE id = $1`,
    [userId]
  )

  if (result.rows.length === 0) {
    return null
  }

  const user = result.rows[0]
  return {
    id: user.id,
    email: user.email,
    createdAt: user.created_at,
    gdprConsentAt: user.gdpr_consent_at,
    marketingConsentAt: user.marketing_consent_at,
  }
}

/**
 * Get user's encryption key
 * @param userId - User's UUID
 * @returns Promise<string | null> The encryption key if found, null otherwise
 */
export async function getUserEncryptionKey(userId: string): Promise<string | null> {
  const client = getPool()

  const result = await client.query(
    `SELECT key
     FROM user_encryption_keys
     WHERE user_id = $1`,
    [userId]
  )

  if (result.rows.length === 0) {
    return null
  }

  return result.rows[0].key
}

/**
 * Save migrated guest session data to user's profile
 * @param userId - User's UUID
 * @param migratedData - Data migrated from guest session
 */
export async function saveMigratedData(
  userId: string,
  migratedData: { pcpData?: any; results?: any }
): Promise<void> {
  const client = getPool()

  // Only save if there's actual PCP data (not just results)
  if (!migratedData.pcpData) {
    console.log(`No PCP data to migrate for user ${userId}`)
    return
  }

  try {
    // Check if user already has a profile (to avoid duplicates)
    const existing = await client.query(
      `SELECT id FROM profiles WHERE user_id = $1 LIMIT 1`,
      [userId]
    )

    if (existing.rows.length > 0) {
      console.log(`User ${userId} already has a profile, skipping migration`)
      return
    }

    // Get user's encryption key
    const keyResult = await client.query(
      `SELECT key FROM user_encryption_keys WHERE user_id = $1`,
      [userId]
    )

    if (keyResult.rows.length === 0) {
      console.error(`No encryption key found for user ${userId}`)
      return
    }

    const userKey = keyResult.rows[0].key

    // Import encryption utilities dynamically to avoid circular dependency
    const { encrypt } = await import('../utils/aes-gcm')

    // Encrypt migrated PCP data with user's key
    const encrypted = encrypt(migratedData.pcpData, userKey)

    // Determine PCP version from data
    const pcpVersion = migratedData.pcpData?.pcp || '1.0.0'

    // Create profile from migrated data
    await client.query(
      `INSERT INTO profiles (
         user_id, cloud_id, name, pcp_version,
         personality_encrypted, iv, tag, encrypted_at, is_public
       )
       VALUES ($1, $2, $3, $4, $5, $6, NOW(), $7)`,
      [
        userId,
        `pcp_${userId}_migrated`,
        `Migrated Profile (${new Date().toISOString()})`,
        pcpVersion,
        encrypted.ciphertext,
        encrypted.iv,
        encrypted.tag,
        false, // Not public by default
      ]
    )

    console.log(`Successfully migrated guest session data to profile for user ${userId}`)
  } catch (error) {
    console.error(`Failed to save migrated data for user ${userId}:`, error)
  }
}
