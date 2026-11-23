import { FastifyInstance } from 'fastify'
import { CrystalWallet, InMemoryWalletStorage } from '@idiomark/crystals/wallet'
import { CrystalLedger, InMemoryLedgerStorage } from '@idiomark/crystals/ledger'
import { CheckinService, DailyCheckin, InMemoryStreakStorage } from '@idiomark/crystals/streaks'
import { CrystalRulesEngine, InMemoryRuleStorage } from '@idiomark/crystals/rules'
import { emitCrystalEvent } from '@idiomark/crystals'

// In-memory stores (TODO: replace with real database storage)
const walletStorage = new InMemoryWalletStorage()
const ledgerStorage = new InMemoryLedgerStorage()
const wallet = new CrystalWallet(walletStorage)
const ledger = new CrystalLedger(ledgerStorage)

// Create global crystal rules engine
const ruleStorage = new InMemoryRuleStorage()
const crystalEngine = new CrystalRulesEngine(ruleStorage, wallet, ledger)

// Initialize
crystalEngine.initialize()

// Add default earning rules
async function initializeDefaultRules() {
  const existing = await ruleStorage.getAllRules()
  if (existing.length > 0) return // Already initialized

  // Signup reward
  await ruleStorage.createRule({
    eventType: 'user.signup',
    crystalType: 'sparkle',
    amount: 100,
    multiplier: 1.0,
    isActive: true
  })

  // Forum post reward
  await ruleStorage.createRule({
    eventType: 'forum.post_created',
    crystalType: 'sparkle',
    amount: 25,
    multiplier: 1.0,
    isActive: true
  })

  // Daily check-in reward (handled by checkin service, but add here for event tracking)
  await ruleStorage.createRule({
    eventType: 'user.daily_checkin',
    crystalType: 'sparkle',
    amount: 10,
    multiplier: 1.0,
    isActive: true
  })

  // PCP creation reward
  await ruleStorage.createRule({
    eventType: 'pcp.created',
    crystalType: 'crystal',
    amount: 50,
    multiplier: 1.0,
    isActive: true
  })

  // Activity contribution reward
  await ruleStorage.createRule({
    eventType: 'activity.contribution',
    crystalType: 'sparkle',
    amount: 15,
    multiplier: 1.0,
    isActive: true
  })

  // Activity achievement reward
  await ruleStorage.createRule({
    eventType: 'activity.achievement',
    crystalType: 'crystal',
    amount: 10,
    multiplier: 1.0,
    isActive: true
  })

  // Activity milestone reward
  await ruleStorage.createRule({
    eventType: 'activity.milestone',
    crystalType: 'prism',
    amount: 1,
    multiplier: 1.0,
    isActive: true
  })

  // Cloud adapter connected reward
  await ruleStorage.createRule({
    eventType: 'cloud.adapter_connected',
    crystalType: 'sparkle',
    amount: 25,
    multiplier: 1.0,
    isActive: true
  })
}

// Initialize default rules
initializeDefaultRules().catch(console.error)

// Export for use in other routes
export { crystalEngine, ruleStorage, wallet, ledger }

// Create daily checkin instance
const streakStorage = new InMemoryStreakStorage()
const dailyCheckin = new DailyCheckin(streakStorage, wallet)

const checkinService = new CheckinService(dailyCheckin, wallet, ledger)

// Initialize ledger on startup
checkinService.initializeLedger()

export async function crystalRoutes(fastify: FastifyInstance) {
  // Perform daily check-in
  fastify.post('/crystals/checkin', {
    schema: {
      description: 'Perform daily check-in to earn crystals',
      tags: ['crystals'],
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            currentStreak: { type: 'number' },
            longestStreak: { type: 'number' },
            crystalType: { type: 'string' },
            amount: { type: 'string' },
            isMilestone: { type: 'boolean' },
          }
        }
      }
    }
  }, async (request, reply) => {
    const userId = (request as any).userId // From JWT auth

    try {
      const result = await checkinService.performCheckin(userId)

      // Emit crystal event for daily check-in
      // This will be automatically processed by the rules engine
      emitCrystalEvent('user.daily_checkin', userId, {
        timestamp: new Date(),
        streak: result.currentStreak,
        isMilestone: result.isMilestone
      })

      return reply.send(result)
    } catch (error) {
      return reply.status(500).send({
        error: 'Check-in failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      })
    }
  })

  // Get crystal balance
  fastify.get('/crystals/balance', {
    schema: {
      description: 'Get user crystal balance',
      tags: ['crystals'],
      response: {
        200: {
          type: 'object',
          properties: {
            sparkle: { type: 'string' },
            crystal: { type: 'string' },
            prism: { type: 'string' },
            orb: { type: 'string' },
            star: { type: 'string' },
          }
        }
      }
    }
  }, async (request, reply) => {
    const userId = (request as any).userId

    try {
      const balance = await checkinService.getWalletBalance(userId)
      return reply.send({
        sparkle: balance.sparkle.toString(),
        crystal: balance.crystal.toString(),
        prism: balance.prism.toString(),
        orb: balance.orb.toString(),
        star: balance.star.toString(),
      })
    } catch (error) {
      return reply.status(500).send({
        error: 'Failed to get balance',
        message: error instanceof Error ? error.message : 'Unknown error'
      })
    }
  })

  // Get streak info
  fastify.get('/crystals/streak', {
    schema: {
      description: 'Get user streak information',
      tags: ['crystals'],
      response: {
        200: {
          type: 'object',
          properties: {
            currentStreak: { type: 'number' },
            longestStreak: { type: 'number' },
            totalCheckins: { type: 'number' },
            lastCheckinAt: { type: 'string' },
            streakFreezeAvailable: { type: 'boolean' },
          }
        }
      }
    }
  }, async (request, reply) => {
    const userId = (request as any).userId

    try {
      const streak = await checkinService.getStreak(userId)
      if (!streak) {
        return reply.send({
          currentStreak: 0,
          longestStreak: 0,
          totalCheckins: 0,
          lastCheckinAt: null,
          streakFreezeAvailable: true,
        })
      }
      return reply.send({
        currentStreak: streak.currentStreak,
        longestStreak: streak.longestStreak,
        totalCheckins: streak.totalCheckins,
        lastCheckinAt: streak.lastCheckinAt?.toISOString(),
        streakFreezeAvailable: streak.streakFreezeAvailable,
      })
    } catch (error) {
      return reply.status(500).send({
        error: 'Failed to get streak',
        message: error instanceof Error ? error.message : 'Unknown error'
      })
    }
  })

  // Use streak freeze
  fastify.post('/crystals/freeze', {
    schema: {
      description: 'Use streak freeze to protect current streak',
      tags: ['crystals'],
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            streakPreserved: { type: 'number' },
            streakFreezeAvailable: { type: 'boolean' },
            error: { type: 'string' },
          }
        }
      }
    }
  }, async (request, reply) => {
    const userId = (request as any).userId

    try {
      const result = await dailyCheckin.useStreakFreeze(userId)
      return reply.send(result)
    } catch (error) {
      return reply.status(500).send({
        error: 'Failed to use freeze',
        message: error instanceof Error ? error.message : 'Unknown error'
      })
    }
  })
}
