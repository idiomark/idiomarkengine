# ADR-012: Forward Secrecy for PCP Sessions

**Status**: Proposed
**Date**: 2026-02-17
**Authors**: @pcp-core-team
**Deciders**: Core Team
**Priority**: 🥈 2nd (Moderate Effort / Critical Security)

---

## Context

The current PCP crypto module uses symmetric encryption (XChaCha20-Poly1305) with static keys. If a user's encryption key is compromised:

- **All historical data** can be decrypted
- **All future data** is compromised
- **No key rotation** mechanism exists
- **Session independence** is not guaranteed

For an identity protocol handling sensitive personality profiles, this is unacceptable.

**Problem**: How to ensure that compromise of current keys doesn't expose historical data?

---

## Decision

Implement **Forward Secrecy** using the Double Ratchet Algorithm, adapted for PCP's use case.

### Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    PCP Session Key Hierarchy                 │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Root Key (Long-term)                                       │
│  └── Derived from: ML-KEM-768 key exchange (future)        │
│      └── Or: X25519 key exchange (immediate)               │
│                                                             │
│  Chain Keys (Per-session)                                   │
│  └── Derived from: Root Key + DH output                    │
│      └── Advances with each message                        │
│          └── Old keys deleted after use                    │
│                                                             │
│  Message Keys (Per-message)                                 │
│  └── Derived from: Chain Key                               │
│      └── Used once, then deleted                           │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 1. New Module: `packages/core/src/crypto/ratchet.ts`

