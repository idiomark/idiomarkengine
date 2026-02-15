/**
 * Encryption utilities using Libsodium
 *
 * For development, this uses a simplified implementation.
 * In production, proper key management should be used.
 */

import _sodium from 'libsodium-wrappers';

let sodium: typeof _sodium | null = null;

/**
 * Initialize sodium - call this during app startup
 */
export async function initEncryption() {
  if (!sodium) {
    sodium = await _sodium.ready;
  }
}

/**
 * Generate a random encryption key
 */
export function generateKey(): string {
  if (!sodium) throw new Error('Encryption not initialized');
  return sodium.crypto_secretbox_keygen();
}

/**
 * Encrypt data using symmetric encryption
 * @param data - JSON-serializable object to encrypt
 * @param key - Encryption key (hex string)
 * @returns Base64-encoded encrypted data
 */
export function encrypt(data: any, key: string): string {
  if (!sodium) throw new Error('Encryption not initialized');

  const plaintext = JSON.stringify(data);
  const nonce = sodium.randombytes_buf(sodium.crypto_secretbox_NONCEBYTES);

  const keyBytes = sodium.from_hex(key);
  const plaintextBytes = sodium.from_string(plaintext);

  const encrypted = sodium.crypto_secretbox_easy(plaintextBytes, nonce, keyBytes);

  // Combine nonce and ciphertext for storage
  const combined = new Uint8Array(nonce.length + encrypted.length);
  combined.set(nonce);
  combined.set(encrypted, nonce.length);

  return sodium.to_base64(combined, sodium.base64_variants.ORIGINAL);
}

/**
 * Decrypt data using symmetric encryption
 * @param ciphertext - Base64-encoded encrypted data
 * @param key - Encryption key (hex string)
 * @returns Decrypted JSON object
 */
export function decrypt(ciphertext: string, key: string): any {
  if (!sodium) throw new Error('Encryption not initialized');

  const combined = sodium.from_base64(ciphertext, sodium.base64_variants.ORIGINAL);

  const nonce = combined.slice(0, sodium.crypto_secretbox_NONCEBYTES);
  const encrypted = combined.slice(sodium.crypto_secretbox_NONCEBYTES);

  const keyBytes = sodium.from_hex(key);

  const decrypted = sodium.crypto_secretbox_open_easy(encrypted, nonce, keyBytes);
  const plaintext = sodium.to_string(decrypted);

  return JSON.parse(plaintext);
}

/**
 * Generate a random share token
 */
export function generateShareToken(): string {
  if (!sodium) throw new Error('Encryption not initialized');
  const bytes = sodium.randombytes_buf(32);
  return sodium.to_hex(bytes);
}

/**
 * Hash a token for verification (e.g., for share tokens)
 */
export function hashToken(token: string): string {
  if (!sodium) throw new Error('Encryption not initialized');
  const bytes = sodium.from_string(token);
  const hash = sodium.crypto_generichash(32, bytes);
  return sodium.to_hex(hash);
}
