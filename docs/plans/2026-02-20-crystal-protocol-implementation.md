# Crystal Protocol Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a complete economic layer with Proof of Contribution - where work creates stake, not capital.

**Architecture:** New `@pcp/crystals` package with hash-linked ledger, wallet management, P2P transfers, governance, and code-commit minting. Integrates with existing API, forum, bounties, and marketplace.

**Tech Stack:** TypeScript, Fastify (existing), PostgreSQL (existing), Vitest, @noble/hashes (SHA-256), @noble/curves (Ed25519 signatures)

---

## Phase 1: Package Foundation

### Task 1.1: Create Package Structure

**Files:**
- Create: `packages/crystals/package.json`
- Create: `packages/crystals/tsconfig.json`
- Create: `packages/crystals/tsup.config.ts`
- Create: `packages/crystals/vitest.config.ts`
- Create: `packages/crystals/src/index.ts`

**Step 1: Create package.json**

```bash
mkdir -p packages/crystals/src
mkdir -p packages/crystals/__tests__
```

```json
{
  "name": "@pcp/crystals",
  "version": "0.1.0",
  "description": "Crystal Protocol - Proof of Contribution economic layer",
  "main": "./dist/index.mjs",
  "module": "./dist/index.mjs",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "import": "./dist/index.mjs",
      "require": "./dist/index.mjs",
      "types": "./dist/index.d.ts",
      "default": "./dist/index.mjs"
    },
    "./types": {
      "import": "./dist/types.mjs",
      "types": "./dist/types.d.ts"
    }
  },
  "scripts": {
    "dev": "tsup --watch",
    "build": "tsup && tsc --emitDeclarationOnly",
    "test": "vitest",
    "test:run": "vitest run",
    "lint": "eslint src/",
    "clean": "rm -rf dist"
  },
  "dependencies": {
    "@noble/curves": "^1.6.0",
    "@noble/hashes": "^1.8.0",
    "zod": "^3.24.2"
  },
  "devDependencies": {
    "@types/node": "^22.13.5",
    "tsup": "^8.4.0",
    "typescript": "^5.7.3",
    "vitest": "^3.0.7"
  },
  "engines": {
    "node": ">=18.0.0"
  }
}
```

**Step 2: Create tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ES2022"],
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "declaration": true,
    "declarationMap": true,
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "__tests__"]
}
```

**Step 3: Create tsup.config.ts**

```typescript
import { defineConfig } from 'tsup'

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    types: 'src/types.ts',
  },
  format: ['esm'],
  dts: false,
  clean: true,
  sourcemap: true,
})
```

**Step 4: Create vitest.config.ts**

```typescript
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['__tests__/**/*.test.ts'],
  },
})
```

**Step 5: Create empty src/index.ts**

```typescript
// Crystal Protocol - Proof of Contribution
export const CRYSTAL_VERSION = '0.1.0'
```

**Step 6: Install dependencies**

Run: `cd packages/crystals && pnpm install`
Expected: Dependencies installed successfully

**Step 7: Verify package builds**

Run: `cd packages/crystals && pnpm build`
Expected: Build succeeds, dist/ created

**Step 8: Commit**

```bash
git add packages/crystals/
git commit -m "feat(crystals): initialize @pcp/crystals package structure"
```

---

### Task 1.2: Crystal Types Definition

**Files:**
- Create: `packages/crystals/src/types.ts`
- Create: `packages/crystals/__tests__/types.test.ts`

**Step 1: Write the failing test**

```typescript
// __tests__/types.test.ts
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
    expect(CRYSTAL_MULTIPLIERS.sparkle).toBe(1)           // 0.000001 CRYSTAL
    expect(CRYSTAL_MULTIPLIERS.crystal).toBe(1000)        // 0.001 CRYSTAL
    expect(CRYSTAL_MULTIPLIERS.prism).toBe(10000)         // 0.01 CRYSTAL
    expect(CRYSTAL_MULTIPLIERS.orb).toBe(100000)          // 0.1 CRYSTAL
    expect(CRYSTAL_MULTIPLIERS.star).toBe(1000000)        // 1.0 CRYSTAL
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
```

**Step 2: Run test to verify it fails**

Run: `cd packages/crystals && pnpm test:run`
Expected: FAIL - module not found

**Step 3: Write the implementation**

```typescript
// src/types.ts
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
```

**Step 4: Run test to verify it passes**

Run: `cd packages/crystals && pnpm test:run`
Expected: PASS - all tests pass

**Step 5: Commit**

```bash
git add packages/crystals/src/types.ts packages/crystals/__tests__/types.test.ts
git commit -m "feat(crystals): add crystal types and conversion functions"
```

---

### Task 1.3: Cryptographic Hash Utilities

**Files:**
- Create: `packages/crystals/src/crypto/hash.ts`
- Create: `packages/crystals/__tests__/crypto/hash.test.ts`

**Step 1: Write the failing test**

```typescript
// __tests__/crypto/hash.test.ts
import { describe, it, expect } from 'vitest'
import { sha256, hashTransaction, hashBlock } from '../../src/crypto/hash'