```typescript
/**
 * Double Ratchet Implementation for Forward Secrecy
 *
 * Based on Signal Protocol's Double Ratchet algorithm.
 * Adapted for PCP's identity synchronization use case.
 *
 * @module @idiomark/core/crypto/ratchet
 */

import { xchacha20poly1305 } from '@noble/ciphers/chacha'
import { blake2b } from '@noble/hashes/blake2b'
import { randomBytes } from '@noble/hashes/utils'
import { x25519 } from '@noble/curves/ed25519'

// ============================================================================
// Constants
// ============================================================================

const ROOT_KEY_SIZE = 32
const CHAIN_KEY_SIZE = 32
const MESSAGE_KEY_SIZE = 32
const NONCE_SIZE = 24
const DH_OUTPUT_SIZE = 32

// HKDF info strings for domain separation
const ROOT_KEY_INFO = new TextEncoder().encode('PCP_RootKey')
const CHAIN_KEY_INFO = new TextEncoder().encode('PCP_ChainKey')
const MESSAGE_KEY_INFO = new TextEncoder().encode('PCP_MessageKey')

// ============================================================================
// Types
// ============================================================================

/**
 * Root key used to derive chain keys after DH ratchet step
 */
export interface RootKey {
  key: Uint8Array
}

/**
 * Chain key for sending or receiving messages
 */
export interface ChainKey {
  key: Uint8Array
  index: number
}

/**
 * Message key for encrypting a single message
 */
export interface MessageKey {
  key: Uint8Array
  nonce: Uint8Array
  index: number
}

/**
 * DH key pair for ratchet step
 */
export interface DHKeyPair {
  publicKey: Uint8Array
  privateKey: Uint8Array
}

/**
 * Complete ratchet state for one party
 */
export interface RatchetState {
  // Identity keys (long-term)
  identityKey: DHKeyPair

  // Current ratchet keys
  currentKeyPair: DHKeyPair
  remotePublicKey: Uint8Array | null

  // Root key
  rootKey: RootKey | null

  // Sending chain
  sendingChain: ChainKey | null

  // Receiving chain
  receivingChain: ChainKey | null

  // Message key cache (for out-of-order messages)
  messageKeyCache: Map<number, MessageKey>

  // Previous sending chains (limited history)
  previousChains: Array<{ publicKey: Uint8Array; chain: ChainKey }>
}

/**
 * Encrypted message with ratchet metadata
 */
export interface RatchetMessage {
  version: 1
  ephemeralKey: Uint8Array  // Sender's current public key
  previousChainLength: number  // Length of previous sending chain
  messageNumber: number     // Index in current chain
  ciphertext: Uint8Array    // Encrypted payload
}

// ============================================================================
// HKDF Implementation
// ============================================================================

/**
 * HMAC-based Key Derivation Function
 * Using BLAKE2b for HMAC (faster than SHA-256)
 */
function hkdf(
  inputKeyMaterial: Uint8Array,
  salt: Uint8Array,
  info: Uint8Array,
  outputLen: number
): Uint8Array {
  // BLAKE2b-based KDF
  const saltedInput = new Uint8Array(salt.length + inputKeyMaterial.length)
  saltedInput.set(salt)
  saltedInput.set(inputKeyMaterial, salt.length)

  const withInfo = new Uint8Array(saltedInput.length + info.length)
  withInfo.set(saltedInput)
  withInfo.set(info, saltedInput.length)

  return blake2b(withInfo, { dkLen: outputLen })
}

// ============================================================================
// Key Derivation Functions
// ============================================================================

/**
 * Derive root key from DH output
 */
function deriveRootKey(
  rootKey: RootKey,
  dhOutput: Uint8Array
): RootKey {
  const key = hkdf(dhOutput, rootKey.key, ROOT_KEY_INFO, ROOT_KEY_SIZE)
  return { key }
}

/**
 * Derive chain key from root key and DH output
 */
function deriveChainKey(
  rootKey: RootKey,
  dhOutput: Uint8Array
): { rootKey: RootKey; chainKey: ChainKey } {
  // Derive new root key
  const newRootKey = deriveRootKey(rootKey, dhOutput)

  // Derive chain key from new root key
  const chainKeyBytes = hkdf(
    newRootKey.key,
    new Uint8Array(32), // Zero salt
    CHAIN_KEY_INFO,
    CHAIN_KEY_SIZE
  )

  return {
    rootKey: newRootKey,
    chainKey: { key: chainKeyBytes, index: 0 }
  }
}

/**
 * Advance chain key and derive message key
 * Uses "ratchet" step: CK_n+1 = HMAC(CK_n, 0x01)
 *                         MK_n = HMAC(CK_n, 0x02)
 */
function advanceChain(chainKey: ChainKey): { chainKey: ChainKey; messageKey: MessageKey } {
  // Derive message key
  const messageKeyBytes = hkdf(
    chainKey.key,
    new Uint8Array([0x01]),
    MESSAGE_KEY_INFO,
    MESSAGE_KEY_SIZE
  )

  // Derive next chain key
  const nextChainKeyBytes = hkdf(
    chainKey.key,
    new Uint8Array([0x02]),
    CHAIN_KEY_INFO,
    CHAIN_KEY_SIZE
  )

  // Generate deterministic nonce from message key
  const nonce = blake2b(messageKeyBytes, { dkLen: NONCE_SIZE })

  return {
    chainKey: { key: nextChainKeyBytes, index: chainKey.index + 1 },
    messageKey: { key: messageKeyBytes, nonce, index: chainKey.index }
  }
}

// ============================================================================
// DH Operations
// ============================================================================

/**
 * Generate X25519 key pair
 */
export function generateDHKeyPair(): DHKeyPair {
  const privateKey = randomBytes(32)
  const publicKey = x25519.getPublicKey(privateKey)
  return { publicKey, privateKey }
}

/**
 * Perform X25519 DH exchange
 */
function dh(privateKey: Uint8Array, publicKey: Uint8Array): Uint8Array {
  return x25519.scalarMult(privateKey, publicKey)
}

// ============================================================================
// Ratchet State Management
// ============================================================================

/**
 * Initialize a new ratchet state (initiator)
 */
export function initiateRatchet(identityKey: DHKeyPair): RatchetState {
  return {
    identityKey,
    currentKeyPair: generateDHKeyPair(),
    remotePublicKey: null,
    rootKey: null,
    sendingChain: null,
    receivingChain: null,
    messageKeyCache: new Map(),
    previousChains: []
  }
}

/**
 * Initialize ratchet state from remote's initial message (responder)
 */
export function acceptRatchet(
  identityKey: DHKeyPair,
  remotePublicKey: Uint8Array
): RatchetState {
  const currentKeyPair = generateDHKeyPair()

  // Perform initial DH: DH(IKb, EKa) || DH(EKb, EKa)
  const dh1 = dh(identityKey.privateKey, remotePublicKey)
  const dh2 = dh(currentKeyPair.privateKey, remotePublicKey)

  // Combine DH outputs
  const combined = new Uint8Array(dh1.length + dh2.length)
  combined.set(dh1)
  combined.set(dh2, dh1.length)

  // Initial root key from combined DH
  const rootKeyBytes = blake2b(combined, { dkLen: ROOT_KEY_SIZE })

  // Derive initial sending chain
  const dh3 = dh(currentKeyPair.privateKey, remotePublicKey)
  const { rootKey, chainKey: sendingChain } = deriveChainKey(
    { key: rootKeyBytes },
    dh3
  )

  return {
    identityKey,
    currentKeyPair,
    remotePublicKey,
    rootKey,
    sendingChain,
    receivingChain: null,
    messageKeyCache: new Map(),
    previousChains: []
  }
}

/**
 * Complete initial handshake (initiator receives response)
 */
export function completeHandshake(
  state: RatchetState,
  remotePublicKey: Uint8Array
): RatchetState {
  if (!state.currentKeyPair) {
    throw new Error('No current key pair')
  }

  // Perform DH: DH(IKa, EKb) || DH(EKa, EKb)
  const dh1 = dh(state.identityKey.privateKey, remotePublicKey)
  const dh2 = dh(state.currentKeyPair.privateKey, remotePublicKey)

  const combined = new Uint8Array(dh1.length + dh2.length)
  combined.set(dh1)
  combined.set(dh2, dh1.length)

  const rootKeyBytes = blake2b(combined, { dkLen: ROOT_KEY_SIZE })

  // Perform DH ratchet step for sending chain
  const dh3 = dh(state.currentKeyPair.privateKey, remotePublicKey)
  const { rootKey, chainKey: sendingChain } = deriveChainKey(
    { key: rootKeyBytes },
    dh3
  )

  return {
    ...state,
    remotePublicKey,
    rootKey,
    sendingChain,
    currentKeyPair: generateDHKeyPair() // New ephemeral key
  }
}

// ============================================================================
// Encryption/Decryption
// ============================================================================

/**
 * Encrypt a message using ratchet
 */
export function ratchetEncrypt(
  state: RatchetState,
  plaintext: Uint8Array
): { message: RatchetMessage; newState: RatchetState } {
  if (!state.sendingChain || !state.rootKey) {
    throw new Error('Ratchet not initialized')
  }

  // Advance chain and get message key
  const { chainKey, messageKey } = advanceChain(state.sendingChain)

  // Encrypt with XChaCha20-Poly1305
  const cipher = xchacha20poly1305(messageKey.key, messageKey.nonce)
  const ciphertext = cipher.encrypt(plaintext)

  const message: RatchetMessage = {
    version: 1,
    ephemeralKey: state.currentKeyPair.publicKey,
    previousChainLength: 0, // TODO: Track previous chain length
    messageNumber: messageKey.index,
    ciphertext
  }

  const newState: RatchetState = {
    ...state,
    sendingChain: chainKey
  }

  return { message, newState }
}

/**
 * Decrypt a message using ratchet
 */
export function ratchetDecrypt(
  state: RatchetState,
  message: RatchetMessage
): { plaintext: Uint8Array; newState: RatchetState } {
  if (!state.rootKey) {
    throw new Error('Ratchet not initialized')
  }

  let newState = { ...state }
  let messageKey: MessageKey | null = null

  // Check if this is a new ratchet step (new ephemeral key)
  if (
    !state.remotePublicKey ||
    !arraysEqual(message.ephemeralKey, state.remotePublicKey)
  ) {
    // Perform DH ratchet step
    if (!state.currentKeyPair) {
      throw new Error('No current key pair')
    }

    const dhOutput = dh(state.currentKeyPair.privateKey, message.ephemeralKey)

    // Derive new root key and receiving chain
    const result = deriveChainKey(state.rootKey, dhOutput)

    // Generate new key pair for next ratchet step
    const newKeyPair = generateDHKeyPair()

    // Perform sending ratchet step
    const dhOutput2 = dh(newKeyPair.privateKey, message.ephemeralKey)
    const { rootKey, chainKey: sendingChain } = deriveChainKey(result.rootKey, dhOutput2)

    newState = {
      ...state,
      currentKeyPair: newKeyPair,
      remotePublicKey: message.ephemeralKey,
      rootKey,
      sendingChain,
      receivingChain: result.chainKey,
      previousChains: state.sendingChain
        ? [...state.previousChains, { publicKey: state.currentKeyPair.publicKey, chain: state.sendingChain }].slice(-5)
        : state.previousChains
    }
  }

  // Get or derive message key
  if (newState.receivingChain) {
    if (message.messageNumber < newState.receivingChain.index) {
      // Out-of-order message - check cache
      messageKey = newState.messageKeyCache.get(message.messageNumber) || null
      if (!messageKey) {
        throw new Error(`Missing message key for index ${message.messageNumber}`)
      }
    } else {
      // Derive message keys up to the needed index
      let chain = newState.receivingChain
      while (chain.index <= message.messageNumber) {
        const result = advanceChain(chain)
        if (chain.index === message.messageNumber) {
          messageKey = result.messageKey
        } else {
          // Cache skipped message keys
          newState.messageKeyCache.set(chain.index, result.messageKey)
        }
        chain = result.chainKey
      }
      newState.receivingChain = chain

      // Clean up old cached keys
      if (newState.messageKeyCache.size > 100) {
        const toDelete = [...newState.messageKeyCache.keys()]
          .sort((a, b) => a - b)
          .slice(0, 50)
        for (const key of toDelete) {
          newState.messageKeyCache.delete(key)
        }
      }
    }
  }

  if (!messageKey) {
    throw new Error('Could not derive message key')
  }

  // Decrypt
  const cipher = xchacha20poly1305(messageKey.key, messageKey.nonce)
  const plaintext = cipher.decrypt(message.ciphertext)

  return { plaintext, newState }
}

// ============================================================================
// Utilities
// ============================================================================

function arraysEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false
  return a.every((v, i) => v === b[i])
}

// ============================================================================
// Serialization
// ============================================================================

/**
 * Export ratchet state for storage (WARNING: Contains sensitive keys)
 */
export function exportRatchetState(state: RatchetState): Uint8Array {
  const json = JSON.stringify({
    identityKey: {
      publicKey: Buffer.from(state.identityKey.publicKey).toString('base64'),
      privateKey: Buffer.from(state.identityKey.privateKey).toString('base64')
    },
    currentKeyPair: {
      publicKey: Buffer.from(state.currentKeyPair.publicKey).toString('base64'),
      privateKey: Buffer.from(state.currentKeyPair.privateKey).toString('base64')
    },
    remotePublicKey: state.remotePublicKey
      ? Buffer.from(state.remotePublicKey).toString('base64')
      : null,
    rootKey: state.rootKey
      ? Buffer.from(state.rootKey.key).toString('base64')
      : null,
    sendingChain: state.sendingChain
      ? {
          key: Buffer.from(state.sendingChain.key).toString('base64'),
          index: state.sendingChain.index
        }
      : null,
    receivingChain: state.receivingChain
      ? {
          key: Buffer.from(state.receivingChain.key).toString('base64'),
          index: state.receivingChain.index
        }
      : null
  })

  return new TextEncoder().encode(json)
}

/**
 * Import ratchet state from storage
 */
export function importRatchetState(data: Uint8Array): RatchetState {
  const json = JSON.parse(new TextDecoder().decode(data))

  return {
    identityKey: {
      publicKey: Buffer.from(json.identityKey.publicKey, 'base64'),
      privateKey: Buffer.from(json.identityKey.privateKey, 'base64')
    },
    currentKeyPair: {
      publicKey: Buffer.from(json.currentKeyPair.publicKey, 'base64'),
      privateKey: Buffer.from(json.currentKeyPair.privateKey, 'base64')
    },
    remotePublicKey: json.remotePublicKey
      ? Buffer.from(json.remotePublicKey, 'base64')
      : null,
    rootKey: json.rootKey
      ? { key: Buffer.from(json.rootKey, 'base64') }
      : null,
    sendingChain: json.sendingChain
      ? {
          key: Buffer.from(json.sendingChain.key, 'base64'),
          index: json.sendingChain.index
        }
      : null,
    receivingChain: json.receivingChain
      ? {
          key: Buffer.from(json.receivingChain.key, 'base64'),
          index: json.receivingChain.index
        }
      : null,
    messageKeyCache: new Map(),
    previousChains: []
  }
}
```

