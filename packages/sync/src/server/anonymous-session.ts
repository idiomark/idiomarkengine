/**
 * Anonymous Session Manager
 *
 * Provides session tokens that cannot be linked to user identities.
 * Each session gets a fresh anonymous token, preventing the server
 * from building user profiles over time.
 *
 * @module @pcp/sync/server/anonymous-session
 */

import { randomBytes, createHash } from 'crypto'

// ============================================================================
// Types
// ============================================================================

/**
 * Anonymous session token
 */
export interface AnonymousSessionToken {
  /** Random session identifier (no link to user) */
  sessionId: string

  /** Zero-knowledge proof of valid identity */
  proof: string

  /** Token expiration timestamp */
  expiresAt: number

  /** Session capabilities */
  capabilities?: SessionCapabilities
}

/**
 * Session capabilities / permissions
 */
export interface SessionCapabilities {
  /** Can read from channels */
  read: boolean

  /** Can write to channels */
  write: boolean

  /** Can sync data */
  sync: boolean

  /** Rate limit: max messages per minute */
  rateLimit: number
}

/**
 * Session configuration
 */
export interface AnonymousSessionConfig {
  /** Session duration in ms (default: 24 hours) */
  sessionDuration?: number

  /** Default capabilities */
  defaultCapabilities?: SessionCapabilities

  /** Max sessions per IP (for rate limiting) */
  maxSessionsPerIP?: number
}

/**
 * Stored session data
 */
interface StoredSession {
  token: AnonymousSessionToken
  createdAt: number
  lastActivity: number
  ipHash?: string  // Hashed IP for rate limiting, not stored plaintext
}

// ============================================================================
// Anonymous Session Manager
// ============================================================================

/**
 * Manages anonymous sessions that cannot be linked to identities
 *
 * @example
 * ```typescript
 * const sessionManager = new AnonymousSessionManager()
 *
 * // Client generates a session token
 * const token = await sessionManager.generateSessionToken(identityKey)
 *
 * // Client connects with token (server only sees sessionId, not identity)
 * // Server validates:
 * const isValid = sessionManager.validateToken(token)
 * ```
 */
export class AnonymousSessionManager {
  private config: Required<AnonymousSessionConfig>
  private sessions = new Map<string, StoredSession>()

  constructor(config: AnonymousSessionConfig = {}) {
    this.config = {
      sessionDuration: config.sessionDuration ?? 24 * 60 * 60 * 1000, // 24 hours
      defaultCapabilities: config.defaultCapabilities ?? {
        read: true,
        write: true,
        sync: true,
        rateLimit: 60  // 60 messages per minute
      },
      maxSessionsPerIP: config.maxSessionsPerIP ?? 10
    }

    // Clean up expired sessions every hour
    setInterval(() => this.cleanupExpiredSessions(), 60 * 60 * 1000)
  }

  /**
   * Generate a new anonymous session token
   *
   * The client calls this to get a token that proves they have a valid
   * identity key WITHOUT revealing which identity key they have.
   */
  async generateSessionToken(
    identityProof: string,
    clientIP?: string
  ): Promise<AnonymousSessionToken> {
    // Verify the ZK proof (proves valid identity without revealing it)
    const proofValid = await this.verifyIdentityProof(identityProof)
    if (!proofValid) {
      throw new Error('Invalid identity proof')
    }

    // Rate limit by IP (hash, not store plaintext)
    if (clientIP) {
      const ipHash = this.hashIP(clientIP)
      const sessionsForIP = this.countSessionsForIP(ipHash)
      if (sessionsForIP >= this.config.maxSessionsPerIP) {
        throw new Error('Too many sessions from this IP')
      }
    }

    // Generate random session ID (no link to user)
    const sessionId = this.generateSessionId()

    // Create ZK proof that links to session but not identity
    const sessionProof = await this.generateSessionProof(identityProof, sessionId)

    const token: AnonymousSessionToken = {
      sessionId,
      proof: sessionProof,
      expiresAt: Date.now() + this.config.sessionDuration,
      capabilities: this.config.defaultCapabilities
    }

    // Store session (without identity link)
    this.sessions.set(sessionId, {
      token,
      createdAt: Date.now(),
      lastActivity: Date.now(),
      ipHash: clientIP ? this.hashIP(clientIP) : undefined
    })

    return token
  }

  /**
   * Validate a session token
   *
   * Returns true if the token is valid, false otherwise.
   * This does NOT reveal any identity information.
   */
  validateToken(token: AnonymousSessionToken): boolean {
    // Check expiration
    if (Date.now() > token.expiresAt) {
      return false
    }

    // Check if session exists
    const stored = this.sessions.get(token.sessionId)
    if (!stored) {
      return false
    }

    // Verify session proof
    if (!this.verifySessionProof(token.proof, token.sessionId)) {
      return false
    }

    // Update last activity
    stored.lastActivity = Date.now()

    return true
  }

  /**
   * Get session capabilities
   */
  getCapabilities(sessionId: string): SessionCapabilities | null {
    const session = this.sessions.get(sessionId)
    if (!session || Date.now() > session.token.expiresAt) {
      return null
    }
    return session.token.capabilities ?? this.config.defaultCapabilities
  }

  /**
   * Revoke a session
   */
  revokeSession(sessionId: string): void {
    this.sessions.delete(sessionId)
  }

  /**
   * Get active session count (for monitoring)
   */
  getActiveSessionCount(): number {
    this.cleanupExpiredSessions()
    return this.sessions.size
  }

  // ========================================================================
  // Private Methods
  // ========================================================================

  /**
   * Generate a random session ID
   */
  private generateSessionId(): string {
    return randomBytes(32).toString('hex')
  }

  /**
   * Hash an IP address (for rate limiting without storing plaintext)
   */
  private hashIP(ip: string): string {
    return createHash('sha256')
      .update(ip + process.env.IP_HASH_SALT || 'pcp-default-salt')
      .digest('hex')
      .substring(0, 16)
  }

  /**
   * Count sessions for an IP hash
   */
  private countSessionsForIP(ipHash: string): number {
    let count = 0
    for (const session of this.sessions.values()) {
      if (session.ipHash === ipHash) {
        count++
      }
    }
    return count
  }

  /**
   * Verify ZK identity proof
   *
   * In production, this would verify a real ZK proof.
   * For now, it accepts any non-empty proof string.
   */
  private async verifyIdentityProof(proof: string): Promise<boolean> {
    // TODO: Integrate with actual ZK proof system
    // For now, just check it's not empty
    return proof && proof.length > 0
  }

  /**
   * Generate a session-specific proof
   */
  private async generateSessionProof(identityProof: string, sessionId: string): Promise<string> {
    // Create a derived proof that's bound to the session
    // This prevents token reuse across sessions
    return createHash('sha256')
      .update(identityProof + sessionId)
      .digest('hex')
  }

  /**
   * Verify session proof
   */
  private verifySessionProof(proof: string, sessionId: string): boolean {
    // In production, this would verify the proof cryptographically
    // For now, just check the session exists
    const stored = this.sessions.get(sessionId)
    return stored?.token.proof === proof
  }

  /**
   * Clean up expired sessions
   */
  private cleanupExpiredSessions(): void {
    const now = Date.now()
    for (const [sessionId, session] of this.sessions) {
      if (now > session.token.expiresAt) {
        this.sessions.delete(sessionId)
      }
    }
  }
}

// ============================================================================
// Exports
// ============================================================================

export {
  AnonymousSessionManager,
  type AnonymousSessionToken,
  type AnonymousSessionConfig,
  type SessionCapabilities
}