describe('Crypto Hash', () => {
  it('should produce consistent SHA-256 hashes', () => {
    const input = 'test input'
    const hash1 = sha256(input)
    const hash2 = sha256(input)
    expect(hash1).toBe(hash2)
    expect(hash1).toHaveLength(64) // 32 bytes = 64 hex chars
  })

  it('should produce different hashes for different inputs', () => {
    const hash1 = sha256('input1')
    const hash2 = sha256('input2')
    expect(hash1).not.toBe(hash2)
  })

  it('should hash transaction data', () => {
    const txData = {
      type: 'MINT',
      to: 'user-123',
      amount: 100n,
      crystalType: 'sparkle',
      timestamp: new Date('2026-02-20T00:00:00Z'),
    }
    const hash = hashTransaction(txData)
    expect(hash).toHaveLength(64)
    expect(hash).toMatch(/^[0-9a-f]{64}$/)
  })

  it('should hash block data', () => {
    const blockData = {
      blockNumber: 1,
      previousHash: '0'.repeat(64),
      merkleRoot: 'a'.repeat(64),
      timestamp: new Date('2026-02-20T00:00:00Z'),
    }
    const hash = hashBlock(blockData)
    expect(hash).toHaveLength(64)
    expect(hash).toMatch(/^[0-9a-f]{64}$/)
  })
})
```

**Step 2: Run test to verify it fails**

Run: `cd packages/crystals && pnpm test:run`
Expected: FAIL - module not found

**Step 3: Write the implementation**

```bash
mkdir -p packages/crystals/src/crypto
mkdir -p packages/crystals/__tests__/crypto
```

```typescript
// src/crypto/hash.ts
import { sha256 as nobleSha256 } from '@noble/hashes/sha256'
import { bytesToHex } from '@noble/hashes/utils'

// Simple SHA-256 hash of a string
export function sha256(input: string): string {
  const bytes = new TextEncoder().encode(input)
  const hash = nobleSha256(bytes)
  return bytesToHex(hash)
}

// Hash transaction data deterministically
export interface TransactionData {
  type: string
  to: string
  amount: bigint
  crystalType: string
  timestamp: Date
  from?: string
  reference?: string
  note?: string
}

export function hashTransaction(tx: TransactionData): string {
  // Create deterministic string representation
  const parts = [
    tx.type,
    tx.from ?? '',
    tx.to,
    tx.amount.toString(),
    tx.crystalType,
    tx.timestamp.toISOString(),
    tx.reference ?? '',
    tx.note ?? '',
  ]
  return sha256(parts.join(':'))
}

// Hash block data deterministically
export interface BlockData {
  blockNumber: number
  previousHash: string
  merkleRoot: string
  timestamp: Date
}

export function hashBlock(block: BlockData): string {
  const parts = [
    block.blockNumber.toString(),
    block.previousHash,
    block.merkleRoot,
    block.timestamp.toISOString(),
  ]
  return sha256(parts.join(':'))
}
```

**Step 4: Run test to verify it passes**

Run: `cd packages/crystals && pnpm test:run`
Expected: PASS - all tests pass

**Step 5: Commit**

```bash
git add packages/crystals/src/crypto/ packages/crystals/__tests__/crypto/
git commit -m "feat(crystals): add SHA-256 hashing utilities"
```

---

### Task 1.4: Merkle Tree Implementation

**Files:**
- Create: `packages/crystals/src/crypto/merkle.ts`
- Create: `packages/crystals/__tests__/crypto/merkle.test.ts`

**Step 1: Write the failing test**

```typescript
// __tests__/crypto/merkle.test.ts
import { describe, it, expect } from 'vitest'
import { buildMerkleTree, getMerkleRoot } from '../../src/crypto/merkle'

describe('Merkle Tree', () => {
  it('should build merkle tree from single leaf', () => {
    const leaves = ['leaf1']
    const tree = buildMerkleTree(leaves)
    expect(tree.length).toBeGreaterThan(0)
  })

  it('should build merkle tree from multiple leaves', () => {
    const leaves = ['tx1', 'tx2', 'tx3', 'tx4']
    const tree = buildMerkleTree(leaves)
    expect(tree.length).toBeGreaterThan(4)
  })

  it('should produce consistent merkle root', () => {
    const leaves = ['a', 'b', 'c', 'd']
    const root1 = getMerkleRoot(leaves)
    const root2 = getMerkleRoot(leaves)
    expect(root1).toBe(root2)
    expect(root1).toHaveLength(64)
  })

  it('should produce different roots for different leaves', () => {
    const root1 = getMerkleRoot(['a', 'b', 'c'])
    const root2 = getMerkleRoot(['x', 'y', 'z'])
    expect(root1).not.toBe(root2)
  })

  it('should handle odd number of leaves', () => {
    const leaves = ['a', 'b', 'c']
    const root = getMerkleRoot(leaves)
    expect(root).toHaveLength(64)
  })

  it('should handle empty leaves', () => {
    const root = getMerkleRoot([])
    // Empty tree should have a predictable hash
    expect(root).toHaveLength(64)
  })
})
```

**Step 2: Run test to verify it fails**

Run: `cd packages/crystals && pnpm test:run`
Expected: FAIL - module not found

**Step 3: Write the implementation**

```typescript
// src/crypto/merkle.ts
import { sha256 } from './hash'

