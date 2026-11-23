// src/import/profile-import.ts

import type { PCPProfile, PersonalityProfile, VoiceProfile, PatternProfile, KnowledgeProfile } from '../types/profile'

/**
 * Parse and normalize an imported profile file into a PCPProfile.
 *
 * Accepts both native PCP profile JSON (format/protocol_version + personality)
 * and .idiomark persona files (idiomark version + personality). The idiomark
 * personality payload shares the PCP shape but omits several fields the
 * converters rely on, so missing fields are filled with safe defaults.
 */

/** Raw shape of an .idiomark persona file */
interface IdiomarkFile {
  idiomark: string
  id?: string
  created?: string
  updated?: string
  metadata?: {
    entity?: {
      name?: string
      type?: string
    }
    description?: string
  }
  personality: Record<string, unknown>
}

/** Raw shape of a native PCP profile file (fields may be missing) */
interface PCPRawFile {
  format?: string
  protocol_version?: string
  identity?: PCPProfile['identity']
  metadata?: Partial<PCPProfile['metadata']>
  personality: Record<string, unknown>
}

/** Loose voice shape where every field is optional */
interface RawVoice {
  tone?: { primary?: string; secondary?: string; confidence?: number }
  formality?: number
  humor?: number
  sarcasm?: number
  enthusiasm?: number
  directness?: number
}

/** Loose patterns shape where every field is optional */
interface RawPatterns {
  sentence_length?: { mean?: number; stddev?: number }
  emoji_usage?: { frequency?: number | string; top_emojis?: string[] }
  punctuation?: { exclamation_frequency?: number; question_frequency?: number; period_frequency?: number }
}

/** Loose knowledge shape covering both PCP (topics) and idiomark (mentions) layouts */
interface RawKnowledge {
  topics?: { primary?: string[]; secondary?: string[] }
  frequent_terms?: string[]
  mentions?: { projects?: string[] }
}

/**
 * Parse the text contents of an imported profile file into a normalized PCPProfile.
 *
 * @param text - Raw file contents (JSON)
 * @returns A normalized PCPProfile with all fields the converters depend on
 * @throws {Error} If the file is not valid JSON or has no personality object
 */
export function parseProfileFile(text: string): PCPProfile {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    throw new Error('File is not valid JSON')
  }

  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    throw new Error('File must contain a JSON object')
  }

  const obj = raw as Record<string, unknown>

  if (typeof obj.personality !== 'object' || obj.personality === null) {
    throw new Error('Invalid profile: missing personality object')
  }

  if (typeof obj.idiomark === 'string') {
    return normalizeIdiomark(raw as unknown as IdiomarkFile)
  }

  return normalizePCP(raw as unknown as PCPRawFile)
}

/**
 * Normalize a native PCP profile, filling defaults for missing optional fields.
 */
function normalizePCP(raw: PCPRawFile): PCPProfile {
  const now = new Date().toISOString()
  const createdAt = raw.metadata?.created_at || now
  const id = raw.identity?.id || createdAt
  const name = raw.identity?.name || 'Imported Profile'

  return {
    format: raw.format || 'pcp',
    protocol_version: raw.protocol_version || '1.0.0',
    metadata: {
      created_at: createdAt,
      creator: raw.metadata?.creator || 'Imported',
      description: raw.metadata?.description
    },
    identity: {
      name,
      id,
      avatar_url: raw.identity?.avatar_url
    },
    personality: normalizePersonality(raw.personality)
  }
}

/**
 * Normalize an .idiomark persona file into PCPProfile shape.
 */
function normalizeIdiomark(raw: IdiomarkFile): PCPProfile {
  const createdAt = raw.created || raw.updated || new Date().toISOString()
  const name = raw.metadata?.entity?.name || raw.id || 'Imported Profile'
  const id = raw.id || createdAt

  return {
    format: 'idiomark',
    protocol_version: raw.idiomark,
    metadata: {
      created_at: createdAt,
      creator: raw.metadata?.entity?.name || 'Imported',
      description: raw.metadata?.description
    },
    identity: {
      name,
      id
    },
    personality: normalizePersonality(raw.personality)
  }
}

/**
 * Fill defaults across the personality payload so converters never hit
 * undefined for fields they read directly.
 */
function normalizePersonality(raw: Record<string, unknown>): PersonalityProfile {
  return {
    voice: normalizeVoice(raw.voice as RawVoice | undefined),
    patterns: normalizePatterns(raw.patterns as RawPatterns | undefined),
    domains: Array.isArray(raw.domains)
      ? (raw.domains as PersonalityProfile['domains'])
      : [],
    values: Array.isArray(raw.values)
      ? (raw.values as PersonalityProfile['values'])
      : [],
    knowledge: normalizeKnowledge(raw.knowledge as RawKnowledge | undefined)
  }
}

function normalizeVoice(raw: RawVoice | undefined): VoiceProfile {
  return {
    tone: {
      primary: raw?.tone?.primary || 'neutral',
      secondary: raw?.tone?.secondary,
      confidence: raw?.tone?.confidence ?? 0.5
    },
    formality: raw?.formality ?? 0.5,
    humor: raw?.humor ?? 0.5,
    sarcasm: raw?.sarcasm ?? 0.5,
    enthusiasm: raw?.enthusiasm ?? 0.5,
    directness: raw?.directness ?? 0.5
  }
}

function normalizePatterns(raw: RawPatterns | undefined): PatternProfile {
  return {
    sentence_length: {
      mean: raw?.sentence_length?.mean ?? 15,
      stddev: raw?.sentence_length?.stddev ?? 5
    },
    emoji_usage: {
      frequency: raw?.emoji_usage?.frequency ?? 'never',
      top_emojis: raw?.emoji_usage?.top_emojis ?? []
    },
    punctuation: {
      exclamation_frequency: raw?.punctuation?.exclamation_frequency ?? 0,
      question_frequency: raw?.punctuation?.question_frequency ?? 0,
      period_frequency: raw?.punctuation?.period_frequency
    }
  }
}

function normalizeKnowledge(raw: RawKnowledge | undefined): KnowledgeProfile {
  // PCP files carry topics; idiomark files carry mentions.projects instead.
  // Fall back to mentions.projects so idiomark expertise still surfaces.
  const primary = raw?.topics?.primary ?? raw?.mentions?.projects ?? []

  return {
    topics: {
      primary,
      secondary: raw?.topics?.secondary
    },
    frequent_terms: raw?.frequent_terms ?? []
  }
}
