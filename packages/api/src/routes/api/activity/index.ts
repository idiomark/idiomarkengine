/**
 * Activity API Routes
 *
 * Endpoints for activity feed and Hall of Fame leaderboard.
 * - GET /api/v1/activity/recent - Get recent public activity
 * - GET /api/v1/activity/leaderboard - Get top contributors
 * - GET /api/v1/activity/user/:userId - Get user's activity
 * - POST /api/v1/activity/record - Record new event (requires auth)
 */

import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { ActivityService, CreateActivityEvent, ActivityEventType } from '../../../services/activity.service';

// ============================================================================
// Route Handlers
// ============================================================================

/**
 * GET /api/v1/activity/recent
 * Get recent public activity events
 */
async function getRecentActivity(
  request: FastifyRequest<{ Querystring: { limit?: number } }>,
  reply: FastifyReply
): Promise<void> {
  const { limit = 50 } = request.query;
  const cappedLimit = Math.min(limit, 100);

  try {
    const events = await ActivityService.getRecentEvents(request.server.pg, cappedLimit);
    reply.send({ success: true, events });
  } catch (error: any) {
    request.log.error({ error: error.message }, 'Failed to get recent activity');
    reply.status(500).send({
      success: false,
      error: 'Failed to get recent activity',
    });
  }
}

/**
 * GET /api/v1/activity/leaderboard
 * Get top contributors for Hall of Fame
 */
async function getLeaderboard(
  request: FastifyRequest<{ Querystring: { limit?: number } }>,
  reply: FastifyReply
): Promise<void> {
  const { limit = 10 } = request.query;
  const cappedLimit = Math.min(limit, 50);

  try {
    const leaderboard = await ActivityService.getLeaderboard(request.server.pg, cappedLimit);
    reply.send({ success: true, leaderboard });
  } catch (error: any) {
    request.log.error({ error: error.message }, 'Failed to get leaderboard');
    reply.status(500).send({
      success: false,
      error: 'Failed to get leaderboard',
    });
  }
}

/**
 * GET /api/v1/activity/user/:userId
 * Get activity events for a specific user
 */
async function getUserActivity(
  request: FastifyRequest<{
    Params: { userId: string };
    Querystring: { limit?: number };
  }>,
  reply: FastifyReply
): Promise<void> {
  const { userId } = request.params;
  const { limit = 50 } = request.query;
  const cappedLimit = Math.min(limit, 100);

  if (!userId) {
    reply.status(400).send({
      success: false,
      error: 'User ID is required',
    });
    return;
  }

  try {
    const [events, stats] = await Promise.all([
      ActivityService.getUserEvents(request.server.pg, userId, cappedLimit),
      ActivityService.getUserStats(request.server.pg, userId),
    ]);

    reply.send({
      success: true,
      events,
      stats,
    });
  } catch (error: any) {
    request.log.error({ error: error.message, userId }, 'Failed to get user activity');
    reply.status(500).send({
      success: false,
      error: 'Failed to get user activity',
    });
  }
}

/**
 * POST /api/v1/activity/record
 * Record a new activity event (requires authentication)
 */
async function recordActivity(
  request: FastifyRequest<{ Body: CreateActivityEvent }>,
  reply: FastifyReply
): Promise<void> {
  // Verify authentication
  const sessionToken = request.cookies.session_token;
  if (!sessionToken) {
    reply.status(401).send({
      success: false,
      error: 'Authentication required',
    });
    return;
  }

  let decoded;
  try {
    decoded = request.server.jwt.verify(sessionToken) as { userId: string };
  } catch {
    reply.status(401).send({
      success: false,
      error: 'Invalid or expired session',
    });
    return;
  }

  const body = request.body;

  // Validate required fields
  if (!body.eventType || !body.title) {
    reply.status(400).send({
      success: false,
      error: 'eventType and title are required',
    });
    return;
  }

  // Validate event type
  const validTypes: ActivityEventType[] = ['contribution', 'achievement', 'milestone', 'social'];
  if (!validTypes.includes(body.eventType)) {
    reply.status(400).send({
      success: false,
      error: `eventType must be one of: ${validTypes.join(', ')}`,
    });
    return;
  }

  try {
    // Use authenticated user's ID (ignore body.userId for security)
    const event = await ActivityService.recordEvent(request.server.pg, {
      ...body,
      userId: decoded.userId,
    });

    request.log.info({ userId: decoded.userId, eventType: body.eventType }, 'Activity event recorded');

    reply.status(201).send({
      success: true,
      event,
    });
  } catch (error: any) {
    request.log.error({ error: error.message }, 'Failed to record activity');
    reply.status(500).send({
      success: false,
      error: 'Failed to record activity',
    });
  }
}

// ============================================================================
// Route Registration
// ============================================================================

export async function activityRoutes(fastify: FastifyInstance): Promise<void> {
  // Public routes
  fastify.get('/recent', getRecentActivity);
  fastify.get('/leaderboard', getLeaderboard);
  fastify.get('/user/:userId', getUserActivity);

  // Protected routes
  fastify.post('/record', recordActivity);
}