export type MerkleTree = string[]

// Build a merkle tree from leaves (hashes)
export function buildMerkleTree(leaves: string[]): MerkleTree {
  if (leaves.length === 0) {
    return [sha256('empty')]
  }

  // Hash all leaves first
  const tree: string[] = leaves.map(leaf => sha256(leaf))

  // Build tree bottom-up
  let level = tree.slice()
  while (level.length > 1) {
    const nextLevel: string[] = []
    for (let i = 0; i < level.length; i += 2) {
      const left = level[i]
      const right = level[i + 1] ?? left // Duplicate last if odd
      nextLevel.push(sha256(left + right))
    }
    tree.push(...nextLevel)
    level = nextLevel
  }

  return tree
}

// Get merkle root from leaves
export function getMerkleRoot(leaves: string[]): string {
  const tree = buildMerkleTree(leaves)
  // Root is the last element
  if (tree.length === 1) return tree[0]
  return tree[tree.length - 1]
}
```

**Step 4: Run test to verify it passes**

Run: `cd packages/crystals && pnpm test:run`
Expected: PASS - all tests pass

**Step 5: Commit**

```bash
git add packages/crystals/src/crypto/merkle.ts packages/crystals/__tests__/crypto/merkle.test.ts
git commit -m "feat(crystals): add merkle tree implementation"
```

---

### Task 1.5: Update Package Exports

**Files:**
- Modify: `packages/crystals/src/index.ts`

**Step 1: Update index.ts with all exports**

```typescript
// src/index.ts
export * from './types'
export * from './crypto/hash'
export * from './crypto/merkle'

export const CRYSTAL_VERSION = '0.1.0'
```

**Step 2: Verify build**

Run: `cd packages/crystals && pnpm build`
Expected: Build succeeds

**Step 3: Commit**

```bash
git add packages/crystals/src/index.ts
git commit -m "feat(crystals): export all public APIs"
```

---

## Phase 2: Core Ledger

### Task 2.1: Ledger Types

**Files:**
- Create: `packages/crystals/src/ledger/types.ts`
- Create: `packages/crystals/__tests__/ledger/types.test.ts`

**Step 1: Write the failing test**

```typescript
// __tests__/ledger/types.test.ts
import { describe, it, expect } from 'vitest'
import {
  CrystalTransaction,
  CrystalBlock,
  createTransaction,
  createGenesisBlock,
  validateTransaction,
} from '../../src/ledger/types'

describe('Ledger Types', () => {
  it('should create a valid transaction', () => {
    const tx = createTransaction({
      type: 'MINT',
      to: 'user-123',
      amount: 100n,
      crystalType: 'sparkle',
    })
    expect(tx.type).toBe('MINT')
    expect(tx.to).toBe('user-123')
    expect(tx.amount).toBe(100n)
    expect(tx.id).toBeDefined()
    expect(tx.signature).toBeUndefined() // Not signed yet
  })

  it('should create genesis block', () => {
    const genesis = createGenesisBlock()
    expect(genesis.blockNumber).toBe(0)
    expect(genesis.previousHash).toBe('0'.repeat(64))
    expect(genesis.transactions).toEqual([])
    expect(genesis.blockHash).toBeDefined()
  })

  it('should validate a valid transaction', () => {
    const tx = createTransaction({
      type: 'MINT',
      to: 'user-123',
      amount: 100n,
      crystalType: 'sparkle',
    })
    expect(validateTransaction(tx)).toBe(true)
  })

  it('should invalidate transaction with negative amount', () => {
    const tx = createTransaction({
      type: 'MINT',
      to: 'user-123',
      amount: -1n,
      crystalType: 'sparkle',
    })
    expect(validateTransaction(tx)).toBe(false)
  })

  it('should invalidate transaction with empty recipient', () => {
    const tx = createTransaction({
      type: 'MINT',
      to: '',
      amount: 100n,
      crystalType: 'sparkle',
    })
    expect(validateTransaction(tx)).toBe(false)
  })
})
```

**Step 2: Run test to verify it fails**

Run: `cd packages/crystals && pnpm test:run`
Expected: FAIL - module not found

**Step 3: Write the implementation**

```bash
mkdir -p packages/crystals/src/ledger
mkdir -p packages/crystals/__tests__/ledger
```

```typescript
// src/ledger/types.ts
import { v4 as uuidv4 } from 'uuid'
import { z } from 'zod'
import { CrystalTypeName, CrystalTypeSchema, TransactionTypeName, TransactionTypeSchema } from '../types'
import { sha256 } from '../crypto/hash'

// Transaction schema
export const CrystalTransactionSchema = z.object({
  id: z.string().uuid(),
  type: TransactionTypeSchema,
  from: z.string().optional(),
  to: z.string(),
  amount: z.bigint().positive(),
  crystalType: CrystalTypeSchema,
  referenceType: z.string().optional(),
  referenceId: z.string().optional(),
  note: z.string().optional(),
  isPublic: z.boolean().default(true),
  timestamp: z.date(),
  signature: z.string().optional(),
})

