/**
 * PCP Sync - Protocol Validation
 *
 * Validate WebSocket messages and sync data
 */

import { z } from 'zod'

import type {
  SyncMessage,
  ClientSyncMessage,
  ServerSyncMessage
} from './types.js'

// ============================================================================
// Validation Schemas
// ============================================================================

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
// Validator Class
// ============================================================================

/**
 * Sync protocol validator
 */
export class SyncProtocolValidator {
  /**
   * Validate sync message
   */
  validateMessage(message: unknown): { valid: boolean; error?: string } {
    try {
      const valid = SyncMessageSchema.parse(message)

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
   * Validate PCP file ID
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

    // Channel format: pcp:{id} or user:{userId}
    const channelPattern = /^(pcp|user|presence):[a-zA-Z0-9_-]+$/

    if (!channelPattern.test(channel)) {
      return {
        valid: false,
        error: 'Channel must match format pcp:{id} or user:{userId} or presence:{type}'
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
