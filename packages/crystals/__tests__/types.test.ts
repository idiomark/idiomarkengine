import { describe, it, expect } from 'vitest'
import { CrystalType, CRYSTAL_MULTIPLIERS, crystalToBaseUnit, baseUnitToCrystal } from '../src/types'

describe('Crystal Types', () => {
  it('should define all crystal types', () => {
    expect(CrystalType.SPARKLE).toBe('sparkle')
    expect(CrystalType.CRYSTAL).toBe('crystal')
    expect(CrystalType.PRISM).toBe('prism')
    expect(CrystalType.ORB).toBe('orb')
    expect(CrystalType.STAR).toBe('star')
  })

  it('should have correct multipliers', () => {
    expect(CRYSTAL_MULTIPLIERS.sparkle).toBe(1)
    expect(CRYSTAL_MULTIPLIERS.crystal).toBe(1000)
    expect(CRYSTAL_MULTIPLIERS.prism).toBe(10000)
    expect(CRYSTAL_MULTIPLIERS.orb).toBe(100000)
    expect(CRYSTAL_MULTIPLIERS.star).toBe(1000000)
  })

  it('should convert crystal to base units', () => {
    expect(crystalToBaseUnit(1, 'sparkle')).toBe(1n)
    expect(crystalToBaseUnit(1, 'crystal')).toBe(1000n)
    expect(crystalToBaseUnit(1, 'prism')).toBe(10000n)
    expect(crystalToBaseUnit(1, 'orb')).toBe(100000n)
    expect(crystalToBaseUnit(1, 'star')).toBe(1000000n)
  })

  it('should convert base units to crystal', () => {
    expect(baseUnitToCrystal(1n, 'sparkle')).toBe(1)
    expect(baseUnitToCrystal(1000n, 'crystal')).toBe(1)
    expect(baseUnitToCrystal(10000n, 'prism')).toBe(1)
    expect(baseUnitToCrystal(100000n, 'orb')).toBe(1)
    expect(baseUnitToCrystal(1000000n, 'star')).toBe(1)
  })
})
