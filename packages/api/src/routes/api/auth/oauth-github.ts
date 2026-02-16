/**
 * GitHub OAuth Routes
 *
 * Handles GitHub OAuth authentication flow.
 * - GET /oauth/github - Initiates OAuth flow (redirects to GitHub)
 * - GET /oauth/github/callback - Handles GitHub callback
 */

import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';

// GitHub OAuth configuration
const GITHUB_CONFIG = {
  clientId: process.env.GITHUB_CLIENT_ID || '',
  clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
  authorizationUrl: 'https://github.com/login/oauth/authorize',
  tokenUrl: 'https://github.com/login/oauth/access_token',
  userInfoUrl: 'https://api.github.com/user',
  userEmailUrl: 'https://api.github.com/user/emails',
  scope: 'read:user user:email',
};

// Store for OAuth state (in production, use Redis)
const oauthStates = new Map<string, { createdAt: number; redirect?: string }>();

// Clean up expired states every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [state, data] of oauthStates.entries()) {
    if (now - data.createdAt > 5 * 60 * 1000) {
      oauthStates.delete(state);
    }
  }
}, 5 * 60 * 1000);

interface GitHubUser {
  id: number;
  login: string;
  name: string | null;
  email: string | null;
  avatar_url: string;
}

interface GitHubEmail {
  email: string;
  primary: boolean;
  verified: boolean;
}

/**
 * Initiate GitHub OAuth flow
 * Redirects user to GitHub authorization page
 */
async function initiateGitHubOAuth(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const { redirect } = request.query as { redirect?: string };

  if (!GITHUB_CONFIG.clientId) {
    return reply.status(500).send({
      error: 'GitHub OAuth not configured',
      message: 'GITHUB_CLIENT_ID environment variable is not set',
    });
  }

  // Generate state for CSRF protection
  const state = crypto.randomUUID();
  oauthStates.set(state, {
    createdAt: Date.now(),
    redirect,
  });

  // Build GitHub authorization URL
  const authUrl = new URL(GITHUB_CONFIG.authorizationUrl);
  authUrl.searchParams.set('client_id', GITHUB_CONFIG.clientId);
  authUrl.searchParams.set('redirect_uri', `${request.protocol}://${request.hostname}/api/v1/auth/oauth/github/callback`);
  authUrl.searchParams.set('scope', GITHUB_CONFIG.scope);
  authUrl.searchParams.set('state', state);

  // Redirect to GitHub
  reply.redirect(authUrl.toString());
}

/**
 * Handle GitHub OAuth callback
 * Exchanges code for access token, fetches user info, creates session
 */