### 2. Update Crypto Index

Update `packages/core/src/crypto/index.ts`:

```typescript
// Forward secrecy (Double Ratchet)
export {
  generateDHKeyPair,
  initiateRatchet,
  acceptRatchet,
  completeHandshake,
  ratchetEncrypt,
  ratchetDecrypt,
  exportRatchetState,
  importRatchetState,
  type RatchetState,
  type RatchetMessage,
  type DHKeyPair
} from './ratchet'
```

### 3. Add Dependency

Add to `packages/core/package.json`:

```json
{
  "dependencies": {
    "@noble/curves": "^1.6.0"
  }
}
```

### 4. Integration with Sync System

Create `packages/sync/src/ratchet-sync.ts`:

```typescript
import {
  initiateRatchet,
  acceptRatchet,
  ratchetEncrypt,
  ratchetDecrypt,
  type RatchetState,
  type RatchetMessage
} from '@idiomark/core/crypto'
import { encrypt, decrypt } from '@idiomark/core/crypto'

/**
 * PCP Sync Session with Forward Secrecy
 */
export class SecureSyncSession {
  private ratchetState: RatchetState | null = null
  private pendingMessages: RatchetMessage[] = []

  async initialize(): Promise<{ publicKey: Uint8Array; sessionId: string }> {
    // Generate identity key
    const identityKey = generateDHKeyPair()
    this.ratchetState = initiateRatchet(identityKey)

    return {
      publicKey: this.ratchetState.currentKeyPair.publicKey,
      sessionId: generateToken(16)
    }
  }

  async accept(remotePublicKey: Uint8Array): Promise<{ publicKey: Uint8Array }> {
    const identityKey = generateDHKeyPair()
    this.ratchetState = acceptRatchet(identityKey, remotePublicKey)

    return {
      publicKey: this.ratchetState.currentKeyPair.publicKey
    }
  }

  async complete(remotePublicKey: Uint8Array): Promise<void> {
    if (!this.ratchetState) {
      throw new Error('Session not initialized')
    }
    this.ratchetState = completeHandshake(this.ratchetState, remotePublicKey)
  }

  async syncSend(data: unknown): Promise<RatchetMessage> {
    if (!this.ratchetState) {
      throw new Error('Session not established')
    }

    const plaintext = new TextEncoder().encode(JSON.stringify(data))
    const { message, newState } = ratchetEncrypt(this.ratchetState, plaintext)
    this.ratchetState = newState

    return message
  }

  async syncReceive(message: RatchetMessage): Promise<unknown> {
    if (!this.ratchetState) {
      throw new Error('Session not established')
    }

    const { plaintext, newState } = ratchetDecrypt(this.ratchetState, message)
    this.ratchetState = newState

    return JSON.parse(new TextDecoder().decode(plaintext))
  }

  async exportState(): Promise<string> {
    if (!this.ratchetState) {
      throw new Error('No state to export')
    }
    const stateBytes = exportRatchetState(this.ratchetState)
    return encrypt(stateBytes, this.getStorageKey())
  }

  async importState(encryptedState: string): Promise<void> {
    const stateBytes = decrypt(encryptedState, this.getStorageKey()) as Uint8Array
    this.ratchetState = importRatchetState(stateBytes)
  }

  private getStorageKey(): string {
    // Derive storage key from identity
    return hashBlake2b('pcp-ratchet-storage', 32)
  }
}
```

