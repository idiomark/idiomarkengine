import { CrystalTypeName } from '../types'

export interface CrystalRule {
  id: string
  eventType: string
  crystalType: CrystalTypeName
  amount: number
  multiplier: number
  isActive: boolean
  campaignName?: string
  createdAt: Date
  updatedAt: Date
}

export interface CreateRuleInput {
  eventType: string
  crystalType: CrystalTypeName
  amount: number
  multiplier?: number
  isActive?: boolean
  campaignName?: string
}

export interface RuleStorage {
  getActiveRulesForEvent(eventType: string): Promise<CrystalRule[]>
  getAllRules(): Promise<CrystalRule[]>
  createRule(input: CreateRuleInput): Promise<CrystalRule>
  updateRule(id: string, updates: Partial<Omit<CrystalRule, 'id' | 'createdAt'>>): Promise<CrystalRule>
  deleteRule(id: string): Promise<void>
}

export class InMemoryRuleStorage implements RuleStorage {
  private rules: Map<string, CrystalRule> = new Map()

  async getActiveRulesForEvent(eventType: string): Promise<CrystalRule[]> {
    return Array.from(this.rules.values()).filter(
      r => r.eventType === eventType && r.isActive
    )
  }

  async getAllRules(): Promise<CrystalRule[]> {
    return Array.from(this.rules.values())
  }

  async createRule(input: CreateRuleInput): Promise<CrystalRule> {
    const rule: CrystalRule = {
      id: `rule_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      eventType: input.eventType,
      crystalType: input.crystalType,
      amount: input.amount,
      multiplier: input.multiplier ?? 1.0,
      isActive: input.isActive ?? true,
      campaignName: input.campaignName,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    this.rules.set(rule.id, rule)
    return rule
  }

  async updateRule(id: string, updates: Partial<Omit<CrystalRule, 'id' | 'createdAt'>>): Promise<CrystalRule> {
    const rule = this.rules.get(id)
    if (!rule) throw new Error('Rule not found')
    const updated = { ...rule, ...updates, updatedAt: new Date() }
    this.rules.set(id, updated)
    return updated
  }

  async deleteRule(id: string): Promise<void> {
    this.rules.delete(id)
  }
}
