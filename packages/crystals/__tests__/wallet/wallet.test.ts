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
