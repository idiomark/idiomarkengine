/**
 * DNS-Idiomark Record Types
 */

/**
 * Parsed DNS-Idiomark TXT record
 */
export interface IdiomarkDNSRecord {
  /** Protocol version */
  version: string
  /** DID identifier */
  id: string
  /** Primary S3 endpoint */
  s3?: string
  /** Backup IPFS CID */
  ipfs?: string
  /** Consent policy URL */
  consent: string
  /** Idiomark file version */
  version: string
  /** Ed25519 signature */
  signature: string
}

/**
 * Storage endpoint location
 */
export interface StorageEndpoint {
  type: 's3' | 'ipfs' | 'https'
  url: string
  primary: boolean
}

/**
 * Resolution result from DNS query
 */
export interface ResolutionResult {
  /** Entity ID */
  entityId: string
  /** DID identifier */
  did: string
  /** Storage endpoints ordered by priority */
  endpoints: StorageEndpoint[]
  /** Consent policy URL */
  consentUrl: string
  /** Idiomark file version */
  version: string
  /** Signature verification result */
  signatureValid: boolean
}

/**
 * Consent policy definition
 */
export interface ConsentPolicy {
  /** Entity ID this policy applies to */
  entityId: string
  /** Version of the policy */
  version: number
  /** Default rule for all requesters */
  defaultRule: 'allow' | 'deny'
  /** Category-specific rules */
  categories: Record<string, CategoryRule>
  /** Requester-specific rules */
  requesters: Record<string, RequesterRule>
  /** Policy creation timestamp */
  createdAt: string
  /** Policy last updated timestamp */
  updatedAt: string
}

/**
 * Category-specific consent rule
 */
export interface CategoryRule {
  /** Rule for this category */
  rule: 'allow' | 'deny' | 'require_consent'
  /** Allowed PEP sections */
  allowedPeps?: string[]
  /** Allowed fields within PEPs */
  allowedFields?: Record<string, string[]>
  /** Rate limit per day */
  rateLimit?: number
}

/**
 * Requester-specific consent rule
 */
export interface RequesterRule {
  /** Requester domain/app ID */
  requester: string
  /** Rule for this requester */
  rule: 'allow' | 'deny' | 'require_consent'
  /** Allowed PEP sections */
  allowedPeps?: string[]
  /** Maximum fields to return */
  maxFields?: number
  /** Rate limit per day */
  rateLimit?: number
}

/**
 * Request context for consent evaluation
 */
export interface RequestContext {
  /** Requester identifier (domain, app ID) */
  requester: string
  /** Purpose category (creative_writing_ai, hr_and_hiring, etc.) */
  purpose: string
  /** Request timestamp */
  timestamp?: string
  /** Emergency override flag */
  emergency?: boolean
}

/**
 * Consent evaluation result
 */
export interface ConsentResult {
  /** Whether access is allowed */
  allowed: boolean
  /** Allowed PEP sections */
  allowedPeps: string[]
  /** Allowed fields per PEP */
  allowedFields: Record<string, string[]>
  /** Reason for denial (if not allowed) */
  reason?: string
  /** Rate limit remaining */
  rateLimitRemaining?: number
}

/**
 * Filtered claim set
 */
export interface FilteredClaims {
  /** Entity ID */
  entityId: string
  /** Version of Idiomark file */
  version: string
  /** Filtered claims by PEP */
  claims: Record<string, unknown>
  /** Fields that were omitted due to consent */
  omittedFields: string[]
  /** Timestamp of filtering */
  filteredAt: string
}

/**
 * Resolution options
 */
export interface ResolveOptions {
  /** Requester identifier */
  requester: string
  /** Purpose category */
  purpose: string
  /** Emergency override */
  emergency?: boolean
  /** Timeout in milliseconds */
  timeout?: number
  /** Fetch claims immediately */
  fetchClaims?: boolean
}

/**
 * Full resolution result with claims
 */
export interface IdiomarkResolution {
  /** Resolution result */
  resolution: ResolutionResult
  /** Consent evaluation result */
  consent: ConsentResult
  /** Filtered claims (if fetchClaims=true) */
  claims?: FilteredClaims
}
