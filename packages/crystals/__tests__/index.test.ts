import { describe, it, expect } from 'vitest'
import { CRYSTAL_VERSION } from '../src/index'

describe('CRYSTAL_VERSION', () => {
  it('should be "0.1.0"', () => {
    expect(CRYSTAL_VERSION).toBe('0.1.0')
  })
})