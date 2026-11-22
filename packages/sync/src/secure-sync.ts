/**
 * Secure Sync Session with Forward Secrecy
 *
 * This module wraps the Double Ratchet encryption in a simple sync API.
 * It provides end-to-end encrypted synchronization with forward secrecy.
 *
 * @see docs/proposals/ADR-012-forward-secrecy.md
 * @module @pcp/sync/secure-sync
 */

import {
  generateDHKeyPair,
  initiateRatchet,
  acceptRatchet,
  completeHandshake,
  ratchetEncrypt,
  ratchetDecrypt,
  serializeRatchetState,
  deserializeRatchetState,
  isRatchetReady,
  encrypt,
  decrypt,
  hashBlake2b,
  type RatchetState,
  type RatchetMessage,
  type DHKeyPair
} from '@idiomark/core/crypto'

// ============================================================================
// Types
// ============================================================================

/**
 * Secure session state
 */
export interface SecureSessionState {
  /** Session ID (unique identifier) */
  sessionId: string

  /** Ratchet state for encryption */
  ratchetState: RatchetState | null

  /** Whether the session is ready for encrypted communication */
  isReady: boolean

  /** Local identity key */
  identityKey: DHKeyPair

  /** Number of messages sent in this session */
  sendCount: number

  /** Number of messages received in this session */
  receiveCount: number

  /** Session creation timestamp */
  createdAt: Date

  /** Last activity timestamp */
  lastActivityAt: Date
}

/**
 * Encrypted sync message for wire transmission
 */
export interface EncryptedSyncMessage {
  /** Protocol version */
  version: 1

  /** Session ID */
  sessionId: string

  /** Encrypted ratchet message (base64) */
  encryptedRatchet: string

  /** Timestamp */
  timestamp: number
}

/**
 * Decrypted sync message payload
 */
export interface SyncPayload {
  /** Message type */
  type: 'sync' | 'presence' | 'ack' | 'error'

  /** Message data */
  data: unknown

  /** Message timestamp */
  timestamp: number
}

/**
 * Secure sync session options
 */
export interface SecureSyncOptions {
  /** Storage key for persisting session state */
  storageKey?: string

  /** Callback when session is ready */
  onReady?: () => void

  /** Callback on error */
  onError?: (error: Error) => void
}

// ============================================================================
// Secure Sync Session
// ============================================================================

/**
 * Secure Sync Session with Forward Secrecy
 *
 * Provides end-to-end encrypted communication with forward secrecy
 * for PCP file synchronization.
 *
 * @example
 * ```ts
 * // Alice initiates
 * const aliceSession = new SecureSyncSession()
 * const offer = await aliceSession.createOffer()
 * sendToBob(offer)
 *
 * // Bob accepts
 * const bobSession = new SecureSyncSession()
 * const answer = await bobSession.acceptOffer(offer)
 * sendToAlice(answer)
 *
 * // Alice completes handshake
 * await aliceSession.completeHandshake(answer)
 *
 * // Now they can send encrypted messages
 * const encrypted = await aliceSession.send({ type: 'sync', data: fileData })
 * const decrypted = await bobSession.receive(encrypted)
 * ```
 */
export class SecureSyncSession {
  private state: SecureSessionState
  private storageKey: string | null
  private onReady?: () => void
  private onError?: (error: Error) => void

  constructor(options: SecureSyncOptions = {}) {
    this.storageKey = options.storageKey || null
    this.onReady = options.onReady
    this.onError = options.onError

    // Initialize with new identity key
    const identityKey = generateDHKeyPair()

    this.state = {
      sessionId: this.generateSessionId(),
      ratchetState: null,
      isReady: false,
      identityKey,
      sendCount: 0,
      receiveCount: 0,
      createdAt: new Date(),
      lastActivityAt: new Date()
    }
  }

  // ===========================================================================
  // Handshake Methods
  // ===========================================================================

  /**
   * Create an offer to start a secure session (initiator)
   *
   * @returns Offer data to send to the responder
   */
  async createOffer(): Promise<{ sessionId: string; publicKey: Uint8Array }> {
    if (this.state.ratchetState) {
      throw new Error('Session already initialized')
    }

    // Initialize ratchet as initiator
    this.state.ratchetState = initiateRatchet(this.state.identityKey)

    return {
      sessionId: this.state.sessionId,
      publicKey: this.state.ratchetState.currentKeyPair.publicKey
    }
  }

