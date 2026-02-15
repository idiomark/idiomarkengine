/**
 * PCPA (PCP Analytics) Service
 *
 * Handles storage and retrieval of behavioral analytics data
 */

import { FastifyRequest, FastifyReply } from 'fastify';
import { v4 as uuidv4 } from 'uuid';

// ============================================================================
// TYPES
// ============================================================================

export interface RecordEventRequest {
  human_pcp_id: string;
  robot_id?: string;
  event_type: string;
  context?: {
    location?: string;
    duration_seconds?: number;
    interaction_quality?: number;
    [key: string]: unknown;
  };
  outcome?: {
    success?: boolean;
    satisfaction_score?: number;
    task_completed?: boolean;
    [key: string]: unknown;
  };
  metadata?: Record<string, unknown>;
}

export interface GetEventsQuery {
  from?: string;
  to?: string;
  limit?: number;
  offset?: number;
  event_type?: string;
  robot_id?: string;
}

export interface UpdateEffectivenessRequest {
  human_pcp_id: string;
  effectiveness_score: number;
  satisfaction_score?: number;
  task_completed?: boolean;
}

export interface AnalyticsSummary {
  total_events: number;
  by_event_type: Record<string, number>;
  by_robot: Record<string, { count: number; avg_satisfaction: number }>;
  robot_effectiveness: Record<string, {
    interactions: number;
    avg_effectiveness: number;
    avg_satisfaction: number;
  }>;
  time_range?: {
    first_event?: string;
    last_event?: string;
  };
}

// ============================================================================
// IN-MEMORY STORAGE (would be PostgreSQL in production)
// ============================================================================

