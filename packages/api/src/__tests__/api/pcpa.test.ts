import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import Fastify from 'fastify';
import { pcpaRoutes } from '../../routes/pcpa.routes';

describe('PCPA Analytics API', () => {
  let server: Awaited<ReturnType<typeof Fastify>>;

  beforeAll(async () => {
    server = Fastify();
    await server.register(pcpaRoutes);
    await server.ready();
  });

  afterAll(async () => {
    await server.close();
  });

  describe('POST /api/v1/pcpa/events', () => {
    it('should record an interaction event', async () => {
      const response = await server.inject({
        method: 'POST',
        url: '/api/v1/pcpa/events',
        payload: {
          human_pcp_id: 'human-001',
          robot_id: 'robot-001',
          event_type: 'robot_interaction',
          context: {
            location: 'restaurant',
            duration_seconds: 300
          },
          outcome: {
            satisfaction_score: 0.9
          }
        }
      });

      expect(response.statusCode).toBe(201);
      expect(response.json().success).toBe(true);
      expect(response.json().event_id).toBeDefined();
    });

    it('should require human_pcp_id', async () => {
      const response = await server.inject({
        method: 'POST',
        url: '/api/v1/pcpa/events',
        payload: {
          robot_id: 'robot-001',
          event_type: 'robot_interaction'
        }
      });

      expect(response.statusCode).toBe(400);
    });

    it('should validate event_type', async () => {
      const response = await server.inject({
        method: 'POST',
        url: '/api/v1/pcpa/events',
        payload: {
          human_pcp_id: 'human-001',
          event_type: 'invalid_type'
        }
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('GET /api/v1/pcpa/events/:human_pcp_id', () => {
    it('should retrieve events for a human', async () => {
      // First record an event
      await server.inject({
        method: 'POST',
        url: '/api/v1/pcpa/events',
        payload: {
          human_pcp_id: 'human-test-001',
          robot_id: 'robot-001',
          event_type: 'robot_interaction',
          outcome: { satisfaction_score: 0.8 }
        }
      });

      const response = await server.inject({
        method: 'GET',
        url: '/api/v1/pcpa/events/human-test-001'
      });

      expect(response.statusCode).toBe(200);
      expect(response.json().events).toBeInstanceOf(Array);
      expect(response.json().summary).toBeDefined();
    });

    it('should support time range filtering', async () => {
      const response = await server.inject({
        method: 'GET',
        url: '/api/v1/pcpa/events/human-001',
        query: {
          from: '2026-01-01T00:00:00Z',
          to: '2026-12-31T23:59:59Z'
        }
      });

      expect(response.statusCode).toBe(200);
    });

    it('should support pagination', async () => {
      const response = await server.inject({
        method: 'GET',
        url: '/api/v1/pcpa/events/human-001',
        query: {
          limit: '10',
          offset: '0'
        }
      });

      expect(response.statusCode).toBe(200);
    });
  });

  describe('GET /api/v1/pcpa/analytics/:human_pcp_id', () => {
    it('should return aggregated analytics', async () => {
      const response = await server.inject({
        method: 'GET',
        url: '/api/v1/pcpa/analytics/human-001'
      });

      expect(response.statusCode).toBe(200);
      expect(response.json().total_events).toBeDefined();
      expect(response.json().by_event_type).toBeDefined();
    });

    it('should include robot effectiveness data', async () => {
      const response = await server.inject({
        method: 'GET',
        url: '/api/v1/pcpa/analytics/human-001'
      });

      expect(response.statusCode).toBe(200);
      expect(response.json().robot_effectiveness).toBeDefined();
    });
  });

  describe('POST /api/v1/pcpa/robots/:robot_id/effectiveness', () => {
    it('should update robot effectiveness score', async () => {
      const response = await server.inject({
        method: 'POST',
        url: '/api/v1/pcpa/robots/robot-001/effectiveness',
        payload: {
          human_pcp_id: 'human-001',
          effectiveness_score: 0.85,
          satisfaction_score: 0.9,
          task_completed: true
        }
      });

      expect(response.statusCode).toBe(200);
      expect(response.json().success).toBe(true);
    });
  });
});
