/**
 * Posts Routes
 *
 * Routes for managing posts from various platforms
 */

import { FastifyInstance } from 'fastify';
import { PostsService } from '../services/posts.service';
import { authenticateToken } from '../middleware/auth.middleware';

export async function postsRoutes(fastify: FastifyInstance) {
  // All posts routes require authentication
  fastify.addHook('onRequest', authenticateToken);

  // Store a single post
  fastify.post('/', async (request, reply) => {
    await PostsService.storePost(request, reply);
  });

  // Bulk store posts
  fastify.post('/bulk', async (request, reply) => {
    await PostsService.bulkStorePosts(request, reply);
  });

  // List posts
  fastify.get('/', async (request, reply) => {
    await PostsService.listPosts(request, reply);
  });

  // Get posts statistics
  fastify.get('/stats', async (request, reply) => {
    await PostsService.getPostsStats(request, reply);
  });

  // Get a specific post
  fastify.get('/:id', async (request, reply) => {
    await PostsService.getPost(request, reply);
  });

  // Update a post
  fastify.put('/:id', async (request, reply) => {
    await PostsService.updatePost(request, reply);
  });

  // Delete a post
  fastify.delete('/:id', async (request, reply) => {
    await PostsService.deletePost(request, reply);
  });
}
