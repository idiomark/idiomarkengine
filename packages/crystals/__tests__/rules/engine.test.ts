import { describe, it, expect, beforeEach } from 'vitest'
import { CrystalRulesEngine, RuleStorage, InMemoryRuleStorage } from '../../src/rules/engine'
import { CrystalWallet, InMemoryWalletStorage } from '../../src/wallet/wallet'
import { CrystalLedger, InMemoryLedgerStorage } from '../../src/ledger/ledger'

describe('CrystalRulesEngine', () => {
  let engine: CrystalRulesEngine
  let ruleStorage: RuleStorage
  let walletStorage: InMemoryWalletStorage
  let ledgerStorage: InMemoryLedgerStorage

  beforeEach(async () => {
    ruleStorage = new InMemoryRuleStorage()
    walletStorage = new InMemoryWalletStorage()
    ledgerStorage = new InMemoryLedgerStorage()

    const wallet = new CrystalWallet(walletStorage)
    const ledger = new CrystalLedger(ledgerStorage)

    engine = new CrystalRulesEngine(ruleStorage, wallet, ledger)
    engine.initialize()

    // Initialize ledger
    await ledger.initialize()
  })

  it('should emit event and award crystals', async () => {
    // Add a rule for signup
    await ruleStorage.createRule({
      eventType: 'user.signup',
      crystalType: 'sparkle',
      amount: 100,
      multiplier: 1.0,
      isActive: true
    })

    const result = await engine.emit('user.signup', 'user-123', {})

    expect(result.success).toBe(true)
    expect(result.amountAwarded).toBe(100n)
    expect(result.crystalType).toBe('sparkle')
  })

  it('should apply campaign multiplier', async () => {
    await ruleStorage.createRule({
      eventType: 'forum.post',
      crystalType: 'crystal',
      amount: 25,
      multiplier: 2.0, // 2x campaign
      isActive: true,
      campaignName: 'double-points-weekend'
    })

    const result = await engine.emit('forum.post', 'user-456', {})

    expect(result.amountAwarded).toBe(50n) // 25 * 2
  })

  it('should not award if rule is inactive', async () => {
    await ruleStorage.createRule({
      eventType: 'test.event',
      crystalType: 'sparkle',
      amount: 50,
      multiplier: 1.0,
      isActive: false
    })

    const result = await engine.emit('test.event', 'user-789', {})

    expect(result.success).toBe(false)
    expect(result.reason).toBe('No active rule for event')
  })

  it('should handle multiple rules for same event', async () => {
    await ruleStorage.createRule({
      eventType: 'multi.rule',
      crystalType: 'sparkle',
      amount: 10,
      multiplier: 1.0,
      isActive: true
    })
    await ruleStorage.createRule({
      eventType: 'multi.rule',
      crystalType: 'crystal',
      amount: 5,
      multiplier: 1.0,
      isActive: true
    })

    const result = await engine.emit('multi.rule', 'user-abc', {})

    expect(result.success).toBe(true)
    // Should get total of both: 10 sparkle + 5 crystal = 5010 base units
    expect(result.totalBaseUnits).toBe(5010n)
  })

  it('should credit wallet and create transaction', async () => {
    await ruleStorage.createRule({
      eventType: 'bounty.completed',
      crystalType: 'prism',
      amount: 10,
      multiplier: 1.0,
      isActive: true
    })

    const result = await engine.emit('bounty.completed', 'user-bounty', {})

    expect(result.success).toBe(true)
    expect(result.rulesApplied).toBe(1)

    // Check wallet was credited
    const balance = await engine.getWalletBalance('user-bounty')
    expect(balance.prism).toBe(10n)

    // Check transaction was created
    const transactions = await engine.getUserTransactions('user-bounty')
    expect(transactions.length).toBe(1)
    expect(transactions[0].type).toBe('MINT')
    expect(transactions[0].referenceId).toBe('bounty.completed')
  })

  it('should return all rules', async () => {
    await ruleStorage.createRule({
      eventType: 'event.1',
      crystalType: 'sparkle',
      amount: 10,
      isActive: true
    })
    await ruleStorage.createRule({
      eventType: 'event.2',
      crystalType: 'crystal',
      amount: 20,
      isActive: false
    })

    const rules = await engine.getRules()

    expect(rules.length).toBe(2)
    expect(rules[0].eventType).toBe('event.1')
    expect(rules[1].eventType).toBe('event.2')
  })

  it('should handle orb type correctly', async () => {
    await ruleStorage.createRule({
      eventType: 'achievement',
      crystalType: 'orb',
      amount: 5,
      multiplier: 1.0,
      isActive: true
    })

    const result = await engine.emit('achievement', 'user-orb', {})

    expect(result.success).toBe(true)
    expect(result.crystalType).toBe('orb')

    const balance = await engine.getWalletBalance('user-orb')
    expect(balance.orb).toBe(5n)
  })

  it('should handle star type correctly', async () => {
    await ruleStorage.createRule({
      eventType: 'milestone',
      crystalType: 'star',
      amount: 1,
      multiplier: 3.0,
      isActive: true,
      campaignName: 'triple-stars'
    })

    const result = await engine.emit('milestone', 'user-star', {})

    expect(result.success).toBe(true)
    expect(result.amountAwarded).toBe(3n) // 1 * 3 multiplier

    const balance = await engine.getWalletBalance('user-star')
    expect(balance.star).toBe(3n) // 1 star * 3 multiplier = 3 stars
  })
})
