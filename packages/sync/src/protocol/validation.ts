/**
 * Idiomark Sync - Protocol Validation
 *
 * Validate WebSocket messages and sync data
 */

import { z } from 'zod'

// ============================================================================
// Validation Schemas
// ============================================================================

/**
 * Result of event-level validation
 */
export interface EventValidationResult {
  valid: boolean

  /**
   * Human-readable validation errors (empty when valid)
   */
  errors: string[]
}

/**
 * Sync message schema
 */
export const SyncMessageSchema = z.object({
  version: z.string().regex(/^\d+\.\d+\.\d+$/),
  type: z.enum([
    'subscribe', 'sync:pull', 'sync:push',
    'presence:online', 'presence:offline', 'presence:update',
    'ack', 'error', 'heartbeat'
  ]),
  id: z.string().uuid().optional(),
  timestamp: z.string().datetime().optional(),
  payload: z.any().optional()
}).strict()

/**
 * Subscribe payload
 */
export const SubscribePayloadSchema = z.object({
  channels: z.array(z.string()).min(1).max(100),
  since: z.string().datetime().optional(),
  presence: z.boolean().optional()
}).strict()

/**
 * Sync pull payload
 */
export const SyncPullPayloadSchema = z.object({
  since: z.string().datetime(),
  fileId: z.string().min(1).max(256)
}).strict()

/**
 * Presence update payload
 */
export const PresenceUpdatePayloadSchema = z.object({
  status: z.enum(['online', 'offline', 'away', 'busy']),
  userId: z.string().optional()
}).strict()

/**
 * File sync change
 */
export const FileChangeSchema = z.object({
  type: z.enum(['created', 'updated', 'deleted']),
  fileId: z.string().min(1).max(256),
  data: z.any().optional(),
  version: z.string().optional(),
  timestamp: z.string().datetime(),
  eTag: z.string().optional()
}).strict()

// ============================================================================
// Event Schemas
// ============================================================================

/**
 * Client event: subscribe to channels
 */
export const SubscribeEventSchema = z.object({
  type: z.literal('subscribe'),
  channels: z.array(z.string().min(1)).min(1).max(100),
  timestamp: z.number().optional()
})

/**
 * Client event: pull changes since a timestamp
 */
export const PullRequestEventSchema = z.object({
  type: z.literal('pull_request'),
  since: z.number(),
  timestamp: z.number().optional()
})

/**
 * Client event: push a file to the server
 */
export const PushEventSchema = z.object({
  type: z.literal('push'),
  file: z.object({
    id: z.string().min(1).max(256),
    version: z.number().int().min(1),
    content: z.any()
  }),
  timestamp: z.number().optional()
})

/**
 * All valid client event shapes
 */
export const ClientEventSchema = z.discriminatedUnion('type', [
  SubscribeEventSchema,
  PullRequestEventSchema,
  PushEventSchema
])

/**
 * Server event: a file was created/updated/deleted
 */
const FileServerEventSchema = (type: 'file:created' | 'file:updated' | 'file:deleted') =>
  z.object({
    type: z.literal(type),
    fileId: z.string().min(1).max(256),
    version: z.number().int().min(1),
    timestamp: z.number().optional()
  })

/**
 * Server event: presence change
 */
const PresenceServerEventSchema = (type: 'presence:online' | 'presence:offline' | 'presence:typing') =>
  z.object({
    type: z.literal(type),
    userId: z.string().min(1),
    timestamp: z.number().optional()
  })

/**
 * All valid server event shapes
 */
export const ServerEventSchema = z.discriminatedUnion('type', [
  FileServerEventSchema('file:created'),
  FileServerEventSchema('file:updated'),
  FileServerEventSchema('file:deleted'),
  PresenceServerEventSchema('presence:online'),
  PresenceServerEventSchema('presence:offline'),
  PresenceServerEventSchema('presence:typing')
])

/**
 * Sync message envelope
 *
 * Messages must carry a non-empty id and type; payload and timestamp are
 * optional and validated by the event-level validators above.
 */
export const MessageEnvelopeSchema = z.object({
  id: z.string().min(1),
  type: z.string().min(1),
  payload: z.any().optional(),
  timestamp: z.union([z.number(), z.string()]).optional()
})

// ============================================================================
// Validator Class
// ============================================================================

/**
 * Sync protocol validator
 */
export class SyncProtocolValidator {
  /**
   * Validate a client event (subscribe / pull_request / push)
   */
  validateClientEvent(event: unknown): EventValidationResult {
    return this.validateWithSchema(ClientEventSchema, event, 'client event')
  }

