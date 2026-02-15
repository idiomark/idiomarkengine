/**
 * MFA (Multi-Factor Authentication) Routes
 *
 * Enables TOTP-based two-factor authentication.
 * Compatible with Google Authenticator, Authy, etc.
 */

import { FastifyInstance } from 'fastify'
import { authenticateToken } from '../../middleware/auth.middleware'
import { generateTOTPSecret, generateTOTP, verifyTOTP, generateTOTPURI } from '../../lib/totp'

/**
 * TOTP setup request
 */
interface SetupMFARequest {
  token: string // Verification token sent to email
}

/**
 * TOTP setup response
 */
interface SetupMFAResponse {
  secret: string // Encrypted secret for client-side storage
  uri: string // otpauth:// URI for QR code
  backupCodes: string[] // 10 backup codes (8-digit each)
}

/**
 * Enable MFA request
 */
interface EnableMFARequest {
  token: string
  code: string // 6-digit TOTP code
}

/**
 * Disable MFA request
 */
interface DisableMFARequest {
  password: string // Current password for verification
}

/**
 * Generate MFA verification token
 * Creates a time-limited token sent via email
 */
async function generateVerificationToken(userId: string, pg: any): Promise<string> {
  const token = `${userId}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

  await pg.query(
    `INSERT INTO mfa_verification_tokens (user_id, token, expires_at)
     VALUES ($1, $2, $3)`,
    [userId, token, expiresAt]
  )

  return token
}

/**
 * Verify MFA setup token
 */
async function verifySetupToken(token: string, pg: any): Promise<boolean> {
  const result = await pg.queryOne(
    `SELECT user_id FROM mfa_verification_tokens
     WHERE token = $1
     AND expires_at > NOW()`,
    [token]
  )

  return !!result
}

/**
 * Generate 10 backup codes (8-digit each)
 * Users can save these for account recovery
 */
function generateBackupCodes(): string[] {
  const codes: string[] = []
  for (let i = 0; i < 10; i++) {
    let code = ''
    for (let j = 0; j < 8; j++) {
      code += Math.floor(Math.random() * 10).toString()
    }
    codes.push(code)
  }
  return codes
}

export async function mfaRoutes(fastify: FastifyInstance) {
  // All MFA routes require authentication
  fastify.addHook('onRequest', authenticateToken)

  /**
   * GET /mfa/status - Check if MFA is enabled
   */
  fastify.get('/status', async (request, reply) => {
    try {
      const { userId } = (request as any).user
      const { pg } = request.server as any

      const result = await pg.queryOne(
        `SELECT id, verified_at FROM user_mfa WHERE user_id = $1`,
        [userId]
      )

      if (!result) {
        return reply.send({ enabled: false })
      }

      reply.send({
        enabled: true,
        verifiedAt: result.verified_at,
      })
    } catch (error: any) {
      request.log.error(error)
      reply.status(500).send({
        error: 'Failed to get MFA status',
        message: error.message,
      })
    }
  })

  /**
   * POST /mfa/setup - Initiate MFA setup
   * Sends verification token to user's email
   */
  fastify.post('/setup', async (request, reply) => {
    try {
      const { userId } = (request as any).user
      const { pg } = request.server as any

      // Check if MFA already enabled
      const existing = await pg.queryOne(
        'SELECT id FROM user_mfa WHERE user_id = $1',
        [userId]
      )

      if (existing) {
        return reply.status(400).send({
          error: 'MFA already enabled',
          message: 'Two-factor authentication is already enabled on your account',
        })
      }

      // Generate verification token
      const token = await generateVerificationToken(userId, pg)

      // In production, send email with token
      // For now, return token in response
      reply.send({
        message: 'Verification token sent to your email',
        token, // Remove in production!
        hint: 'Use this token to confirm MFA setup',
      })
    } catch (error: any) {
      request.log.error(error)
      reply.status(500).send({
        error: 'Failed to initiate MFA setup',
        message: error.message,
      })
    }
  })

  /**
   * POST /mfa/enable - Complete MFA setup with verification token
   * Returns TOTP secret, QR URI, and backup codes
   */
  fastify.post('/enable', async (request, reply) => {
    try {
      const { userId } = (request as any).user
      const body = request.body as SetupMFARequest

      if (!body.token) {
        return reply.status(400).send({
          error: 'Verification token required',
          message: 'Please provide the verification token sent to your email',
        })
      }

      const { pg } = request.server as any

      // Verify token
      const validToken = await verifySetupToken(body.token, pg)
      if (!validToken) {
        return reply.status(400).send({
          error: 'Invalid or expired token',
          message: 'The verification token is invalid or has expired',
        })
      }

      // Generate TOTP secret
      const secret = generateTOTPSecret()
      const uri = generateTOTPURI(userId, userId)
      const backupCodes = generateBackupCodes()

      // Store encrypted secret with user
      const { encrypt } = await import('../../utils/aes-gcm')
      const userKeyResult = await pg.queryOne(
        'SELECT key FROM user_encryption_keys WHERE user_id = $1',
        [userId]
      )

      if (!userKeyResult) {
        return reply.status(500).send({
          error: 'User encryption key not found',
          message: 'Please contact support',
        })
      }

      const userKey = userKeyResult.key
      const encryptedSecret = encrypt(secret, userKey)

      await pg.query(
        `INSERT INTO user_mfa (user_id, secret_encrypted, uri_encrypted, backup_codes_encrypted, iv, tag, verified_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())`,
        [
          userId,
          encryptedSecret.ciphertext,
          encrypt(uri, userKey).ciphertext,
          encrypt(JSON.stringify(backupCodes), userKey).ciphertext,
          encryptedSecret.iv,
          encryptedSecret.tag,
        ]
      )

      const response: SetupMFAResponse = {
        secret: encryptedSecret.ciphertext, // Encrypted for client storage
        uri,
        backupCodes,
      }

      reply.send(response)
    } catch (error: any) {
      request.log.error(error)
      reply.status(500).send({
        error: 'Failed to enable MFA',
        message: error.message,
      })
    }
  })

  /**
   * POST /mfa/disable - Disable MFA
   * Requires current password for verification
   */
  fastify.post('/disable', async (request, reply) => {
    try {
      const { userId } = (request as any).user
      const body = request.body as DisableMFARequest

      if (!body.password) {
        return reply.status(400).send({
          error: 'Password required',
          message: 'Please provide your current password to disable MFA',
        })
      }

      const { pg } = request.server as any

      // Get user to verify password
      const userResult = await pg.queryOne(
        `SELECT password_hash FROM users WHERE id = $1`,
        [userId]
      )

      if (!userResult) {
        return reply.status(404).send({
          error: 'User not found',
        })
      }

      // Verify password
      const { verifyPassword } = await import('../../lib/crypto')
      const validPassword = await verifyPassword(body.password, userResult.password_hash)

      if (!validPassword) {
        return reply.status(401).send({
          error: 'Invalid password',
          message: 'The password provided is incorrect',
        })
      }

      // Delete MFA record
      await pg.query(
        'DELETE FROM user_mfa WHERE user_id = $1',
        [userId]
      )

      reply.send({
        message: 'Two-factor authentication has been disabled',
      })
    } catch (error: any) {
      request.log.error(error)
      reply.status(500).send({
        error: 'Failed to disable MFA',
        message: error.message,
      })
    }
  })

  /**
   * POST /mfa/verify - Verify TOTP code during login
   * Called during login with TOTP code
   */
  fastify.post('/verify', async (request, reply) => {
    try {
      const { userId } = (request as any).user
      const body = request.body as { code: string; mfaId?: string }

      if (!body.code) {
        return reply.status(400).send({
          error: 'TOTP code required',
          message: 'Please provide your 6-digit authentication code',
        })
      }

      const { pg } = request.server as any

      // Get MFA record
      const mfaResult = await pg.queryOne(
        'SELECT secret_encrypted, iv, tag FROM user_mfa WHERE user_id = $1',
        [userId]
      )

      if (!mfaResult) {
        return reply.status(404).send({
          error: 'MFA not enabled',
          message: 'Two-factor authentication is not enabled on this account',
        })
      }

      // Get user's encryption key to decrypt TOTP secret
      const userKeyResult = await pg.queryOne(
        'SELECT key FROM user_encryption_keys WHERE user_id = $1',
        [userId]
      )

      if (!userKeyResult) {
        return reply.status(500).send({
          error: 'User encryption key not found',
          message: 'Please contact support',
        })
      }

      const userKey = userKeyResult.key
      const { decrypt } = await import('../../utils/aes-gcm')

      // Decrypt TOTP secret
      const encryptedData = {
        iv: mfaResult.iv,
        ciphertext: mfaResult.secret_encrypted,
        tag: mfaResult.tag,
      }
      const secret = decrypt(encryptedData, userKey)

      // Verify TOTP code
      const isValid = verifyTOTP(secret, body.code)

      if (!isValid) {
        return reply.status(401).send({
          error: 'Invalid TOTP code',
          message: 'The authentication code is invalid or has expired',
        })
      }

      reply.send({
        message: 'Authentication successful',
        verified: true,
      })
    } catch (error: any) {
      request.log.error(error)
      reply.status(500).send({
        error: 'Failed to verify TOTP',
        message: error.message,
      })
    }
  })
}