  /**
   * Accept an offer from the initiator (responder)
   *
   * @param offer - The offer from the initiator
   * @returns Answer data to send back to the initiator
   */
  async acceptOffer(offer: {
    sessionId: string
    publicKey: Uint8Array
  }): Promise<{ sessionId: string; publicKey: Uint8Array }> {
    if (this.state.ratchetState) {
      throw new Error('Session already initialized')
    }

    // Use the session ID from the offer
    this.state.sessionId = offer.sessionId

    // Initialize ratchet as responder
    this.state.ratchetState = acceptRatchet(
      this.state.identityKey,
      offer.publicKey
    )

    // Check if ready (should be true after acceptRatchet)
    this.state.isReady = isRatchetReady(this.state.ratchetState)

    if (this.state.isReady) {
      this.onReady?.()
    }

    return {
      sessionId: this.state.sessionId,
      publicKey: this.state.ratchetState.currentKeyPair.publicKey
    }
  }

  /**
   * Complete the handshake as initiator (after receiving answer)
   *
   * @param answer - The answer from the responder
   */
  async completeHandshake(answer: {
    sessionId: string
    publicKey: Uint8Array
  }): Promise<void> {
    if (!this.state.ratchetState) {
      throw new Error('Session not initialized - call createOffer first')
    }

    if (answer.sessionId !== this.state.sessionId) {
      throw new Error('Session ID mismatch')
    }

    // Complete the ratchet handshake
    this.state.ratchetState = completeHandshake(
      this.state.ratchetState,
      answer.publicKey
    )

    this.state.isReady = isRatchetReady(this.state.ratchetState)

    if (this.state.isReady) {
      this.onReady?.()
    }
  }

  // ===========================================================================
  // Message Methods
  // ===========================================================================

  /**
   * Send an encrypted message
   *
   * @param payload - The data to send
   * @returns Encrypted message for transmission
   */
  async send(payload: SyncPayload): Promise<EncryptedSyncMessage> {
    if (!this.state.ratchetState || !this.state.isReady) {
      throw new Error('Session not ready - complete handshake first')
    }

    // Serialize payload
    const plaintext = new TextEncoder().encode(JSON.stringify(payload))

    // Encrypt with ratchet
    const { message, newState } = ratchetEncrypt(
      this.state.ratchetState,
      plaintext
    )
    this.state.ratchetState = newState
    this.state.sendCount++
    this.state.lastActivityAt = new Date()

    // Wrap in transmission format
    return {
      version: 1,
      sessionId: this.state.sessionId,
      encryptedRatchet: this.serializeRatchetMessage(message),
      timestamp: Date.now()
    }
  }

  /**
   * Receive and decrypt a message
   *
   * @param message - The encrypted message
   * @returns Decrypted payload
   */
  async receive(message: EncryptedSyncMessage): Promise<SyncPayload> {
    if (!this.state.ratchetState) {
      throw new Error('Session not initialized')
    }

    if (message.sessionId !== this.state.sessionId) {
      throw new Error('Session ID mismatch')
    }

    // Parse ratchet message
    const ratchetMessage = this.deserializeRatchetMessage(
      message.encryptedRatchet
    )

    // Decrypt with ratchet
    const { plaintext, newState } = ratchetDecrypt(
      this.state.ratchetState,
      ratchetMessage
    )
    this.state.ratchetState = newState
    this.state.receiveCount++
    this.state.lastActivityAt = new Date()

    // If this is the first message and we weren't ready, check now
    if (!this.state.isReady && this.state.ratchetState) {
      this.state.isReady = isRatchetReady(this.state.ratchetState)
      if (this.state.isReady) {
        this.onReady?.()
      }
    }

    // Parse payload
    return JSON.parse(new TextDecoder().decode(plaintext)) as SyncPayload
  }

  // ===========================================================================
  // State Management
  // ===========================================================================

  /**
   * Check if the session is ready for communication
   */
  isSessionReady(): boolean {
    return this.state.isReady
  }

