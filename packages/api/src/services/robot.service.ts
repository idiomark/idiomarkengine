/**
 * Robot Service
 *
 * Handles CRUD operations for robot profiles and matching
 */

import { FastifyRequest, FastifyReply } from 'fastify';
import type {
  RobotProfileResponse,
  CreateRobotProfileRequest,
  UpdateRobotProfileRequest,
  MatchRobotsRequest,
  MatchRobotsResponse,
  RobotMatchScore,
  ListRobotsQuery,
  ListRobotsResponse,
  UpdatePerformanceMetricsRequest,
  PerformanceMetricsResponse
} from '../types';
import { generateId } from '../utils/database';
import { findBestMatches, ALGORITHM_VERSION } from '@idiomark/core';

export class RobotService {
  /**
   * List all robot profiles with optional filtering
   */
  static async listRobots(
    request: FastifyRequest<{ Querystring: ListRobotsQuery }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { userId } = (request as any).user;
      const query = request.query;

      const limit = Math.min(query.limit || 50, 100);
      const offset = query.offset || 0;

      const { pg } = request.server as any;

      // Build WHERE clauses
      const conditions: string[] = ['user_id = $1'];
      const params: any[] = [userId];
      let paramIndex = 2;

      if (query.manufacturer) {
        conditions.push(`manufacturer ILIKE $${paramIndex}`);
        params.push(`%${query.manufacturer}%`);
        paramIndex++;
      }

      if (query.model) {
        conditions.push(`model ILIKE $${paramIndex}`);
        params.push(`%${query.model}%`);
        paramIndex++;
      }

      if (query.public_only) {
        conditions.push('is_public = true');
      }

      const whereClause = conditions.join(' AND ');

      // Get total count
      const countResult = await pg.queryOne(
        `SELECT COUNT(*) as count FROM robot_profiles WHERE ${whereClause}`,
        params
      );
      const totalCount = parseInt(countResult.count);

      // Get paginated results
      const sortColumn = query.sort_by || 'created_at';
      const sortOrder = query.sort_order || 'desc';
      params.push(limit, offset);

      const result = await pg.query(
        `SELECT * FROM robot_profiles
         WHERE ${whereClause}
         ORDER BY ${sortColumn} ${sortOrder}
         LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
        params
      );

      const robots: RobotProfileResponse[] = result.map((row: any) => ({
        id: row.id,
        cloud_id: row.cloud_id,
        name: row.name,
        manufacturer: row.manufacturer,
        model: row.model,
        robot_persona: row.robot_persona,
        capabilities: row.capabilities || [],
        performance_metrics: row.performance_metrics,
        created_at: row.created_at.toISOString(),
        updated_at: row.updated_at.toISOString(),
        is_public: row.is_public
      }));

      const response: ListRobotsResponse = {
        robots,
        total_count: totalCount,
        page: Math.floor(offset / limit) + 1,
        per_page: limit,
        has_more: offset + limit < totalCount
      };

      reply.send(response);
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to list robots',
        message: error.message,
      });
    }
  }

  /**
   * Get a single robot profile by ID
   */
  static async getRobotProfile(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { id } = request.params;
      const { userId } = (request as any).user;

      const { pg } = request.server as any;
      const row = await pg.queryOne(
        `SELECT * FROM robot_profiles
         WHERE id = $1 AND (user_id = $2 OR is_public = true)`,
        [id, userId]
      );

      if (!row) {
        return reply.status(404).send({
          error: 'Robot not found',
          message: 'The requested robot profile does not exist or you do not have access to it',
        });
      }

      const response: RobotProfileResponse = {
        id: row.id,
        cloud_id: row.cloud_id,
        name: row.name,
        manufacturer: row.manufacturer,
        model: row.model,
        robot_persona: row.robot_persona,
        capabilities: row.capabilities || [],
        performance_metrics: row.performance_metrics,
        created_at: row.created_at.toISOString(),
        updated_at: row.updated_at.toISOString(),
        is_public: row.is_public
      };

      reply.send(response);
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to get robot profile',
        message: error.message,
      });
    }
  }

  /**
   * Create a new robot profile
   */
  static async createRobotProfile(
    request: FastifyRequest<{ Body: CreateRobotProfileRequest }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { userId } = (request as any).user;
      const body = request.body;

      const { pg } = request.server as any;

      // Generate IDs
      const id = generateId();
      const cloudId = generateId();

      // Insert robot profile
      const row = await pg.queryOne(
        `INSERT INTO robot_profiles (
          id, user_id, cloud_id, name, manufacturer, model,
          robot_persona, capabilities, is_public, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())
        RETURNING *`,
        [
          id,
          userId,
          cloudId,
          body.name,
          body.manufacturer,
          body.model,
          JSON.stringify(body.robot_persona),
          JSON.stringify(body.capabilities || []),
          body.is_public ?? true
        ]
      );

      const response: RobotProfileResponse = {
        id: row.id,
        cloud_id: row.cloud_id,
        name: row.name,
        manufacturer: row.manufacturer,
        model: row.model,
        robot_persona: row.robot_persona,
        capabilities: row.capabilities || [],
        created_at: row.created_at.toISOString(),
        updated_at: row.updated_at.toISOString(),
        is_public: row.is_public
      };

      reply.status(201).send(response);
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to create robot profile',
        message: error.message,
      });
    }
  }

  /**
   * Update an existing robot profile
   */
  static async updateRobotProfile(
    request: FastifyRequest<{ Params: { id: string }; Body: UpdateRobotProfileRequest }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { id } = request.params;
      const { userId } = (request as any).user;
      const body = request.body;

      const { pg } = request.server as any;

      // Check ownership
      const existing = await pg.queryOne(
        'SELECT id FROM robot_profiles WHERE id = $1 AND user_id = $2',
        [id, userId]
      );

      if (!existing) {
        return reply.status(404).send({
          error: 'Robot not found',
          message: 'Robot profile not found or you do not have permission to update it',
        });
      }

      // Build update query
      const updates: string[] = ['updated_at = NOW()'];
      const params: any[] = [];
      let paramIndex = 1;

      if (body.name !== undefined) {
        updates.push(`name = $${paramIndex}`);
        params.push(body.name);
        paramIndex++;
      }

      if (body.robot_persona !== undefined) {
        updates.push(`robot_persona = $${paramIndex}`);
        params.push(JSON.stringify(body.robot_persona));
        paramIndex++;
      }

      if (body.capabilities !== undefined) {
        updates.push(`capabilities = $${paramIndex}`);
        params.push(JSON.stringify(body.capabilities));
        paramIndex++;
      }

      if (body.is_public !== undefined) {
        updates.push(`is_public = $${paramIndex}`);
        params.push(body.is_public);
        paramIndex++;
      }

      if (body.performance_metrics !== undefined) {
        updates.push(`performance_metrics = $${paramIndex}`);
        params.push(JSON.stringify(body.performance_metrics));
        paramIndex++;
      }

      params.push(id);
      const row = await pg.queryOne(
        `UPDATE robot_profiles SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
        params
      );

      const response: RobotProfileResponse = {
        id: row.id,
        cloud_id: row.cloud_id,
        name: row.name,
        manufacturer: row.manufacturer,
        model: row.model,
        robot_persona: row.robot_persona,
        capabilities: row.capabilities || [],
        performance_metrics: row.performance_metrics,
        created_at: row.created_at.toISOString(),
        updated_at: row.updated_at.toISOString(),
        is_public: row.is_public
      };

      reply.send(response);
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to update robot profile',
        message: error.message,
      });
    }
  }

  /**
   * Delete a robot profile
   */
  static async deleteRobotProfile(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { id } = request.params;
      const { userId } = (request as any).user;

      const { pg } = request.server as any;

      const result = await pg.query(
        'DELETE FROM robot_profiles WHERE id = $1 AND user_id = $2',
        [id, userId]
      );

      if (result.rowCount === 0) {
        return reply.status(404).send({
          error: 'Robot not found',
          message: 'Robot profile not found or you do not have permission to delete it',
        });
      }

      reply.status(204).send();
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to delete robot profile',
        message: error.message,
      });
    }
  }

  /**
   * Find matching robots for a human PCP
   */
  static async findMatches(
    request: FastifyRequest<{ Body: MatchRobotsRequest }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { userId } = (request as any).user;
      const body = request.body;

      const { pg } = request.server as any;

      // Get human PCP
      const humanProfile = await pg.queryOne(
        'SELECT * FROM profiles WHERE cloud_id = $1 AND (user_id = $2 OR is_public = true)',
        [body.human_pcp_id, userId]
      );

      if (!humanProfile) {
        return reply.status(404).send({
          error: 'Profile not found',
          message: 'Human PCP profile not found or you do not have access to it',
        });
      }

      // Build robot query
      let robotQuery = `SELECT * FROM robot_profiles WHERE is_public = true`;
      const queryParams: any[] = [];

      if (body.robot_id) {
        robotQuery += ` AND id = $1`;
        queryParams.push(body.robot_id);
      }

      if (body.task_type) {
        robotQuery += ` AND robot_persona->'constraints'->'task_types' ? $${queryParams.length + 1}`;
        queryParams.push(body.task_type);
      }

      const robotRows = await pg.query(robotQuery, queryParams);

      if (robotRows.length === 0) {
        const response: MatchRobotsResponse = {
          matches: [],
          algorithm_version: ALGORITHM_VERSION,
          computed_at: new Date().toISOString(),
          total_count: 0,
          filtered_count: 0
        };
        return reply.send(response);
      }

      // Parse human personality for matching
      const humanPCP = {
        ...humanProfile,
        personality: humanProfile.personality_data || {}
      };

      // Convert robot rows to PCPRFile format
      const robotProfiles = robotRows.map((row: any) => ({
        pcp: 'R-1.0.0' as const,
        id: row.id,
        created: row.created_at.toISOString(),
        updated: row.updated_at.toISOString(),
        metadata: {
          entity: {
            name: row.name,
            type: 'robot' as const,
            manufacturer: row.manufacturer,
            model: row.model,
            capabilities: row.capabilities || []
          }
        },
        robot_persona: row.robot_persona,
        performance_metrics: row.performance_metrics
      }));

      // Run matching algorithm
      const matches = findBestMatches(humanPCP, robotProfiles, {
        limit: body.limit || 10,
        min_compatibility: body.min_compatibility,
        weights: body.weights
      });

      // Convert to API response format
      const robotMap = new Map(robotRows.map((r: any) => [r.id, r]));

      const matchScores: RobotMatchScore[] = matches.map(match => {
        const robot = robotMap.get(match.robot_id);
        return {
          robot_id: match.robot_id,
          robot_name: robot?.name || 'Unknown',
          robot_manufacturer: robot?.manufacturer || 'Unknown',
          robot_model: robot?.model || 'Unknown',
          compatibility_score: match.compatibility_score,
          matching_factors: match.matching_factors,
          recommendation: match.recommendation
        };
      });

      const response: MatchRobotsResponse = {
        matches: matchScores,
        algorithm_version: ALGORITHM_VERSION,
        computed_at: new Date().toISOString(),
        total_count: robotRows.length,
        filtered_count: matches.length
      };

      reply.send(response);
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to find matches',
        message: error.message,
      });
    }
  }

  /**
   * Get robot performance metrics
   */
  static async getPerformanceMetrics(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { id } = request.params;
      const { userId } = (request as any).user;

      const { pg } = request.server as any;
      const row = await pg.queryOne(
        `SELECT id, performance_metrics FROM robot_profiles
         WHERE id = $1 AND (user_id = $2 OR is_public = true)`,
        [id, userId]
      );

      if (!row) {
        return reply.status(404).send({
          error: 'Robot not found',
          message: 'Robot profile not found',
        });
      }

      const response: PerformanceMetricsResponse = {
        robot_id: id,
        performance_metrics: row.performance_metrics || {
          total_interactions: 0,
          average_effectiveness_score: 0,
          human_satisfaction_average: 0,
          best_matched_human_traits: []
        },
        computed_at: new Date().toISOString()
      };

      reply.send(response);
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to get performance metrics',
        message: error.message,
      });
    }
  }

  /**
   * Update robot performance metrics (internal use)
   */
  static async updatePerformanceMetrics(
    request: FastifyRequest<{ Params: { id: string }; Body: UpdatePerformanceMetricsRequest }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { id } = request.params;
      const body = request.body;

      const { pg } = request.server as any;

      // Get current metrics
      const current = await pg.queryOne(
        'SELECT performance_metrics FROM robot_profiles WHERE id = $1',
        [id]
      );

      if (!current) {
        return reply.status(404).send({
          error: 'Robot not found',
          message: 'Robot profile not found',
        });
      }

      const currentMetrics = current.performance_metrics || {
        total_interactions: 0,
        average_effectiveness_score: 0,
        human_satisfaction_average: 0,
        best_matched_human_traits: []
      };

      // Update metrics
      const newMetrics = {
        total_interactions:
          currentMetrics.total_interactions + (body.interactions_delta || 1),
        average_effectiveness_score: body.effectiveness_score !== undefined
          ? (currentMetrics.average_effectiveness_score + body.effectiveness_score) / 2
          : currentMetrics.average_effectiveness_score,
        human_satisfaction_average: body.satisfaction_score !== undefined
          ? (currentMetrics.human_satisfaction_average + body.satisfaction_score) / 2
          : currentMetrics.human_satisfaction_average,
        best_matched_human_traits: body.matched_traits
          ? [...new Set([...currentMetrics.best_matched_human_traits, ...body.matched_traits])]
          : currentMetrics.best_matched_human_traits
      };

      await pg.query(
        `UPDATE robot_profiles
         SET performance_metrics = $1, updated_at = NOW()
         WHERE id = $2`,
        [JSON.stringify(newMetrics), id]
      );

      const response: PerformanceMetricsResponse = {
        robot_id: id,
        performance_metrics: newMetrics,
        computed_at: new Date().toISOString()
      };

      reply.send(response);
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to update performance metrics',
        message: error.message,
      });
    }
  }
}
