/**
 * GitHub OAuth Routes
 *
 * Handles GitHub OAuth authentication flow.
 * - GET /oauth/github - Initiates OAuth flow (redirects to GitHub)
 * - GET /oauth/github/callback - Handles GitHub callback
 * - POST /oauth/github/refresh - Refreshes expired session token
 * - POST /oauth/github/logout - Clears session and logs out user
 */

import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';

// ============================================================================
// Error Types and Codes
// ============================================================================

/**
 * OAuth-specific error types for better error categorization
 */
enum OAuthErrorType {
  // Client errors (4xx)
  INVALID_STATE = 'invalid_state',
  MISSING_CODE = 'missing_code',
  EXPIRED_CODE = 'expired_code',
  INVALID_CODE = 'invalid_code',
  ACCESS_DENIED = 'access_denied',
  MISSING_REFRESH_TOKEN = 'missing_refresh_token',
  INVALID_REFRESH_TOKEN = 'invalid_refresh_token',
  EXPIRED_REFRESH_TOKEN = 'expired_refresh_token',

  // Server errors (5xx)
  CONFIG_ERROR = 'config_error',
  GITHUB_API_ERROR = 'github_api_error',
  GITHUB_RATE_LIMIT = 'github_rate_limit',
  DATABASE_ERROR = 'database_error',
  INTERNAL_ERROR = 'internal_error',
}

/**
 * Maps error types to HTTP status codes
 */
const ERROR_STATUS_CODES: Record<OAuthErrorType, number> = {
  [OAuthErrorType.INVALID_STATE]: 400,
  [OAuthErrorType.MISSING_CODE]: 400,
  [OAuthErrorType.EXPIRED_CODE]: 400,
  [OAuthErrorType.INVALID_CODE]: 401,
  [OAuthErrorType.ACCESS_DENIED]: 401,
  [OAuthErrorType.MISSING_REFRESH_TOKEN]: 400,
  [OAuthErrorType.INVALID_REFRESH_TOKEN]: 401,
  [OAuthErrorType.EXPIRED_REFRESH_TOKEN]: 401,

  [OAuthErrorType.CONFIG_ERROR]: 503,
  [OAuthErrorType.GITHUB_API_ERROR]: 502,
  [OAuthErrorType.GITHUB_RATE_LIMIT]: 502,
  [OAuthErrorType.DATABASE_ERROR]: 503,
  [OAuthErrorType.INTERNAL_ERROR]: 500,
};

/**
 * User-friendly error messages (safe to show in frontend)
 */
const ERROR_MESSAGES: Record<OAuthErrorType, string> = {
  [OAuthErrorType.INVALID_STATE]: 'Security verification failed. Please try logging in again.',
  [OAuthErrorType.MISSING_CODE]: 'Authorization code was not provided. Please try again.',
  [OAuthErrorType.EXPIRED_CODE]: 'The authorization code has expired. Please try logging in again.',
  [OAuthErrorType.INVALID_CODE]: 'The authorization code is invalid or has already been used.',
  [OAuthErrorType.ACCESS_DENIED]: 'Access was denied. Please authorize the application to continue.',
  [OAuthErrorType.MISSING_REFRESH_TOKEN]: 'Refresh token is required.',
  [OAuthErrorType.INVALID_REFRESH_TOKEN]: 'Invalid refresh token. Please log in again.',
  [OAuthErrorType.EXPIRED_REFRESH_TOKEN]: 'Refresh token has expired. Please log in again.',

  [OAuthErrorType.CONFIG_ERROR]: 'Authentication service is not properly configured. Please contact support.',
  [OAuthErrorType.GITHUB_API_ERROR]: 'Unable to connect to GitHub. Please try again later.',
  [OAuthErrorType.GITHUB_RATE_LIMIT]: 'GitHub is rate limiting requests. Please wait a moment and try again.',
  [OAuthErrorType.DATABASE_ERROR]: 'Unable to connect to the database. Please try again later.',
  [OAuthErrorType.INTERNAL_ERROR]: 'An unexpected error occurred. Please try again.',
};

/**
 * Custom OAuth error class for structured error handling
 */
