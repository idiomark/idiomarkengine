/**
 * Idiomark Cabinet SDK Types
 *
 * TypeScript types for the Cabinet API and SDK.
 * These types mirror the OpenAPI schema and add SDK-specific convenience types.
 *
 * @module @idiomark/cabinet-sdk
 */

// ============================================================================
// CORE PERSONALITY TYPES
// ============================================================================

/**
 * Cabinet category for personality specimens
 */
export type PersonalityCategory =
  | 'western-zodiac'
  | 'chinese-zodiac'
  | 'greek-pantheon'
  | 'norse-pantheon'
  | 'egyptian-pantheon'
  | 'hindu-deities'
  | 'historical-icons'
  | 'artists-writers'
  | 'composers'
  | 'classic-toons'
  | 'philosophers'
  | 'scientists'
  | 'explorers'
  | 'cryptids-creatures'
  | 'emojis'
  | 'literary-characters'
  | 'tarot-archetypes'
  | 'japanese-yokai'
  | 'celtic-deities'
  | 'mesopotamian-gods'
  | 'african-orishas'
  | 'tech-visionaries'
  | 'sports-legends'
  | 'golden-age-comics'
  | 'fairy-tale-characters'
  | 'folk-heroes'
  | 'pirates'
  | 'arthurian-legends'
  | 'opera-characters'
  | 'fables-legends'
  | 'pre-columbian-deities'
  | 'slavic-deities'
  | 'polynesian-deities'

/**
 * Visual frame style for category
 */
export type FrameStyle = 'classical' | 'comic' | 'zodiac' | 'modern' | 'mystical'

/**
 * Voice profile for specimen
 */
export interface VoiceProfile {
  /** Three-word tone description */
  tone: string
  /** Speech patterns and habits */
  patterns: string[]
}

/**
 * Full voice configuration with numeric traits
 */
export interface SpecimenVoice extends VoiceProfile {
  formality: number
  humor: number
  sarcasm: number
  enthusiasm: number
  directness: number
}

// ============================================================================
// SPECIMEN TYPES
// ============================================================================

/**
 * Full personality specimen from the cabinet
 */
export interface Specimen {
  /** Unique specimen identifier (kebab-case) */
  id: string
  /** Full display name */
  name: string
  /** Shortened name for UI */
  shortName: string
  /** Image URL */
  image: string
  /** Theme color (hex) */
  color: string
  /** Time period */
  era: string
  /** Archetypal title */
  title: string
  /** Brief essence description */
  tagline: string
  /** Notable quote in specimen's voice */
  quote: string
  /** Cabinet category */
  category: PersonalityCategory
  /** Profile details */
  profile: {
    voice: VoiceProfile
    expertise: string[]
  }
  /** Fun metadata */
  fun: {
    spiciness: number
    roast: string
    facts: string[]
  }
}

/**
 * Summary view of a specimen (list view)
 */
export interface SpecimenSummary {
  id: string
  name: string
  shortName: string
  title: string
  category: PersonalityCategory
  color: string
  image: string
  tagline?: string
}

/**
 * Category metadata
 */
export interface Category {
  id: string
  name: string
  displayName: string
  description?: string
  specimenCount: number
  icon?: string
  frameStyle?: FrameStyle
}

// ============================================================================
// EXTRACTION TYPES
// ============================================================================

/**
 * Supported extraction sources
 */
export type ExtractionSource =
  | 'twitter'
  | 'github'
  | 'discord'
  | 'reddit'
  | 'youtube'
  | 'linkedin'
  | 'bluesky'
  | 'mastodon'
  | 'file-upload'

/**
 * Extraction request options
 */
export interface ExtractionRequest {
  sources: ExtractionSource[]
  sampleSize?: number
  timeRange?: {
    from: string | Date
    to: string | Date
  }
  options?: {
    includeReplies?: boolean
    includeReactions?: boolean
    verbose?: boolean
  }
}

/**
 * Domain extracted from user data
 */
export interface ExtractedDomain {
  name: string
  confidence: number
}

/**
 * Patterns extracted from user data
 */
export interface ExtractedPatterns {
  sentenceLength: {
    mean: number
    stddev: number
  }
  emojiUsage: {
    frequency: 'none' | 'low' | 'medium' | 'high'
    topEmojis: string[]
  }
  punctuation: {
    exclamationFrequency: number
    questionFrequency: number
  }
}

