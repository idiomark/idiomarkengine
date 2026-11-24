/**
 * Idiomark Sync - Backpressure Handler
 *
 * Flow control for WebSocket sync messages
 */

// ============================================================================
// Backpressure Types
// ============================================================================

/**
 * Backpressure strategy
 */
export type BackpressureStrategy = 'drop' | 'buffer' | 'throttle'

/**
 * Backpressure state
 */
export type BackpressureState = 'normal' | 'backpressured' | 'paused'

/**
 * Queue statistics
 */
export interface QueueStats {
  pending: number
  processing: number
  dropped: number
  bufferSize: number
}

/**
 * Backpressure configuration
 */
export interface BackpressureConfig {
  /**
   * Maximum queue size
   */
  maxQueueSize?: number

  /**
   * Maximum concurrent operations
   */
  maxConcurrent?: number

  /**
   * Throttle delay in milliseconds
   */
  throttleDelay?: number

  /**
   * Backpressure strategy
   */
  strategy?: BackpressureStrategy
}

// ============================================================================
// Backpressure Handler
// ============================================================================

/**
 * Backpressure handler for WebSocket sync
 */
export class BackpressureHandler {
  private readonly config: BackpressureConfig
  private readonly queue: Array<() => Promise<any>> = []
  private processing = 0
  private state: BackpressureState = 'normal'
  private dropped = 0
  private throttleTimer?: ReturnType<typeof setTimeout>

  readonly maxQueueSize: number
  readonly maxConcurrent: number

  constructor(config: BackpressureConfig = {}) {
    this.config = config
    this.maxQueueSize = config.maxQueueSize || 10000
    this.maxConcurrent = config.maxConcurrent || 10
    // NOTE: `strategy` is intentionally derived from config via the getter
    // below — do not assign it here (the property is getter-only).
  }

  // ========================================================================
  // Queue Operations
  // ========================================================================

  /**
   * Add operation to queue
   *
   * Behavior when the queue is full depends on the configured strategy:
   * - `drop`: the promise rejects with "Queue full - operation dropped"
   * - `buffer`: the promise waits until the queue has room
   * - `throttle`: every operation is delayed by `throttleDelay` ms
   */
  async add<T>(operation: () => Promise<T>): Promise<T> {
    const strategy = this.strategy

    // Throttle strategy: rate-limit every operation by throttleDelay.
    if (strategy === 'throttle') {
      await new Promise(resolve => setTimeout(resolve, this.config.throttleDelay || 100))
    }

    // Drop strategy: reject immediately when the queue is full.
    if (strategy === 'drop' && this.queue.length >= this.maxQueueSize) {
      this.dropped++
      throw new Error('Queue full - operation dropped')
    }

    // Buffer strategy: wait until the queue has room.
    if (strategy === 'buffer') {
      while (this.queue.length >= this.maxQueueSize) {
        await new Promise(resolve => setTimeout(resolve, 50))
      }
    }

    return new Promise<T>((resolve, reject) => {
      this.queue.push(() =>
        Promise.resolve()
          .then(operation)
          .then(
            result => {
              // Release the slot before settling the caller's promise so
              // getStats() is consistent as soon as `add()` resolves.
              this.releaseSlot()
              resolve(result)
            },
            error => {
              this.releaseSlot()
              reject(error)
            }
          )
      )
      this.processQueue()
    })
  }

  /**
   * Process queue items
   */
  private processQueue(): void {
    // Drain by concurrency capacity, not by the backpressure flag: the flag
    // is a signal for `add()`-side decisions (drop/buffer) and is recomputed
    // below; gating the drain on it would deadlock once the queue fills.
    while (
      this.queue.length > 0 &&
      this.processing < this.maxConcurrent &&
      this.state !== 'paused'
    ) {
      const operation = this.queue.shift()

      if (operation) {
        this.processing++

        void operation()
      }
    }

    // Update backpressure state (leave paused state untouched)
    if (this.state === 'paused') {
      return
    }

    if (this.queue.length >= this.maxQueueSize) {
      this.state = 'backpressured'
    } else if (this.queue.length < this.maxQueueSize * 0.8) {
      this.state = 'normal'
    }
  }

  /**
   * Release a processing slot and start the next queued operation
   */
  private releaseSlot(): void {
    this.processing--
    this.processQueue()
  }

  /**
   * Clear all pending operations
   */
  clear(): void {
    this.queue.length = 0
    this.processing = 0
    this.state = 'normal'
    this.dropped = 0

    if (this.throttleTimer) {
      clearTimeout(this.throttleTimer)
    }
  }

  /**
   * Get queue statistics
   */
  getStats(): QueueStats {
    return {
      pending: this.queue.length,
      processing: this.processing,
      dropped: this.dropped,
      bufferSize: this.queue.length
    }
  }

  /**
   * Pause processing
   */
  pause(): void {
    this.state = 'paused'
  }

  /**
   * Resume processing
   */
  resume(): void {
    this.state = 'normal'
    this.processQueue()
  }

  // ========================================================================
  // Getters
  // ========================================================================

  get queueSize(): number {
    return this.queue.length
  }

  get isBackpressured(): boolean {
    return this.state === 'backpressured'
  }

  get strategy(): BackpressureStrategy {
    return this.config.strategy || 'drop'
  }
}

// ============================================================================
// Factory Functions
// ============================================================================

/**
 * Create a backpressure handler
 */
export function createBackpressureHandler(config?: BackpressureConfig): BackpressureHandler {
  return new BackpressureHandler(config)
}

/**
 * Create backpressure handler for testing
 */
export function createTestBackpressureHandler(): BackpressureHandler {
  return new BackpressureHandler({
    maxQueueSize: 100,
    maxConcurrent: 5,
    strategy: 'buffer',
    throttleDelay: 50
  })
}
