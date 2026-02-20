import { z } from 'zod'

// Crystal type enum
export const CrystalType = {
  SPARKLE: 'sparkle',
  CRYSTAL: 'crystal',
  PRISM: 'prism',
  ORB: 'orb',
  STAR: 'star',
} as const

export type CrystalTypeName = typeof CrystalType[keyof typeof CrystalType]

// Multipliers: how many base units per crystal type
// Base unit = sparkle (smallest)
// 1 star = 1,000,000 sparkles = 1 CRYSTAL (whole unit)
export const CRYSTAL_MULTIPLIERS: Record<CrystalTypeName, number> = {
  sparkle: 1,
  crystal: 1000,
  prism: 10000,
  orb: 100000,
  star: 1000000,
}

// Zod schema for validation
export const CrystalTypeSchema = z.enum(['sparkle', 'crystal', 'prism', 'orb', 'star'])

// Convert amount + type to base units (bigint for precision)
export function crystalToBaseUnit(amount: number, type: CrystalTypeName): bigint {
  return BigInt(amount * CRYSTAL_MULTIPLIERS[type])
}

// Convert base units to amount for specific type
export function baseUnitToCrystal(baseUnits: bigint, type: CrystalTypeName): number {
  return Number(baseUnits) / CRYSTAL_MULTIPLIERS[type]
}

// Transaction types
export const TransactionType = {
  MINT: 'MINT',
  TRANSFER: 'TRANSFER',
  SPEND: 'SPEND',
  BURN: 'BURN',
} as const

export type TransactionTypeName = typeof TransactionType[keyof typeof TransactionType]

export const TransactionTypeSchema = z.enum(['MINT', 'TRANSFER', 'SPEND', 'BURN'])

// Crystal wallet balance
export interface CrystalBalance {
  sparkle: bigint
  crystal: bigint
  prism: bigint
  orb: bigint
  star: bigint
}

// Create empty balance
export function createEmptyBalance(): CrystalBalance {
  return {
    sparkle: 0n,
    crystal: 0n,
    prism: 0n,
    orb: 0n,
    star: 0n,
  }
}

// Total balance in base units
export function totalBalanceInBaseUnits(balance: CrystalBalance): bigint {
  return (
    balance.sparkle +
    balance.crystal * 1000n +
    balance.prism * 10000n +
    balance.orb * 100000n +
    balance.star * 1000000n
  )
}
