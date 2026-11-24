// src/import/profile-import.test.ts

import { describe, it, expect } from 'vitest'
import { parseProfileFile } from './profile-import'
import { idiomarkToCustomInstructions } from '../converters/custom-instructions'

// Minimal native Idiomark profile (as produced by profile exports)
const idiomarkProfile = {
  format: 'idiomark',
  protocol_version: '1.0.0',
  metadata: {
    created_at: '2026-01-01T00:00:00Z',
    creator: 'Test'
  },
  identity: {
    id: 'test-001',
    name: 'Test Profile'
  },
  personality: {
    voice: {
      tone: { primary: 'friendly', confidence: 0.9 },
      formality: 0.4,
      humor: 0.3,
      sarcasm: 0.1,
      enthusiasm: 0.7,
      directness: 0.6
    },
    patterns: {
      sentence_length: { mean: 12, stddev: 4 },
      emoji_usage: { frequency: 'occasional', top_emojis: ['🚀'] },
      punctuation: { exclamation_frequency: 0.15, question_frequency: 0.25 }
    },
    domains: [{ name: 'Engineering', confidence: 0.9 }],
    values: [{ name: 'Clarity', sentiment: 'positive', confidence: 0.95 }],
    knowledge: {
      topics: { primary: ['TypeScript'], secondary: ['React'] },
      frequent_terms: ['type', 'interface']
    }
  }
}

// Minimal .idiomark persona file (matches idiomark examples/demo.idiomark shape)
const idiomarkProfile = {
  idiomark: '1.0.0',
  id: 'idiomark_demo_example',
  created: '2026-02-10T00:00:00Z',
  updated: '2026-02-10T00:00:00Z',
  metadata: {
    entity: { name: 'Demo Developer', type: 'human' }
  },
  personality: {
    voice: {
      tone: { primary: 'casual', secondary: 'humorous', confidence: 0.87 },
      formality: 0.25,
      humor: 0.75,
      sarcasm: 0.55,
      enthusiasm: 0.82,
      directness: 0.65
    },
    patterns: {
      sentence_length: { mean: 11.8, stddev: 4.5 },
      emoji_usage: { frequency: 'high', top_emojis: ['🚀', '💻'] },
      punctuation: { exclamation_frequency: 0.18, question_frequency: 0.12 }
    },
    domains: [{ name: 'javascript', confidence: 0.95 }],
    values: [{ name: 'open_source', sentiment: 'positive', confidence: 0.94 }],
    knowledge: {
      frequent_terms: ['component', 'hook'],
      mentions: { projects: ['react', 'nextjs', 'typescript'] }
    }
  }
}

describe('parseProfileFile', () => {
  it('parses a native Idiomark profile unchanged in identity fields', () => {
    const profile = parseProfileFile(JSON.stringify(idiomarkProfile))
    expect(profile.format).toBe('idiomark')
    expect(profile.identity?.id).toBe('test-001')
    expect(profile.identity?.name).toBe('Test Profile')
    expect(profile.metadata.created_at).toBe('2026-01-01T00:00:00Z')
    expect(profile.personality.voice.tone.primary).toBe('friendly')
  })

  it('parses an .idiomark persona file into Idiomark format', () => {
    const profile = parseProfileFile(JSON.stringify(idiomarkProfile))
    expect(profile.format).toBe('idiomark')
    expect(profile.protocol_version).toBe('1.0.0')
    expect(profile.identity?.name).toBe('Demo Developer')
    expect(profile.identity?.id).toBe('idiomark_demo_example')
    expect(profile.metadata.created_at).toBe('2026-02-10T00:00:00Z')
    expect(profile.personality.voice.humor).toBe(0.75)
  })

  it('maps idiomark mentions.projects to knowledge topics', () => {
    const profile = parseProfileFile(JSON.stringify(idiomarkProfile))
    expect(profile.personality.knowledge.topics.primary).toEqual(['react', 'nextjs', 'typescript'])
    expect(profile.personality.knowledge.frequent_terms).toEqual(['component', 'hook'])
  })

  it('rejects invalid JSON with a clear error', () => {
    expect(() => parseProfileFile('not json {')).toThrow('not valid JSON')
  })

  it('rejects JSON without a personality object', () => {
    expect(() => parseProfileFile('{"foo": 1}')).toThrow(/missing personality/)
  })

  it('rejects non-object JSON', () => {
    expect(() => parseProfileFile('[1,2,3]')).toThrow('JSON object')
  })

  it('fills defaults for a Idiomark file missing optional fields', () => {
    const minimal = {
      personality: {}
    }
    const profile = parseProfileFile(JSON.stringify(minimal))
    expect(profile.format).toBe('idiomark')
    expect(profile.identity?.id).toBe(profile.metadata.created_at)
    expect(profile.identity?.name).toBe('Imported Profile')
    expect(profile.personality.voice.tone.primary).toBe('neutral')
    expect(profile.personality.domains).toEqual([])
    expect(profile.personality.values).toEqual([])
    expect(profile.personality.knowledge.topics.primary).toEqual([])
  })

  it('fills defaults for an idiomark file missing metadata', () => {
    const minimal = {
      idiomark: '1.0.0',
      personality: { voice: { tone: { primary: 'formal' } } }
    }
    const profile = parseProfileFile(JSON.stringify(minimal))
    expect(profile.identity?.name).toBe('Imported Profile')
    expect(profile.personality.voice.tone.primary).toBe('formal')
    expect(profile.personality.voice.humor).toBe(0.5)
  })

  it('produces output the custom-instructions converter can consume', () => {
    // This is the demo path: parse -> convert must not throw for either format
    const fromIdiomark = parseProfileFile(JSON.stringify(idiomarkProfile))
    expect(typeof idiomarkToCustomInstructions(fromIdiomark, 'claude')).toBe('string')

    const fromIdiomark = parseProfileFile(JSON.stringify(idiomarkProfile))
    expect(typeof idiomarkToCustomInstructions(fromIdiomark, 'claude')).toBe('string')
  })

  it('produces split ChatGPT fields from an idiomark file', () => {
    const fromIdiomark = parseProfileFile(JSON.stringify(idiomarkProfile))
    const [aboutYou, howToRespond] = idiomarkToCustomInstructions(fromIdiomark, 'chatgpt', true) as string[]
    expect(aboutYou.length).toBeLessThanOrEqual(1500)
    expect(howToRespond.length).toBeLessThanOrEqual(1500)
    expect(aboutYou).toContain('javascript')
  })
})
