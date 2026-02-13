/**
 * Cryptographic utilities for password hashing and verification
 *
 * Uses Node.js built-in crypto API with PBKDF2 for password hashing
 * Note: In production, consider using bcrypt or argon2 for better security
 */

import { randomBytes, scrypt, timingSafeEqual } from 'crypto'

/**
 * Hash a password using PBKDF2
 * @param password - Plain text password
 * @returns Promise<string> Hashed password with salt
 */
export async function hashPassword(password: string): Promise<string> {
  // Generate a random salt
  const salt = randomBytes(16).toString('hex')

  // Use PBKDF2 to derive a key from the password
  // 100,000 iterations is recommended as of 2023
  const derivedKey = await new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, { N: 16384 }, (err, derivedKey) => {
      if (err) reject(err)
      else resolve(derivedKey)
    })
  })

  // Combine salt and derived key for storage
  const hash = derivedKey.toString('hex')
  return `${salt}:${hash}`
}

/**
 * Verify a password against a hash
 * @param password - Plain text password to verify
 * @param hashedPassword - Stored hash (format: salt:hash)
 * @returns Promise<boolean> True if password matches
 */
export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  try {
    // Split the stored hash into salt and hash
    const [salt, hash] = hashedPassword.split(':')

    if (!salt || !hash) {
      return false
    }

    // Derive the key from the provided password using the same salt
    const derivedKey = await new Promise<Buffer>((resolve, reject) => {
      scrypt(password, salt, 64, { N: 16384 }, (err, derivedKey) => {
        if (err) reject(err)
        else resolve(derivedKey)
      })
    })

    // Use timing-safe comparison to prevent timing attacks
    const hashBuffer = Buffer.from(hash, 'hex')
    return timingSafeEqual(derivedKey, hashBuffer)
  } catch {
    return false
  }
}

/**
 * Generate a secure random token
 * @param bytes - Number of bytes to generate (default: 32)
 * @returns Hex-encoded random token
 */
export function generateToken(bytes: number = 32): string {
  return randomBytes(bytes).toString('hex')
}

/**
 * Generate a random encryption key for user encryption
 * @returns Base64-encoded random key
 */
export function generateEncryptionKey(): string {
  return randomBytes(32).toString('base64')
}
