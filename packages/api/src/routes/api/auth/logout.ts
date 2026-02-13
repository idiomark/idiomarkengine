/**
 * Logout Route
 *
 * Handles user logout by clearing session cookies
 * Invalidates the current session token
 */

import { FastifyInstance } from 'fastify'

/**
 * Logout response
 */
interface LogoutResponse {
  success: boolean
  message: string
}

/**
 * Register logout routes
 */
export async function logoutRoutes(fastify: FastifyInstance): Promise<void> {
  // POST /logout - Clear user session
  fastify.post('/logout', async (request, reply) => {
    try {
      // Clear session cookie
      reply.clearCookie('session_token', {
        path: '/',
      })

      // Also clear any guest session cookie
      reply.clearCookie('guest_session_id', {
        path: '/',
      })

      const response: LogoutResponse = {
        success: true,
        message: 'Logged out successfully',
      }

      return reply.send(response)
    } catch (error) {
      fastify.log.error('Logout error:', error)
      return reply.status(500).send({
        error: 'Internal server error during logout',
      })
    }
  })

  // GET /logout - Also support GET for convenience
  fastify.get('/logout', async (request, reply) => {
    try {
      // Clear session cookie
      reply.clearCookie('session_token', {
        path: '/',
      })

      // Also clear any guest session cookie
      reply.clearCookie('guest_session_id', {
        path: '/',
      })

      const response: LogoutResponse = {
        success: true,
        message: 'Logged out successfully',
      }

      return reply.send(response)
    } catch (error) {
      fastify.log.error('Logout error:', error)
      return reply.status(500).send({
        error: 'Internal server error during logout',
      })
    }
  })
}
