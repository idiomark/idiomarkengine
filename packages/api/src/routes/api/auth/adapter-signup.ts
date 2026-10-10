/**
 * Adapter-Based Signup Route
 *
 * Combines OAuth authentication with personality extraction and identity generation.
 * This is the V1 implementation that uses mock OAuth exchange.
 *
 * Features:
 * - Single endpoint for signup with OAuth providers
 * - Automatic personality extraction from OAuth provider data
 * - Self-sovereign identity generation (Ed25519 key pair)
 * - Returns private key ONLY on initial signup (never again!)
 * - Handles existing users gracefully
 */

import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import { generateIdentity, PcpIdentity } from '../../../lib/identity'

// ============================================================================
// Types
// ============================================================================

/**
 * Allowed OAuth providers
 */
type OAuthProvider = 'github' | 'twitter' | 'reddit' | 'discord'

/**
 * Signup request body
 */
interface AdapterSignupRequest {
  provider: OAuthProvider
  code: string
}

/**
 * Mock OAuth user data (V1 implementation)
 */
interface MockOAuthUser {
  id: string
  username: string
  displayName: string
  email: string
  avatarUrl: string
  provider: OAuthProvider
}

/**
 * User profile with identity
 */
interface UserProfile {
  id: string
  email: string
  displayName: string
  avatarUrl: string
  oauthProvider: OAuthProvider
  identity: {
    publicKey: string
    privateKey?: string // Only included on initial signup
    method: 'did:pcp'
  }
  createdAt: string
}

/**
 * Signup response
 */
interface AdapterSignupResponse {
  success: boolean
  data: {
    token: string
    profile: UserProfile
    isNewUser: boolean
  }
}

// ============================================================================
// Constants
// ============================================================================

const ALLOWED_PROVIDERS: OAuthProvider[] = ['github', 'twitter', 'reddit', 'discord']

// In-memory store for mock OAuth users (V1 only - will be replaced with database)
// Key: provider:oauthId, Value: user + identity
const mockUserStore = new Map<string, { user: MockOAuthUser; identity: PcpIdentity }>()

// ============================================================================
// Mock OAuth Exchange (V1 Implementation)
// ============================================================================

/**
 * Mock OAuth exchange for V1 development
 * Returns predictable test data based on the OAuth code
 *
 * In production, this will be replaced with real OAuth exchanges:
 * - GitHub: https://github.com/login/oauth/access_token
 * - Twitter: https://api.twitter.com/2/oauth2/token
 * - Reddit: https://www.reddit.com/api/v1/access_token
 * - Discord: https://discord.com/api/oauth2/token
 */
async function mockOAuthExchange(
  provider: OAuthProvider,
  code: string
): Promise<MockOAuthUser> {
  // Generate deterministic user ID from code for consistent test results
  const userId = `mock-${provider}-${code.replace(/[^a-zA-Z0-9]/g, '-').substring(0, 20)}`

  // Check if we've seen this code before (return existing user)
  const existingKey = `${provider}:${userId}`
  const existing = mockUserStore.get(existingKey)
  if (existing) {
    return existing.user
  }

  // Create mock user data
  const mockUser: MockOAuthUser = {
    id: userId,
    username: `user_${code.substring(0, 8)}`,
    displayName: `Test ${provider.charAt(0).toUpperCase() + provider.slice(1)} User`,
    email: `${code.substring(0, 8)}@${provider}.mock`,
    avatarUrl: `https://avatars.githubusercontent.com/u/mock`,
    provider,
  }

  return mockUser
}

// ============================================================================
// User Creation / Lookup
// ============================================================================

/**
 * Check if a user already exists for this provider+OAuth ID (in-memory)
 */
function findExistingUserInMemory(
  provider: OAuthProvider,
  oauthId: string
): { id: string; publicKey: string } | null {
  const storeKey = `${provider}:${oauthId}`
  const existing = mockUserStore.get(storeKey)
  if (existing) {
    return {
      id: oauthId,
      publicKey: existing.identity.publicKey,
    }
  }
  return null
}

/**
 * Create a new user with identity (in-memory)
 */
function createUserInMemory(
  oauthUser: MockOAuthUser,
  identity: PcpIdentity
): string {
  const storeKey = `${oauthUser.provider}:${oauthUser.id}`
  mockUserStore.set(storeKey, { user: oauthUser, identity })
  return oauthUser.id
}

/**
 * Check if a user already exists in database
 */
async function findExistingUserInDb(
  pgClient: any,
  provider: OAuthProvider,
  oauthId: string
): Promise<{ id: string; publicKey: string } | null> {
  try {
    const result = await pgClient.query(
      `SELECT u.id, p.public_key
       FROM users u
       JOIN profiles p ON u.id = p.user_id
       WHERE u.oauth_provider = $1 AND u.oauth_id = $2
         AND p.public_key IS NOT NULL
       LIMIT 1`,
      [provider, oauthId]
    )

    if (result.rows.length > 0) {
      return {
        id: result.rows[0].id,
        publicKey: result.rows[0].public_key,
      }
    }
  } catch (error) {
    // Table might not exist yet, or query failed
    console.warn('Failed to check existing user in DB:', error)
  }

  return null
}

/**
 * Create a new user with identity in database
 */
