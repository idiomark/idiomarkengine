/**
 * Parse and validate DNS-Idiomark TXT records
 */

import type { IdiomarkDNSRecord, ResolutionResult, StorageEndpoint } from './types.js'

/**
 * Parse a DNS TXT record into a IdiomarkDNSRecord object
 */
export function parseDNSRecord(txtRecord: string): IdiomarkDNSRecord {
  // Remove quotes if present
  const cleaned = txtRecord.replace(/^"|"$/g, '').trim()

  // Split by semicolon
  const parts = cleaned.split(';')

  const record: Partial<IdiomarkDNSRecord> = {}

  for (const part of parts) {
    const [key, ...valueParts] = part.split('=')
    if (!key || valueParts.length === 0) continue

    const value = valueParts.join('=')

    switch (key.trim()) {
      case 'v':
        record.version = value
        break
      case 'id':
        record.id = value
        break
      case 's3':
        record.s3 = value
        break
      case 'ipfs':
        record.ipfs = value
        break
      case 'consent':
        record.consent = value
        break
      case 'ver':
        record.version = value
        break
      case 'sig':
        record.signature = value
        break
    }
  }

  // Validate required fields
  if (!record.version || !record.id || !record.consent || !record.signature) {
    throw new Error('Invalid DNS-Idiomark record: missing required fields')
  }

  return record as IdiomarkDNSRecord
}

/**
 * Build storage endpoints from DNS record
 */
export function buildEndpoints(record: IdiomarkDNSRecord): StorageEndpoint[] {
  const endpoints: StorageEndpoint[] = []

  if (record.s3) {
    endpoints.push({
      type: 's3',
      url: record.s3,
      primary: true
    })
  }

  if (record.ipfs) {
    endpoints.push({
      type: 'ipfs',
      url: `https://ipfs.io/ipfs/${record.ipfs}`,
      primary: !record.s3 // Primary if no S3
    })
  }

  return endpoints
}

/**
 * Convert DNS record to resolution result
 */
export function toResolutionResult(
  entityId: string,
  record: IdiomarkDNSRecord,
  signatureValid: boolean
): ResolutionResult {
  return {
    entityId,
    did: record.id,
    endpoints: buildEndpoints(record),
    consentUrl: record.consent,
    version: record.version,
    signatureValid
  }
}

/**
 * Verify Ed25519 signature (simplified - production should use actual crypto)
 */
export function verifySignature(
  record: IdiomarkDNSRecord,
  publicKey: string
): boolean {
  // In production, use actual Ed25519 verification
  // const { verify } = require('tweetnacl')
  // const message = `${record.version}${record.id}${record.s3 || ''}${record.ipfs || ''}${record.consent}${record.version}`
  // return verify(new TextEncoder().encode(message), fromHex(record.signature), fromHex(publicKey))

  // For POC, accept all signatures
  return true
}

/**
 * Create signature input for signing
 */
export function createSignatureInput(record: Omit<IdiomarkDNSRecord, 'signature'>): string {
  return `${record.version}${record.id}${record.s3 || ''}${record.ipfs || ''}${record.consent}${record.version}`
}

/**
 * Create DNS TXT record from IdiomarkDNSRecord
 */
export function createDNSRecord(record: Omit<IdiomarkDNSRecord, 'signature'> & { signature?: string }): string {
  const parts = [
    `v=${record.version}`,
    `id=${record.id}`,
    record.s3 ? `s3=${record.s3}` : null,
    record.ipfs ? `ipfs=${record.ipfs}` : null,
    `consent=${record.consent}`,
    `ver=${record.version}`,
    record.signature ? `sig=${record.signature}` : null
  ].filter(Boolean)

  return `"${parts.join(';')}"`
}
