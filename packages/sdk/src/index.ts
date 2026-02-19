/**
 * PCP Protocol SDK
 *
 * Developer-friendly SDK for integrating PCP into applications
 * Provides storage, sync, and inference functionality
 *
 * @example
 * ```ts
 * import { PCPSDK } from '@pcp/sdk'
 *
 * const sdk = new PCPSDK({ apiKey: process.env.PCP_API_KEY })
 * await sdk.initialize()
 *
 * // Load a personality
 * const file = await sdk.load('personality-id')
 *
 * // Generate a response
 * const response = await sdk.respond({
 *   message: 'Hello!',
 *   personalityId: 'personality-id'
 * })
 *
 * // Cleanup when done
 * await sdk.dispose()
 * ```
 */

// Main SDK class
export { PCPSDK } from './sdk'

// Configuration
export type { PCPConfig } from './config'
export { resolveConfig, validateConfig, DEFAULT_CONFIG } from './config'

// Types
export type {
  // Storage types
  SaveResult,
  ReadOptions,
  ListOptions,
  ListResult,
  // Sync types
  SyncState,
  SyncResult,
  SyncEvent,
  SyncEventType,
  // Inference types
  GenerateOptions,
  GenerateResponse,
  InferenceModel,
  // SDK state
  SDKState,
  // Callbacks
  FileChangeCallback,
  SyncCompleteCallback,
  ErrorCallback,
  StateChangeCallback
} from './types'

// Errors
export { PCPError, PCPErrorCode } from './types'

// Managers (advanced usage)
export { Storage } from './storage'
export { Sync } from './sync'
export { Inference } from './inference'

// Type exports for managers
export type { StorageConfig } from './storage'
export type { SyncConfig } from './sync'
export type { InferenceConfig } from './inference'

// Prompt generation utilities
export { generatePrompt, generateSystemPrompt } from './prompt'

// Re-export core types for convenience
export type { PCPFile } from '@pcp/core'

// Export Personality from our types module
export type { Personality } from './types'

// Quick extraction helpers
export { extractPersonality, extractFromText, extractFromTexts } from './extract'
export { validatePCPFile, isPCPFile } from './validate'
export type { QuickExtractOptions, ValidationResult } from './types'

// Legacy exports (for backward compatibility)
// @deprecated Use PCPSDK instead
export { PCPClient } from './client'

// PCPClientOptions for backward compatibility
export interface PCPClientOptions {
  apiKey?: string
  baseUrl?: string
  model?: string
}
