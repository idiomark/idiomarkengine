/**
 * Idiomark DNS Resolver Client
 *
 * Resolves idiomark:// addresses via DNS infrastructure
 */

import { parseDNSRecord, toResolutionResult, verifySignature } from './dns-parser.js'
import { evaluateConsent, filterClaims, createDefaultPolicy } from './consent.js'
import type {
  ResolveOptions,
  IdiomarkResolution,
  ConsentPolicy,
  StorageEndpoint
} from './types.js'

/**
 * Mock DNS resolver for POC (production would use actual DNS queries)
 */
class MockDNSResolver {
  private records = new Map<string, string>()

  constructor() {
    // Initialize with test records
    this.records.set(
      '_idiomark._tcp.usr_abc123.idiomark.cloud',
      '"v=idiomark1;id=did:idiomark:usr_abc123;s3=s3://idiomark-cloud/usr_abc123_v7.idiomark;ipfs=bafybeihdwdcefgh4q6d5vkxsjcxqy2d7pnx2jr4nndpdzsvu4n2zhwi6dhy;consent=https://consent.idiomark.cloud/usr_abc123;ver=v7;sig=a7f3c8b2d4e1f9a6c3e5b7d8a2f1c4e9b6d3a7f2c8b4e1d9f6a3c7e5b8d2f4a9c"'
    )

    this.records.set(
      '_idiomark._tcp.jane_developer.idiomark.cloud',
      '"v=idiomark1;id=did:idiomark:jane_developer;s3=s3://idiomark-cloud/jane_developer_v3.idiomark;consent=https://consent.idiomark.cloud/jane_developer;ver=v3;sig=xyz123"'
    )

    this.records.set(
      '_idiomark._tcp.test_user.idiomark.cloud',
      '"v=idiomark1;id=did:idiomark:test_user;s3=s3://idiomark-cloud/test_user_v1.idiomark;consent=https://consent.idiomark.cloud/test_user;ver=v1;sig=testsig"'
    )
  }

  /**
   * Query DNS for a Idiomark record
   */
  async query(entityId: string, domain = 'idiomark.cloud'): Promise<string> {
    const fqdn = `_idiomark._tcp.${entityId}.${domain}`
    const record = this.records.get(fqdn)

    if (!record) {
      throw new Error(`DNS record not found for ${fqdn}`)
    }

    return record
  }

  /**
   * Add a test record
   */
  addRecord(entityId: string, record: string): void {
    this.records.set(`_idiomark._tcp.${entityId}.idiomark.cloud`, record)
  }
}

/**
 * Mock Idiomark file storage for POC
 */
class MockIdiomarkStorage {
  private files = new Map<string, Record<string, unknown>>()

  constructor() {
    // Initialize with test Idiomark files
    this.files.set('usr_abc123_v7.idiomark', {
      entity: { id: 'usr_abc123', version: 'v7' },
      claims: {
        pep_p: {
          voice: {
            formality: 0.62,
            humor: 0.81,
            enthusiasm: 0.75,
            directness: 0.55
          },
          patterns: {
            peak_hours: ['09:00-11:00', '20:00-23:00'],
            writing_style: 'conversational'
          },
          domains: ['technology', 'design', 'gaming']
        },
        pep_d: {
          languages: ['TypeScript', 'Python', 'Rust'],
          frameworks: ['React', 'Next.js', 'Node.js'],
          experience: 'senior'
        },
        pep_g: {
          platforms: ['Steam', 'PlayStation'],
          genres: ['RPG', 'Strategy'],
          playtime_avg: 15
        }
      },
      generated_at: '2026-02-21T00:00:00Z'
    })

    this.files.set('jane_developer_v3.idiomark', {
      entity: { id: 'jane_developer', version: 'v3' },
      claims: {
        pep_p: {
          voice: { formality: 0.8, humor: 0.3 },
          patterns: { writing_style: 'formal' }
        },
        pep_d: {
          languages: ['Python', 'Go'],
          frameworks: ['Django', 'Kubernetes']
        }
      },
      generated_at: '2026-02-20T00:00:00Z'
    })

    this.files.set('test_user_v1.idiomark', {
      entity: { id: 'test_user', version: 'v1' },
      claims: {
        pep_p: {
          voice: { formality: 0.5, humor: 0.5 },
          patterns: { writing_style: 'casual' }
        }
      },
      generated_at: '2026-02-19T00:00:00Z'
    })
  }

