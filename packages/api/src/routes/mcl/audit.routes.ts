/**
 * MCL Audit Routes
 *
 * Routes for the Privacy Dashboard audit log functionality.
 * Allows users to view who accessed their PCP data.
 */

import { FastifyInstance } from 'fastify';
import { AuditStore, GetEventsOptions } from '../../lib/audit-store';

const auditStore = new AuditStore();

export async function auditRoutes(fastify: FastifyInstance): Promise<void> {
  // GET /api/v1/mcl/audit - Retrieve access log
  fastify.get('/api/v1/mcl/audit', async (request, reply) => {
    const query = request.query as {
      pcp_id?: string;
      from?: string;
      to?: string;
      limit?: string;
      offset?: string;
      accessor_type?: string;
    };

    const { pcp_id } = query;

    if (!pcp_id) {
      return reply.status(400).send({ error: 'pcp_id required' });
    }

    const options: GetEventsOptions = {
      from: query.from,
      to: query.to,
      limit: query.limit ? parseInt(query.limit, 10) : undefined,
      offset: query.offset ? parseInt(query.offset, 10) : undefined,
      accessor_type: query.accessor_type
    };

    const result = await auditStore.getEvents(pcp_id, options);
    return reply.send(result);
  });

  // GET /api/v1/mcl/audit/summary - Get aggregated stats only
  fastify.get('/api/v1/mcl/audit/summary', async (request, reply) => {
    const query = request.query as {
      pcp_id?: string;
      from?: string;
      to?: string;
    };

    const { pcp_id } = query;

    if (!pcp_id) {
      return reply.status(400).send({ error: 'pcp_id required' });
    }

    const result = await auditStore.getEvents(pcp_id, {
      from: query.from,
      to: query.to,
      limit: 0
    });
    return reply.send(result.summary);
  });
}

// Export store for testing
export { auditStore };
