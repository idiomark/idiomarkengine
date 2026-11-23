/**
 * Threads Service
 *
 * Handles Threads.net platform data operations
 */

import { FastifyRequest, FastifyReply } from 'fastify';
import { isUuid } from '../utils/database';
// TODO: Fix monorepo linking for @idiomark/adapters/threads
// import { ThreadsAdapter } from '@idiomark/adapters/threads';
// import type { ThreadsAuth, ThreadsFetchOptions, ThreadsAdapterOutput } from '@idiomark/adapters/threads';

// Temporary stub types
type ThreadsAuth = { accessToken: string; userId?: string; username?: string };
type ThreadsFetchOptions = any;
type ThreadsAdapterOutput = any;

// Temporary stub adapter
class ThreadsAdapter {
  constructor(auth: ThreadsAuth) {}
  async authenticate() { return true; }
  async getStructuredOutput(options?: ThreadsFetchOptions): Promise<ThreadsAdapterOutput> { return {}; }
}

export interface ThreadsConnectionRequest {
  access_token: string;
  user_id?: string;
  username?: string;
}

export interface ThreadsFetchRequest extends ThreadsFetchOptions {
  limit?: number;
  start_date?: string;
  end_date?: string;
  include_replies?: boolean;
  include_quotes?: boolean;
  include_media?: boolean;
}

export interface Thread {
  id: string;
  user_id: string;
  thread_id: string;
  text: string;
  media_type: 'TEXT' | 'IMAGE' | 'VIDEO' | 'CAROUSEL';
  media_url?: string;
  permalink: string;
  timestamp: string;
  metrics: {
    likes: number;
    comments: number;
    quotes: number;
  };
  created_at: Date;
}