class OAuthError extends Error {
  constructor(
    public readonly type: OAuthErrorType,
    public readonly detail?: string,
    public readonly cause?: Error
  ) {
    super(ERROR_MESSAGES[type]);
    this.name = 'OAuthError';
  }

  get statusCode(): number {
    return ERROR_STATUS_CODES[this.type];
  }

  get userMessage(): string {
    return ERROR_MESSAGES[this.type];
  }
}

// ============================================================================
// GitHub OAuth Configuration
// ============================================================================

interface GitHubConfig {
  clientId: string;
  clientSecret: string;
  authorizationUrl: string;
  tokenUrl: string;
  userInfoUrl: string;
  userEmailUrl: string;
  scope: string;
}

/**
 * Validates and returns GitHub OAuth configuration
 * @throws OAuthError if configuration is missing
 */
function getGitHubConfig(): GitHubConfig {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new OAuthError(
      OAuthErrorType.CONFIG_ERROR,
      `Missing environment variables: ${!clientId ? 'GITHUB_CLIENT_ID ' : ''}${!clientSecret ? 'GITHUB_CLIENT_SECRET' : ''}`.trim()
    );
  }

  return {
    clientId,
    clientSecret,
    authorizationUrl: 'https://github.com/login/oauth/authorize',
    tokenUrl: 'https://github.com/login/oauth/access_token',
    userInfoUrl: 'https://api.github.com/user',
    userEmailUrl: 'https://api.github.com/user/emails',
    scope: 'read:user user:email',
  };
}

// ============================================================================
// State Management (CSRF Protection)
// ============================================================================

interface OAuthStateData {
  createdAt: number;
  redirect?: string;
}

// Store for OAuth state (in production, use Redis)
const oauthStates = new Map<string, OAuthStateData>();

// State expiration time (5 minutes)
const STATE_EXPIRATION_MS = 5 * 60 * 1000;

// Clean up expired states every 5 minutes
setInterval(() => {
  const now = Date.now();
  let expiredCount = 0;
  for (const [state, data] of oauthStates.entries()) {
    if (now - data.createdAt > STATE_EXPIRATION_MS) {
      oauthStates.delete(state);
      expiredCount++;
    }
  }
  if (expiredCount > 0) {
    console.log(`[OAuth] Cleaned up ${expiredCount} expired state(s)`);
  }
}, 5 * 60 * 1000);

/**
 * Validates an OAuth state parameter
 * @returns State data if valid, null if invalid or expired
 */
function validateState(state: string | undefined): OAuthStateData | null {
  if (!state) {
    return null;
  }

  const stateData = oauthStates.get(state);
  if (!stateData) {
    return null;
  }

  // Check if state has expired
  if (Date.now() - stateData.createdAt > STATE_EXPIRATION_MS) {
    oauthStates.delete(state);
    return null;
  }

  // Delete state after retrieval (one-time use)
  oauthStates.delete(state);

  return stateData;
}

// ============================================================================
// GitHub API Types
// ============================================================================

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

interface GitHubTokenResponse {
  access_token?: string;
  token_type?: string;
  scope?: string;
  error?: string;
  error_description?: string;
}

