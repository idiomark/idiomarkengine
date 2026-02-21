import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { CrystalRulesEngine, InMemoryRuleStorage } from '../../src/rules/engine'
import { CrystalWallet, InMemoryWalletStorage } from '../../src/wallet/wallet'
import { CrystalLedger, InMemoryLedgerStorage } from '../../src/ledger/ledger'
import { emitCrystalEvent, clearAllListeners } from '../../src/events/emitter'

describe('Crystal Rules Engine Integration', () => {
  let engine: CrystalRulesEngine
  let ruleStorage: InMemoryRuleStorage
  let walletStorage: InMemoryWalletStorage
  let ledgerStorage: InMemoryLedgerStorage

  beforeAll(async () => {
    // Clear all event listeners before starting tests
    clearAllListeners()

    ruleStorage = new InMemoryRuleStorage()
    walletStorage = new InMemoryWalletStorage()
    ledgerStorage = new InMemoryLedgerStorage()

    const wallet = new CrystalWallet(walletStorage)
    const ledger = new CrystalLedger(ledgerStorage)

    engine = new CrystalRulesEngine(ruleStorage, wallet, ledger)
    engine.initialize()

    // Initialize ledger
    await ledger.initialize()

    // Create a rule for signup
    await ruleStorage.createRule({
      eventType: 'user.signup',
      crystalType: 'sparkle',
      amount: 100,
      multiplier: 1.0,
      isActive: true
    })
  })

  afterAll(() => {
    if (engine) {
      engine.shutdown()
    }
  })

  it('should automatically award crystals when event is emitted', async () => {
    // Emit signup event
    emitCrystalEvent('user.signup', 'user-integration-1', {
      email: 'test@example.com',
      timestamp: new Date()
    })

    // Wait for event to be processed
    await new Promise(resolve => setTimeout(resolve, 250))

    // Check wallet balance
    const balance = await engine.getWalletBalance('user-integration-1')

    expect(balance.sparkle).toBe(100n)
  })

  it('should handle events for multiple users', async () => {
    // Emit signup events for multiple users
    emitCrystalEvent('user.signup', 'user-multi-2')
    emitCrystalEvent('user.signup', 'user-multi-3')
    emitCrystalEvent('user.signup', 'user-multi-4')

    // Wait for events to be processed
    await new Promise(resolve => setTimeout(resolve, 250))

    // Check wallet balances
    const balance1 = await engine.getWalletBalance('user-multi-2')
    const balance2 = await engine.getWalletBalance('user-multi-3')
    const balance3 = await engine.getWalletBalance('user-multi-4')

    expect(balance1.sparkle).toBe(100n)
    expect(balance2.sparkle).toBe(100n)
    expect(balance3.sparkle).toBe(100n)
  })

  it('should create ledger entries for awarded crystals', async () => {
    emitCrystalEvent('user.signup', 'user-ledger-5')

    // Wait for event to be processed
    await new Promise(resolve => setTimeout(resolve, 250))

    // Get user transactions
    const transactions = await engine.getUserTransactions('user-ledger-5')

    expect(transactions.length).toBe(1)
    expect(transactions[0].type).toBe('MINT')
    expect(transactions[0].referenceId).toBe('user.signup')
    expect(transactions[0].amount).toBe(100n)
  })

  it('should handle metadata in events', async () => {
    const metadata = {
      email: 'test@example.com',
      signupMethod: 'github',
      referralCode: 'REF123'
    }

    emitCrystalEvent('user.signup', 'user-metadata-6', metadata)

    // Wait for event to be processed
    await new Promise(resolve => setTimeout(resolve, 250))

    // Check wallet balance was credited
    const balance = await engine.getWalletBalance('user-metadata-6')
    expect(balance.sparkle).toBe(100n)

    // Check transactions exist
    const transactions = await engine.getUserTransactions('user-metadata-6')
    expect(transactions.length).toBe(1)
  })

  it('should ignore events without active rules', async () => {
    // Emit an event type that has no rule
    emitCrystalEvent('forum.post_created', 'user-no-rule-7')

    // Wait for event to be processed
    await new Promise(resolve => setTimeout(resolve, 250))

    // Check wallet balance - should be 0 since no rule exists
    const balance = await engine.getWalletBalance('user-no-rule-7')
    expect(balance.sparkle).toBe(0n)
  })

  it('should handle campaign multipliers', async () => {
    // Create rule with campaign multiplier
    await ruleStorage.createRule({
      eventType: 'special.event',
      crystalType: 'crystal',
      amount: 10,
      multiplier: 2.5, // 2.5x campaign
      isActive: true,
      campaignName: 'bonus-weekend'
    })

    emitCrystalEvent('special.event', 'user-campaign-8')

    // Wait for event to be processed
    await new Promise(resolve => setTimeout(resolve, 250))

    // Check wallet balance - should be 25 crystals (10 * 2.5)
    const balance = await engine.getWalletBalance('user-campaign-8')
    expect(balance.crystal).toBe(25n)
  })

  it('should handle different crystal types', async () => {
    // Create rules for different crystal types
    await ruleStorage.createRule({
      eventType: 'bounty.completed',
      crystalType: 'prism',
      amount: 5,
      isActive: true
    })

    await ruleStorage.createRule({
      eventType: 'milestone.achieved',
      crystalType: 'star',
      amount: 1,
      isActive: true
    })

    emitCrystalEvent('bounty.completed', 'user-types-9')
    // Wait a bit between events
    await new Promise(resolve => setTimeout(resolve, 50))
    emitCrystalEvent('milestone.achieved', 'user-types-9')

    // Wait for events to be processed
    await new Promise(resolve => setTimeout(resolve, 500))

    const balance = await engine.getWalletBalance('user-types-9')

    expect(balance.prism).toBe(5n)
    expect(balance.star).toBe(1n)
  })

  it('should handle inactive rules', async () => {
    // Create an inactive rule
    await ruleStorage.createRule({
      eventType: 'test.event',
      crystalType: 'sparkle',
      amount: 50,
      isActive: false
    })

    emitCrystalEvent('test.event', 'user-inactive-10')

    // Wait for event to be processed
    await new Promise(resolve => setTimeout(resolve, 250))

    // Check wallet balance - should be 0 since rule is inactive
    const balance = await engine.getWalletBalance('user-inactive-10')
    expect(balance.sparkle).toBe(0n)
  })
})
