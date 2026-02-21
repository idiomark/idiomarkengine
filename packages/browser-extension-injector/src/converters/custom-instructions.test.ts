// src/converters/custom-instructions.test.ts

import { describe, it, expect } from 'vitest'
import { pcpToCustomInstructions } from './custom-instructions'
import type { PCPProfile } from '../types/profile'
import type { Platform } from '../types/platform'

const mockProfile: PCPProfile = {
  format: 'PCPv1',
  protocol_version: '1.0.0',
  metadata: { created_at: '2026-02-20T00:00:00Z', creator: 'pcp-protocol' },
  personality: {
    voice: {
      tone: { primary: 'casual', confidence: 0.8 },
      formality: 0.3,
      humor: 0.6,
      sarcasm: 0.2,
      enthusiasm: 0.7,
      directness: 0.5
    },
    patterns: {
      sentence_length: { mean: 12, stddev: 3 },
      emoji_usage: { frequency: 'medium', top_emojis: ['🚀', '💻'] },
      punctuation: { exclamation_frequency: 0.15, question_frequency: 0.1 }
    },
    domains: [
      { name: 'software', confidence: 0.9, examples: ['built a CLI tool'] },
      { name: 'engineering', confidence: 0.8 }
    ],
    values: [
      { name: 'innovation', confidence: 0.8, sentiment: 'positive' },
      { name: 'quality', confidence: 0.9, sentiment: 'positive' }
    ],
    knowledge: {
      topics: { primary: ['TypeScript', 'Node.js'], secondary: ['React'] },
      frequent_terms: ['pcp', 'adapter', 'framework']
    }
  }
}

describe('pcpToCustomInstructions', () => {
  it('should convert PCP to ChatGPT format with expected content', () => {
    const result = pcpToCustomInstructions(mockProfile, 'chatgpt')

    expect(typeof result).toBe('string')

    // Check for key content from the profile
    expect(result).toContain('casual')
    expect(result).toContain('software')
    expect(result).toContain('TypeScript')
    expect(result).toContain('Node.js')
    expect(result).toContain('innovation')
  })

  it('should split ChatGPT instructions into two fields when splitFields=true', () => {
    const result = pcpToCustomInstructions(mockProfile, 'chatgpt', true)

    expect(Array.isArray(result)).toBe(true)
    expect(result).toHaveLength(2)

    const [aboutYou, howToRespond] = result

    // About You section should contain identity info
    expect(aboutYou).toContain('software')
    expect(aboutYou).toContain('TypeScript')

    // How to Respond section should contain voice info
    expect(howToRespond).toContain('casual')
    expect(howToRespond).toContain('tone')
  })

  it('should handle character limit for ChatGPT combined format', () => {
    const result = pcpToCustomInstructions(mockProfile, 'chatgpt', false)

    expect(typeof result).toBe('string')
    // ChatGPT max is 1500 per field, 3000 combined
    expect(result.length).toBeLessThanOrEqual(3000)
  })

  it('should generate single field for Claude', () => {
    const result = pcpToCustomInstructions(mockProfile, 'claude')

    expect(typeof result).toBe('string')
    expect(result).toContain('software')
    expect(result).toContain('casual')
    expect(result).toContain('TypeScript')
  })

  it('should generate single field for other platforms (Gemini)', () => {
    const result = pcpToCustomInstructions(mockProfile, 'gemini')

    expect(typeof result).toBe('string')
    expect(result).toContain('software')
  })

  it('should respect platform-specific character limits', () => {
    const result = pcpToCustomInstructions(mockProfile, 'gemini')

    expect(typeof result).toBe('string')
    // Gemini max is 2000
    expect(result.length).toBeLessThanOrEqual(2000)
  })

  it('should describe formality levels correctly', () => {
    const result = pcpToCustomInstructions(mockProfile, 'chatgpt')
    // formality: 0.3 should be described as casual/conversational
    expect(result).toMatch(/casual|conversational|informal/i)
  })

  it('should build voice section from voice profile', () => {
    const result = pcpToCustomInstructions(mockProfile, 'chatgpt')

    expect(result).toContain('casual')
    // Should include other voice characteristics
    expect(result).toMatch(/tone|voice|style/i)
  })

  it('should include domain examples when available', () => {
    const result = pcpToCustomInstructions(mockProfile, 'chatgpt')

    expect(result).toContain('software')
  })

  it('should include primary and secondary topics', () => {
    const result = pcpToCustomInstructions(mockProfile, 'chatgpt')

    expect(result).toContain('TypeScript')
    expect(result).toContain('Node.js')
    expect(result).toContain('React')
  })

  it('should include values in the instructions', () => {
    const result = pcpToCustomInstructions(mockProfile, 'chatgpt')

    expect(result).toContain('innovation')
    expect(result).toContain('quality')
  })

  it('should handle minimal profile gracefully', () => {
    const minimalProfile: PCPProfile = {
      format: 'PCPv1',
      protocol_version: '1.0.0',
      metadata: { created_at: '2026-02-20T00:00:00Z', creator: 'test' },
      personality: {
        voice: {
          tone: { primary: 'neutral', confidence: 0.5 },
          formality: 0.5,
          humor: 0.5,
          sarcasm: 0,
          enthusiasm: 0.5,
          directness: 0.5
        },
        patterns: {
          sentence_length: { mean: 10, stddev: 2 },
          emoji_usage: { frequency: 'low', top_emojis: [] },
          punctuation: { exclamation_frequency: 0.1, question_frequency: 0.1 }
        },
        domains: [],
        values: [],
        knowledge: {
          topics: { primary: [], secondary: [] },
          frequent_terms: []
        }
      }
    }

    const result = pcpToCustomInstructions(minimalProfile, 'chatgpt')
    expect(typeof result).toBe('string')
    expect(result.length).toBeGreaterThan(0)
  })

  it('should handle emoji usage in instructions', () => {
    const result = pcpToCustomInstructions(mockProfile, 'chatgpt')

    // Should mention emoji usage
    expect(result).toMatch(/emoji/i)
  })

  it('should include punctuation style guidance', () => {
    const result = pcpToCustomInstructions(mockProfile, 'chatgpt')

    // Should mention punctuation usage
    expect(result).toMatch(/punctuation|exclamation|question/i)
  })

  it('should handle split fields for ChatGPT with character limits', () => {
    const result = pcpToCustomInstructions(mockProfile, 'chatgpt', true)

    expect(Array.isArray(result)).toBe(true)
    const [aboutYou, howToRespond] = result

    // Each field should respect ChatGPT's 1500 char limit per field
    expect(aboutYou.length).toBeLessThanOrEqual(1500)
    expect(howToRespond.length).toBeLessThanOrEqual(1500)
  })
})
