import { FastifyInstance } from 'fastify'

// TODO: Add admin authentication middleware
// const requireAdmin = createAdminAuthMiddleware()

interface CrystalRule {
  id: string
  eventType: string
  crystalType: string
  amount: number
  multiplier: number
  isActive: boolean
  campaignName?: string
  createdAt: string
  updatedAt: string
}

// In-memory rule storage (TODO: replace with database)
const rules = new Map<string, CrystalRule>()

export async function crystalAdminRoutes(fastify: FastifyInstance) {
  // List all rules
  fastify.get('/crystals/rules', {
    schema: {
      description: 'List all crystal earning rules (admin)',
      tags: ['crystals', 'admin'],
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              eventType: { type: 'string' },
              crystalType: { type: 'string' },
              amount: { type: 'number' },
              multiplier: { type: 'number' },
              isActive: { type: 'boolean' },
              campaignName: { type: 'string', nullable: true }
            }
          }
        }
      }
    }
  }, async (request, reply) => {
    // TODO: Verify admin permissions
    const allRules = Array.from(rules.values())
    return reply.send(allRules)
  })

  // Create new rule
  fastify.post('/crystals/rules', {
    schema: {
      description: 'Create a new crystal earning rule (admin)',
      tags: ['crystals', 'admin'],
      body: {
        type: 'object',
        required: ['eventType', 'crystalType', 'amount'],
        properties: {
          eventType: { type: 'string' },
          crystalType: { type: 'string', enum: ['sparkle', 'crystal', 'prism', 'orb', 'star'] },
          amount: { type: 'number' },
          multiplier: { type: 'number', default: 1 },
          isActive: { type: 'boolean', default: true },
          campaignName: { type: 'string' }
        }
      }
    }
  }, async (request, reply) => {
    const body = request.body as any

    const rule: CrystalRule = {
      id: `rule_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      eventType: body.eventType,
      crystalType: body.crystalType,
      amount: body.amount,
      multiplier: body.multiplier || 1,
      isActive: body.isActive !== false,
      campaignName: body.campaignName,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    rules.set(rule.id, rule)

    return reply.status(201).send(rule)
  })

  // Update rule
  fastify.put('/crystals/rules/:id', {
    schema: {
      description: 'Update a crystal earning rule (admin)',
      tags: ['crystals', 'admin'],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string' }
        },
        required: ['id']
      },
      body: {
        type: 'object',
        properties: {
          crystalType: { type: 'string', enum: ['sparkle', 'crystal', 'prism', 'orb', 'star'] },
          amount: { type: 'number' },
          multiplier: { type: 'number' },
          isActive: { type: 'boolean' },
          campaignName: { type: 'string' }
        }
      }
    }
  }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const body = request.body as any

    const rule = rules.get(id)
    if (!rule) {
      return reply.status(404).send({ error: 'Rule not found' })
    }

    const updated = {
      ...rule,
      ...(body.crystalType && { crystalType: body.crystalType }),
      ...(body.amount !== undefined && { amount: body.amount }),
      ...(body.multiplier !== undefined && { multiplier: body.multiplier }),
      ...(body.isActive !== undefined && { isActive: body.isActive }),
      ...(body.campaignName !== undefined && { campaignName: body.campaignName }),
      updatedAt: new Date().toISOString()
    }

    rules.set(id, updated)
    return reply.send(updated)
  })

  // Delete rule
  fastify.delete('/crystals/rules/:id', {
    schema: {
      description: 'Delete a crystal earning rule (admin)',
      tags: ['crystals', 'admin'],
      params: {
        type: 'object',
        properties: { id: { type: 'string' } },
        required: ['id']
      }
    }
  }, async (request, reply) => {
    const { id } = request.params as { id: string }

    if (!rules.delete(id)) {
      return reply.status(404).send({ error: 'Rule not found' })
    }

    return reply.status(204).send()
  })

  // Toggle rule active status
  fastify.post('/crystals/rules/:id/toggle', {
    schema: {
      description: 'Toggle rule active status (admin)',
      tags: ['crystals', 'admin'],
      params: {
        type: 'object',
        properties: { id: { type: 'string' } },
        required: ['id']
      }
    }
  }, async (request, reply) => {
    const { id } = request.params as { id: string }

    const rule = rules.get(id)
    if (!rule) {
      return reply.status(404).send({ error: 'Rule not found' })
    }

    const updated = {
      ...rule,
      isActive: !rule.isActive,
      updatedAt: new Date().toISOString()
    }

    rules.set(id, updated)
    return reply.send(updated)
  })
}
