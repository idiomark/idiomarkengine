/**
 * Cryptographic Identity Utilities for Self-Sovereign Authentication
 *
 * Uses Ed25519 for high-performance digital signatures.
 * Every PCP profile gets a cryptographic key pair for self-sovereign authentication.
 */

import { generateKeyPairSync, sign, verify } from 'crypto'

/**
 * PCP Identity containing a key pair
 */
export interface PcpIdentity {
  /** Base64-encoded public key */
  publicKey: string
  /** Base64-encoded private key */
  privateKey: string
  /** DID method identifier */
  method: 'did:pcp'
  /** ISO timestamp of creation */
  createdAt: string
}

/**
 * Generate a new Ed25519 key pair for self-sovereign identity
 * @returns Promise<PcpIdentity> Identity object with public/private keys
 */
export async function generateIdentity(): Promise<PcpIdentity> {
  const { publicKey, privateKey } = generateKeyPairSync('ed25519', {
    publicKeyEncoding: {
      type: 'spki',
      format: 'der',
    },
    privateKeyEncoding: {
      type: 'pkcs8',
      format: 'der',
    },
  })

  return {
    publicKey: publicKey.toString('base64'),
    privateKey: privateKey.toString('base64'),
    method: 'did:pcp',
    createdAt: new Date().toISOString(),
  }
}

/**
 * Sign a challenge string using the private key
 * @param challenge - The challenge string to sign
 * @param privateKeyBase64 - Base64-encoded private key
 * @returns Promise<string> Base64-encoded signature
 */
export async function signChallenge(
  challenge: string,
  privateKeyBase64: string
): Promise<string> {
  const privateKeyBuffer = Buffer.from(privateKeyBase64, 'base64')

  const signature = sign(null, Buffer.from(challenge, 'utf-8'), {
    key: privateKeyBuffer,
    type: 'pkcs8',
    format: 'der',
  })

  return signature.toString('base64')
}

/**
 * Verify a signature against a challenge using the public key
 * @param challenge - The original challenge string
 * @param signatureBase64 - Base64-encoded signature to verify
 * @param publicKeyBase64 - Base64-encoded public key
 * @returns Promise<boolean> True if signature is valid
 */
export async function verifyIdentity(
  challenge: string,
  signatureBase64: string,
  publicKeyBase64: string
): Promise<boolean> {
  try {
    const publicKeyBuffer = Buffer.from(publicKeyBase64, 'base64')
    const signatureBuffer = Buffer.from(signatureBase64, 'base64')

    return verify(
      null,
      Buffer.from(challenge, 'utf-8'),
      {
        key: publicKeyBuffer,
        type: 'spki',
        format: 'der',
      },
      signatureBuffer
    )
  } catch {
    return false
  }
}