async function handleGitHubCallback(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const { code, state, error: githubError } = request.query as {
    code?: string;
    state?: string;
    error?: string;
  };

  // Handle GitHub errors
  if (githubError) {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3001';
    return reply.redirect(`${frontendUrl}/login?error=${encodeURIComponent(githubError)}`);
  }

  // Validate state
  if (!state || !oauthStates.has(state)) {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3001';
    return reply.redirect(`${frontendUrl}/login?error=invalid_state`);
  }

  const stateData = oauthStates.get(state);
  oauthStates.delete(state); // One-time use

  // Validate code
  if (!code) {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3001';
    return reply.redirect(`${frontendUrl}/login?error=missing_code`);
  }

  // Get database client from pool
  const pgClient = await request.server.pg.connect();

  try {
    // Exchange code for access token
    const tokenResponse = await fetch(GITHUB_CONFIG.tokenUrl, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: GITHUB_CONFIG.clientId,
        client_secret: GITHUB_CONFIG.clientSecret,
        code,
        redirect_uri: `${request.protocol}://${request.hostname}/api/v1/auth/oauth/github/callback`,
      }),
    });

    if (!tokenResponse.ok) {
      throw new Error('Failed to exchange code for token');
    }

    const tokenData = await tokenResponse.json() as { access_token?: string; error?: string };

    if (tokenData.error || !tokenData.access_token) {
      throw new Error(tokenData.error || 'No access token received');
    }

    // Fetch user info from GitHub
    const [userResponse, emailResponse] = await Promise.all([
      fetch(GITHUB_CONFIG.userInfoUrl, {
        headers: {
          'Authorization': `Bearer ${tokenData.access_token}`,
          'Accept': 'application/json',
        },
      }),
      fetch(GITHUB_CONFIG.userEmailUrl, {
        headers: {
          'Authorization': `Bearer ${tokenData.access_token}`,
          'Accept': 'application/json',
        },
      }),
    ]);

    if (!userResponse.ok) {
      throw new Error('Failed to fetch user info from GitHub');
    }

    const githubUser = await userResponse.json() as GitHubUser;
    let emails: GitHubEmail[] = [];

    if (emailResponse.ok) {
      emails = await emailResponse.json() as GitHubEmail[];
    }

    // Get primary email
    const primaryEmail = emails.find(e => e.primary)?.email ||
                         emails.find(e => e.verified)?.email ||
                         githubUser.email;

    // Find or create user in database
    const oauthId = String(githubUser.id);

    let user = await pgClient.query(
      'SELECT * FROM users WHERE oauth_provider = $1 AND oauth_id = $2',
      ['github', oauthId]
    );

    if (user.rows.length === 0) {
      // Create new user
      user = await pgClient.query(
        `INSERT INTO users (oauth_provider, oauth_id, email, display_name, avatar_url)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        ['github', oauthId, primaryEmail, githubUser.name || githubUser.login, githubUser.avatar_url]
      );
    } else {
      // Update existing user info
      user = await pgClient.query(
        `UPDATE users
         SET display_name = $1, avatar_url = $2, last_active_at = NOW()
         WHERE id = $3
         RETURNING *`,
        [githubUser.name || githubUser.login, githubUser.avatar_url, user.rows[0].id]
      );
    }

    const dbUser = user.rows[0];

    // Generate JWT token
    const sessionToken = request.server.jwt.sign(
      {
        userId: dbUser.id,
        email: dbUser.email,
        oauthProvider: 'github',
      },
      { expiresIn: '7d' }
    );

    // Generate refresh token
    const refreshToken = Buffer.from(`${Date.now()}-${crypto.randomUUID()}`).toString('base64');

    // Store refresh token in database
    await pgClient.query(
      `INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
       VALUES ($1, $2, $3)`,
      [dbUser.id, refreshToken, new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)]
    );

    // Set session cookie
    reply.setCookie('session_token', sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/',
    });

    // Redirect to frontend with session
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3001';
    const redirectPath = stateData?.redirect || '/account';

    // Include session data in URL fragment for client to pick up
    const sessionData = encodeURIComponent(JSON.stringify({
      user: {
        id: dbUser.id,
        email: dbUser.email,
        displayName: dbUser.display_name,
        avatarUrl: dbUser.avatar_url,
      },
      sessionToken,
    }));

    reply.redirect(`${frontendUrl}${redirectPath}#session=${sessionData}`);

  } catch (error: any) {
    request.log.error('GitHub OAuth error:', error);
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3001';
    reply.redirect(`${frontendUrl}/login?error=${encodeURIComponent(error.message || 'OAuth failed')}`);
  } finally {
    // Always release the database client back to the pool
    pgClient.release();
  }
}

/**
 * Register GitHub OAuth routes
 */
export async function githubOAuthRoutes(fastify: FastifyInstance): Promise<void> {
  // Note: We use fastify.pg directly in handlers instead of storing a client
  // This ensures we always have a valid connection from the pool

  // Initiate OAuth flow
  fastify.get('/oauth/github', initiateGitHubOAuth);

  // Handle callback
  fastify.get('/oauth/github/callback', handleGitHubCallback);
}
