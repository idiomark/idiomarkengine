import { EventEmitter } from 'events'

/**
 * Crystal earning event types
 * Represents all user actions that can earn crystals
 */
export type CrystalEventType =
  | 'user.signup'
  | 'user.daily_checkin'
  | 'forum.post_created'
  | 'forum.post_helpful'
  | 'bounty.claimed'
  | 'bounty.completed'
  | 'contributor.pr_submitted'
  | 'contributor.pr_merged'
  | 'idiomark.created'
  | 'cloud.adapter_connected'
  | 'activity.contribution'
  | 'activity.achievement'
  | 'activity.milestone'

/**
 * Crystal event structure
 */
export interface CrystalEvent {
  type: CrystalEventType
  userId: string
  metadata?: Record<string, any>
  timestamp: Date
}

/**
 * Singleton event emitter for crystal events
 * Central hub for all crystal-earning events in the system
 */
class CrystalEventEmitter extends EventEmitter {
  constructor() {
    super()
  }
}

const emitter = new CrystalEventEmitter()

// Maximum listeners protection - prevent memory leaks
emitter.setMaxListeners(100)

/**
 * Main emit function - send crystal events to the system
 * This is the primary interface for emitting crystal earning events
 *
 * @param event - The type of crystal event
 * @param userId - The user ID who triggered the event
 * @param metadata - Optional additional data about the event
 */
export function emitCrystalEvent(
  event: CrystalEventType,
  userId: string,
  metadata: Record<string, any> = {}
): void {
  const crystalEvent: CrystalEvent = {
    type: event,
    userId,
    metadata,
    timestamp: new Date()
  }

  emitter.emit('crystal:event', crystalEvent)
}

/**
 * Subscribe to crystal events
 * Used by the rules engine to listen for crystal earning events
 *
 * @param handler - Function to call when crystal events are emitted
 * @returns Unsubscribe function to stop listening
 */
export function onCrystalEvent(handler: (event: CrystalEvent) => void): () => void {
  emitter.on('crystal:event', handler)

  // Return unsubscribe function
  return () => {
    emitter.off('crystal:event', handler)
  }
}

/**
 * Get the underlying emitter for advanced use cases
 * Exposed for testing and advanced integration scenarios
 */
export function getEventEmitter(): CrystalEventEmitter {
  return emitter
}

/**
 * Clear all event listeners
 * WARNING: This is primarily for testing purposes
 */
export function clearAllListeners(): void {
  emitter.removeAllListeners()
}
