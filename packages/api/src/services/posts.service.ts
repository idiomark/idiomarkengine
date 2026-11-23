/**
 * Posts Service
 *
 * Handles posts from various platforms (Twitter/X, Bluesky, Mastodon, Threads, etc.)
 */

import { FastifyRequest, FastifyReply } from 'fastify';
import { emitCrystalEvent } from '@idiomark/crystals';
import { isUuid } from '../utils/database';

export interface Post {
  id: string;
  user_id: string;
  platform: 'twitter' | 'bluesky' | 'mastodon' | 'threads' | 'linkedin' | 'reddit';
  post_id: string;
  text: string;
  author_id: string;
  author_username: string;
  author_name: string;
  created_at: string;
  metrics?: {
    likes?: number;
    shares?: number;
    replies?: number;
    views?: number;
  };
  metadata?: Record<string, any>;
  raw?: Record<string, any>;
  stored_at: Date;
}

export interface CreatePostRequest {
  platform: Post['platform'];
  post_id: string;
  text: string;
  author_id: string;
  author_username: string;
  author_name: string;
  created_at: string;
  metrics?: {
    likes?: number;
    shares?: number;
    replies?: number;
    views?: number;
  };
  metadata?: Record<string, any>;
  raw?: Record<string, any>;
}

export interface UpdatePostRequest {
  text?: string;
  metrics?: {
    likes?: number;
    shares?: number;
    replies?: number;
    views?: number;
  };
  metadata?: Record<string, any>;
}