export interface CrystalTransaction {
  id: string
  type: TransactionTypeName
  from?: string
  to: string
  amount: bigint
  crystalType: CrystalTypeName
  referenceType?: string
  referenceId?: string
  note?: string
  isPublic: boolean
  timestamp: Date
  signature?: string
}

// Block schema
export const CrystalBlockSchema = z.object({
  blockNumber: z.number().int().nonnegative(),
  previousHash: z.string().length(64),
  merkleRoot: z.string().length(64),
  blockHash: z.string().length(64),
  transactions: z.array(CrystalTransactionSchema),
  timestamp: z.date(),
})

export interface CrystalBlock {
  blockNumber: number
  previousHash: string
  merkleRoot: string
  blockHash: string
  transactions: CrystalTransaction[]
  timestamp: Date
}

// Create a new transaction
export interface CreateTransactionInput {
  type: TransactionTypeName
  to: string
  amount: bigint
  crystalType: CrystalTypeName
  from?: string
  referenceType?: string
  referenceId?: string
  note?: string
  isPublic?: boolean
}

export function createTransaction(input: CreateTransactionInput): CrystalTransaction {
  return {
    id: uuidv4(),
    type: input.type,
    from: input.from,
    to: input.to,
    amount: input.amount,
    crystalType: input.crystalType,
    referenceType: input.referenceType,
    referenceId: input.referenceId,
    note: input.note,
    isPublic: input.isPublic ?? true,
    timestamp: new Date(),
  }
}

// Create genesis block
export function createGenesisBlock(): CrystalBlock {
  const block: CrystalBlock = {
    blockNumber: 0,
    previousHash: '0'.repeat(64),
    merkleRoot: sha256('genesis'),
    transactions: [],
    timestamp: new Date('2026-02-20T00:00:00Z'),
    blockHash: '', // Will be set below
  }
  block.blockHash = sha256(JSON.stringify({
    blockNumber: block.blockNumber,
    previousHash: block.previousHash,
    merkleRoot: block.merkleRoot,
    timestamp: block.timestamp.toISOString(),
  }))
  return block
}

// Validate a transaction
export function validateTransaction(tx: CrystalTransaction): boolean {
  // Amount must be positive
  if (tx.amount <= 0n) return false

  // Must have recipient
  if (!tx.to || tx.to.trim() === '') return false

  // TRANSFER and SPEND must have a sender
  if ((tx.type === 'TRANSFER' || tx.type === 'SPEND') && !tx.from) return false

  return true
}
```

**Step 4: Install uuid dependency**

Run: `cd packages/crystals && pnpm add uuid && pnpm add -D @types/uuid`

**Step 5: Run test to verify it passes**

Run: `cd packages/crystals && pnpm test:run`
Expected: PASS - all tests pass

**Step 6: Commit**

```bash
git add packages/crystals/src/ledger/ packages/crystals/__tests__/ledger/
git commit -m "feat(crystals): add ledger types and transaction creation"
```

---

### Task 2.2: Ledger Service

**Files:**
- Create: `packages/crystals/src/ledger/ledger.ts`
- Create: `packages/crystals/__tests__/ledger/ledger.test.ts`

**Step 1: Write the failing test**

```typescript
// __tests__/ledger/ledger.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { CrystalLedger, InMemoryLedgerStorage } from '../../src/ledger/ledger'
import { createTransaction } from '../../src/ledger/types'

