/**
 * /me Route
 *
 * Returns the current authenticated user from the session token.
 * This endpoint is optional - it returns user info if authenticated,
 * or a guest status if not authenticated.
 */

import { FastifyInstance } from 'fastify'
import { AuthenticatedUser } from '../../../middleware/auth'

/**
 * User response for authenticated users
 */
interface MeResponse {
  authenticated: boolean
  user?: {
    id: string
    email: string
    oauthProvider?: string
  }
}

/**
 * Register the /me route
 *
 * This route checks for a valid session_token cookie and returns
 * the user info if valid. It does NOT require authentication -
 * it simply returns the current auth status.
 */
export async function meRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.get('/me', async (request, reply): Promise<MeResponse> => {
    const token = request.cookies.session_token

    // No token = guest user
    if (!token) {
      return {
        authenticated: false,
      }
    }

    try {
      // Verify the token
      const decoded = request.server.jwt.verify<AuthenticatedUser>(token)

      return {
        authenticated: true,
        user: {
          id: decoded.userId,
          email: decoded.email,
          oauthProvider: decoded.oauthProvider,
        },
      }
    } catch (error) {
      // Invalid or expired token = guest user
      return {
        authenticated: false,
      }
    }
  })
}