interface StoredEvent {
  event_id: string;
  timestamp: string;
  human_pcp_id: string;
  robot_id?: string;
  event_type: string;
  context?: Record<string, unknown>;
  outcome?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

// In-memory storage
const eventsStore: Map<string, StoredEvent[]> = new Map();
const effectivenessStore: Map<string, Map<string, { interactions: number; total_effectiveness: number; total_satisfaction: number }>> = new Map();

// ============================================================================
// PCPA SERVICE
// ============================================================================

export class PCPAService {
  /**
   * Record an interaction event
   */
  static async recordEvent(
    request: FastifyRequest<{ Body: RecordEventRequest }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const body = request.body;

      // Validate required fields
      if (!body.human_pcp_id) {
        return reply.status(400).send({
          error: 'human_pcp_id is required'
        });
      }

      const validEventTypes = [
        'robot_interaction',
        'preference_change',
        'feedback_submitted',
        'match_accepted',
        'match_rejected'
      ];

      if (!body.event_type || !validEventTypes.includes(body.event_type)) {
        return reply.status(400).send({
          error: `event_type must be one of: ${validEventTypes.join(', ')}`
        });
      }

      // Create event
      const event: StoredEvent = {
        event_id: uuidv4(),
        timestamp: new Date().toISOString(),
        human_pcp_id: body.human_pcp_id,
        robot_id: body.robot_id,
        event_type: body.event_type,
        context: body.context,
        outcome: body.outcome,
        metadata: body.metadata
      };

      // Store event
      if (!eventsStore.has(body.human_pcp_id)) {
        eventsStore.set(body.human_pcp_id, []);
      }
      eventsStore.get(body.human_pcp_id)!.push(event);

      reply.status(201).send({
        success: true,
        event_id: event.event_id,
        timestamp: event.timestamp
      });
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to record event',
        message: error.message
      });
    }
  }

  /**
   * Get events for a human
   */
  static async getEvents(
    request: FastifyRequest<{
      Params: { human_pcp_id: string };
      Querystring: GetEventsQuery;
    }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { human_pcp_id } = request.params;
      const query = request.query;

      let events = eventsStore.get(human_pcp_id) || [];

      // Filter by time range
      if (query.from) {
        const fromTime = new Date(query.from).getTime();
        events = events.filter(e => new Date(e.timestamp).getTime() >= fromTime);
      }
      if (query.to) {
        const toTime = new Date(query.to).getTime();
        events = events.filter(e => new Date(e.timestamp).getTime() <= toTime);
      }

      // Filter by event_type
      if (query.event_type) {
        events = events.filter(e => e.event_type === query.event_type);
      }

      // Filter by robot_id
      if (query.robot_id) {
        events = events.filter(e => e.robot_id === query.robot_id);
      }

      // Calculate summary
      const byEventType: Record<string, number> = {};
      const byRobot: Record<string, { count: number; total_satisfaction: number }> = {};

      for (const event of events) {
        byEventType[event.event_type] = (byEventType[event.event_type] || 0) + 1;

        if (event.robot_id) {
          if (!byRobot[event.robot_id]) {
            byRobot[event.robot_id] = { count: 0, total_satisfaction: 0 };
          }
          byRobot[event.robot_id].count++;
          if (event.outcome?.satisfaction_score) {
            byRobot[event.robot_id].total_satisfaction += event.outcome.satisfaction_score as number;
          }
        }
      }

      const summary = {
        total_events: events.length,
        by_event_type: byEventType,
        by_robot: Object.fromEntries(
          Object.entries(byRobot).map(([id, data]) => [
            id,
            {
              count: data.count,
              avg_satisfaction: data.count > 0 ? data.total_satisfaction / data.count : 0
            }
          ])
        ),
        time_range: events.length > 0 ? {
          first_event: events[0].timestamp,
          last_event: events[events.length - 1].timestamp
        } : undefined
      };

      // Paginate
      const limit = query.limit || 50;
      const offset = query.offset || 0;
      const paginatedEvents = events.slice(offset, offset + limit);

      reply.send({
        events: paginatedEvents,
        summary,
        pagination: {
          total: events.length,
          limit,
          offset,
          has_more: offset + limit < events.length
        }
      });
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to get events',
        message: error.message
      });
    }
  }

  /**
   * Get aggregated analytics
   */
  static async getAnalytics(
    request: FastifyRequest<{ Params: { human_pcp_id: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { human_pcp_id } = request.params;
      const events = eventsStore.get(human_pcp_id) || [];

      // Aggregate by event type
      const byEventType: Record<string, number> = {};
      for (const event of events) {
        byEventType[event.event_type] = (byEventType[event.event_type] || 0) + 1;
      }

      // Aggregate robot effectiveness
      const robotEffectiveness: AnalyticsSummary['robot_effectiveness'] = {};
      const robotData = effectivenessStore.get(human_pcp_id);

      if (robotData) {
        for (const [robotId, data] of robotData) {
          robotEffectiveness[robotId] = {
            interactions: data.interactions,
            avg_effectiveness: data.interactions > 0 ? data.total_effectiveness / data.interactions : 0,
            avg_satisfaction: data.interactions > 0 ? data.total_satisfaction / data.interactions : 0
          };
        }
      }

      const summary: AnalyticsSummary = {
        total_events: events.length,
        by_event_type: byEventType,
        by_robot: {},
        robot_effectiveness: robotEffectiveness,
        time_range: events.length > 0 ? {
          first_event: events[0].timestamp,
          last_event: events[events.length - 1].timestamp
        } : undefined
      };

      reply.send(summary);
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to get analytics',
        message: error.message
      });
    }
  }

  /**
   * Update robot effectiveness score
   */
  static async updateEffectiveness(
    request: FastifyRequest<{
      Params: { robot_id: string };
      Body: UpdateEffectivenessRequest;
    }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { robot_id } = request.params;
      const body = request.body;

      if (!body.human_pcp_id) {
        return reply.status(400).send({
          error: 'human_pcp_id is required'
        });
      }

      // Validate scores
      if (body.effectiveness_score < 0 || body.effectiveness_score > 1) {
        return reply.status(400).send({
          error: 'effectiveness_score must be between 0 and 1'
        });
      }

      // Store effectiveness data
      if (!effectivenessStore.has(body.human_pcp_id)) {
        effectivenessStore.set(body.human_pcp_id, new Map());
      }

      const humanRobots = effectivenessStore.get(body.human_pcp_id)!;
      if (!humanRobots.has(robot_id)) {
        humanRobots.set(robot_id, {
          interactions: 0,
          total_effectiveness: 0,
          total_satisfaction: 0
        });
      }

      const data = humanRobots.get(robot_id)!;
      data.interactions++;
      data.total_effectiveness += body.effectiveness_score;
      if (body.satisfaction_score !== undefined) {
        data.total_satisfaction += body.satisfaction_score;
      }

      reply.send({
        success: true,
        robot_id,
        avg_effectiveness: data.total_effectiveness / data.interactions,
        total_interactions: data.interactions
      });
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to update effectiveness',
        message: error.message
      });
    }
  }

  /**
   * Clear all data (for testing)
   */
  static clearAllData(): void {
    eventsStore.clear();
    effectivenessStore.clear();
  }
}
