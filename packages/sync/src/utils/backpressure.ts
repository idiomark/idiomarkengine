/**
 * PCP Sync - Backpressure Handler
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
export type BackpressureState = 'normal' | 'backpressured'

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
    this.strategy = config.strategy || 'drop'
  }

  // ========================================================================
  // Queue Operations
  // ========================================================================

  /**
   * Add operation to queue
   */
  async add<T>(operation: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      const checkBackpressure = () => {
        if (this.state === 'backpressured') {
          if (this.strategy === 'drop') {
            this.dropped++
            reject(new Error('Queue full - operation dropped'))
            return false
          } else if (this.strategy === 'buffer') {
            // Wait for space
            return true
          } else if (this.strategy === 'throttle') {
            // Wait for throttle delay
            return new Promise(resolve => setTimeout(resolve, this.config.throttleDelay || 100))
              .then(() => true)
          }
          return false
        }

        if (this.queue.length < this.maxQueueSize) {
          // Add to queue
          this.queue.push(() => operation().then(resolve).catch(reject))
          this.processQueue()
          return
        }

        // If backpressured, wait and retry
        setTimeout(() => {
          this.processQueue()
        }, 50)
      }

      // NOTE: no `await` here — the promise executor is intentionally sync;
      // the trailing `await` was a SyntaxError ("await" outside async fn) and
      // was behaviorally inert (last statement, return value unused).
      checkBackpressure()
    })
  }

  /**
   * Process queue items
   */
  private processQueue(): void {
    // Check if we can process more
    while (
      this.queue.length > 0 &&
      this.processing < this.maxConcurrent &&
      this.state !== 'backpressured'
    ) {
      const operation = this.queue.shift()

      if (operation) {
        this.processing++

        operation().finally(() => {
          this.processing--
        })
      }
    }

    // Update backpressure state
    if (this.queue.length >= this.maxQueueSize) {
      this.state = 'backpressured'
    } else if (this.queue.length < this.maxQueueSize * 0.8) {
      this.state = 'normal'
    }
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