  /**
   * Get session statistics
   */
  getStats(): {
    sessionId: string
    isReady: boolean
    sendCount: number
    receiveCount: number
    age: number
    lastActivity: number
  } {
    return {
      sessionId: this.state.sessionId,
      isReady: this.state.isReady,
      sendCount: this.state.sendCount,
      receiveCount: this.state.receiveCount,
      age: Date.now() - this.state.createdAt.getTime(),
      lastActivity: Date.now() - this.state.lastActivityAt.getTime()
    }
  }

  /**
   * Export session state for storage
   *
   * IMPORTANT: The exported state contains sensitive keys!
   * Encrypt before storing.
   *
   * @param encryptionKey - Key to encrypt the exported state (any string)
   * @returns Encrypted session state (base64)
   */
  async exportState(encryptionKey: string): Promise<string> {
    if (!this.state.ratchetState) {
      throw new Error('No state to export')
    }

    // Derive a valid hex key from the encryption key
    const hexKey = hashBlake2b(encryptionKey, 32)

    const serialized = serializeRatchetState(this.state.ratchetState)
    const stateData = {
      sessionId: this.state.sessionId,
      ratchetState: Array.from(serialized),
      identityKey: {
        publicKey: Array.from(this.state.identityKey.publicKey),
        privateKey: Array.from(this.state.identityKey.privateKey)
      },
      sendCount: this.state.sendCount,
      receiveCount: this.state.receiveCount,
      createdAt: this.state.createdAt.toISOString(),
      lastActivityAt: this.state.lastActivityAt.toISOString()
    }

    return encrypt(stateData, hexKey)
  }

  /**
   * Import session state from storage
   *
   * @param encryptedState - Encrypted session state from exportState
   * @param encryptionKey - Key to decrypt the state (same as used for export)
   */
  async importState(encryptedState: string, encryptionKey: string): Promise<void> {
    // Derive the same hex key from the encryption key
    const hexKey = hashBlake2b(encryptionKey, 32)

    const stateData = decrypt(encryptedState, hexKey) as {
      sessionId: string
      ratchetState: number[]
      identityKey: {
        publicKey: number[]
        privateKey: number[]
      }
      sendCount: number
      receiveCount: number
      createdAt: string
      lastActivityAt: string
    }

    const ratchetBytes = new Uint8Array(stateData.ratchetState)
    this.state = {
      sessionId: stateData.sessionId,
      ratchetState: deserializeRatchetState(ratchetBytes),
      isReady: true,
      identityKey: {
        publicKey: new Uint8Array(stateData.identityKey.publicKey),
        privateKey: new Uint8Array(stateData.identityKey.privateKey)
      },
      sendCount: stateData.sendCount,
      receiveCount: stateData.receiveCount,
      createdAt: new Date(stateData.createdAt),
      lastActivityAt: new Date(stateData.lastActivityAt)
    }
  }

  /**
   * Close the session and clear sensitive data
   */
  close(): void {
    // Clear sensitive data
    this.state.ratchetState = null
    this.state.isReady = false
    this.state.identityKey = {
      publicKey: new Uint8Array(32).fill(0),
      privateKey: new Uint8Array(32).fill(0)
    }
  }

  // ===========================================================================
  // Private Helpers
  // ===========================================================================

  private generateSessionId(): string {
    const bytes = new Uint8Array(16)
    crypto.getRandomValues(bytes)
    return Array.from(bytes)
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')
  }

  private serializeRatchetMessage(message: RatchetMessage): string {
    const data = {
      version: message.version,
      ephemeralKey: Array.from(message.ephemeralKey),
      messageNumber: message.messageNumber,
      previousChainLength: message.previousChainLength,
      ciphertext: Array.from(message.ciphertext)
    }
    return btoa(JSON.stringify(data))
  }

  private deserializeRatchetMessage(data: string): RatchetMessage {
    const parsed = JSON.parse(atob(data))
    return {
      version: parsed.version,
      ephemeralKey: new Uint8Array(parsed.ephemeralKey),
      messageNumber: parsed.messageNumber,
      previousChainLength: parsed.previousChainLength,
      ciphertext: new Uint8Array(parsed.ciphertext)
    }
  }
}

// ============================================================================
// Exports
// ============================================================================

export type {
  SecureSessionState,
  EncryptedSyncMessage,
  SyncPayload,
  SecureSyncOptions
}