interface GitHubErrorResponse {
  message?: string;
  documentation_url?: string;
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Gets the frontend URL for redirects
 */
function getFrontendUrl(): string {
  return process.env.FRONTEND_URL || 'http://localhost:3001';
}

/**
 * Creates a redirect URL with error parameters
 */
function createErrorRedirect(errorType: OAuthErrorType, detail?: string): string {
  const frontendUrl = getFrontendUrl();
  const params = new URLSearchParams({
    error: errorType,
    message: ERROR_MESSAGES[errorType],
  });
  if (detail) {
    params.set('detail', detail);
  }
  return `${frontendUrl}/login?${params.toString()}`;
}

/**
 * Logs error securely (no secrets in logs)
 */
function logError(
  request: FastifyRequest,
  errorType: OAuthErrorType,
  detail?: string,
  originalError?: Error
): void {
  const logData = {
    errorType,
    detail,
    requestId: request.id,
    path: request.url,
    method: request.method,
    // Include stack trace for debugging but mask any potential secrets
    stack: originalError?.stack?.replace(/[a-zA-Z0-9]{40,}/g, '[REDACTED]'),
  };

  // Use different log levels based on error type
  if (errorType === OAuthErrorType.INTERNAL_ERROR ||
      errorType === OAuthErrorType.DATABASE_ERROR ||
      errorType === OAuthErrorType.GITHUB_API_ERROR) {
    request.log.error(logData, `OAuth Error: ${errorType}`);
  } else {
    request.log.warn(logData, `OAuth Error: ${errorType}`);
  }
}

/**
 * Exchanges OAuth code for access token
 * @throws OAuthError on failure
 */
async function exchangeCodeForToken(
  code: string,
  config: GitHubConfig,
  redirectUri: string
): Promise<string> {
  let response: Response;

  try {
    response = await fetch(config.tokenUrl, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'User-Agent': 'PCP-Protocol-OAuth/1.0',
      },
      body: JSON.stringify({
        client_id: config.clientId,
        client_secret: config.clientSecret,
        code,
        redirect_uri: redirectUri,
      }),
    });
  } catch (fetchError: any) {
    throw new OAuthError(
      OAuthErrorType.GITHUB_API_ERROR,
      'Failed to connect to GitHub token endpoint',
      fetchError
    );
  }

  // Check for HTTP-level errors
  if (!response.ok) {
    if (response.status === 429) {
      throw new OAuthError(
        OAuthErrorType.GITHUB_RATE_LIMIT,
        `GitHub rate limit exceeded. Reset at: ${response.headers.get('x-ratelimit-reset') || 'unknown'}`
      );
    }

    if (response.status >= 500) {
      throw new OAuthError(
        OAuthErrorType.GITHUB_API_ERROR,
        `GitHub token endpoint returned ${response.status}`
      );
    }
  }

  // Parse response
  let tokenData: GitHubTokenResponse;
  try {
    tokenData = await response.json() as GitHubTokenResponse;
  } catch (parseError: any) {
    throw new OAuthError(
      OAuthErrorType.GITHUB_API_ERROR,
      'Failed to parse GitHub token response',
      parseError
    );
  }

  // Handle GitHub OAuth errors
  if (tokenData.error) {
    switch (tokenData.error) {
      case 'bad_verification_code':
        throw new OAuthError(
          OAuthErrorType.INVALID_CODE,
          tokenData.error_description || 'The code passed is incorrect or expired'
        );
      case 'expired_token':
        throw new OAuthError(
          OAuthErrorType.EXPIRED_CODE,
          tokenData.error_description || 'The code has expired'
        );
      case 'redirect_uri_mismatch':
        throw new OAuthError(
          OAuthErrorType.CONFIG_ERROR,
          'OAuth redirect URI mismatch - check GitHub app configuration'
        );
      case 'unverified_user_email':
        throw new OAuthError(
          OAuthErrorType.ACCESS_DENIED,
          'User email is not verified with GitHub'
        );
      default:
        throw new OAuthError(
          OAuthErrorType.GITHUB_API_ERROR,
          `GitHub OAuth error: ${tokenData.error} - ${tokenData.error_description}`
        );
    }
  }

  if (!tokenData.access_token) {
    throw new OAuthError(
      OAuthErrorType.GITHUB_API_ERROR,
      'No access token in GitHub response'
    );
  }

  return tokenData.access_token;
}

/**
 * Fetches user info from GitHub API
 * @throws OAuthError on failure
 */
