/**
 * Activity Service
 *
 * Handles activity events for the Hall of Fame and activity feed.
 * Tracks contributions, achievements, milestones, and social events.
 */

import { FastifyRequest } from 'fastify';
import { emitCrystalEvent } from '@pcp/crystals/events/emitter';

// ============================================================================
// Types
// ============================================================================

export type ActivityEventType = 'contribution' | 'achievement' | 'milestone' | 'social';

export interface ActivityEvent {
  id: string;
  userId: string;
  eventType: ActivityEventType;
  title: string;
  description?: string;
  metadata?: Record<string, unknown>;
  points: number;
  createdAt: Date;
}

export interface CreateActivityEvent {
  userId: string;
  eventType: ActivityEventType;
  title: string;
  description?: string;
  metadata?: Record<string, unknown>;
  points: number;
}

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  avatarUrl: string;
  totalPoints: number;
  eventCount: number;
}

export interface UserStats {
  totalPoints: number;
  eventCount: number;
  rank: number;
}

// ============================================================================
// Activity Service
// ============================================================================

export class ActivityService {
  /**
   * Record a new activity event
   */
  static async recordEvent(
    pg: any,
    event: CreateActivityEvent
  ): Promise<ActivityEvent> {
    const result = await pg.query(
      `INSERT INTO activity_events (user_id, event_type, title, description, metadata, points, service)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, user_id as "userId", event_type as "eventType", title, description, metadata, points, created_at as "createdAt"`,
      [
        event.userId,
        event.eventType,
        event.title,
        event.description || null,
        event.metadata ? JSON.stringify(event.metadata) : null,
        event.points || 0,
        'pcp-cloud', // Default service
      ]
    );

    const recordedEvent = result.rows[0];

    // Award crystals for certain activity types
    // Skip for 'social' type to avoid double-counting with forum posts
    if (event.eventType !== 'social') {
      try {
        // Map activity event types to crystal event types
        const crystalEventType = event.eventType === 'contribution'
          ? 'activity.contribution'
          : event.eventType === 'achievement'
          ? 'activity.achievement'
          : 'activity.milestone';

        emitCrystalEvent(crystalEventType as any, event.userId, {
          activityId: recordedEvent.id,
          eventType: event.eventType,
          points: event.points,
          timestamp: new Date()
        });
      } catch (error) {
        // Log but don't fail the activity recording
        console.error('Failed to award activity crystals:', error);
      }
    }

    return recordedEvent;
  }

  /**
   * Get recent activity events (public feed)
   */
  static async getRecentEvents(
    pg: any,
    limit: number = 50
  ): Promise<(ActivityEvent & { displayName: string; avatarUrl: string })[]> {
    const result = await pg.query(
      `SELECT
        a.id,
        a.user_id as "userId",
        a.event_type as "eventType",
        a.title,
        a.description,
        a.metadata,
        a.points,
        a.created_at as "createdAt",
        u.display_name as "displayName",
        u.avatar_url as "avatarUrl"
       FROM activity_events a
       JOIN users u ON a.user_id = u.id
       ORDER BY a.created_at DESC
       LIMIT $1`,
      [limit]
    );

    return result.rows;
  }

  /**
   * Get activity events for a specific user
   */
  static async getUserEvents(
    pg: any,
    userId: string,
    limit: number = 50
  ): Promise<ActivityEvent[]> {
    const result = await pg.query(
      `SELECT
        id,
        user_id as "userId",
        event_type as "eventType",
        title,
        description,
        metadata,
        points,
        created_at as "createdAt"
       FROM activity_events
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT $2`,
      [userId, limit]
    );

    return result.rows;
  }

  /**
   * Get leaderboard (top contributors)
   */
  static async getLeaderboard(
    pg: any,
    limit: number = 10
  ): Promise<LeaderboardEntry[]> {
    const result = await pg.query(
      `SELECT
        a.user_id as "userId",
        u.display_name as "displayName",
        u.avatar_url as "avatarUrl",
        SUM(a.points) as "totalPoints",
        COUNT(a.id) as "eventCount"
       FROM activity_events a
       JOIN users u ON a.user_id = u.id
       GROUP BY a.user_id, u.display_name, u.avatar_url
       ORDER BY SUM(a.points) DESC
       LIMIT $1`,
      [limit]
    );

    return result.rows;
  }

  /**
   * Get stats for a specific user
   */
  static async getUserStats(
    pg: any,
    userId: string
  ): Promise<UserStats | null> {
    // Get user's total points and event count
    const statsResult = await pg.query(
      `SELECT
        COALESCE(SUM(points), 0) as "totalPoints",
        COUNT(id) as "eventCount"
       FROM activity_events
       WHERE user_id = $1`,
      [userId]
    );

    if (statsResult.rows.length === 0) {
      return null;
    }

    const { totalPoints, eventCount } = statsResult.rows[0];

    // Get user's rank
    const rankResult = await pg.query(
      `SELECT COUNT(*) + 1 as rank
       FROM (
         SELECT user_id, SUM(points) as total
         FROM activity_events
         GROUP BY user_id
         HAVING SUM(points) > $1
       ) ranked`,
      [totalPoints]
    );

    const rank = parseInt(rankResult.rows[0]?.rank || '1', 10);

    return {
      totalPoints: parseInt(totalPoints, 10),
      eventCount: parseInt(eventCount, 10),
      rank,
    };
  }

  /**
   * Delete an activity event (admin only)
   */
  static async deleteEvent(
    pg: any,
    eventId: string,
    userId: string
  ): Promise<boolean> {
    const result = await pg.query(
      `DELETE FROM activity_events
       WHERE id = $1 AND user_id = $2`,
      [eventId, userId]
    );

    return result.rowCount > 0;
  }
}