describe('CrystalLedger', () => {
  let ledger: CrystalLedger
  let storage: InMemoryLedgerStorage

  beforeEach(() => {
    storage = new InMemoryLedgerStorage()
    ledger = new CrystalLedger(storage)
  })

  it('should initialize with genesis block', async () => {
    await ledger.initialize()
    const block = await ledger.getLatestBlock()
    expect(block.blockNumber).toBe(0)
  })

  it('should add transaction to pending pool', async () => {
    await ledger.initialize()
    const tx = createTransaction({
      type: 'MINT',
      to: 'user-1',
      amount: 100n,
      crystalType: 'sparkle',
    })
    await ledger.addTransaction(tx)
    const pending = await ledger.getPendingTransactions()
    expect(pending.length).toBe(1)
    expect(pending[0].id).toBe(tx.id)
  })

  it('should commit block with pending transactions', async () => {
    await ledger.initialize()
    const tx = createTransaction({
      type: 'MINT',
      to: 'user-1',
      amount: 100n,
      crystalType: 'sparkle',
    })
    await ledger.addTransaction(tx)
    const block = await ledger.commitBlock()
    expect(block.blockNumber).toBe(1)
    expect(block.transactions.length).toBe(1)
    const pending = await ledger.getPendingTransactions()
    expect(pending.length).toBe(0)
  })

  it('should get block by number', async () => {
    await ledger.initialize()
    const tx = createTransaction({
      type: 'MINT',
      to: 'user-1',
      amount: 100n,
      crystalType: 'sparkle',
    })
    await ledger.addTransaction(tx)
    await ledger.commitBlock()
    const block = await ledger.getBlock(1)
    expect(block).toBeDefined()
    expect(block?.transactions.length).toBe(1)
  })

  it('should get all transactions for user', async () => {
    await ledger.initialize()
    const tx1 = createTransaction({
      type: 'MINT',
      to: 'user-1',
      amount: 100n,
      crystalType: 'sparkle',
    })
    const tx2 = createTransaction({
      type: 'MINT',
      to: 'user-2',
      amount: 50n,
      crystalType: 'sparkle',
    })
    const tx3 = createTransaction({
      type: 'TRANSFER',
      from: 'user-1',
      to: 'user-2',
      amount: 25n,
      crystalType: 'sparkle',
    })
    await ledger.addTransaction(tx1)
    await ledger.addTransaction(tx2)
    await ledger.addTransaction(tx3)
    await ledger.commitBlock()

    const user1Txs = await ledger.getTransactionsForUser('user-1')
    expect(user1Txs.length).toBe(2) // tx1 (to) and tx3 (from)
  })

  it('should calculate merkle root correctly', async () => {
    await ledger.initialize()
    const tx = createTransaction({
      type: 'MINT',
      to: 'user-1',
      amount: 100n,
      crystalType: 'sparkle',
    })
    await ledger.addTransaction(tx)
    const block = await ledger.commitBlock()
    expect(block.merkleRoot).toHaveLength(64)
    expect(block.merkleRoot).toMatch(/^[0-9a-f]{64}$/)
  })
})
```

**Step 2: Run test to verify it fails**

Run: `cd packages/crystals && pnpm test:run`
Expected: FAIL - module not found

**Step 3: Write the implementation**

```typescript
// src/ledger/ledger.ts
import { CrystalTransaction, CrystalBlock, createGenesisBlock, validateTransaction } from './types'
import { hashBlock, hashTransaction } from '../crypto/hash'
import { getMerkleRoot } from '../crypto/merkle'

// Storage interface (can be implemented for DB, memory, etc.)
export interface LedgerStorage {
  getBlock(blockNumber: number): Promise<CrystalBlock | null>
  getLatestBlock(): Promise<CrystalBlock | null>
  saveBlock(block: CrystalBlock): Promise<void>
  getTransactionsForUser(userId: string): Promise<CrystalTransaction[]>
  getTransaction(txId: string): Promise<CrystalTransaction | null>
}

// In-memory implementation for testing
export class InMemoryLedgerStorage implements LedgerStorage {
  private blocks: Map<number, CrystalBlock> = new Map()
  private transactionsByUser: Map<string, CrystalTransaction[]> = new Map()
  private transactionsById: Map<string, CrystalTransaction> = new Map()

  async getBlock(blockNumber: number): Promise<CrystalBlock | null> {
    return this.blocks.get(blockNumber) ?? null
  }

  async getLatestBlock(): Promise<CrystalBlock | null> {
    if (this.blocks.size === 0) return null
    const maxNumber = Math.max(...this.blocks.keys())
    return this.blocks.get(maxNumber) ?? null
  }

  async saveBlock(block: CrystalBlock): Promise<void> {
    this.blocks.set(block.blockNumber, block)
    for (const tx of block.transactions) {
      // Index by user
      if (tx.to) {
        const userTxs = this.transactionsByUser.get(tx.to) ?? []
        userTxs.push(tx)
        this.transactionsByUser.set(tx.to, userTxs)
      }
      if (tx.from) {
        const userTxs = this.transactionsByUser.get(tx.from) ?? []
        if (!userTxs.find(t => t.id === tx.id)) {
          userTxs.push(tx)
          this.transactionsByUser.set(tx.from, userTxs)
        }
      }
      // Index by ID
      this.transactionsById.set(tx.id, tx)
    }
  }

  async getTransactionsForUser(userId: string): Promise<CrystalTransaction[]> {
    return this.transactionsByUser.get(userId) ?? []
  }

  async getTransaction(txId: string): Promise<CrystalTransaction | null> {
    return this.transactionsById.get(txId) ?? null
  }
}

// Main ledger class
export class CrystalLedger {
  private storage: LedgerStorage
  private pendingTransactions: CrystalTransaction[] = []
  private initialized = false

  constructor(storage: LedgerStorage) {
    this.storage = storage
  }

  async initialize(): Promise<void> {
    if (this.initialized) return

    const latestBlock = await this.storage.getLatestBlock()
    if (!latestBlock) {
      // Create genesis block
      const genesis = createGenesisBlock()
      await this.storage.saveBlock(genesis)
    }
    this.initialized = true
  }

  async addTransaction(tx: CrystalTransaction): Promise<void> {
    if (!validateTransaction(tx)) {
      throw new Error('Invalid transaction')
    }
    this.pendingTransactions.push(tx)
  }

  async getPendingTransactions(): Promise<CrystalTransaction[]> {
    return [...this.pendingTransactions]
  }

