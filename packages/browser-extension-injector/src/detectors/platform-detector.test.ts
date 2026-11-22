// src/detectors/platform-detector.test.ts

import { describe, it, expect } from 'vitest'
import { detectPlatform } from './platform-detector'

describe('Platform Detector', () => {
  it('detects ChatGPT from chatgpt.com', () => {
    const result = detectPlatform('https://chatgpt.com/c/123')
    expect(result).toBe('chatgpt')
  })

  it('detects ChatGPT from chat.openai.com', () => {
    const result = detectPlatform('https://chat.openai.com/c/456')
    expect(result).toBe('chatgpt')
  })

  it('detects Claude from claude.ai', () => {
    const result = detectPlatform('https://claude.ai/chat/123')
    expect(result).toBe('claude')
  })

  it('detects Gemini from gemini.google.com', () => {
    const result = detectPlatform('https://gemini.google.com/app/123')
    expect(result).toBe('gemini')
  })

  it('detects Gemini from aistudio.google.com', () => {
    const result = detectPlatform('https://aistudio.google.com/prompts/123')
    expect(result).toBe('gemini')
  })

  it('returns unknown for unrecognized URLs', () => {
    const result = detectPlatform('https://example.com')
    expect(result).toBe('unknown')
  })

  it('handles invalid URLs gracefully', () => {
    const result = detectPlatform('not-a-url')
    expect(result).toBe('unknown')
  })
})
