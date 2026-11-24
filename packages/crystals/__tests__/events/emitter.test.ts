import { describe, it, expect, beforeEach, vi } from 'vitest'
import {
  emitCrystalEvent,
  onCrystalEvent,
  CrystalEventType,
  CrystalEvent
} from '../../src/events/emitter'

describe('CrystalEventEmitter', () => {
  beforeEach(() => {
    // Clear all listeners before each test
    vi.clearAllMocks()
  })

  it('should emit crystal events with correct structure', async () => {
    const handler = vi.fn()

    // Subscribe to events
    const unsubscribe = onCrystalEvent(handler)

    // Emit an event
    emitCrystalEvent('user.signup', 'user-123', { email: 'test@example.com' })

    // Wait for next tick to allow event to be processed
    await new Promise(resolve => setImmediate(resolve))

    expect(handler).toHaveBeenCalledTimes(1)

    const emittedEvent: CrystalEvent = handler.mock.calls[0][0]
    expect(emittedEvent.type).toBe('user.signup')
    expect(emittedEvent.userId).toBe('user-123')
    expect(emittedEvent.metadata).toEqual({ email: 'test@example.com' })
    expect(emittedEvent.timestamp).toBeInstanceOf(Date)

    unsubscribe()
  })

  it('should support multiple subscribers', async () => {
    const handler1 = vi.fn()
    const handler2 = vi.fn()

    const unsubscribe1 = onCrystalEvent(handler1)
    const unsubscribe2 = onCrystalEvent(handler2)

    emitCrystalEvent('forum.post_created', 'user-456', { postId: 'post-123' })

    await new Promise(resolve => setImmediate(resolve))

    expect(handler1).toHaveBeenCalledTimes(1)
    expect(handler2).toHaveBeenCalledTimes(1)

    const event1: CrystalEvent = handler1.mock.calls[0][0]
    const event2: CrystalEvent = handler2.mock.calls[0][0]

    expect(event1.type).toBe('forum.post_created')
    expect(event2.type).toBe('forum.post_created')
    expect(event1.userId).toBe('user-456')
    expect(event1.metadata).toEqual({ postId: 'post-123' })

    unsubscribe1()
    unsubscribe2()
  })

  it('should allow unsubscribing from events', async () => {
    const handler = vi.fn()
    const unsubscribe = onCrystalEvent(handler)

    // Emit first event
    emitCrystalEvent('user.daily_checkin', 'user-789')

    await new Promise(resolve => setImmediate(resolve))
    expect(handler).toHaveBeenCalledTimes(1)

    // Unsubscribe
    unsubscribe()

    // Emit second event
    emitCrystalEvent('user.daily_checkin', 'user-789')

    await new Promise(resolve => setImmediate(resolve))
    expect(handler).toHaveBeenCalledTimes(1) // Still 1, not 2
  })

  it('should handle events without metadata', async () => {
    const handler = vi.fn()
    const unsubscribe = onCrystalEvent(handler)

    emitCrystalEvent('contributor.pr_submitted', 'user-pr')

    await new Promise(resolve => setImmediate(resolve))

    const event: CrystalEvent = handler.mock.calls[0][0]
    expect(event.metadata).toEqual({})

    unsubscribe()
  })

  it('should handle all crystal event types', async () => {
    const handler = vi.fn()
    const unsubscribe = onCrystalEvent(handler)

    const eventTypes: CrystalEventType[] = [
      'user.signup',
      'user.daily_checkin',
      'forum.post_created',
      'forum.post_helpful',
      'bounty.claimed',
      'bounty.completed',
      'contributor.pr_submitted',
      'contributor.pr_merged',
      'idiomark.created',
      'cloud.adapter_connected'
    ]

    for (const eventType of eventTypes) {
      emitCrystalEvent(eventType, 'user-test', { type: eventType })
    }

    await new Promise(resolve => setImmediate(resolve))

    expect(handler).toHaveBeenCalledTimes(eventTypes.length)

    const receivedEvents = handler.mock.calls.map(call => call[0] as CrystalEvent)
    const receivedTypes = receivedEvents.map(e => e.type)

    for (const eventType of eventTypes) {
      expect(receivedTypes).toContain(eventType)
    }

    unsubscribe()
  })

  it('should generate timestamps for each event', async () => {
    const handler = vi.fn()
    const unsubscribe = onCrystalEvent(handler)

    // Emit two events
    emitCrystalEvent('user.signup', 'user-1')
    emitCrystalEvent('user.signup', 'user-2')

    await new Promise(resolve => setImmediate(resolve))

    const event1: CrystalEvent = handler.mock.calls[0][0]
    const event2: CrystalEvent = handler.mock.calls[1][0]

    // Both should have valid Date timestamps
    expect(event1.timestamp).toBeInstanceOf(Date)
    expect(event2.timestamp).toBeInstanceOf(Date)
    expect(event1.timestamp.getTime()).toBeGreaterThan(0)
    expect(event2.timestamp.getTime()).toBeGreaterThan(0)

    unsubscribe()
  })

  it('should handle complex metadata objects', async () => {
    const handler = vi.fn()
    const unsubscribe = onCrystalEvent(handler)

    const complexMetadata = {
      postId: 'post-123',
      title: 'Test Post',
      tags: ['typescript', 'testing'],
      author: {
        id: 'user-456',
        name: 'Test User'
      },
      metrics: {
        views: 100,
        likes: 25
      }
    }

    emitCrystalEvent('forum.post_created', 'user-456', complexMetadata)

    await new Promise(resolve => setImmediate(resolve))

    const event: CrystalEvent = handler.mock.calls[0][0]
    expect(event.metadata).toEqual(complexMetadata)
    expect(event.metadata.tags).toEqual(['typescript', 'testing'])
    expect(event.metadata.author.name).toBe('Test User')

    unsubscribe()
  })

  it('should not throw errors when emitting with no subscribers', () => {
    expect(() => {
      emitCrystalEvent('user.signup', 'user-123')
    }).not.toThrow()
  })

  it('should handle rapid event emission', async () => {
    const handler = vi.fn()
    const unsubscribe = onCrystalEvent(handler)

    // Emit 100 events rapidly
    for (let i = 0; i < 100; i++) {
      emitCrystalEvent('user.daily_checkin', `user-${i}`, { index: i })
    }

    await new Promise(resolve => setImmediate(resolve))

    expect(handler).toHaveBeenCalledTimes(100)

    unsubscribe()
  })

  it('should support multiple independent event emitters', async () => {
    const handler1 = vi.fn()
    const handler2 = vi.fn()

    const unsubscribe1 = onCrystalEvent(handler1)
    const unsubscribe2 = onCrystalEvent(handler2)

    emitCrystalEvent('user.signup', 'user-1')
    emitCrystalEvent('forum.post_created', 'user-2')

    await new Promise(resolve => setImmediate(resolve))

    expect(handler1).toHaveBeenCalledTimes(2)
    expect(handler2).toHaveBeenCalledTimes(2)

    // Verify both handlers received the same events
    const events1 = handler1.mock.calls.map(call => call[0] as CrystalEvent)
    const events2 = handler2.mock.calls.map(call => call[0] as CrystalEvent)

    expect(events1[0].type).toBe(events2[0].type)
    expect(events1[1].type).toBe(events2[1].type)

    unsubscribe1()
    unsubscribe2()
  })
})