async function fetchGitHubUser(
  accessToken: string,
  config: GitHubConfig
): Promise<{ user: GitHubUser; emails: GitHubEmail[] }> {
  const headers = {
    'Authorization': `Bearer ${accessToken}`,
    'Accept': 'application/json',
    'User-Agent': 'PCP-Protocol-OAuth/1.0',
  };

  // Fetch user info and emails in parallel
  const [userResponse, emailResponse] = await Promise.all([
    fetch(config.userInfoUrl, { headers }).catch(err => {
      throw new OAuthError(
        OAuthErrorType.GITHUB_API_ERROR,
        'Failed to fetch user info from GitHub',
        err
      );
    }),
    fetch(config.userEmailUrl, { headers }).catch(err => {
      // Email fetch failure is not critical, log and continue
      console.warn('[OAuth] Failed to fetch user emails:', err.message);
      return null;
    }),
  ]);

  // Handle rate limiting
  if (userResponse.status === 429) {
    const resetTime = userResponse.headers.get('x-ratelimit-reset');
    throw new OAuthError(
      OAuthErrorType.GITHUB_RATE_LIMIT,
      `GitHub API rate limit exceeded. Reset at: ${resetTime || 'unknown'}`
    );
  }

  // Handle GitHub service errors
  if (!userResponse.ok) {
    if (userResponse.status >= 500) {
      throw new OAuthError(
        OAuthErrorType.GITHUB_API_ERROR,
        `GitHub user API returned ${userResponse.status}`
      );
    }

    // Try to get error details from response
    let errorDetail = 'Unknown error';
    try {
      const errorBody = await userResponse.json() as GitHubErrorResponse;
      errorDetail = errorBody.message || errorDetail;
    } catch {
      // Ignore JSON parse errors
    }

    if (userResponse.status === 401) {
      throw new OAuthError(
        OAuthErrorType.ACCESS_DENIED,
        `GitHub API access denied: ${errorDetail}`
      );
    }

    throw new OAuthError(
      OAuthErrorType.GITHUB_API_ERROR,
      `GitHub API error (${userResponse.status}): ${errorDetail}`
    );
  }

  // Parse user data
  let githubUser: GitHubUser;
  try {
    githubUser = await userResponse.json() as GitHubUser;
  } catch (parseError: any) {
    throw new OAuthError(
      OAuthErrorType.GITHUB_API_ERROR,
      'Failed to parse GitHub user response',
      parseError
    );
  }

  // Parse emails (optional, failure is not critical)
  let emails: GitHubEmail[] = [];
  if (emailResponse && emailResponse.ok) {
    try {
      emails = await emailResponse.json() as GitHubEmail[];
    } catch {
      // Ignore email parsing errors
    }
  }

  return { user: githubUser, emails };
}

/**
 * Creates or updates user in database
 * @throws OAuthError on database failure
 */
