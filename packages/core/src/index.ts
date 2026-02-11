/**
 * PCP Protocol Core
 *
 * Core functionality for extraction, validation, and inference
 */

export {
  PCPExtractor,
  extractFromTextString,
  extractFromTextStrings,
  extractFromPlatforms,
  getSupportedPlatforms,
  isPlatformSupported,
  getAdapterPackage
} from './extractor'
export { PCPValidator } from './validator'
export { PCPInferenceServer } from './inference'
export { PersonalityAnalyzer, analyzeText, createTextSamples } from './analyzer'
export { PCPFile, PCPResult } from './types'
export { schema } from './schema'

// Adapter Framework
export * from './adapters'

// Adapter-related types
export type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent,
  ExtractionOptions
} from './types'

// Analyzer-related types
export type {
  AnalysisOptions,
  AnalysisResult
} from './analyzer'
