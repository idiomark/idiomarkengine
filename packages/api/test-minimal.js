/**
 * Minimal HTTP test server for PCP Cloud API
 * Built with native Node.js modules only - no dependencies required
 */

const http = require('http');
const url = require('url');
const crypto = require('crypto');

// In-memory storage
const users = new Map();
const profiles = new Map();
const refreshTokens = new Map();

// Constants
const PORT = 3001;
const JWT_SECRET = 'test-secret-key-for-development';

// Helper functions
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

function generateToken(payload) {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(JSON.stringify(payload));
  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${body}`)
    .digest('base64url');
  return `${header}.${body}.${signature}`;
}

function verifyToken(token) {
  try {
    const [header, body, signature] = token.split('.');
    const expectedSignature = crypto
      .createHmac('sha256', JWT_SECRET)
      .update(`${header}.${body}`)
      .digest('base64url');

    if (signature !== expectedSignature) {
      return null;
    }

    return JSON.parse(Buffer.from(body, 'base64').toString());
  } catch (error) {
    return null;
  }
}

function parseJSONBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        resolve({});
      }
    });
  });
}

function sendJSON(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(JSON.stringify(data, null, 2));
}

// Routes
const routes = {
  // GET / - Root endpoint
  'GET:/': async (req, res) => {
    sendJSON(res, 200, {
      name: 'PCP Cloud API - Test',
      version: '1.0.0',
      environment: 'test',
      database: 'mock',
      status: 'running',
      endpoints: {
        health: '/health',
        auth: '/api/v1/auth',
        profiles: '/api/v1/profiles',
      },
    });
  },

  // GET /health - Health check
  'GET:/health': async (req, res) => {
    sendJSON(res, 200, {
      status: 'ok',
      timestamp: new Date().toISOString(),
      services: {
        database: 'connected',
        redis: 'connected',
      },
    });
  },

  // GET /api/v1/profiles/:id - Get specific profile
  'GET:/api/v1/profiles/:id': async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return sendJSON(res, 401, { error: 'Unauthorized', message: 'Missing or invalid token' });
    }

    const payload = verifyToken(authHeader.substring(7));
    if (!payload) {
      return sendJSON(res, 401, { error: 'Unauthorized', message: 'Invalid token' });
    }

    const profileId = req.params.id;
    const profile = profiles.get(profileId);

    if (!profile || profile.user_id !== payload.userId) {
      return sendJSON(res, 404, {
        error: 'Profile not found',
        message: 'The requested profile does not exist or you do not have access to it',
      });
    }

    sendJSON(res, 200, {
      id: profile.id,
      cloud_id: profile.cloud_id,
      name: profile.name,
      pcp_version: profile.pcp_version,
      personality: profile.personality,
      created_at: profile.created_at,
      updated_at: profile.updated_at,
      is_public: profile.is_public,
    });
  },

  // GET /api/v1/profiles - List user profiles
  'GET:/api/v1/profiles': async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return sendJSON(res, 401, { error: 'Unauthorized', message: 'Missing or invalid token' });
    }

    const payload = verifyToken(authHeader.substring(7));
    if (!payload) {
      return sendJSON(res, 401, { error: 'Unauthorized', message: 'Invalid token' });
    }

    const userProfiles = [];

    for (const [_, profile] of profiles) {
      if (profile.user_id === payload.userId) {
        userProfiles.push({
          id: profile.id,
          cloud_id: profile.cloud_id,
          name: profile.name,
          pcp_version: profile.pcp_version,
          created_at: profile.created_at,
          updated_at: profile.updated_at,
          is_public: profile.is_public,
        });
      }
    }

    sendJSON(res, 200, {
      profiles: userProfiles.sort((a, b) =>
        new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      ),
      count: userProfiles.length,
    });
  },

  // POST /api/v1/auth/oauth - OAuth token exchange
  'POST:/api/v1/auth/oauth': async (req, res) => {
    const body = await parseJSONBody(req);
    const { provider, code, redirect_uri } = body;

    if (!provider || !code || !redirect_uri) {
      return sendJSON(res, 400, {
        error: 'Missing required fields',
        message: 'provider, code, and redirect_uri are required',
      });
    }

    // Mock OAuth flow - create or get user
    const mockOauthId = `mock-${provider}-user-${code.substring(0, 8)}`;

    let user;
    for (const [_, u] of users) {
      if (u.oauth_provider === provider && u.oauth_id === mockOauthId) {
        user = u;
        break;
      }
    }

    if (!user) {
      user = {
        id: generateUUID(),
        created_at: new Date().toISOString(),
        oauth_provider: provider,
        oauth_id: mockOauthId,
      };
      users.set(user.id, user);
    }

    // Generate JWT token
    const accessToken = generateToken({
      userId: user.id,
      provider: user.oauth_provider,
    });

    const refreshToken = Buffer.from(`${Date.now()}-${Math.random()}`).toString('base64');

    sendJSON(res, 200, {
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_in: 3600,
      user: {
        id: user.id,
        oauth_provider: user.oauth_provider,
        oauth_id: user.oauth_id,
      },
    });
  },


  // POST /api/v1/profiles - Create profile
  'POST:/api/v1/profiles': async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return sendJSON(res, 401, { error: 'Unauthorized', message: 'Missing or invalid token' });
    }

    const payload = verifyToken(authHeader.substring(7));
    if (!payload) {
      return sendJSON(res, 401, { error: 'Unauthorized', message: 'Invalid token' });
    }

    const body = await parseJSONBody(req);
    const { name, pcp_version, personality, is_public } = body;

    if (!name || !pcp_version || !personality) {
      return sendJSON(res, 400, {
        error: 'Missing required fields',
        message: 'name, pcp_version, and personality are required',
      });
    }

    const profile = {
      id: generateUUID(),
      user_id: payload.userId,
      name,
      pcp_version,
      personality,
      cloud_id: generateUUID(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      is_public: is_public || false,
      share_token: null,
      share_expires_at: null,
    };

    profiles.set(profile.id, profile);

    sendJSON(res, 201, {
      id: profile.id,
      cloud_id: profile.cloud_id,
      name: profile.name,
      pcp_version: profile.pcp_version,
      created_at: profile.created_at,
      updated_at: profile.updated_at,
      is_public: profile.is_public,
    });
  },

  // GET /api/v1/profiles/:id - Get specific profile
  'GET:/api/v1/profiles/:id': async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return sendJSON(res, 401, { error: 'Unauthorized', message: 'Missing or invalid token' });
    }

    const payload = verifyToken(authHeader.substring(7));
    if (!payload) {
      return sendJSON(res, 401, { error: 'Unauthorized', message: 'Invalid token' });
    }

    const urlParts = req.url.split('/');
    const profileId = urlParts[urlParts.length - 1];
    const profile = profiles.get(profileId);

    if (!profile || profile.user_id !== payload.userId) {
      return sendJSON(res, 404, {
        error: 'Profile not found',
        message: 'The requested profile does not exist or you do not have access to it',
      });
    }

    sendJSON(res, 200, {
      id: profile.id,
      cloud_id: profile.cloud_id,
      name: profile.name,
      pcp_version: profile.pcp_version,
      personality: profile.personality,
      created_at: profile.created_at,
      updated_at: profile.updated_at,
      is_public: profile.is_public,
    });
  },

  // PUT /api/v1/profiles/:id - Update profile
  'PUT:/api/v1/profiles/:id': async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return sendJSON(res, 401, { error: 'Unauthorized', message: 'Missing or invalid token' });
    }

    const payload = verifyToken(authHeader.substring(7));
    if (!payload) {
      return sendJSON(res, 401, { error: 'Unauthorized', message: 'Invalid token' });
    }

    const profileId = req.params.id;
    const profile = profiles.get(profileId);

    if (!profile || profile.user_id !== payload.userId) {
      return sendJSON(res, 404, {
        error: 'Profile not found',
        message: 'The requested profile does not exist or you do not have access to it',
      });
    }

    const body = await parseJSONBody(req);
    let updated = false;

    if (body.name) {
      profile.name = body.name;
      updated = true;
    }

    if (body.personality) {
      profile.personality = body.personality;
      updated = true;
    }

    if (typeof body.is_public === 'boolean') {
      profile.is_public = body.is_public;
      updated = true;
    }

    if (updated) {
      profile.updated_at = new Date().toISOString();
    }

    sendJSON(res, 200, {
      id: profile.id,
      cloud_id: profile.cloud_id,
      name: profile.name,
      pcp_version: profile.pcp_version,
      updated_at: profile.updated_at,
      is_public: profile.is_public,
    });
  },

  // DELETE /api/v1/profiles/:id - Delete profile
  'DELETE:/api/v1/profiles/:id': async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return sendJSON(res, 401, { error: 'Unauthorized', message: 'Missing or invalid token' });
    }

    const payload = verifyToken(authHeader.substring(7));
    if (!payload) {
      return sendJSON(res, 401, { error: 'Unauthorized', message: 'Invalid token' });
    }

    const profileId = req.params.id;
    const profile = profiles.get(profileId);

    if (!profile || profile.user_id !== payload.userId) {
      return sendJSON(res, 404, {
        error: 'Profile not found',
        message: 'The requested profile does not exist or you do not have access to it',
      });
    }

    profiles.delete(profileId);
    sendJSON(res, 204, {});
  },

  // POST /api/v1/profiles/:id/share - Generate share token
  'POST:/api/v1/profiles/:id/share': async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return sendJSON(res, 401, { error: 'Unauthorized', message: 'Missing or invalid token' });
    }

    const payload = verifyToken(authHeader.substring(7));
    if (!payload) {
      return sendJSON(res, 401, { error: 'Unauthorized', message: 'Invalid token' });
    }

    const profileId = req.params.id;
    const profile = profiles.get(profileId);

    if (!profile || profile.user_id !== payload.userId) {
      return sendJSON(res, 404, {
        error: 'Profile not found',
        message: 'The requested profile does not exist or you do not have access to it',
      });
    }

    const body = await parseJSONBody(req);
    const shareToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = body.expires_in
      ? new Date(Date.now() + body.expires_in * 1000).toISOString()
      : null;

    profile.share_token = shareToken;
    profile.share_expires_at = expiresAt;

    sendJSON(res, 200, {
      share_token: shareToken,
      expires_at: expiresAt,
      import_url: `/api/v1/profiles/import/${shareToken}`,
    });
  },

  // GET /api/v1/profiles/import/:token - Import shared profile
  'GET:/api/v1/profiles/import/:token': async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return sendJSON(res, 401, { error: 'Unauthorized', message: 'Missing or invalid token' });
    }

    const payload = verifyToken(authHeader.substring(7));
    if (!payload) {
      return sendJSON(res, 401, { error: 'Unauthorized', message: 'Invalid token' });
    }

    const token = req.params.token;

    let sourceProfile = null;
    for (const [_, profile] of profiles) {
      if (profile.share_token === token) {
        if (profile.share_expires_at && new Date(profile.share_expires_at) < new Date()) {
          return sendJSON(res, 404, {
            error: 'Invalid or expired share token',
            message: 'The share token has expired',
          });
        }
        sourceProfile = profile;
        break;
      }
    }

    if (!sourceProfile) {
      return sendJSON(res, 404, {
        error: 'Invalid or expired share token',
        message: 'The share token is invalid or has expired',
      });
    }

    // Check if already imported
    for (const [_, profile] of profiles) {
      if (profile.user_id === payload.userId && profile.cloud_id === sourceProfile.cloud_id) {
        return sendJSON(res, 409, {
          error: 'Profile already imported',
          message: 'You have already imported this profile',
        });
      }
    }

    // Create imported profile
    const newProfile = {
      id: generateUUID(),
      user_id: payload.userId,
      name: `${sourceProfile.name} (imported)`,
      pcp_version: sourceProfile.pcp_version,
      personality: sourceProfile.personality,
      cloud_id: sourceProfile.cloud_id, // Use same cloud_id to track imports
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      is_public: false,
      share_token: null,
      share_expires_at: null,
    };

    profiles.set(newProfile.id, newProfile);

    sendJSON(res, 201, {
      id: newProfile.id,
      cloud_id: newProfile.cloud_id,
      name: newProfile.name,
      pcp_version: newProfile.pcp_version,
      created_at: newProfile.created_at,
      updated_at: newProfile.updated_at,
      is_public: newProfile.is_public,
    });
  },
};

// Find matching route handler
function findRoute(method, pathname) {
  // Build ordered list of route patterns to check
  // More specific patterns (with parameters) should be checked after exact matches
  const patterns = Object.keys(routes);

  // First, check for exact match
  const exactKey = `${method}:${pathname}`;
  if (routes[exactKey]) {
    return { handler: routes[exactKey], params: {} };
  }

  // Then check patterns with parameters
  // Sort by number of path segments (more segments = more specific)
  const sortedPatterns = patterns.filter(p => p.includes(':')).sort((a, b) => {
    const aSegments = a.split('/').length;
    const bSegments = b.split('/').length;
    return bSegments - aSegments;
  });

  for (const pattern of sortedPatterns) {
    // Split only on the first colon to separate method from path
    const colonIndex = pattern.indexOf(':');
    const routeMethod = pattern.substring(0, colonIndex);
    const routePath = pattern.substring(colonIndex + 1);

    if (routeMethod !== method) continue;

    // Convert route pattern to regex
    const regexPattern = routePath.replace(/:[^/]+/g, '([^/]+)');
    const regex = new RegExp(`^${regexPattern}$`);

    const match = pathname.match(regex);
    if (match) {
      // Extract parameter names from route pattern
      const paramNames = (routePath.match(/:([^/]+)/g) || []).map((p) => p.substring(1));
      const params = {};
      paramNames.forEach((name, i) => {
        params[name] = match[i + 1];
      });
      return { handler: routes[pattern], params };
    }
  }

  return null;
}

// Create server
const server = http.createServer(async (req, res) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(200, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    });
    res.end();
    return;
  }

  const parsedUrl = url.parse(req.url, true);
  const route = findRoute(req.method, parsedUrl.pathname);

  if (route) {
    try {
      // Attach params to request
      req.params = route.params;
      await route.handler(req, res);
    } catch (error) {
      console.error('Error handling route:', req.method, parsedUrl.pathname, error);
      sendJSON(res, 500, {
        error: 'Internal Server Error',
        message: error.message,
      });
    }
  } else {
    sendJSON(res, 404, {
      error: 'Not Found',
      message: `Route ${req.method} ${parsedUrl.pathname} not found`,
    });
  }
});

// Start server
server.listen(PORT, '127.0.0.1', () => {
  console.log(`
╔════════════════════════════════════════════════════════════════╗
║                    PCP Cloud API - TEST                       ║
╠════════════════════════════════════════════════════════════════╣
║  Server: http://127.0.0.1:${PORT}                           ║
║                                                                ║
║  Database: MOCK (in-memory, data resets on restart)           ║
║  Status: Ready for testing                                     ║
╚════════════════════════════════════════════════════════════════╝

Available endpoints:
  GET  /                          - API info
  GET  /health                    - Health check
  POST /api/v1/auth/oauth         - OAuth token exchange
  GET  /api/v1/profiles           - List profiles
  POST /api/v1/profiles           - Create profile
  GET  /api/v1/profiles/:id       - Get profile
  PUT  /api/v1/profiles/:id       - Update profile
  DEL  /api/v1/profiles/:id       - Delete profile
  POST /api/v1/profiles/:id/share - Generate share token
  GET  /api/v1/profiles/import/:token - Import profile
  `);
});