  /**
   * Fetch a Idiomark file from storage
   */
  async fetch(filename: string): Promise<Record<string, unknown>> {
    const file = this.files.get(filename)

    if (!file) {
      throw new Error(`Idiomark file not found: ${filename}`)
    }

    return file
  }

  /**
   * Add a test Idiomark file
   */
  addFile(filename: string, content: Record<string, unknown>): void {
    this.files.set(filename, content)
  }
}

/**
 * Mock consent policy store for POC
 */
class MockConsentStore {
  private policies = new Map<string, ConsentPolicy>()

  constructor() {
    // Initialize with default policies
    this.policies.set('usr_abc123', createDefaultPolicy('usr_abc123'))
    this.policies.set('jane_developer', createDefaultPolicy('jane_developer'))
    this.policies.set('test_user', createDefaultPolicy('test_user'))
  }

  /**
   * Fetch consent policy for an entity
   */
  async fetch(entityId: string): Promise<ConsentPolicy> {
    const policy = this.policies.get(entityId)

    if (!policy) {
      // Return default policy if not found
      return createDefaultPolicy(entityId)
    }

    return policy
  }

  /**
   * Add or update a consent policy
   */
  setPolicy(entityId: string, policy: ConsentPolicy): void {
    this.policies.set(entityId, policy)
  }
}

// Global instances for POC
const dnsResolver = new MockDNSResolver()
const idiomarkStorage = new MockIdiomarkStorage()
const consentStore = new MockConsentStore()

/**
 * Resolve a idiomark:// address to claims
 *
 * @example
 * ```ts
 * const result = await resolveIdiomark('usr_abc123', {
 *   requester: 'claude.ai',
 *   purpose: 'creative_writing_ai'
 * })
 * ```
 */
export async function resolveIdiomark(
  entityId: string,
  options: ResolveOptions
): Promise<IdiomarkResolution> {
  const { requester, purpose, emergency = false, fetchClaims = true } = options

  // Step 1: DNS resolution
  const dnsRecord = await dnsResolver.query(entityId)
  const parsed = parseDNSRecord(dnsRecord)
  const signatureValid = verifySignature(parsed, 'mock-public-key')

  const resolution = toResolutionResult(entityId, parsed, signatureValid)

  // Step 2: Fetch consent policy
  const consentPolicy = await consentStore.fetch(entityId)

  // Step 3: Evaluate consent
  const consent = evaluateConsent(consentPolicy, {
    requester,
    purpose,
    emergency,
    timestamp: new Date().toISOString()
  })

  // Step 4: Fetch and filter claims (if requested)
  let claims
  if (fetchClaims && consent.allowed) {
    // Fetch from primary endpoint
    const filename = `${entityId}_${resolution.version}.idiomark`
    const idiomarkFile = await idiomarkStorage.fetch(filename)

    claims = {
      entityId,
      version: resolution.version,
      claims: filterClaims(idiomarkFile.claims as Record<string, unknown>, consent),
      omittedFields: calculateOmittedFields(idiomarkFile.claims as Record<string, unknown>, consent),
      filteredAt: new Date().toISOString()
    }
  }

  return {
    resolution,
    consent,
    claims
  }
}

/**
 * Calculate which fields were omitted due to consent
 */
function calculateOmittedFields(
  originalClaims: Record<string, unknown>,
  consent: { allowedFields: Record<string, string[]> }
): string[] {
  const omitted: string[] = []

  for (const [pep, data] of Object.entries(originalClaims)) {
    const allowed = consent.allowedFields[pep] ?? []

    for (const field of Object.keys(data as Record<string, unknown>)) {
      if (!allowed.includes('*') && !allowed.includes(field)) {
        omitted.push(`${pep}.${field}`)
      }
    }
  }

  return omitted
}

/**
 * Export test utilities
 */
export const __test__ = {
  dnsResolver,
  idiomarkStorage,
  consentStore
}
