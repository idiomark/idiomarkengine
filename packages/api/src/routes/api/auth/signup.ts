/**
 * Signup Route
 *
 * Handles user registration with email/password authentication
 * Supports guest session data migration to new user accounts
 */

import { FastifyInstance } from 'fastify'
import { createUser, getUserByEmail, initUserStore, saveMigratedData } from '../../../lib/user-store'
import { hashPassword } from '../../../lib/crypto'
import { getGuestSession, expireGuestSession } from '../../../lib/session-store'
import { awardCrystals } from '../../../../crystals/dist/events/emitter.js'

// Lazy import crystal engine to avoid circular dependency
let crystalEngine: any = null
function getCrystalEngine() {
  if (!crystalEngine) {
    // Import dynamically to avoid initialization order issues
    const crystalsModule = require('../../crystals/checkin.routes')
    crystalEngine = crystalsModule.crystalEngine
  }
  return crystalEngine
}

// Initialize user store (will be called from main server)
export function initSignupRoute(db: any): void {
  initUserStore(db)
}

/**
 * Signup request body
 */
interface SignupRequest {
  email: string
  password: string
  consents: {
    dataProcessing: boolean
    marketing?: boolean
  }
}

/**
 * Signup response
 */
interface SignupResponse {
  userId: string
  sessionToken: string
  migratedData?: any
}

/**
 * Register signup routes
 */
export async function signupRoutes(fastify: FastifyInstance): Promise<void> {
  // POST /signup - Create a new user account
  fastify.post('/signup', async (request, reply) => {
    try {
      const body = request.body as SignupRequest

      // Validate required fields
      if (!body.email || !body.password || !body.consents) {
        return reply.status(400).send({
          error: 'Email, password, and consents are required',
        })
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(body.email)) {
        return reply.status(400).send({
          error: 'Invalid email format',
        })
      }

      // Validate password strength (minimum 8 characters)
      if (body.password.length < 8) {
        return reply.status(400).send({
          error: 'Password must be at least 8 characters long',
        })
      }

      // Validate required consents
      if (!body.consents.dataProcessing) {
        return reply.status(400).send({
          error: 'Data processing consent is required',
        })
      }

      // Check if user already exists
      const existingUser = await getUserByEmail(body.email)
      if (existingUser) {
        return reply.status(409).send({
          error: 'User with this email already exists',
        })
      }

      // Hash password
      const passwordHash = await hashPassword(body.password)

      // Create user with consents
      const consents = {
        gdprConsentAt: body.consents.dataProcessing ? new Date() : undefined,
        marketingConsentAt: body.consents.marketing ? new Date() : null,
      }

      const user = await createUser(body.email, passwordHash, consents)

      // Award signup crystals
      try {
        const engine = getCrystalEngine()
        await awardCrystals(engine, 'user.signup', user.id, { timestamp: new Date() })
      } catch (error) {
        // Log but don't fail signup if crystal awarding fails
        console.error('Failed to award signup crystals:', error)
      }

      // Check for guest session handoff
      const guestSessionId = request.cookies?.guest_session_id
      let migratedData = null

      if (guestSessionId) {
        const guestSession = await getGuestSession(guestSessionId)

        if (guestSession?.pcpData || guestSession?.results) {
          // Migrate guest data to user account
          migratedData = {
            pcpData: guestSession.pcpData,
            results: guestSession.results,
          }

          // Save migrated data to user account
          await saveMigratedData(user.id, migratedData)

          // Expire guest session after successful migration
          await expireGuestSession(guestSessionId)

          // Clear guest session cookie
          reply.clearCookie('guest_session_id', { path: '/' })
        }
      }

      // Create session token using Fastify JWT
      const sessionToken = fastify.jwt.sign({
        userId: user.id,
        email: user.email,
      })

      // Set session cookie
      reply.cookie('session_token', sessionToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60, // 7 days
        path: '/',
      })

      // Return success response
      const response: SignupResponse = {
        userId: user.id,
        sessionToken,
      }

      if (migratedData) {
        response.migratedData = migratedData
      }

      return reply.status(201).send(response)
    } catch (error) {
      fastify.log.error('Signup error:')
      return reply.status(500).send({
        error: 'Internal server error during signup',
      })
    }
  })
}
