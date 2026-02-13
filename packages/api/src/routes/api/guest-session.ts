/**
 * Guest Session Routes
 *
 * API endpoints for guest session management.
 * Provides session creation, retrieval, update, and expiration.
 */

import { FastifyInstance } from 'fastify'
import { createGuestSession, getGuestSession, updateGuestSession, expireGuestSession } from '../../lib/session-store'

export async function guestSessionRoutes(fastify: FastifyInstance): Promise<void> {
  // Create a new guest session
  fastify.post('/guest-sessions', async (request, reply) => {
    const session = await createGuestSession()

    // Set cookie for subsequent requests
    reply.cookie('guest_session_id', session.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 3600, // 1 hour
      path: '/',
    })

    return reply.status(201).send({
      success: true,
      data: session,
    })
  })

  // Get a guest session by ID
  fastify.get('/guest-sessions/:id', async (request, reply) => {
    const { id } = request.params as { id: string }

    const session = await getGuestSession(id)

    if (!session) {
      return reply.status(404).send({
        success: false,
        error: 'Session not found or expired',
      })
    }

    return reply.send({
      success: true,
      data: session,
    })
  })

  // Update a guest session
  fastify.patch('/guest-sessions/:id', async (request, reply) => {
    const { id } = request.params as { id: string }
    const body = request.body as { pcpData?: any; results?: any }

    try {
      await updateGuestSession(id, body)

      const updated = await getGuestSession(id)

      return reply.send({
        success: true,
        data: updated,
      })
    } catch (error) {
      return reply.status(404).send({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update session',
      })
    }
  })

  // Expire/delete a guest session
  fastify.delete('/guest-sessions/:id', async (request, reply) => {
    const { id } = request.params as { id: string }

    await expireGuestSession(id)

    // Clear the cookie
    reply.clearCookie('guest_session_id', { path: '/' })

    return reply.send({
      success: true,
      message: 'Session expired',
    })
  })
}
