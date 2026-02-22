/**
 * PCP DNS Resolver — Main Entry Point
 *
 * Export all public APIs
 */

export { resolvePCP, __test__ } from './client.js'
export {
  parseDNSRecord,
  toResolutionResult,
  verifySignature,
  createDNSRecord,
  createSignatureInput
} from './dns-parser.js'
export {
  evaluateConsent,
  filterClaims,
  createDefaultPolicy
} from './consent.js'

export type {
  PCPDNSRecord,
  ResolutionResult,
  StorageEndpoint,
  ConsentPolicy,
  CategoryRule,
  RequesterRule,
  RequestContext,
  ConsentResult,
  FilteredClaims,
  ResolveOptions,
  PCPResolution
} from './types.js'