async function upsertUser(
  pgClient: any,
  githubUser: GitHubUser,
  emails: GitHubEmail[]
): Promise<any> {
  // Get primary email
  const primaryEmail = emails.find(e => e.primary)?.email ||
                       emails.find(e => e.verified)?.email ||
                       githubUser.email;

  if (!primaryEmail) {
    throw new OAuthError(
      OAuthErrorType.ACCESS_DENIED,
      'No valid email address found for user'
    );
  }

  const oauthId = String(githubUser.id);

  try {
    // Check if user exists
    let result = await pgClient.query(
      'SELECT * FROM users WHERE oauth_provider = $1 AND oauth_id = $2',
      ['github', oauthId]
    );

    if (result.rows.length === 0) {
      // Create new user
      result = await pgClient.query(
        `INSERT INTO users (oauth_provider, oauth_id, email, display_name, avatar_url)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        ['github', oauthId, primaryEmail, githubUser.name || githubUser.login, githubUser.avatar_url]
      );
    } else {
      // Update existing user info
      result = await pgClient.query(
        `UPDATE users
         SET display_name = $1, avatar_url = $2, last_active_at = NOW()
         WHERE id = $3
         RETURNING *`,
        [githubUser.name || githubUser.login, githubUser.avatar_url, result.rows[0].id]
      );
    }

    return result.rows[0];
  } catch (dbError: any) {
    // Check for specific PostgreSQL errors
    if (dbError.code === 'ECONNREFUSED' || dbError.code === '08006') {
      throw new OAuthError(
        OAuthErrorType.DATABASE_ERROR,
        'Database connection failed',
        dbError
      );
    }

    if (dbError.code === '23505') {
      // Unique violation - user might exist with different provider
      throw new OAuthError(
        OAuthErrorType.INTERNAL_ERROR,
        'User already exists with different authentication method',
        dbError
      );
    }

    throw new OAuthError(
      OAuthErrorType.DATABASE_ERROR,
      `Database error: ${dbError.message}`,
      dbError
    );
  }
}

/**
 * Creates session tokens and stores refresh token
 * @throws OAuthError on failure
 */
async function createSession(
  pgClient: any,
  request: FastifyRequest,
  dbUser: any
): Promise<{ sessionToken: string; refreshToken: string }> {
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

  try {
    // Store refresh token in database
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await pgClient.query(
      `INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
       VALUES ($1, $2, $3)`,
      [dbUser.id, refreshToken, expiresAt]
    );
  } catch (dbError: any) {
    throw new OAuthError(
      OAuthErrorType.DATABASE_ERROR,
      `Failed to create refresh token: ${dbError.message}`,
      dbError
    );
  }

  return { sessionToken, refreshToken };
}

/**
 * Refreshes a session token using a refresh token
 * Validates the refresh token, rotates it, and returns a new session token
 * @throws OAuthError on failure
 */
async function refreshSession(
  pgClient: any,
  request: FastifyRequest,
  refreshToken: string
): Promise<{ sessionToken: string; refreshToken: string; user: any }> {
  // Look up the refresh token
  let result;
  try {
    result = await pgClient.query(
      `SELECT rt.*, u.id as user_id, u.email, u.display_name, u.avatar_url
       FROM refresh_tokens rt
       JOIN users u ON rt.user_id = u.id
       WHERE rt.token_hash = $1`,
      [refreshToken]
    );
  } catch (dbError: any) {
    throw new OAuthError(
      OAuthErrorType.DATABASE_ERROR,
      `Failed to look up refresh token: ${dbError.message}`,
      dbError
    );
  }

  // Validate token exists
  if (result.rows.length === 0) {
    throw new OAuthError(
      OAuthErrorType.INVALID_REFRESH_TOKEN,
      'Refresh token not found in database'
    );
  }

  const tokenRecord = result.rows[0];

  // Check if token has expired
  if (new Date(tokenRecord.expires_at) < new Date()) {
    // Clean up expired token
    try {
      await pgClient.query('DELETE FROM refresh_tokens WHERE token_hash = $1', [refreshToken]);
    } catch {
      // Ignore cleanup errors
    }
    throw new OAuthError(
      OAuthErrorType.EXPIRED_REFRESH_TOKEN,
      'Refresh token has expired'
    );
  }

  // Delete the old refresh token (rotation)
  try {
    await pgClient.query('DELETE FROM refresh_tokens WHERE token_hash = $1', [refreshToken]);
  } catch (dbError: any) {
    throw new OAuthError(
      OAuthErrorType.DATABASE_ERROR,
      `Failed to rotate refresh token: ${dbError.message}`,
      dbError
    );
  }

  // Generate new session token
  const sessionToken = request.server.jwt.sign(
    {
      userId: tokenRecord.user_id,
      email: tokenRecord.email,
      oauthProvider: 'github',
    },
    { expiresIn: '7d' }
  );

  // Generate new refresh token
  const newRefreshToken = Buffer.from(`${Date.now()}-${crypto.randomUUID()}`).toString('base64');

  // Store new refresh token
  try {
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await pgClient.query(
      `INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
       VALUES ($1, $2, $3)`,
      [tokenRecord.user_id, newRefreshToken, expiresAt]
    );
  } catch (dbError: any) {
    throw new OAuthError(
      OAuthErrorType.DATABASE_ERROR,
      `Failed to create new refresh token: ${dbError.message}`,
      dbError
    );
  }

  return {
    sessionToken,
    refreshToken: newRefreshToken,
    user: {
      id: tokenRecord.user_id,
      email: tokenRecord.email,
      displayName: tokenRecord.display_name,
      avatarUrl: tokenRecord.avatar_url,
    },
  };
}

// ============================================================================
// Route Handlers
// ============================================================================

/**
 * Initiate GitHub OAuth flow
 * Redirects user to GitHub authorization page
 */
async function initiateGitHubOAuth(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const { redirect } = request.query as { redirect?: string };

  // Validate configuration
  let config: GitHubConfig;
  try {
    config = getGitHubConfig();
  } catch (error) {
    if (error instanceof OAuthError) {
      logError(request, error.type, error.detail, error);
      return reply.status(error.statusCode).send({
        error: error.type,
        message: error.userMessage,
      });
    }
    throw error;
  }

  // Generate state for CSRF protection
  const state = crypto.randomUUID();
  oauthStates.set(state, {
    createdAt: Date.now(),
    redirect,
  });

  request.log.info({ state, hasRedirect: !!redirect }, 'Initiating GitHub OAuth flow');

  // Build GitHub authorization URL
  const authUrl = new URL(config.authorizationUrl);
  authUrl.searchParams.set('client_id', config.clientId);
  authUrl.searchParams.set('redirect_uri', `${request.protocol}://${request.hostname}/api/v1/auth/oauth/github/callback`);
  authUrl.searchParams.set('scope', config.scope);
  authUrl.searchParams.set('state', state);

  // Redirect to GitHub
  reply.redirect(authUrl.toString());
}

/**
 * Handle logout
 * Clears session cookie and optionally deletes refresh tokens
 */
async function handleLogout(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const sessionToken = request.cookies.session_token;

  // Clear the session cookie regardless of whether we had a valid session
  reply.clearCookie('session_token', {
    path: '/',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  });

  // If there was a session token, try to delete refresh tokens for the user
  if (sessionToken) {
    try {
      // Verify the token to get the user ID
      const decoded = request.server.jwt.verify(sessionToken) as { userId: string } | null;

      if (decoded && decoded.userId) {
        // Get database connection
        const pgClient = await request.server.pg.connect();

        try {
          // Delete all refresh tokens for this user
          await pgClient.query(
            'DELETE FROM refresh_tokens WHERE user_id = $1',
            [decoded.userId]
          );

          request.log.info({ userId: decoded.userId }, 'User logged out, refresh tokens deleted');
        } catch (dbError: any) {
          // Log but don't fail - the cookie is already cleared
          request.log.warn({ userId: decoded.userId, error: dbError.message }, 'Failed to delete refresh tokens during logout');
        } finally {
          pgClient.release();
        }
      }
    } catch (jwtError: any) {
      // Token was invalid or expired - that's fine, cookie is already cleared
      request.log.debug({ error: jwtError.message }, 'Session token invalid during logout (graceful handling)');
    }
  }

  reply.send({ success: true, message: 'Logged out successfully' });
}

/**
 * Handle token refresh request
 * Validates refresh token and issues new session token with rotated refresh token
 */
async function handleTokenRefresh(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const body = request.body as { refreshToken?: string };

  // Validate refresh token is provided
  if (!body?.refreshToken) {
    logError(request, OAuthErrorType.MISSING_REFRESH_TOKEN);
    return reply.status(400).send({
      success: false,
      error: OAuthErrorType.MISSING_REFRESH_TOKEN,
      message: ERROR_MESSAGES[OAuthErrorType.MISSING_REFRESH_TOKEN],
    });
  }

  // Get database connection
  let pgClient: any;
  try {
    pgClient = await request.server.pg.connect();
  } catch (dbError: any) {
    logError(request, OAuthErrorType.DATABASE_ERROR, 'Failed to acquire database connection', dbError);
    return reply.status(503).send({
      success: false,
      error: OAuthErrorType.DATABASE_ERROR,
      message: ERROR_MESSAGES[OAuthErrorType.DATABASE_ERROR],
    });
  }

  try {
    // Refresh the session
    const { sessionToken, refreshToken, user } = await refreshSession(pgClient, request, body.refreshToken);

    // Set new session cookie
    reply.setCookie('session_token', sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/',
    });

    request.log.info({ userId: user.id }, 'Session token refreshed successfully');

    return reply.send({
      success: true,
      sessionToken,
      refreshToken,
      user,
    });

  } catch (error: any) {
    // Handle OAuth-specific errors
    if (error instanceof OAuthError) {
      logError(request, error.type, error.detail, error.cause);
      return reply.status(error.statusCode).send({
        success: false,
        error: error.type,
        message: error.userMessage,
      });
    }

    // Handle unexpected errors
    logError(request, OAuthErrorType.INTERNAL_ERROR, error.message, error);
    return reply.status(500).send({
      success: false,
      error: OAuthErrorType.INTERNAL_ERROR,
      message: ERROR_MESSAGES[OAuthErrorType.INTERNAL_ERROR],
    });

  } finally {
    // Always release the database client back to the pool
    if (pgClient) {
      pgClient.release();
    }
  }
}

/**
 * Handle GitHub OAuth callback
 * Exchanges code for access token, fetches user info, creates session
 */
async function handleGitHubCallback(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const { code, state, error: githubError, error_description } = request.query as {
    code?: string;
    state?: string;
    error?: string;
    error_description?: string;
  };

  // Handle explicit GitHub errors
  if (githubError) {
    const errorType = githubError === 'access_denied'
      ? OAuthErrorType.ACCESS_DENIED
      : OAuthErrorType.INTERNAL_ERROR;

    logError(request, errorType, `GitHub error: ${githubError} - ${error_description}`);
    return reply.redirect(createErrorRedirect(errorType, error_description));
  }

  // Validate state (CSRF protection)
  const stateData = validateState(state);
  if (!stateData) {
    logError(request, OAuthErrorType.INVALID_STATE, `State: ${state ? 'expired/invalid' : 'missing'}`);
    return reply.redirect(createErrorRedirect(OAuthErrorType.INVALID_STATE));
  }

  // Validate authorization code
  if (!code) {
    logError(request, OAuthErrorType.MISSING_CODE);
    return reply.redirect(createErrorRedirect(OAuthErrorType.MISSING_CODE));
  }

  // Get configuration
  let config: GitHubConfig;
  try {
    config = getGitHubConfig();
  } catch (error) {
    if (error instanceof OAuthError) {
      logError(request, error.type, error.detail, error);
      return reply.redirect(createErrorRedirect(error.type));
    }
    throw error;
  }

  // Get database connection
  let pgClient: any;
  try {
    pgClient = await request.server.pg.connect();
  } catch (dbError: any) {
    logError(request, OAuthErrorType.DATABASE_ERROR, 'Failed to acquire database connection', dbError);
    return reply.redirect(createErrorRedirect(OAuthErrorType.DATABASE_ERROR));
  }

  try {
    // Exchange code for access token
    const redirectUri = `${request.protocol}://${request.hostname}/api/v1/auth/oauth/github/callback`;
    const accessToken = await exchangeCodeForToken(code, config, redirectUri);

    // Fetch user info from GitHub
    const { user: githubUser, emails } = await fetchGitHubUser(accessToken, config);

    request.log.info({ githubId: githubUser.id, login: githubUser.login }, 'GitHub user authenticated');

    // Create or update user in database
    const dbUser = await upsertUser(pgClient, githubUser, emails);

    // Create session
    const { sessionToken } = await createSession(pgClient, request, dbUser);

    // Set session cookie
    reply.setCookie('session_token', sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/',
    });

    // Redirect to frontend with session
    const frontendUrl = getFrontendUrl();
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

    request.log.info({ userId: dbUser.id, redirectPath }, 'OAuth flow completed successfully');

    reply.redirect(`${frontendUrl}${redirectPath}#session=${sessionData}`);

  } catch (error: any) {
    // Handle OAuth-specific errors
    if (error instanceof OAuthError) {
      logError(request, error.type, error.detail, error.cause);
      return reply.redirect(createErrorRedirect(error.type));
    }

    // Handle unexpected errors
    logError(request, OAuthErrorType.INTERNAL_ERROR, error.message, error);
    return reply.redirect(createErrorRedirect(OAuthErrorType.INTERNAL_ERROR));

  } finally {
    // Always release the database client back to the pool
    if (pgClient) {
      pgClient.release();
    }
  }
}

// ============================================================================
// Route Registration
// ============================================================================

/**
 * Register GitHub OAuth routes
 */
export async function githubOAuthRoutes(fastify: FastifyInstance): Promise<void> {
  // Initiate OAuth flow
  fastify.get('/oauth/github', initiateGitHubOAuth);

  // Handle callback
  fastify.get('/oauth/github/callback', handleGitHubCallback);

  // Refresh session token
  fastify.post('/oauth/github/refresh', handleTokenRefresh);

  // Handle logout
  fastify.post('/oauth/github/logout', handleLogout);
}

// Re-export error types for use in other modules
export { OAuthErrorType, OAuthError };