  async commitBlock(): Promise<CrystalBlock> {
    const latestBlock = await this.storage.getLatestBlock()
    if (!latestBlock) {
      throw new Error('Ledger not initialized')
    }

    // Calculate merkle root from pending transactions
    const txHashes = this.pendingTransactions.map(tx =>
      hashTransaction({
        type: tx.type,
        to: tx.to,
        amount: tx.amount,
        crystalType: tx.crystalType,
        timestamp: tx.timestamp,
        from: tx.from,
        reference: tx.referenceId,
        note: tx.note,
      })
    )
    const merkleRoot = getMerkleRoot(txHashes)

    // Create new block
    const newBlock: CrystalBlock = {
      blockNumber: latestBlock.blockNumber + 1,
      previousHash: latestBlock.blockHash,
      merkleRoot,
      transactions: [...this.pendingTransactions],
      timestamp: new Date(),
      blockHash: '', // Set below
    }

    // Calculate block hash
    newBlock.blockHash = hashBlock({
      blockNumber: newBlock.blockNumber,
      previousHash: newBlock.previousHash,
      merkleRoot: newBlock.merkleRoot,
      timestamp: newBlock.timestamp,
    })

    // Save block
    await this.storage.saveBlock(newBlock)

    // Clear pending transactions
    this.pendingTransactions = []

    return newBlock
  }

  async getBlock(blockNumber: number): Promise<CrystalBlock | null> {
    return this.storage.getBlock(blockNumber)
  }

  async getLatestBlock(): Promise<CrystalBlock> {
    const block = await this.storage.getLatestBlock()
    if (!block) {
      throw new Error('Ledger not initialized')
    }
    return block
  }

  async getTransactionsForUser(userId: string): Promise<CrystalTransaction[]> {
    return this.storage.getTransactionsForUser(userId)
  }

  async getTransaction(txId: string): Promise<CrystalTransaction | null> {
    return this.storage.getTransaction(txId)
  }
}
```

**Step 4: Run test to verify it passes**

Run: `cd packages/crystals && pnpm test:run`
Expected: PASS - all tests pass

**Step 5: Commit**

```bash
git add packages/crystals/src/ledger/ledger.ts packages/crystals/__tests__/ledger/ledger.test.ts
git commit -m "feat(crystals): add ledger service with in-memory storage"
```

---

## Phase 3: Wallet Management

### Task 3.1: Wallet Service

**Files:**
- Create: `packages/crystals/src/wallet/wallet.ts`
- Create: `packages/crystals/__tests__/wallet/wallet.test.ts`

**Step 1: Write the failing test**

```typescript
// __tests__/wallet/wallet.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { CrystalWallet, InMemoryWalletStorage } from '../../src/wallet/wallet'

describe('CrystalWallet', () => {
  let wallet: CrystalWallet
  let storage: InMemoryWalletStorage

  beforeEach(() => {
    storage = new InMemoryWalletStorage()
    wallet = new CrystalWallet(storage)
  })

  it('should create wallet for user', async () => {
    const w = await wallet.createWallet('user-1')
    expect(w.userId).toBe('user-1')
    expect(w.sparkleBalance).toBe(0n)
    expect(w.crystalBalance).toBe(0n)
    expect(w.prismBalance).toBe(0n)
    expect(w.orbBalance).toBe(0n)
    expect(w.starBalance).toBe(0n)
  })

  it('should get wallet balance', async () => {
    await wallet.createWallet('user-1')
    const balance = await wallet.getBalance('user-1')
    expect(balance.sparkle).toBe(0n)
  })

  it('should credit crystals to wallet', async () => {
    await wallet.createWallet('user-1')
    await wallet.credit('user-1', 'sparkle', 100n)
    const balance = await wallet.getBalance('user-1')
    expect(balance.sparkle).toBe(100n)
  })

  it('should debit crystals from wallet', async () => {
    await wallet.createWallet('user-1')
    await wallet.credit('user-1', 'sparkle', 100n)
    await wallet.debit('user-1', 'sparkle', 50n)
    const balance = await wallet.getBalance('user-1')
    expect(balance.sparkle).toBe(50n)
  })

  it('should fail to debit more than balance', async () => {
    await wallet.createWallet('user-1')
    await wallet.credit('user-1', 'sparkle', 100n)
    await expect(wallet.debit('user-1', 'sparkle', 150n)).rejects.toThrow('Insufficient balance')
  })

  it('should track total earned and spent', async () => {
    await wallet.createWallet('user-1')
    await wallet.credit('user-1', 'sparkle', 100n)
    await wallet.credit('user-1', 'crystal', 50n)
    await wallet.debit('user-1', 'sparkle', 25n)
    const w = await wallet.getWallet('user-1')
    expect(w?.totalEarned).toBe(150n) // 100 sparkle + 50 crystal (in base units)
    expect(w?.totalSpent).toBe(25n)
  })

  it('should check if user has sufficient balance', async () => {
    await wallet.createWallet('user-1')
    await wallet.credit('user-1', 'sparkle', 100n)
    expect(await wallet.hasBalance('user-1', 'sparkle', 50n)).toBe(true)
    expect(await wallet.hasBalance('user-1', 'sparkle', 150n)).toBe(false)
  })
})
```

**Step 2: Run test to verify it fails**

Run: `cd packages/crystals && pnpm test:run`
Expected: FAIL - module not found

**Step 3: Write the implementation**

```bash
mkdir -p packages/crystals/src/wallet
mkdir -p packages/crystals/__tests__/wallet
```

```typescript
// src/wallet/wallet.ts
import { CrystalTypeName, totalBalanceInBaseUnits } from '../types'

