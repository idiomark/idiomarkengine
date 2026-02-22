/**
 * Consent policy evaluation engine
 */

import type {
  ConsentPolicy,
  ConsentResult,
  RequestContext,
  CategoryRule,
  RequesterRule
} from './types.js'

/**
 * Evaluate consent for a request
 */
export function evaluateConsent(
  policy: ConsentPolicy,
  context: RequestContext
): ConsentResult {
  const { requester, purpose, emergency = false } = context

  // Emergency override
  if (emergency && purpose === 'emergency') {
    return {
      allowed: true,
      allowedPeps: ['pep_h', 'pep_p', 'pep_d', 'pep_g'],
      allowedFields: { '*': ['*'] },
      rateLimitRemaining: policy.requesters[requester]?.rateLimit ?? 1000
    }
  }

  // Check requester-specific rule first
  const requesterRule = policy.requesters[requester]
  if (requesterRule) {
    return evaluateRequesterRule(requesterRule, context, policy)
  }

  // Check category-specific rule
  const categoryRule = policy.categories[purpose]
  if (categoryRule) {
    return evaluateCategoryRule(categoryRule, context, policy)
  }

  // Fall back to default rule
  return evaluateDefaultRule(policy, context)
}

/**
 * Evaluate requester-specific rule
 */
function evaluateRequesterRule(
  rule: RequesterRule,
  context: RequestContext,
  policy: ConsentPolicy
): ConsentResult {
  if (rule.rule === 'deny') {
    return {
      allowed: false,
      allowedPeps: [],
      allowedFields: {},
      reason: `Requester ${context.requester} is explicitly denied`
    }
  }

  if (rule.rule === 'require_consent') {
    return {
      allowed: false,
      allowedPeps: [],
      allowedFields: {},
      reason: `Requester ${context.requester} requires explicit consent`
    }
  }

  // Allow
  return {
    allowed: true,
    allowedPeps: rule.allowedPeps ?? ['pep_p'],
    allowedFields: rule.allowedFields ?? { pep_p: ['voice', 'patterns'] },
    rateLimitRemaining: rule.rateLimit ?? 1000
  }
}

/**
 * Evaluate category-specific rule
 */
function evaluateCategoryRule(
  rule: CategoryRule,
  context: RequestContext,
  policy: ConsentPolicy
): ConsentResult {
  if (rule.rule === 'deny') {
    return {
      allowed: false,
      allowedPeps: [],
      allowedFields: {},
      reason: `Category ${context.purpose} is denied`
    }
  }

  if (rule.rule === 'require_consent') {
    return {
      allowed: false,
      allowedPeps: [],
      allowedFields: {},
      reason: `Category ${context.purpose} requires explicit consent`
    }
  }

  // Allow
  return {
    allowed: true,
    allowedPeps: rule.allowedPeps ?? ['pep_p'],
    allowedFields: rule.allowedFields ?? { pep_p: ['voice', 'patterns'] },
    rateLimitRemaining: rule.rateLimit ?? 1000
  }
}

/**
 * Evaluate default rule
 */
function evaluateDefaultRule(
  policy: ConsentPolicy,
  context: RequestContext
): ConsentResult {
  if (policy.defaultRule === 'deny') {
    return {
      allowed: false,
      allowedPeps: [],
      allowedFields: {},
      reason: 'Default policy is deny'
    }
  }

  // Default allow with basic fields
  return {
    allowed: true,
    allowedPeps: ['pep_p'],
    allowedFields: { pep_p: ['voice', 'patterns'] },
    rateLimitRemaining: 1000
  }
}

/**
 * Filter claims based on consent result
 */
export function filterClaims(
  claims: Record<string, unknown>,
  consent: ConsentResult
): Record<string, unknown> {
  if (!consent.allowed) {
    return {}
  }

  const filtered: Record<string, unknown> = {}

  for (const pep of consent.allowedPeps) {
    if (claims[pep]) {
      const allowedFields = consent.allowedFields[pep]
      if (allowedFields && allowedFields.includes('*')) {
        filtered[pep] = claims[pep]
      } else if (allowedFields) {
        filtered[pep] = pickFields(claims[pep] as Record<string, unknown>, allowedFields)
      }
    }
  }

  return filtered
}

/**
 * Pick specific fields from an object
 */
function pickFields(obj: Record<string, unknown>, fields: string[]): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (const field of fields) {
    if (obj[field] !== undefined) {
      result[field] = obj[field]
    }
  }
  return result
}

/**
 * Create a default consent policy for testing
 */
export function createDefaultPolicy(entityId: string): ConsentPolicy {
  return {
    entityId,
    version: 1,
    defaultRule: 'allow',
    categories: {
      creative_writing_ai: {
        rule: 'allow',
        allowedPeps: ['pep_p'],
        allowedFields: { pep_p: ['voice', 'patterns'] }
      },
      hr_and_hiring: {
        rule: 'deny'
      },
      advertising: {
        rule: 'deny'
      },
      personal_assistant: {
        rule: 'allow',
        allowedPeps: ['pep_p', 'pep_d'],
        allowedFields: { pep_p: ['*'], pep_d: ['languages', 'frameworks'] }
      }
    },
    requesters: {
      'claude.ai': {
        requester: 'claude.ai',
        rule: 'allow',
        allowedPeps: ['pep_p', 'pep_d'],
        allowedFields: { pep_p: ['*'], pep_d: ['*'] },
        rateLimit: 10000
      },
      'copilot.github.com': {
        requester: 'copilot.github.com',
        rule: 'allow',
        allowedPeps: ['pep_d'],
        allowedFields: { pep_d: ['*'] }
      }
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
}