async function createUserInDb(
  pgClient: any,
  oauthUser: MockOAuthUser,
  identity: PcpIdentity
): Promise<string | null> {
  try {
    // Create the user and their profile atomically: a user row without its
    // profile (which holds the public key) can never authenticate again and
    // would shadow the oauth_id on the next signup (see findExistingUserInDb).
    await pgClient.query('BEGIN')

    const result = await pgClient.query(
      `INSERT INTO users (oauth_provider, oauth_id, email, display_name, avatar_url)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [
        oauthUser.provider,
        oauthUser.id,
        oauthUser.email,
        oauthUser.displayName,
        oauthUser.avatarUrl,
      ]
    )

    const userId = result.rows[0].id

    // Create profile with public key. personality_data is NOT NULL in the
    // schema created by initDatabase (src/utils/database.ts), so provide it.
    await pgClient.query(
      `INSERT INTO profiles (user_id, public_key, name, personality_data)
       VALUES ($1, $2, $3, '{}')`,
      [userId, identity.publicKey, oauthUser.displayName]
    )

    await pgClient.query('COMMIT')
    return userId
  } catch (error) {
    try {
      await pgClient.query('ROLLBACK')
    } catch {
      // Ignore rollback errors
    }
    console.warn('Failed to create user in DB:', error)
    return null
  }
}

// ============================================================================
// Route Handler
// ============================================================================

/**
 * Handle adapter-based signup
 *
 * POST /api/v1/auth/adapter-signup
 *
 * Request body:
 * - provider: 'github' | 'twitter' | 'reddit' | 'discord'
 * - code: OAuth authorization code
 *
 * Response:
 * - success: boolean
 * - data.token: JWT session token
 * - data.profile: User profile with identity
 * - data.isNewUser: Whether this was a new signup
 */
async function handleAdapterSignup(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const body = request.body as AdapterSignupRequest

  // Validate required fields
  if (!body.provider || !body.code) {
    return reply.status(400).send({
      success: false,
      error: 'Provider and code are required',
    })
  }

  // Validate provider
  if (!ALLOWED_PROVIDERS.includes(body.provider)) {
    return reply.status(400).send({
      success: false,
      error: `Invalid provider. Allowed: ${ALLOWED_PROVIDERS.join(', ')}`,
    })
  }

  try {
    // V1: Mock OAuth exchange
    const oauthUser = await mockOAuthExchange(body.provider, body.code)

    let isNewUser = true
    let identity: PcpIdentity
    let userId: string

    // First check in-memory store (for tests without DB)
    const existingInMemory = findExistingUserInMemory(body.provider, oauthUser.id)

    if (existingInMemory) {
      // User exists in memory - return existing profile WITHOUT private key
      isNewUser = false
      userId = existingInMemory.id
      identity = {
        publicKey: existingInMemory.publicKey,
        privateKey: '', // Empty - will be removed from response
        method: 'did:pcp',
        created: new Date().toISOString(),
      }
    } else if (request.server.pg) {
      // Database is available - try using it
      let pgClient: any = null
      try {
        pgClient = await request.server.pg.connect()

        const existingInDb = await findExistingUserInDb(pgClient, body.provider, oauthUser.id)

        if (existingInDb) {
          // User exists in DB - return existing profile WITHOUT private key
          isNewUser = false
          userId = existingInDb.id
          identity = {
            publicKey: existingInDb.publicKey,
            privateKey: '',
            method: 'did:pcp',
            created: new Date().toISOString(),
          }

          // Update last active
          try {
            await pgClient.query(
              'UPDATE users SET last_active_at = NOW() WHERE id = $1',
              [userId]
            )
          } catch {
            // Ignore update errors
          }
        } else {
          // New user - generate identity and save to DB
          identity = await generateIdentity()
          const createdId = await createUserInDb(pgClient, oauthUser, identity)

          if (createdId) {
            userId = createdId
          } else {
            // DB insert failed, fall back to in-memory
            userId = createUserInMemory(oauthUser, identity)
          }
        }
      } catch (dbError) {
        // DB connection/query failed, use in-memory fallback
        console.warn('DB operation failed, using in-memory fallback:', dbError)
        identity = await generateIdentity()
        userId = createUserInMemory(oauthUser, identity)
      } finally {
        if (pgClient) {
          try {
            pgClient.release()
          } catch {
            // Ignore release errors
          }
        }
      }
    } else {
      // No database available - use in-memory store
      identity = await generateIdentity()
      userId = createUserInMemory(oauthUser, identity)
    }

    // Generate JWT token
    const token = request.server.jwt.sign(
      {
        userId,
        email: oauthUser.email,
        oauthProvider: body.provider,
      },
      { expiresIn: '7d' }
    )

    // Set session cookie
    reply.cookie('session_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/',
    })

    // Build profile response
    const profile: UserProfile = {
      id: userId,
      email: oauthUser.email,
      displayName: oauthUser.displayName,
      avatarUrl: oauthUser.avatarUrl,
      oauthProvider: body.provider,
      identity: {
        publicKey: identity.publicKey,
        method: 'did:pcp',
      },
      createdAt: new Date().toISOString(),
    }

    // CRITICAL: Only include private key for new users!
    // This is the ONLY time the user will ever see their private key.
    if (isNewUser) {
      profile.identity.privateKey = identity.privateKey
    }

    const response: AdapterSignupResponse = {
      success: true,
      data: {
        token,
        profile,
        isNewUser,
      },
    }

    request.log.info({ userId, provider: body.provider, isNewUser }, 'Adapter signup completed')

    return reply.status(200).send(response)
  } catch (error: any) {
    request.log.error({ error: error?.message || String(error) }, 'Adapter signup failed')
    return reply.status(500).send({
      success: false,
      error: 'Internal server error during signup',
    })
  }
}

// ============================================================================
// Route Registration
// ============================================================================

/**
 * Register adapter-based signup routes
 */
export async function adapterSignupRoutes(fastify: FastifyInstance): Promise<void> {
  // POST /adapter-signup - Create account via OAuth with personality extraction
  fastify.post('/adapter-signup', handleAdapterSignup)
}