export class ThreadsService {
  /**
   * Store Threads connection for a user
   */
  static async connectThreads(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    const { access_token, user_id, username } = request.body as ThreadsConnectionRequest;

    if (!access_token) {
      return reply.status(400).send({
        error: 'Missing required fields',
        message: 'access_token is required',
      });
    }

    try {
      const { pg } = request.server as any;
      const userId = (request.user as any).userId;

      // Verify the token works by fetching user profile
      const auth: ThreadsAuth = {
        accessToken: access_token,
        userId: user_id,
        username: username,
      };

      const adapter = new ThreadsAdapter(auth);
      const authenticated = await adapter.authenticate();

      if (!authenticated) {
        return reply.status(401).send({
          error: 'Authentication failed',
          message: 'Invalid Threads access token',
        });
      }

      // Store or update Threads connection
      const existingConnection = await pg.queryOne<any>(
        'SELECT * FROM threads_connections WHERE user_id = $1',
        [userId]
      );

      if (existingConnection) {
        await pg.query(
          'UPDATE threads_connections SET access_token = $2, threads_user_id = $3, threads_username = $4, updated_at = NOW() WHERE user_id = $1',
          [userId, access_token, auth.userId, auth.username]
        );
      } else {
        await pg.query(
          'INSERT INTO threads_connections (user_id, access_token, threads_user_id, threads_username) VALUES ($1, $2, $3, $4)',
          [userId, access_token, auth.userId, auth.username]
        );
      }

      reply.send({
        message: 'Threads account connected successfully',
        threads_user: {
          id: auth.userId,
          username: auth.username,
        },
      });
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to connect Threads account',
        message: error.message,
      });
    }
  }

  /**
   * Get Threads connection status
   */
  static async getConnectionStatus(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { pg } = request.server as any;
      const userId = (request.user as any).userId;

      const connection = await pg.queryOne<any>(
        'SELECT threads_user_id, threads_username, created_at, updated_at FROM threads_connections WHERE user_id = $1',
        [userId]
      );

      if (!connection) {
        return reply.status(404).send({
          error: 'Not connected',
          message: 'No Threads account connected',
        });
      }

      reply.send({
        connected: true,
        threads_user: {
          id: connection.threads_user_id,
          username: connection.threads_username,
        },
        connected_at: connection.created_at,
        updated_at: connection.updated_at,
      });
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to get connection status',
        message: error.message,
      });
    }
  }

  /**
   * Disconnect Threads account
   */
  static async disconnectThreads(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { pg } = request.server as any;
      const userId = (request.user as any).userId;

      await pg.query(
        'DELETE FROM threads_connections WHERE user_id = $1',
        [userId]
      );

      reply.send({
        message: 'Threads account disconnected successfully',
      });
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to disconnect Threads account',
        message: error.message,
      });
    }
  }

  /**
   * Fetch threads data
   */
  static async fetchThreads(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { pg } = request.server as any;
      const userId = (request.user as any).userId;

      const connection = await pg.queryOne<any>(
        'SELECT access_token, threads_user_id, threads_username FROM threads_connections WHERE user_id = $1',
        [userId]
      );

      if (!connection) {
        return reply.status(404).send({
          error: 'Not connected',
          message: 'No Threads account connected. Please connect your Threads account first.',
        });
      }

      const options = request.query as ThreadsFetchRequest;
      const fetchOptions: ThreadsFetchOptions = {
        limit: options.limit || 100,
        startDate: options.start_date ? new Date(options.start_date) : undefined,
        endDate: options.end_date ? new Date(options.end_date) : undefined,
        includeReplies: options.include_replies === 'true',
        includeQuotes: options.include_quotes === 'true',
        includeMedia: options.include_media === 'true',
      };

      const auth: ThreadsAuth = {
        accessToken: connection.access_token,
        userId: connection.threads_user_id,
        username: connection.threads_username,
      };

      const adapter = new ThreadsAdapter(auth);
      const output: ThreadsAdapterOutput = await adapter.getStructuredOutput(fetchOptions);

      reply.send(output);
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to fetch threads data',
        message: error.message,
      });
    }
  }

  /**
   * List stored threads for a user
   */
  static async listThreads(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { pg } = request.server as any;
      const userId = (request.user as any).userId;

      const { limit = 50, offset = 0 } = request.query as {
        limit?: number;
        offset?: number;
      };

      const threadsResult = await pg.query<Thread>(
        `SELECT * FROM threads
         WHERE user_id = $1
         ORDER BY timestamp DESC
         LIMIT $2 OFFSET $3`,
        [userId, limit, offset]
      );
      const threads = threadsResult.rows;

      const countResult = await pg.queryOne<{ count: string }>(
        'SELECT COUNT(*) as count FROM threads WHERE user_id = $1',
        [userId]
      );

      reply.send({
        threads,
        total: parseInt(countResult?.count || '0'),
        limit,
        offset,
      });
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to list threads',
        message: error.message,
      });
    }
  }

  /**
   * Get a specific thread
   */
  static async getThread(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { pg } = request.server as any;
      const userId = (request.user as any).userId;
      const { id } = request.params as { id: string };

      // threads.id is a uuid column; a non-UUID id cannot exist, and querying
      // with one would make Postgres throw invalid_input_syntax.
      if (!isUuid(id)) {
        return reply.status(404).send({
          error: 'Not found',
          message: 'Thread not found',
        });
      }

      const thread = await pg.queryOne<Thread>(
        'SELECT * FROM threads WHERE id = $1 AND user_id = $2',
        [id, userId]
      );

      if (!thread) {
        return reply.status(404).send({
          error: 'Not found',
          message: 'Thread not found',
        });
      }

      reply.send(thread);
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to get thread',
        message: error.message,
      });
    }
  }

  /**
   * Delete a thread
   */
  static async deleteThread(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { pg } = request.server as any;
      const userId = (request.user as any).userId;
      const { id } = request.params as { id: string };

      // Non-UUID ids cannot match a row (threads.id is a uuid column).
      if (!isUuid(id)) {
        return reply.status(404).send({
          error: 'Not found',
          message: 'Thread not found',
        });
      }

      const result = await pg.query(
        'DELETE FROM threads WHERE id = $1 AND user_id = $2',
        [id, userId]
      );

      if (result.rowCount === 0) {
        return reply.status(404).send({
          error: 'Not found',
          message: 'Thread not found',
        });
      }

      reply.send({
        message: 'Thread deleted successfully',
      });
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to delete thread',
        message: error.message,
      });
    }
  }
}
