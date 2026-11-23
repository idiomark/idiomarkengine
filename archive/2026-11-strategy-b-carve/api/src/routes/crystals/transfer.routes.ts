/**
 * Crystal Transfer Routes
 * P2P crystal transfers between users
 */

import { FastifyInstance } from 'fastify'
import { CrystalTransfer } from '@idiomark/crystals/transfer'
import { crystalEngine, ruleStorage, wallet, ledger } from './checkin.routes'

// Create transfer service
const transferService = new CrystalTransfer(wallet, ledger)

// Initialize ledger
transferService['ledger'].initialize().catch(console.error)

export async function transferRoutes(fastify: FastifyInstance) {
  // Transfer crystals to another user
  fastify.post('/crystals/transfer', {
    schema: {
      description: 'Transfer crystals to another user',
      tags: ['crystals', 'transfer'],
      body: {
        type: 'object',
        required: ['toUserId', 'crystalType', 'amount', 'type'],
        properties: {
          toUserId: { type: 'string', description: 'Recipient user ID' },
          crystalType: {
            type: 'string',
            enum: ['sparkle', 'crystal', 'prism', 'orb', 'star'],
            description: 'Type of crystal to transfer'
          },
          amount: { type: 'string', description: 'Amount to transfer (as string to handle bigint)' },
          type: {
            type: 'string',
            enum: ['gift', 'tip', 'payment', 'trade', 'challenge'],
            description: 'Transfer type'
          },
          note: { type: 'string', maxLength: 280, description: 'Optional note' },
          isPublic: { type: 'boolean', default: true, description: 'Whether transaction is public' },
        }
      },
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            transactionId: { type: 'string' },
            blockNumber: { type: 'number' },
            error: { type: 'string' },
          }
        }
      }
    }
  }, async (request, reply) => {
    const fromUserId = (request as any).userId // From JWT auth
    const { toUserId, crystalType, amount, type, note, isPublic = true } = request.body as {
      toUserId: string
      crystalType: 'sparkle' | 'crystal' | 'prism' | 'orb' | 'star'
      amount: string
      type: 'gift' | 'tip' | 'payment' | 'trade' | 'challenge'
      note?: string
      isPublic?: boolean
    }

    try {
      const result = await transferService.transfer({
        fromUserId,
        toUserId,
        crystalType,
        amount: BigInt(amount),
        type,
        note,
        isPublic,
      })

      if (result.success) {
        return reply.send(result)
      } else {
        return reply.status(400).send(result)
      }
    } catch (error) {
      return reply.status(500).send({
        success: false,
        error: error instanceof Error ? error.message : 'Transfer failed',
      })
    }
  })

  // Get transfer history for user
  fastify.get('/crystals/transfers', {
    schema: {
      description: 'Get transfer history for current user',
      tags: ['crystals', 'transfer'],
      querystring: {
        type: 'object',
        properties: {
          limit: { type: 'number', default: 50, minimum: 1, maximum: 100 },
          offset: { type: 'number', default: 0, minimum: 0 },
          type: {
            type: 'string',
            enum: ['sent', 'received', 'all'],
            default: 'all'
          },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            transfers: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  type: { type: 'string' },
                  from: { type: 'string' },
                  to: { type: 'string' },
                  amount: { type: 'string' },
                  crystalType: { type: 'string' },
                  referenceType: { type: 'string' },
                  note: { type: 'string' },
                  isPublic: { type: 'boolean' },
                  timestamp: { type: 'string' },
                  blockNumber: { type: 'number' },
                }
              }
            },
            total: { type: 'number' },
            limit: { type: 'number' },
            offset: { type: 'number' },
          }
        }
      }
    }
  }, async (request, reply) => {
    const userId = (request as any).userId
    const { limit = 50, offset = 0, type: filterType = 'all' } = request.query as {
      limit?: number
      offset?: number
      type?: 'sent' | 'received' | 'all'
    }

    try {
      // Get all transactions for user
      const allTransactions = await ledger.getTransactionsForUser(userId)

      // Filter for TRANSFER type only
      const transferTransactions = allTransactions.filter(tx => tx.type === 'TRANSFER')

      // Filter by sent/received
      let filtered = transferTransactions
      if (filterType === 'sent') {
        filtered = transferTransactions.filter(tx => tx.from === userId)
      } else if (filterType === 'received') {
        filtered = transferTransactions.filter(tx => tx.to === userId)
      }

      // Sort by timestamp (newest first)
      filtered.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())

      // Get block numbers for each transaction
      const transfersWithBlock = await Promise.all(
        filtered.map(async (tx) => {
          // Find the block containing this transaction
          // For now, we'll just return the transaction without block number
          // In production, you'd want to store blockNumber in the transaction index
          return {
            id: tx.id,
            type: tx.referenceType || 'transfer',
            from: tx.from,
            to: tx.to,
            amount: tx.amount.toString(),
            crystalType: tx.crystalType,
            note: tx.note,
            isPublic: tx.isPublic,
            timestamp: tx.timestamp.toISOString(),
            blockNumber: null, // TODO: Add block number lookup
          }
        })
      )

      // Apply pagination
      const total = transfersWithBlock.length
      const paginated = transfersWithBlock.slice(offset, offset + limit)

      return reply.send({
        transfers: paginated,
        total,
        limit,
        offset,
      })
    } catch (error) {
      return reply.status(500).send({
        error: 'Failed to get transfers',
        message: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  })

  // Get public transfer feed (visible to all)
  fastify.get('/crystals/transfers/public', {
    schema: {
      description: 'Get public transfer feed (recent public transfers)',
      tags: ['crystals', 'transfer'],
      querystring: {
        type: 'object',
        properties: {
          limit: { type: 'number', default: 20, minimum: 1, maximum: 100 },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            transfers: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  type: { type: 'string' },
                  amount: { type: 'string' },
                  crystalType: { type: 'string' },
                  note: { type: 'string' },
                  timestamp: { type: 'string' },
                }
              }
            },
          }
        }
      }
    }
  }, async (request, reply) => {
    const { limit = 20 } = request.query as { limit?: number }

    try {
      // In a real implementation, this would query from the database
      // For now, return empty since we're using in-memory storage
      return reply.send({
        transfers: [],
        note: 'Public feed not yet implemented with database storage',
      })
    } catch (error) {
      return reply.status(500).send({
        error: 'Failed to get public feed',
        message: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  })
}