// Wallet data structure
export interface CrystalWalletData {
  userId: string
  sparkleBalance: bigint
  crystalBalance: bigint
  prismBalance: bigint
  orbBalance: bigint
  starBalance: bigint
  totalEarned: bigint
  totalSpent: bigint
  totalSent: bigint
  totalReceived: bigint
  createdAt: Date
  updatedAt: Date
}

// Storage interface
export interface WalletStorage {
  getWallet(userId: string): Promise<CrystalWalletData | null>
  saveWallet(wallet: CrystalWalletData): Promise<void>
}

// In-memory implementation
export class InMemoryWalletStorage implements WalletStorage {
  private wallets: Map<string, CrystalWalletData> = new Map()

  async getWallet(userId: string): Promise<CrystalWalletData | null> {
    return this.wallets.get(userId) ?? null
  }

  async saveWallet(wallet: CrystalWalletData): Promise<void> {
    this.wallets.set(wallet.userId, { ...wallet })
  }
}

// Wallet service
export class CrystalWallet {
  private storage: WalletStorage

  constructor(storage: WalletStorage) {
    this.storage = storage
  }

  async createWallet(userId: string): Promise<CrystalWalletData> {
    const existing = await this.storage.getWallet(userId)
    if (existing) {
      return existing
    }

    const wallet: CrystalWalletData = {
      userId,
      sparkleBalance: 0n,
      crystalBalance: 0n,
      prismBalance: 0n,
      orbBalance: 0n,
      starBalance: 0n,
      totalEarned: 0n,
      totalSpent: 0n,
      totalSent: 0n,
      totalReceived: 0n,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    await this.storage.saveWallet(wallet)
    return wallet
  }

  async getWallet(userId: string): Promise<CrystalWalletData | null> {
    return this.storage.getWallet(userId)
  }

  async getBalance(userId: string): Promise<{
    sparkle: bigint
    crystal: bigint
    prism: bigint
    orb: bigint
    star: bigint
  }> {
    const wallet = await this.storage.getWallet(userId)
    if (!wallet) {
      return {
        sparkle: 0n,
        crystal: 0n,
        prism: 0n,
        orb: 0n,
        star: 0n,
      }
    }
    return {
      sparkle: wallet.sparkleBalance,
      crystal: wallet.crystalBalance,
      prism: wallet.prismBalance,
      orb: wallet.orbBalance,
      star: wallet.starBalance,
    }
  }

  async credit(userId: string, type: CrystalTypeName, amount: bigint): Promise<void> {
    let wallet = await this.storage.getWallet(userId)
    if (!wallet) {
      wallet = await this.createWallet(userId)
    }

    // Update balance
    switch (type) {
      case 'sparkle':
        wallet.sparkleBalance += amount
        break
      case 'crystal':
        wallet.crystalBalance += amount
        break
      case 'prism':
        wallet.prismBalance += amount
        break
      case 'orb':
        wallet.orbBalance += amount
        break
      case 'star':
        wallet.starBalance += amount
        break
    }

    // Track total earned (in base units)
    const baseAmount = this.toBaseUnits(type, amount)
    wallet.totalEarned += baseAmount
    wallet.updatedAt = new Date()

    await this.storage.saveWallet(wallet)
  }

  async debit(userId: string, type: CrystalTypeName, amount: bigint): Promise<void> {
    const wallet = await this.storage.getWallet(userId)
    if (!wallet) {
      throw new Error('Wallet not found')
    }

    // Check balance and update
    switch (type) {
      case 'sparkle':
        if (wallet.sparkleBalance < amount) throw new Error('Insufficient balance')
        wallet.sparkleBalance -= amount
        break
      case 'crystal':
        if (wallet.crystalBalance < amount) throw new Error('Insufficient balance')
        wallet.crystalBalance -= amount
        break
      case 'prism':
        if (wallet.prismBalance < amount) throw new Error('Insufficient balance')
        wallet.prismBalance -= amount
        break
      case 'orb':
        if (wallet.orbBalance < amount) throw new Error('Insufficient balance')
        wallet.orbBalance -= amount
        break
      case 'star':
        if (wallet.starBalance < amount) throw new Error('Insufficient balance')
        wallet.starBalance -= amount
        break
    }

    // Track total spent (in base units)
    const baseAmount = this.toBaseUnits(type, amount)
    wallet.totalSpent += baseAmount
    wallet.updatedAt = new Date()

    await this.storage.saveWallet(wallet)
  }

  async hasBalance(userId: string, type: CrystalTypeName, amount: bigint): Promise<boolean> {
    const wallet = await this.storage.getWallet(userId)
    if (!wallet) return false

    switch (type) {
      case 'sparkle':
        return wallet.sparkleBalance >= amount
      case 'crystal':
        return wallet.crystalBalance >= amount
      case 'prism':
        return wallet.prismBalance >= amount
      case 'orb':
        return wallet.orbBalance >= amount
      case 'star':
        return wallet.starBalance >= amount
      default:
        return false
    }
  }

  private toBaseUnits(type: CrystalTypeName, amount: bigint): bigint {
    const multipliers: Record<CrystalTypeName, bigint> = {
      sparkle: 1n,
      crystal: 1000n,
      prism: 10000n,
      orb: 100000n,
      star: 1000000n,
    }
    return amount * multipliers[type]
  }
}
```

**Step 4: Run test to verify it passes**

Run: `cd packages/crystals && pnpm test:run`
Expected: PASS - all tests pass

**Step 5: Commit**

```bash
git add packages/crystals/src/wallet/ packages/crystals/__tests__/wallet/
git commit -m "feat(crystals): add wallet service with balance management"
```

---

## Phase 4: Database Integration

### Task 4.1: Database Schema

**Files:**
- Modify: `packages/api/src/utils/database.ts` (add crystal tables)

**Step 1: Add crystal tables to database.ts**

Find the end of the `initDatabase` function and add before the final `console.log`:

```typescript
// Crystal wallet balances
await client.query(`
  CREATE TABLE IF NOT EXISTS crystal_wallets (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    sparkle_balance BIGINT DEFAULT 0,
    crystal_balance BIGINT DEFAULT 0,
    prism_balance BIGINT DEFAULT 0,
    orb_balance BIGINT DEFAULT 0,
    star_balance BIGINT DEFAULT 0,
    total_earned BIGINT DEFAULT 0,
    total_spent BIGINT DEFAULT 0,
    total_sent BIGINT DEFAULT 0,
    total_received BIGINT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
  )
`);

// Crystal ledger blocks
await client.query(`
  CREATE TABLE IF NOT EXISTS crystal_blocks (
    block_number BIGSERIAL PRIMARY KEY,
    previous_hash VARCHAR(64) NOT NULL,
    merkle_root VARCHAR(64) NOT NULL,
    block_hash VARCHAR(64) NOT NULL UNIQUE,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'
  )
`);

// Crystal transactions
await client.query(`
  CREATE TABLE IF NOT EXISTS crystal_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    block_number BIGINT REFERENCES crystal_blocks(block_number),
    tx_type VARCHAR(20) NOT NULL,
    from_user_id UUID REFERENCES users(id),
    to_user_id UUID REFERENCES users(id) NOT NULL,
    crystal_type VARCHAR(20) NOT NULL,
    amount BIGINT NOT NULL,
    reference_type VARCHAR(50),
    reference_id VARCHAR(255),
    note TEXT,
    is_public BOOLEAN DEFAULT true,
    signature TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
  )
`);

// Crystal streaks
await client.query(`
  CREATE TABLE IF NOT EXISTS crystal_streaks (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    current_streak INTEGER DEFAULT 0,
    longest_streak INTEGER DEFAULT 0,
    last_checkin_at TIMESTAMP WITH TIME ZONE,
    streak_freeze_available BOOLEAN DEFAULT true,
    total_checkins INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
  )
`);

// Crystal rules (admin configurable)
await client.query(`
  CREATE TABLE IF NOT EXISTS crystal_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type VARCHAR(100) NOT NULL,
    crystal_type VARCHAR(20) NOT NULL,
    amount INTEGER NOT NULL,
    multiplier DECIMAL(3,2) DEFAULT 1.0,
    is_active BOOLEAN DEFAULT true,
    campaign_name VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
  )
`);

// Create indexes
await client.query(`CREATE INDEX IF NOT EXISTS idx_crystal_transactions_block ON crystal_transactions(block_number)`);
await client.query(`CREATE INDEX IF NOT EXISTS idx_crystal_transactions_to ON crystal_transactions(to_user_id)`);
await client.query(`CREATE INDEX IF NOT EXISTS idx_crystal_transactions_from ON crystal_transactions(from_user_id)`);
await client.query(`CREATE INDEX IF NOT EXISTS idx_crystal_blocks_hash ON crystal_blocks(block_hash)`);
await client.query(`CREATE INDEX IF NOT EXISTS idx_crystal_rules_event ON crystal_rules(event_type)`);
```

**Step 2: Commit**

```bash
git add packages/api/src/utils/database.ts
git commit -m "feat(crystals): add database schema for crystal protocol"
```

---

## Summary & Execution Options

**Plan complete and saved to `docs/plans/2026-02-20-crystal-protocol-implementation.md`.**

**Tasks Completed in Plan:**
- Phase 1: Package Foundation (5 tasks)
- Phase 2: Core Ledger (2 tasks)
- Phase 3: Wallet Management (1 task)
- Phase 4: Database Integration (1 task)

**Remaining Phases (documented in design):**
- Phase 5: Daily Check-in & Streaks
- Phase 6: Earning Rules Engine
- Phase 7: P2P Transfers
- Phase 8: API Routes
- Phase 9: Governance
- Phase 10: Frontend Integration

**Two execution options:**

**1. Subagent-Driven (this session)** - I dispatch fresh subagent per task, review between tasks, fast iteration

**2. Parallel Session (separate)** - Open new session with executing-plans, batch execution with checkpoints

**Which approach?**
