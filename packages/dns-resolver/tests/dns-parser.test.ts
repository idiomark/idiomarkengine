/**
 * DNS Parser Tests
 */

import { describe, it, expect } from 'vitest'
import {
  parseDNSRecord,
  toResolutionResult,
  createDNSRecord,
  createSignatureInput
} from '../src/dns-parser.js'
import type { IdiomarkDNSRecord } from '../src/types.js'

describe('DNS Parser', () => {
  describe('parseDNSRecord', () => {
    it('should parse a valid DNS-Idiomark record', () => {
      const record = '"v=idiomark1;id=did:idiomark:usr_abc123;s3=s3://idiomark-cloud/usr_abc123_v7.idiomark;ipfs=bafybeihdwdcefgh;consent=https://consent.idiomark.cloud/usr_abc123;ver=v7;sig=a7f3c8b2d4e1f9a6c3e5b7d8a2f1c4e9b6d3a7f2c8b4e1d9f6a3c7e5b8d2f4a9c"'

      const parsed = parseDNSRecord(record)

      expect(parsed).toEqual({
        version: 'idiomark1',
        id: 'did:idiomark:usr_abc123',
        s3: 's3://idiomark-cloud/usr_abc123_v7.idiomark',
        ipfs: 'bafybeihdwdcefgh',
        consent: 'https://consent.idiomark.cloud/usr_abc123',
        version: 'v7',
        signature: 'a7f3c8b2d4e1f9a6c3e5b7d8a2f1c4e9b6d3a7f2c8b4e1d9f6a3c7e5b8d2f4a9c'
      })
    })

    it('should parse record without IPFS', () => {
      const record = '"v=idiomark1;id=did:idiomark:test_user;s3=s3://idiomark-cloud/test.idiomark;consent=https://consent.idiomark.cloud/test;ver=v1;sig=testsig"'

      const parsed = parseDNSRecord(record)

      expect(parsed.id).toBe('did:idiomark:test_user')
      expect(parsed.s3).toBe('s3://idiomark-cloud/test.idiomark')
      expect(parsed.ipfs).toBeUndefined()
    })

    it('should throw on missing required fields', () => {
      const invalid = '"v=idiomark1;id=did:idiomark:test"'

      expect(() => parseDNSRecord(invalid)).toThrow('missing required fields')
    })
  })

  describe('toResolutionResult', () => {
    it('should convert DNS record to resolution result', () => {
      const record: IdiomarkDNSRecord = {
        version: 'idiomark1',
        id: 'did:idiomark:usr_abc123',
        s3: 's3://idiomark-cloud/usr_abc123_v7.idiomark',
        ipfs: 'bafybeihdwdcefgh',
        consent: 'https://consent.idiomark.cloud/usr_abc123',
        version: 'v7',
        signature: 'a7f3c8b2'
      }

      const result = toResolutionResult('usr_abc123', record, true)

      expect(result.entityId).toBe('usr_abc123')
      expect(result.did).toBe('did:idiomark:usr_abc123')
      expect(result.endpoints).toHaveLength(2)
      expect(result.endpoints[0].type).toBe('s3')
      expect(result.endpoints[0].primary).toBe(true)
      expect(result.endpoints[1].type).toBe('ipfs')
      expect(result.endpoints[1].primary).toBe(false)
      expect(result.signatureValid).toBe(true)
    })
  })

  describe('createDNSRecord', () => {
    it('should create a valid DNS record string', () => {
      const input = {
        version: 'idiomark1',
        id: 'did:idiomark:test',
        s3: 's3://test/file.idiomark',
        consent: 'https://consent.idiomark.cloud/test',
        version: 'v1',
        signature: 'abc123'
      }

      const record = createDNSRecord(input)

      expect(record).toContain('v=idiomark1')
      expect(record).toContain('id=did:idiomark:test')
      expect(record).toContain('s3=s3://test/file.idiomark')
      expect(record).toContain('consent=https://consent.idiomark.cloud/test')
      expect(record).toContain('sig=abc123')
    })
  })

  describe('createSignatureInput', () => {
    it('should concatenate fields in correct order', () => {
      const record = {
        version: 'idiomark1',
        id: 'did:idiomark:test',
        s3: 's3://test/file.idiomark',
        ipfs: 'bafybeitest',
        consent: 'https://consent.idiomark.cloud/test',
        version: 'v1'
      }

      const input = createSignatureInput(record)

      expect(input).toBe('idiomark1did:idiomark:tests3://test/file.idiomarkbafybeitesthttps://consent.idiomark.cloud/testv1')
    })
  })
})
