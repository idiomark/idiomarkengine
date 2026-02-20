import { CrystalTypeName } from '../types'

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

    // Track total earned
    wallet.totalEarned += amount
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

    // Track total spent
    wallet.totalSpent += amount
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

}
