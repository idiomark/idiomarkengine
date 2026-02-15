/**
 * Authentication Service
 *
 * Handles OAuth flows and JWT token generation
 */

import { FastifyRequest, FastifyReply } from 'fastify';
import { Profile, User } from '../types';
import { generateId } from '../utils/database';

// Mock OAuth provider configurations
const OAUTH_PROVIDERS = {
  github: {
    clientId: process.env.GITHUB_CLIENT_ID || 'mock-github-client-id',
    clientSecret: process.env.GITHUB_CLIENT_SECRET || 'mock-github-client-secret',
    tokenUrl: 'https://github.com/login/oauth/access_token',
    userInfoUrl: 'https://api.github.com/user',
  },
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || 'mock-google-client-id',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'mock-google-client-secret',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    userInfoUrl: 'https://www.googleapis.com/oauth2/v2/userinfo',
  },
  discord: {
    clientId: process.env.DISCORD_CLIENT_ID || 'mock-discord-client-id',
    clientSecret: process.env.DISCORD_CLIENT_SECRET || 'mock-discord-client-secret',
    tokenUrl: 'https://discord.com/api/oauth2/token',
    userInfoUrl: 'https://discord.com/api/users/@me',
  },
};

export class AuthService {
  /**
   * Exchange OAuth code for access token and create user session
   */
  static async exchangeToken(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    const { provider, code, redirect_uri } = request.body as {
      provider: string;
      code: string;
      redirect_uri: string;
    };

    if (!provider || !code || !redirect_uri) {
      return reply.status(400).send({
        error: 'Missing required fields',
        message: 'provider, code, and redirect_uri are required',
      });
    }

    const providerConfig = OAUTH_PROVIDERS[provider as keyof typeof OAUTH_PROVIDERS];
    if (!providerConfig) {
      return reply.status(400).send({
        error: 'Invalid provider',
        message: `Provider '${provider}' is not supported`,
      });
    }

    try {
      // For development: Mock OAuth flow
      // In production, this would make actual HTTP requests to the OAuth provider

      const mockUserInfo = await this.mockOAuthFlow(provider, code);

      // Find or create user
      const { pg } = request.server as any;
      let user = await pg.queryOne<User>(
        'SELECT * FROM users WHERE oauth_provider = $1 AND oauth_id = $2',
        [provider, mockUserInfo.id]
      );

      if (!user) {
        user = await pg.queryOne<User>(
          'INSERT INTO users (oauth_provider, oauth_id) VALUES ($1, $2) RETURNING *',
          [provider, mockUserInfo.id]
        );
      }

      // Generate JWT tokens
      const accessToken = request.server.jwt.sign({
        userId: user.id,
        provider,
      });

      const refreshToken = this.generateRefreshToken();

      // Store refresh token in database
      const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
      await pg.query(
        'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)',
        [user.id, refreshToken, expiresAt]
      );

      reply.send({
        access_token: accessToken,
        refresh_token: refreshToken,
        expires_in: 3600, // 1 hour
        user: {
          id: user.id,
          oauth_provider: user.oauth_provider,
          oauth_id: user.oauth_id,
        },
      });
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Authentication failed',
        message: error.message,
      });
    }
  }

  /**
   * Refresh an access token using a refresh token
   */
  static async refreshToken(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    const { refresh_token } = request.body as { refresh_token: string };

    if (!refresh_token) {
      return reply.status(400).send({
        error: 'Missing refresh token',
        message: 'refresh_token is required',
      });
    }

    try {
      const { pg } = request.server as any;

      // Find valid refresh token
      const tokenRecord = await pg.queryOne<any>(
        `SELECT rt.*, u.oauth_provider
         FROM refresh_tokens rt
         JOIN users u ON u.id = rt.user_id
         WHERE rt.token_hash = $1 AND rt.expires_at > NOW()`,
        [refresh_token]
      );

      if (!tokenRecord) {
        return reply.status(401).send({
          error: 'Invalid or expired refresh token',
          message: 'The refresh token is invalid or has expired',
        });
      }

      // Generate new access token
      const accessToken = request.server.jwt.sign({
        userId: tokenRecord.user_id,
        provider: tokenRecord.oauth_provider,
      });

      reply.send({
        access_token: accessToken,
        expires_in: 3600,
      });
    } catch (error: any) {
      request.log.error(error);
      reply.status(500).send({
        error: 'Token refresh failed',
        message: error.message,
      });
    }
  }

  /**
   * Verify JWT token and attach user to request
   */
  static async verifyToken(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    try {
      await request.jwtVerify();
    } catch (error) {
      reply.status(401).send({
        error: 'Unauthorized',
        message: 'Invalid or expired token',
      });
    }
  }

  /**
   * Mock OAuth flow for development
   * In production, this would make actual HTTP requests
   */
  private static async mockOAuthFlow(
    provider: string,
    code: string
  ): Promise<{ id: string; email?: string; name?: string }> {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 100));

    // For development, generate a consistent mock user ID based on the code
    const mockId = `mock-${provider}-user-${code.substring(0, 8)}`;

    return {
      id: mockId,
      email: `user@${provider}.com`,
      name: `${provider} User`,
    };
  }

  /**
   * Generate a random refresh token
   */
  private static generateRefreshToken(): string {
    return Buffer.from(`${Date.now()}-${Math.random()}`).toString('base64');
  }
}
