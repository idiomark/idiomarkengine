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
import type { PCPDNSRecord } from '../src/types.js'

describe('DNS Parser', () => {
  describe('parseDNSRecord', () => {
    it('should parse a valid DNS-PCP record', () => {
      const record = '"v=pcp1;id=did:pcp:usr_abc123;s3=s3://pcp-cloud/usr_abc123_v7.pcp;ipfs=bafybeihdwdcefgh;consent=https://consent.pcp.cloud/usr_abc123;ver=v7;sig=a7f3c8b2d4e1f9a6c3e5b7d8a2f1c4e9b6d3a7f2c8b4e1d9f6a3c7e5b8d2f4a9c"'

      const parsed = parseDNSRecord(record)

      expect(parsed).toEqual({
        version: 'pcp1',
        id: 'did:pcp:usr_abc123',
        s3: 's3://pcp-cloud/usr_abc123_v7.pcp',
        ipfs: 'bafybeihdwdcefgh',
        consent: 'https://consent.pcp.cloud/usr_abc123',
        version: 'v7',
        signature: 'a7f3c8b2d4e1f9a6c3e5b7d8a2f1c4e9b6d3a7f2c8b4e1d9f6a3c7e5b8d2f4a9c'
      })
    })

    it('should parse record without IPFS', () => {
      const record = '"v=pcp1;id=did:pcp:test_user;s3=s3://pcp-cloud/test.pcp;consent=https://consent.pcp.cloud/test;ver=v1;sig=testsig"'

      const parsed = parseDNSRecord(record)

      expect(parsed.id).toBe('did:pcp:test_user')
      expect(parsed.s3).toBe('s3://pcp-cloud/test.pcp')
      expect(parsed.ipfs).toBeUndefined()
    })

    it('should throw on missing required fields', () => {
      const invalid = '"v=pcp1;id=did:pcp:test"'

      expect(() => parseDNSRecord(invalid)).toThrow('missing required fields')
    })
  })

  describe('toResolutionResult', () => {
    it('should convert DNS record to resolution result', () => {
      const record: PCPDNSRecord = {
        version: 'pcp1',
        id: 'did:pcp:usr_abc123',
        s3: 's3://pcp-cloud/usr_abc123_v7.pcp',
        ipfs: 'bafybeihdwdcefgh',
        consent: 'https://consent.pcp.cloud/usr_abc123',
        version: 'v7',
        signature: 'a7f3c8b2'
      }

      const result = toResolutionResult('usr_abc123', record, true)

      expect(result.entityId).toBe('usr_abc123')
      expect(result.did).toBe('did:pcp:usr_abc123')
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
        version: 'pcp1',
        id: 'did:pcp:test',
        s3: 's3://test/file.pcp',
        consent: 'https://consent.pcp.cloud/test',
        version: 'v1',
        signature: 'abc123'
      }

      const record = createDNSRecord(input)

      expect(record).toContain('v=pcp1')
      expect(record).toContain('id=did:pcp:test')
      expect(record).toContain('s3=s3://test/file.pcp')
      expect(record).toContain('consent=https://consent.pcp.cloud/test')
      expect(record).toContain('sig=abc123')
    })
  })

  describe('createSignatureInput', () => {
    it('should concatenate fields in correct order', () => {
      const record = {
        version: 'pcp1',
        id: 'did:pcp:test',
        s3: 's3://test/file.pcp',
        ipfs: 'bafybeitest',
        consent: 'https://consent.pcp.cloud/test',
        version: 'v1'
      }

      const input = createSignatureInput(record)

      expect(input).toBe('pcp1did:pcp:tests3://test/file.pcpbafybeitesthttps://consent.pcp.cloud/testv1')
    })
  })
})
