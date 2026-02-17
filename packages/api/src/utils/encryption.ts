/**
 * Encryption utilities using noble-ciphers and noble-hashes
 *
 * Migrated from libsodium-wrappers to use:
 * - XChaCha20-Poly1305 for authenticated encryption
 * - BLAKE2b for token hashing
 *
 * For development, this uses a simplified implementation.
 * In production, proper key management should be used.
 */

import { xchacha20poly1305 } from '@noble/ciphers/chacha.js';
import { managedNonce } from '@noble/ciphers/utils.js';
import { blake2b } from '@noble/hashes/blake2b';
import { randomBytes } from '@noble/hashes/utils';
import * as base from '@scure/base';

// XChaCha20-Poly1305 key size is 32 bytes
const KEY_SIZE = 32;

/**
 * Initialize encryption - kept as no-op for backward compatibility
 * Previously required for libsodium async initialization
 */
export async function initEncryption() {
  // No-op - noble libraries are synchronous
}

/**
 * Generate a random encryption key
 * @returns Hex-encoded 32-byte key
 */
export function generateKey(): string {
  const keyBytes = randomBytes(KEY_SIZE);
  return base.base16.encode(keyBytes).toLowerCase();
}

/**
 * Encrypt data using symmetric encryption (XChaCha20-Poly1305)
 * @param data - JSON-serializable object to encrypt
 * @param key - Encryption key (hex string)
 * @returns Base64-encoded encrypted data (with embedded nonce)
 */
export function encrypt(data: any, key: string): string {
  const plaintext = JSON.stringify(data);
  const keyBytes = base.base16.decode(key.toUpperCase());
  const plaintextBytes = new TextEncoder().encode(plaintext);

  // managedNonce automatically handles nonce generation and embedding
  const cipher = managedNonce(xchacha20poly1305)(keyBytes);
  const encrypted = cipher.encrypt(plaintextBytes);

  return base.base64.encode(encrypted);
}

/**
 * Decrypt data using symmetric encryption (XChaCha20-Poly1305)
 * @param ciphertext - Base64-encoded encrypted data (with embedded nonce)
 * @param key - Encryption key (hex string)
 * @returns Decrypted JSON object
 */
export function decrypt(ciphertext: string, key: string): any {
  const combined = base.base64.decode(ciphertext);
  const keyBytes = base.base16.decode(key.toUpperCase());

  // managedNonce automatically extracts and uses the embedded nonce
  const cipher = managedNonce(xchacha20poly1305)(keyBytes);
  const decrypted = cipher.decrypt(combined);

  const plaintext = new TextDecoder().decode(decrypted);
  return JSON.parse(plaintext);
}

/**
 * Generate a random share token
 * @returns Hex-encoded 32-byte random token
 */
export function generateShareToken(): string {
  const bytes = randomBytes(32);
  return base.base16.encode(bytes).toLowerCase();
}

/**
 * Hash a token for verification (e.g., for share tokens)
 * Uses BLAKE2b for fast, secure hashing
 * @param token - Token string to hash
 * @returns Hex-encoded 32-byte hash
 */
export function hashToken(token: string): string {
  const bytes = new TextEncoder().encode(token);
  const hash = blake2b(bytes, { dkLen: 32 });
  return base.base16.encode(hash).toLowerCase();
}
