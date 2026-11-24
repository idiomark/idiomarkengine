/**
 * Idiomark File Type Definitions
 *
 * This module contains TypeScript types matching the Idiomark v1.0.0 schema.
 * These types are used throughout the application for type safety.
 */

export interface Voice {
  tone: {
    primary: string
    secondary?: string
    confidence: number
  }
  formality: number // 0-1
  humor: number // 0-1
  sarcasm: number // 0-1
  enthusiasm: number // 0-1
  directness: number // 0-1
}

export interface EmojiUsage {
  frequency: 'none' | 'low' | 'medium' | 'high'
  top_emojis: string[]
  position?: 'start' | 'end' | 'mixed'
}

export interface Punctuation {
  exclamation_frequency: number // 0-1
  question_frequency: number // 0-1
  ellipsis_usage: 'none' | 'low' | 'medium' | 'high'
}

export interface Patterns {
  sentence_length: {
    mean: number
    stddev: number
  }
  paragraph_length?: {
    mean: number
    stddev: number
  }
  emoji_usage: EmojiUsage
  punctuation: Punctuation
  capitalization?: {
    all_caps_frequency: number
    random_caps: boolean
  }
}

export interface Domain {
  name: string
  confidence: number // 0-1
  evidence?: string[]
}

export interface Value {
  name: string
  sentiment: 'positive' | 'negative' | 'neutral'
  confidence: number // 0-1
}

export interface Knowledge {
  frequent_terms: string[]
  mentions: {
    people?: string[]
    projects?: string[]
    organizations?: string[]
  }
  topics: {
    primary: string[]
    secondary?: string[]
  }
}

export interface Personality {
  voice: Voice
  patterns: Patterns
  domains: Domain[]
  values: Value[]
  knowledge: Knowledge
}

export interface EntityMetadata {
  name?: string
  type: string
  sources: string[]
}

export interface ExtractionMetadata {
  date: string
  sample_size: number
  timeframe: {
    from: string
    to: string
  }
}

export interface Metadata {
  entity: EntityMetadata
  extraction: ExtractionMetadata
  validator?: string
}

export interface IdiomarkFile {
  idiomark: string // version
  id: string
  created: string
  updated: string
  metadata: Metadata
  personality: Personality
  signature?: string
}

/**
 * Utility function to check if a Idiomark file is valid
 */
export function isValidIdiomark(obj: any): obj is IdiomarkFile {
  return (
    typeof obj === 'object' &&
    typeof obj.idiomark === 'string' &&
    typeof obj.id === 'string' &&
    typeof obj.created === 'string' &&
    typeof obj.updated === 'string' &&
    typeof obj.metadata === 'object' &&
    typeof obj.personality === 'object'
  )
}

/**
 * Utility function to get confidence level label
 */
export function getConfidenceLevel(confidence: number): string {
  if (confidence >= 0.9) return 'Very High'
  if (confidence >= 0.7) return 'High'
  if (confidence >= 0.5) return 'Medium'
  if (confidence >= 0.3) return 'Low'
  return 'Very Low'
}

/**
 * Utility function to get confidence color class
 */
export function getConfidenceColorClass(confidence: number): string {
  if (confidence >= 0.8) return 'text-emerald-400'
  if (confidence >= 0.6) return 'text-yellow-400'
  return 'text-red-400'
}

/**
 * Utility function to get sentiment color class
 */
export function getSentimentColorClass(sentiment: string): string {
  switch (sentiment) {
    case 'positive':
      return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
    case 'negative':
      return 'bg-red-500/20 text-red-400 border-red-500/20'
    default:
      return 'bg-slate-700/50 text-slate-400 border-slate-600'
  }
}
