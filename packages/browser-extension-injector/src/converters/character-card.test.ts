// src/converters/character-card.test.ts

import { describe, it, expect } from 'vitest'
import { idiomarkToCharacterCard } from './character-card'
import type { IdiomarkProfile } from '../types/profile'

const mockProfile: IdiomarkProfile = {
  format: 'Idiomarkv1',
  protocol_version: '1.0.0',
  metadata: { created_at: '2026-02-20T00:00:00Z', creator: 'idiomark' },
  personality: {
    voice: {
      tone: { primary: 'encouraging', confidence: 0.9 },
      formality: 0.4, humor: 0.7, sarcasm: 0.3, enthusiasm: 0.8, directness: 0.6
    },
    patterns: {
      sentence_length: { mean: 14, stddev: 4 },
      emoji_usage: { frequency: 'high', top_emojis: ['🚀', '💪', '💡'] },
      punctuation: { exclamation_frequency: 0.2, question_frequency: 0.1 }
    },
    domains: [{ name: 'technology', confidence: 0.85 }, { name: 'teaching', confidence: 0.9 }],
    values: [{ name: 'growth', confidence: 0.8, sentiment: 'positive' }],
    knowledge: {
      topics: { primary: ['coding', 'startup'] },
      frequent_terms: ['build', 'ship', 'learn']
    }
  },
  identity: { name: 'Tech Mentor', id: 'mentor-123' }
}

describe('idiomarkToCharacterCard', () => {
  it('converts Idiomark to Character Card V2 format', () => {
    const result = idiomarkToCharacterCard(mockProfile)

    expect(result.spec).toBe('chara_card_v2')
    expect(result.data.name).toBe('Tech Mentor')
  })

  it('includes personality description with key traits', () => {
    const result = idiomarkToCharacterCard(mockProfile)

    expect(result.data.personality).toBeDefined()
    expect(result.data.personality).toContain('encouraging')
    expect(result.data.personality).toContain('technology')
  })

  it('generates greeting based on voice tone', () => {
    const result = idiomarkToCharacterCard(mockProfile)

    expect(result.data.first_mes).toBeDefined()
    expect(result.data.first_mes.length).toBeGreaterThan(0)
    expect(result.data.first_mes).toContain('!')
  })

  it('generates example dialogues with correct format', () => {
    const result = idiomarkToCharacterCard(mockProfile)

    expect(result.data.mes_example).toBeDefined()
    expect(result.data.mes_example).toContain('<START>')
    expect(result.data.mes_example).toContain('{{user}}:')
    expect(result.data.mes_example).toContain('{{char}}:')
  })

  it('preserves original Idiomark in extensions.idiomark_profile', () => {
    const result = idiomarkToCharacterCard(mockProfile)

    expect(result.data.extensions).toBeDefined()
    expect(result.data.extensions.idiomark_profile).toEqual(mockProfile)
  })

  it('includes tags from domains and knowledge topics', () => {
    const result = idiomarkToCharacterCard(mockProfile)

    expect(result.data.tags).toBeDefined()
    expect(result.data.tags).toContain('technology')
    expect(result.data.tags).toContain('teaching')
    expect(result.data.tags).toContain('coding')
  })

  it('includes scenario based on domains', () => {
    const result = idiomarkToCharacterCard(mockProfile)

    expect(result.data.scenario).toBeDefined()
    expect(result.data.scenario.length).toBeGreaterThan(0)
  })
})