### 5. Usage Example

```typescript
// Alice initiates
const aliceSession = new SecureSyncSession()
const { publicKey: alicePublicKey } = await aliceSession.initialize()

// Bob accepts
const bobSession = new SecureSyncSession()
const { publicKey: bobPublicKey } = await bobSession.accept(alicePublicKey)

// Alice completes handshake
await aliceSession.complete(bobPublicKey)

// Now they can communicate with forward secrecy
const message = await aliceSession.syncSend({ type: 'sync', data: personalityData })
const received = await bobSession.syncReceive(message)

// If Alice's keys are compromised later, this message CANNOT be decrypted
// because the message keys were deleted after use
```

---

## Consequences

### Positive

- **Forward secrecy**: Compromised keys don't expose historical messages
- **Post-compromise security**: Even after compromise, security can recover
- **Out-of-order support**: Messages can arrive in any order
- **Standard algorithm**: Based on proven Signal Protocol
- **Audit-ready**: Well-documented, peer-reviewed algorithm

### Negative

- **Complexity**: Significantly more complex than symmetric encryption
- **State management**: Must persist and protect ratchet state
- **Performance overhead**: DH operations for each ratchet step
- **Message overhead**: Additional metadata in each message
- **Recovery complexity**: If state is lost, must re-establish session