  /**
   * Validate a server event (file events and presence events)
   */
  validateServerEvent(event: unknown): EventValidationResult {
    return this.validateWithSchema(ServerEventSchema, event, 'server event')
  }

  /**
   * Validate sync message envelope
   *
   * A message must carry a non-empty id and type; payload and timestamp are
   * optional. Stricter payload rules are covered by the event validators.
   */
  validateMessage(message: unknown): EventValidationResult {
    return this.validateWithSchema(MessageEnvelopeSchema, message, 'sync message')
  }

  /**
   * Run a schema and normalize the result
   */
  private validateWithSchema(
    schema: z.ZodTypeAny,
    input: unknown,
    label: string
  ): EventValidationResult {
    const result = schema.safeParse(input)

    if (result.success) {
      return { valid: true, errors: [] }
    }

    return {
      valid: false,
      errors: result.error.issues.map(issue => {
        const path = issue.path.length > 0 ? `${issue.path.join('.')}: ` : ''
        return `Invalid ${label} - ${path}${issue.message}`
      })
    }
  }

  /**
   * Validate sync message (legacy strict wire format)
   *
   * Kept for SyncMessage wire-format validation (see types.ts): requires a
   * semver `version`, a known event type, a UUID id and an ISO timestamp.
   * For envelope-level checks use `validateMessage`.
   */
  validateWireMessage(message: unknown): { valid: boolean; error?: string } {
    try {
      SyncMessageSchema.parse(message)

      return { valid: true }
    } catch (error) {
      return {
        valid: false,
        error: (error as z.ZodError).message || 'Invalid sync message'
      }
    }
  }

  /**
   * Validate subscribe payload
   */
  validateSubscribe(payload: unknown): { valid: boolean; error?: string } {
    try {
      const valid = SubscribePayloadSchema.parse(payload)

      return { valid: true }
    } catch (error) {
      return {
        valid: false,
        error: (error as z.ZodError).message || 'Invalid subscribe payload'
      }
    }
  }

  /**
   * Validate sync pull payload
   */
  validateSyncPull(payload: unknown): { valid: boolean; error?: string } {
    try {
      const valid = SyncPullPayloadSchema.parse(payload)

      return { valid: true }
    } catch (error) {
      return {
        valid: false,
        error: (error as z.ZodError).message || 'Invalid sync pull payload'
      }
    }
  }

  /**
   * Validate presence update payload
   */
  validatePresenceUpdate(payload: unknown): { valid: boolean; error?: string } {
    try {
      const valid = PresenceUpdatePayloadSchema.parse(payload)

      return { valid: true }
    } catch (error) {
      return {
        valid: false,
        error: (error as z.ZodError).message || 'Invalid presence update payload'
      }
    }
  }

  /**
   * Validate file change
   */
  validateFileChange(change: unknown): { valid: boolean; error?: string } {
    try {
      const valid = FileChangeSchema.parse(change)

      return { valid: true }
    } catch (error) {
      return {
        valid: false,
        error: (error as z.ZodError).message || 'Invalid file change'
      }
    }
  }

  /**
   * Validate Idiomark file ID
   */
  validateFileId(id: unknown): { valid: boolean; error?: string } {
    if (typeof id !== 'string') {
      return {
        valid: false,
        error: 'File ID must be a string'
      }
    }

    if (id.length < 1 || id.length > 256) {
      return {
        valid: false,
        error: 'File ID must be between 1 and 256 characters'
      }
    }

    return { valid: true }
  }

  /**
   * Validate channel name
   */
  validateChannel(channel: unknown): { valid: boolean; error?: string } {
    if (typeof channel !== 'string') {
      return {
        valid: false,
        error: 'Channel must be a string'
      }
    }

    // Channel format: idiomark:{id} or user:{userId}
    const channelPattern = /^(idiomark|user|presence):[a-zA-Z0-9_-]+$/

    if (!channelPattern.test(channel)) {
      return {
        valid: false,
        error: 'Channel must match format idiomark:{id} or user:{userId} or presence:{type}'
      }
    }

    if (channel.length > 128) {
      return {
        valid: false,
        error: 'Channel name too long (max 128 characters)'
      }
    }

    return { valid: true }
  }
}

// ============================================================================
// Factory Functions
// ============================================================================

/**
 * Create a sync protocol validator
 */
export function createSyncProtocolValidator(): SyncProtocolValidator {
  return new SyncProtocolValidator()
}
