// src/types/profile.ts

export interface IdiomarkProfile {
  format: string
  protocol_version: string
  metadata: {
    created_at: string
    creator: string
    description?: string
  }
  personality: PersonalityProfile
  identity?: {
    name: string
    id: string
    avatar_url?: string
  }
}

export interface PersonalityProfile {
  identity?: {
    name: string
    id: string
    avatar_url?: string
  }
  voice: VoiceProfile
  patterns: PatternProfile
  domains: Domain[]
  values: Value[]
  knowledge: KnowledgeProfile
}

export interface VoiceProfile {
  tone: {
    primary: string
    secondary?: string
    confidence: number
  }
  formality: number
  humor: number
  sarcasm: number
  enthusiasm: number
  directness: number
}

export interface PatternProfile {
  sentence_length: {
    mean: number
    stddev: number
  }
  emoji_usage: {
    frequency: number | string
    top_emojis: string[]
  }
  punctuation: {
    exclamation_frequency: number
    question_frequency: number
    period_frequency?: number
  }
}

export interface Domain {
  name: string
  confidence: number
  examples?: string[]
}

export interface Value {
  name: string
  confidence: number
  sentiment: 'positive' | 'negative' | 'neutral'
  description?: string
}

export interface KnowledgeProfile {
  topics: {
    primary: string[]
    secondary?: string[]
  }
  frequent_terms: string[]
}