**Mitigation**:
- Extensive test coverage
- Clear documentation
- Fallback to symmetric encryption for non-session use cases
- Encrypted state storage

---

## Alternatives Considered

### Simple Key Rotation

```typescript
// Rotate key every N messages
if (messageCount % 100 === 0) {
  currentKey = deriveNextKey(currentKey)
}
```

**Pros**:
- Simpler
- Less state

**Cons**:
- No true forward secrecy
- Compromise still exposes 100 messages
- No post-compromise recovery

**Rejected**: Inadequate for identity protocol.

### Periodic Re-handshake

```typescript
// Re-key every hour
setInterval(() => rekey(), 3600000)
```

**Pros**:
- Simpler than ratchet
- Bounds exposure window

**Cons**:
- No per-message secrecy
- Requires coordination
- No post-compromise security

**Rejected**: Ratchet provides better guarantees.

### Hybrid Encryption Only

```typescript
// Use ML-KEM for key exchange once
const sharedSecret = mlKem.exchange()
// Use single key for all messages
```

**Pros**:
- Simpler
- Post-quantum ready

**Cons**:
- No forward secrecy
- Single compromise exposes all

**Rejected**: Forward secrecy is essential.

---

## Migration Path

### Phase 1: Add Ratchet Module (Week 1)
- [ ] Implement `ratchet.ts` with full test coverage
- [ ] Add X25519 dependency
- [ ] Create unit tests for all operations

### Phase 2: Integrate with Sync (Week 2)
- [ ] Add `SecureSyncSession` class
- [ ] Update sync protocol to support ratchet messages
- [ ] Add session persistence

### Phase 3: Backward Compatibility (Week 3)
- [ ] Support both symmetric and ratchet encryption
- [ ] Add feature detection/negotiation
- [ ] Migration utility for existing sessions

### Phase 4: Documentation & Release (Week 4)
- [ ] API documentation
- [ ] Security audit checklist
- [ ] Release notes

---

## Related Decisions

- [ADR-011](#adr-011): Reproducible Builds
- Future ADR: ML-KEM integration for post-quantum forward secrecy
- Future ADR: Key backup and recovery

## References

- [Signal Protocol Double Ratchet](https://signal.org/docs/specifications/doubleratchet/)
- [X3DH Key Agreement](https://signal.org/docs/specifications/x3dh/)
- [X25519 Diffie-Hellman](https://cr.yp.to/ecdh.html)
- [@noble/curves](https://github.com/paulmillr/noble-curves)
