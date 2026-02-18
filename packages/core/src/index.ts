/**
 * PCP Protocol Core
 *
 * Core functionality for extraction, validation, and inference
 */

// Extraction
export {
  PCPExtractor,
  extractFromTextString,
  extractFromTextStrings,
  extractFromPlatforms,
  getSupportedPlatforms,
  isPlatformSupported,
  getAdapterPackage
} from './extractor'

// Validation
export { PCPValidator } from './validator'
export { PCPDValidator, validatePCPD } from './validator-dev'

// Analysis
export { PersonalityAnalyzer, analyzeText, createTextSamples } from './analyzer'
export {
  DeveloperBehaviorAnalyzer,
  analyzeDeveloperBehavior
} from './analyzer-dev'
export type {
  CodeSample,
  BehavioralAnalysisResult
} from './analyzer-dev'

// AST Analysis
export { ASTAnalyzer, analyzeCodeAST } from './ast-analyzer'
export type {
  ASTAnalysisResult,
  ASTCodeMetrics
} from './ast-analyzer'

// PCP File Loading (Consumption)
export {
  loadPCPFile,
  loadPCPById,
  listPCPFiles,
  loadAllPCPFiles,
  writePCPFile,
  deletePCPFile
} from './loader'
export type { LoadOptions, LoadResult } from './loader'

// Personality Response Generation
export {
  PCPGenerator,
  createGenerator,
  generateResponse
} from './generator'
export type {
  GenerationOptions,
  GenerationResult,
  StreamChunk,
  StreamCallback
} from './generator'

// PCP Reader (Main Consumer)
export {
  PCPReader,
  loadReader,
  createReader
} from './reader'
export type { ReaderOptions } from './reader'

// Personality Prompt Building
export {
  buildSystemPrompt,
  buildResponsePrompt,
  buildChatHistoryPrompt
} from './personality-prompt'

// PCPD Behavioral Analysis Prompts
export {
  DEVELOPER_BEHAVIOR_ANALYSIS_SYSTEM,
  buildBehavioralAnalysisPrompt,
  buildCognitiveStylePrompt,
  buildCodeStructurePrompt,
  buildNamingPrompt,
  buildErrorHandlingPrompt,
  buildTestingPrompt,
  buildCodeReviewPrompt
} from './prompts-dev'

// V2 Experimental Personality Types
export type {
  PersonalityV2,
  BigFiveTraits,
  LinguisticMarkers,
  CommunicationStyle,
  CognitivePatterns,
  EmotionalPatterns,
  SocialDynamics
} from './types-v2'

// V2 Enhanced Prompt Building
export {
  buildSystemPromptV2,
  buildResponsePromptV2,
  buildResponsePromptFromPCPFile
} from './personality-prompt'

// PCPD Integration Layer
export {
  EditorIntegration,
  DevBehavior,
  CodeTransformation,
  CommentGenerationOptions,
  createIntegration,
  applyCodeStyle,
  generateComment
} from './integration-dev'
export type {
  DevBehavior,
  CodeTransformation,
  CommentGenerationOptions
} from './integration-dev'

// Inference Server
export { PCPInferenceServer } from './inference'

// Types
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

// MCL Robot Profile Types
export type {
  PCPRFile,
  RobotPersona,
  RobotVoice,
  RobotPersonalityTraits,
  RobotConstraints,
  RobotCapability,
  RobotMetadata,
  RobotPerformanceMetrics,
  PCPRInput,
  RobotValidationResult,
  HumanRobotMatchScore,
  MatchingFactors,
  MatchRecommendation,
  MatchingRequest,
  MatchingResponse,
  MatchOptions
} from './types-robot'

export {
  validateRobotProfile,
  validateRobotVoice,
  validateRobotTraits
} from './types-robot'

// MCL Matching Functions
export {
  cosineSimilarity,
  jaccardSimilarity,
  voiceToneToVector,
  calculatePersonalitySimilarity,
  calculateCommunicationMatch,
  calculateTaskAlignment,
  calculateDomainOverlap
} from './matching/similarity'

export {
  computeMatchScore,
  findBestMatches,
  validateWeights,
  DEFAULT_WEIGHTS,
  ALGORITHM_VERSION
} from './matching/matcher'

// PCPG Types
export * from './types-pcpg'

// PCPG Normalizer
export { PCPGNormalizer, pcpgNormalizer } from './pcpg-normalizer'
export type { RawPlatformData, AggregatedPlatformData } from './pcpg-normalizer'

// PCPF Types (PCP Forms)
export * from './types-pcpf'

// PCPF Jobs Extension
export * from './types-pcpf-jobs'

// Activity Stream Types
export * from './types-activity'

// Activity factory
export * from './activity-factory'

// Activity processor
export * from './activity-processor'

// Crypto Module
export * from './crypto'
