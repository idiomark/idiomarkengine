/**
 * Login Route
 *
 * Handles user authentication with email and password
 * Returns JWT session tokens for authenticated users
 */

import { FastifyInstance } from 'fastify'
// verifyUserPassword lives in the user store (it loads the stored hash via
// getUserByEmail); lib/crypto only exports the raw hashPassword/verifyPassword.
import { getUserByEmail, initUserStore, verifyUserPassword } from '../../../lib/user-store'

// Initialize user store (will be called from main server)
export function initLoginRoute(db: any): void {
  initUserStore(db)
}

/**
 * Login request body
 */
interface LoginRequest {
  email: string
  password: string
}

/**
 * Login response
 */
interface LoginResponse {
  user: {
    id: string
    email: string
  }
  sessionToken: string
}

/**
 * Register login routes
 */
export async function loginRoutes(fastify: FastifyInstance): Promise<void> {
  // POST /login - Authenticate user and create session
  fastify.post('/login', async (request, reply) => {
    try {
      const body = request.body as LoginRequest

      // Validate required fields
      if (!body.email || !body.password) {
        return reply.status(400).send({
          error: 'Email and password are required',
        })
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(body.email)) {
        return reply.status(400).send({
          error: 'Invalid email format',
        })
      }

      // Get user and verify password
      const user = await getUserByEmail(body.email)
      if (!user) {
        return reply.status(401).send({
          error: 'Invalid email or password',
        })
      }

      const isValidPassword = await verifyUserPassword(body.email, body.password)
      if (!isValidPassword) {
        return reply.status(401).send({
          error: 'Invalid email or password',
        })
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
      const response: LoginResponse = {
        user: {
          id: user.id,
          email: user.email,
        },
        sessionToken,
      }

      return reply.status(201).send(response)
    } catch (error) {
      fastify.log.error({ err: error }, 'Login error')
      return reply.status(500).send({
        error: 'Internal server error during login',
      })
    }
  })
}