export class PostsService {
  /**
   * Store a post from any platform
   */
  static async storePost(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    const body = request.body as CreatePostRequest;

    if (
      !body.platform ||
      !body.post_id ||
      !body.text ||
      !body.author_id ||
      !body.author_username ||
      !body.created_at
    ) {
      return reply.status(400).send({
        error: 'Missing required fields',
        message: 'platform, post_id, text, author_id, author_username, and created_at are required',
      });
    }

    const validPlatforms = ['twitter', 'bluesky', 'mastodon', 'threads', 'linkedin', 'reddit'];
    if (!validPlatforms.includes(body.platform)) {
      return reply.status(400).send({
        error: 'Invalid platform',
        message: `Platform must be one of: ${validPlatforms.join(', ')}`,
      });
    }

    try {
      const { pg } = request.server as any;
      const userId = (request.user as any).userId;

      // Check if post already exists for this user
      const existingPost = await pg.queryOne<Post>(
        'SELECT * FROM posts WHERE user_id = $1 AND platform = $2 AND post_id = $3',
        [userId, body.platform, body.post_id]
      );

      if (existingPost) {
        // Update existing post
        const updatedPost = await pg.queryOne<Post>(
          `UPDATE posts SET
            text = $3,
            author_id = $4,
            author_username = $5,
            author_name = $6,
            created_at = $7,
            metrics = $8,
            metadata = $9,
            raw = $10
           WHERE user_id = $1 AND platform = $2 AND post_id = $3
           RETURNING *`,
          [
            userId,
            body.platform,
            body.post_id,
            body.text,
            body.author_id,
            body.author_username,
            body.author_name,
            body.created_at,
            JSON.stringify(body.metrics || {}),
            JSON.stringify(body.metadata || {}),
            JSON.stringify(body.raw || {}),
          ]
        );

        return reply.send(updatedPost);
      }

      // Insert new post
      const newPost = await pg.queryOne<Post>(
        `INSERT INTO posts (
          user_id, platform, post_id, text, author_id, author_username,
          author_name, created_at, metrics, metadata, raw
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING *`,
        [
          userId,
          body.platform,
          body.post_id,
          body.text,
          body.author_id,
          body.author_username,
          body.author_name,
          body.created_at,
          JSON.stringify(body.metrics || {}),
          JSON.stringify(body.metadata || {}),
          JSON.stringify(body.raw || {}),
        ]
      );

      // Award crystals for new forum post
      try {
        emitCrystalEvent('forum.post_created', userId, {
          platform: body.platform,
          postId: newPost.id,
          timestamp: new Date()
        });
      } catch (error) {
        // Log but don't fail post creation if crystal awarding fails
        console.error('Failed to award post crystals:', error);
      }

      reply.status(201).send(newPost);
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to store post',
        message: error.message,
      });
    }
  }

  /**
   * List posts with filters
   */
  static async listPosts(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { pg } = request.server as any;
      const userId = (request.user as any).userId;

      const {
        platform,
        limit = 50,
        offset = 0,
        start_date,
        end_date,
        sort_by = 'created_at',
        sort_order = 'DESC',
      } = request.query as {
        platform?: string;
        limit?: number;
        offset?: number;
        start_date?: string;
        end_date?: string;
        sort_by?: string;
        sort_order?: 'ASC' | 'DESC';
      };

      let query = 'SELECT * FROM posts WHERE user_id = $1';
      const params: any[] = [userId];
      let paramIndex = 2;

      if (platform) {
        query += ` AND platform = $${paramIndex}`;
        params.push(platform);
        paramIndex++;
      }

      if (start_date) {
        query += ` AND created_at >= $${paramIndex}`;
        params.push(start_date);
        paramIndex++;
      }

      if (end_date) {
        query += ` AND created_at <= $${paramIndex}`;
        params.push(end_date);
        paramIndex++;
      }

      // Validate sort_by to prevent SQL injection
      const validSortFields = ['created_at', 'stored_at', 'text', 'platform'];
      const sortField = validSortFields.includes(sort_by) ? sort_by : 'created_at';
      const sortDirection = sort_order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

      query += ` ORDER BY ${sortField} ${sortDirection} LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
      params.push(limit, offset);

      const result = await pg.query<Post>(query, params);
      const posts = result.rows;

      const countQuery = 'SELECT COUNT(*) as count FROM posts WHERE user_id = $1' +
        (platform ? ' AND platform = $2' : '') +
        (start_date ? ' AND created_at >= $' + (platform ? 3 : 2) : '') +
        (end_date ? ' AND created_at <= $' + (platform ? (start_date ? 4 : 3) : 2) : '');

      const countParams = [userId];
      if (platform) countParams.push(platform);
      if (start_date) countParams.push(start_date);
      if (end_date) countParams.push(end_date);

      const countResult = await pg.queryOne<{ count: string }>(countQuery, countParams);

      reply.send({
        posts,
        total: parseInt(countResult?.count || '0'),
        limit,
        offset,
      });
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to list posts',
        message: error.message,
      });
    }
  }

  /**
   * Get a specific post
   */
  static async getPost(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { pg } = request.server as any;
      const userId = (request.user as any).userId;
      const { id } = request.params as { id: string };

      // posts.id is a uuid column; a non-UUID id cannot exist, and querying
      // with one would make Postgres throw invalid_input_syntax.
      if (!isUuid(id)) {
        return reply.status(404).send({
          error: 'Not found',
          message: 'Post not found',
        });
      }

      const post = await pg.queryOne<Post>(
        'SELECT * FROM posts WHERE id = $1 AND user_id = $2',
        [id, userId]
      );

      if (!post) {
        return reply.status(404).send({
          error: 'Not found',
          message: 'Post not found',
        });
      }

      reply.send(post);
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to get post',
        message: error.message,
      });
    }
  }

  /**
   * Update a post
   */
  static async updatePost(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { pg } = request.server as any;
      const userId = (request.user as any).userId;
      const { id } = request.params as { id: string };
      const body = request.body as UpdatePostRequest;

      const updates: string[] = [];
      const params: any[] = [userId, id];
      let paramIndex = 3;

      if (body.text !== undefined) {
        updates.push(`text = $${paramIndex++}`);
        params.push(body.text);
      }

      if (body.metrics !== undefined) {
        updates.push(`metrics = $${paramIndex++}`);
        params.push(JSON.stringify(body.metrics));
      }

      if (body.metadata !== undefined) {
        updates.push(`metadata = $${paramIndex++}`);
        params.push(JSON.stringify(body.metadata));
      }

      if (updates.length === 0) {
        return reply.status(400).send({
          error: 'No updates provided',
          message: 'At least one field (text, metrics, metadata) must be provided',
        });
      }

      // Non-UUID ids cannot match a row (posts.id is a uuid column).
      if (!isUuid(id)) {
        return reply.status(404).send({
          error: 'Not found',
          message: 'Post not found',
        });
      }

      params.push(new Date().toISOString()); // updated_at
      updates.push(`updated_at = $${paramIndex++}`);

      const query = `UPDATE posts SET ${updates.join(', ')} WHERE user_id = $1 AND id = $2 RETURNING *`;

      const updatedPost = await pg.queryOne<Post>(query, params);

      if (!updatedPost) {
        return reply.status(404).send({
          error: 'Not found',
          message: 'Post not found',
        });
      }

      reply.send(updatedPost);
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to update post',
        message: error.message,
      });
    }
  }

  /**
   * Delete a post
   */
  static async deletePost(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { pg } = request.server as any;
      const userId = (request.user as any).userId;
      const { id } = request.params as { id: string };

      // Non-UUID ids cannot match a row (posts.id is a uuid column).
      if (!isUuid(id)) {
        return reply.status(404).send({
          error: 'Not found',
          message: 'Post not found',
        });
      }

      const result = await pg.query(
        'DELETE FROM posts WHERE id = $1 AND user_id = $2',
        [id, userId]
      );

      if (result.rowCount === 0) {
        return reply.status(404).send({
          error: 'Not found',
          message: 'Post not found',
        });
      }

      reply.send({
        message: 'Post deleted successfully',
      });
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to delete post',
        message: error.message,
      });
    }
  }

  /**
   * Bulk store posts
   */
  static async bulkStorePosts(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    const { posts } = request.body as { posts: CreatePostRequest[] };

    if (!Array.isArray(posts) || posts.length === 0) {
      return reply.status(400).send({
        error: 'Invalid request',
        message: 'posts must be a non-empty array',
      });
    }

    if (posts.length > 100) {
      return reply.status(400).send({
        error: 'Too many posts',
        message: 'Maximum 100 posts per bulk request',
      });
    }

    try {
      const { pg } = request.server as any;
      const userId = (request.user as any).userId;

      const results = {
        created: 0,
        updated: 0,
        failed: 0,
        errors: [] as Array<{ index: number; error: string }>,
      };

      for (let i = 0; i < posts.length; i++) {
        const post = posts[i];

        // Validate required fields
        if (
          !post.platform ||
          !post.post_id ||
          !post.text ||
          !post.author_id ||
          !post.author_username ||
          !post.created_at
        ) {
          results.failed++;
          results.errors.push({
            index: i,
            error: 'Missing required fields',
          });
          continue;
        }

        try {
          // Check if post already exists
          const existingPost = await pg.queryOne<Post>(
            'SELECT * FROM posts WHERE user_id = $1 AND platform = $2 AND post_id = $3',
            [userId, post.platform, post.post_id]
          );

          if (existingPost) {
            await pg.query(
              `UPDATE posts SET
                text = $3, author_id = $4, author_username = $5, author_name = $6,
                created_at = $7, metrics = $8, metadata = $9, raw = $10, updated_at = NOW()
               WHERE user_id = $1 AND platform = $2 AND post_id = $3`,
              [
                userId,
                post.platform,
                post.post_id,
                post.text,
                post.author_id,
                post.author_username,
                post.author_name,
                post.created_at,
                JSON.stringify(post.metrics || {}),
                JSON.stringify(post.metadata || {}),
                JSON.stringify(post.raw || {}),
              ]
            );
            results.updated++;
          } else {
            await pg.query(
              `INSERT INTO posts (
                user_id, platform, post_id, text, author_id, author_username,
                author_name, created_at, metrics, metadata, raw
              ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
              [
                userId,
                post.platform,
                post.post_id,
                post.text,
                post.author_id,
                post.author_username,
                post.author_name,
                post.created_at,
                JSON.stringify(post.metrics || {}),
                JSON.stringify(post.metadata || {}),
                JSON.stringify(post.raw || {}),
              ]
            );
            results.created++;

            // Award crystals for new forum post in bulk
            try {
              emitCrystalEvent('forum.post_created', userId, {
                platform: post.platform,
                timestamp: new Date()
              });
            } catch (error) {
              // Log but don't fail bulk operation if crystal awarding fails
              console.error('Failed to award post crystals:', error);
            }
          }
        } catch (error: any) {
          results.failed++;
          results.errors.push({
            index: i,
            error: error.message,
          });
        }
      }

      reply.send(results);
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to bulk store posts',
        message: error.message,
      });
    }
  }

  /**
   * Get posts statistics
   */
  static async getPostsStats(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { pg } = request.server as any;
      const userId = (request.user as any).userId;

      const stats = await pg.queryOne<any>(
        `SELECT
          COUNT(*) as total_posts,
          COUNT(DISTINCT platform) as platforms_count,
          SUM(COALESCE((metrics->>'likes')::int, 0)) as total_likes,
          SUM(COALESCE((metrics->>'shares')::int, 0)) as total_shares,
          SUM(COALESCE((metrics->>'replies')::int, 0)) as total_replies,
          SUM(COALESCE((metrics->>'views')::int, 0)) as total_views,
          MIN(created_at) as earliest_post,
          MAX(created_at) as latest_post
         FROM posts
         WHERE user_id = $1`,
        [userId]
      );

      // Get posts by platform
      const byPlatformResult = await pg.query<any>(
        `SELECT
          platform,
          COUNT(*) as count,
          SUM(COALESCE((metrics->>'likes')::int, 0)) as total_likes
         FROM posts
         WHERE user_id = $1
         GROUP BY platform
         ORDER BY count DESC`,
        [userId]
      );
      const byPlatform = byPlatformResult.rows;

      reply.send({
        total_posts: parseInt(stats.total_posts || '0'),
        platforms_count: parseInt(stats.platforms_count || '0'),
        total_likes: parseInt(stats.total_likes || '0'),
        total_shares: parseInt(stats.total_shares || '0'),
        total_replies: parseInt(stats.total_replies || '0'),
        total_views: parseInt(stats.total_views || '0'),
        earliest_post: stats.earliest_post,
        latest_post: stats.latest_post,
        by_platform: byPlatform,
      });
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Failed to get posts stats',
        message: error.message,
      });
    }
  }
}