/**
 * Matched archetype from cabinet
 */
export interface MatchedArchetype {
  specimenId: string
  similarity: number
}

/**
 * Personality extracted from user data
 */
export interface ExtractedSpecimen {
  id: string
  extractedAt: string
  sources: string[]
  sampleSize?: number
  confidence: number
  voice: SpecimenVoice
  domains: ExtractedDomain[]
  patterns: ExtractedPatterns
  matchedArchetypes?: MatchedArchetype[]
  /** Base64-encoded .idiomark file */
  rawExport?: string
}

/**
 * Async extraction status
 */
export interface ExtractionStatus {
  extractionId: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  progress?: number
  estimatedTime?: number
  result?: ExtractedSpecimen
  error?: string
}

// ============================================================================
// CHAT TYPES
// ============================================================================

/**
 * Chat message role
 */
export type ChatRole = 'user' | 'assistant' | 'system'

/**
 * Chat message
 */
export interface ChatMessage {
  role: ChatRole
  content: string
}

/**
 * Chat request options
 */
export interface ChatRequest {
  messages: ChatMessage[]
  options?: {
    temperature?: number
    maxTokens?: number
    stream?: boolean
  }
}

/**
 * Chat response
 */
export interface ChatResponse {
  specimenId: string
  message: ChatMessage
  usage: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
}

/**
 * Match result between extracted personality and specimen
 */
export interface MatchResult {
  specimenId: string
  extractedId: string
  similarity: number
  voiceMatch: number
  domainMatch: number
  patternMatch: number
}

// ============================================================================
// GAME DEV PACK TYPES
// ============================================================================

/**
 * Dialogue pattern for game engines
 */
export interface DialoguePattern {
  trigger: string
  responses: string[]
  weight?: number
}

/**
 * Behavior trait for game engines
 */
export interface BehaviorTrait {
  name: string
  value: number
  description?: string
}

/**
 * Relationship modifier between personality types
 */
export interface RelationshipModifier {
  targetCategory: string
  modifier: number
  reason?: string
}

/**
 * TTS voice configuration
 */
export interface VoiceConfig {
  pitch?: number
  speed?: number
  style?: string
}

/**
 * Engine-ready personality for game development
 */
export interface GameDevProfile {
  specimenId: string
  dialoguePatterns: DialoguePattern[]
  behaviorTraits: BehaviorTrait[]
  relationshipModifiers: RelationshipModifier[]
  voiceConfig?: VoiceConfig
  knowledgeDomains: string[]
}

/**
 * Target engine format
 */
export type EngineFormat = 'unity' | 'unreal' | 'godot' | 'generic'

/**
 * Personality pack for game developers
 */
export interface PersonalityPack {
  id: string
  name: string
  category: PersonalityCategory
  description?: string
  specimens: GameDevProfile[]
  version: string
  engineFormats: EngineFormat[]
  createdAt: string
}

// ============================================================================
// PAGINATION TYPES
// ============================================================================

/**
 * Pagination info
 */
export interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNext: boolean
  hasPrev: boolean
}

/**
 * Paginated response wrapper
 */
export interface PaginatedResponse<T> {
  data: T[]
  pagination: Pagination
}

// ============================================================================
// SDK OPTIONS
// ============================================================================

/**
 * SDK configuration options
 */
export interface CabinetSDKOptions {
  /** API key for authentication */
  apiKey: string
  /** Base URL (defaults to production) */
  baseUrl?: string
  /** Request timeout in ms */
  timeout?: number
  /** Custom fetch function (for edge/runtime compatibility) */
  fetch?: typeof fetch
}

/**
 * Specimen list options
 */
export interface SpecimenListOptions {
  category?: PersonalityCategory
  search?: string
  page?: number
  limit?: number
  sort?: 'name' | 'category' | 'spiciness'
}

/**
 * Pack list options
 */
export interface PackListOptions {
  engine?: EngineFormat
  category?: PersonalityCategory
}

// ============================================================================
// ERROR TYPES
// ============================================================================

/**
 * API error response
 */
export interface CabinetError {
  code: string
  message: string
  details?: Record<string, unknown>
}

/**
 * SDK error class
 */
export class CabinetSDKError extends Error {
  constructor(
    public code: string,
    message: string,
    public details?: Record<string, unknown>
  ) {
    super(message)
    this.name = 'CabinetSDKError'
  }
}
