import { describe, it, expect } from 'vitest'
import { tokenizeWords, tokenizeSentences, sentenceLengths } from '../tokenize'

describe('tokenizeWords', () => {
  it('lowercases and splits on non-letters', () => {
    expect(tokenizeWords('Hello, World! It-is a TEST.')).toEqual([
      'hello', 'world', 'it', 'is', 'a', 'test'
    ])
  })

  it('keeps apostrophes inside words', () => {
    expect(tokenizeWords("don't stop I've won")).toEqual(["don't", 'stop', "i've", 'won'])
  })

  it('returns [] for empty input', () => {
    expect(tokenizeWords('')).toEqual([])
    expect(tokenizeWords('   ')).toEqual([])
  })

  it('is deterministic', () => {
    const text = 'The quick brown fox; jumps over 2 lazy dogs.'
    expect(tokenizeWords(text)).toEqual(tokenizeWords(text))
  })
})

describe('tokenizeSentences', () => {
  it('splits on terminal punctuation', () => {
    expect(tokenizeSentences('One. Two! Three?')).toEqual(['One.', 'Two!', 'Three?'])
  })

  it('does not split on abbreviations', () => {
    expect(tokenizeSentences('Mr. Smith met Dr. Jones at 3.5 pm. He left.')).toEqual([
      'Mr. Smith met Dr. Jones at 3.5 pm.',
      'He left.'
    ])
  })

  it('keeps the trailing fragment as a sentence', () => {
    expect(tokenizeSentences('First one. second')).toEqual(['First one.', 'second'])
  })

  it('handles empty input', () => {
    expect(tokenizeSentences('')).toEqual([])
    expect(tokenizeSentences('  \n ')).toEqual([])
  })

  it('collapses newlines', () => {
    const s = tokenizeSentences('Line one.\nLine two.')
    expect(s).toEqual(['Line one.', 'Line two.'])
  })
})

describe('sentenceLengths', () => {
  it('counts words per sentence in order', () => {
    expect(sentenceLengths('Two words here. One. Three words now!')).toEqual([3, 1, 3])
  })

  it('drops zero-length sentences', () => {
    expect(sentenceLengths('...')).toEqual([])
  })
})
