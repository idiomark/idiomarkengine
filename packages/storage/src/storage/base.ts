/**
 * Base Storage Adapter
 *
 * Abstract base class that all storage adapters must extend
 * Provides common functionality: retry logic, caching, rate limiting
 */

import type { StorageAdapter, StorageOptions, StorageType, StorageResult, IdiomarkFile } from '../types.js'

// ============================================================================
// Base Adapter Configuration
// ============================================================================

/**
 * Default configuration for base adapter
 */
export interface BaseAdapterConfig {
  /**
   * Enable retry logic
   */
  retry?: {
    /**
     * Maximum number of retry attempts
     */
    maxAttempts?: number

    /**
     * Base delay between retries in milliseconds
     */
    baseDelay?: number

    /**
     * Maximum delay between retries in milliseconds
     */
    maxDelay?: number

    /**
     * Multiplier for exponential backoff
     */
    backoffMultiplier?: number
  }

  /**
   * Enable caching
   */
  cache?: {
    /**
     * Time-to-live for cache entries in milliseconds
     */
    ttl?: number

    /**
     * Maximum number of cached items
     */
    maxSize?: number
  }

  /**
   * Enable rate limiting
   */
  rateLimit?: {
    /**
     * Maximum requests per window
     */
    requests?: number

    /**
     * Time window in milliseconds
     */
    window?: number
  }
}

/**
 * Result of an operation with retry metadata
 */
export interface RetryableResult<T> {
  /**
   * Operation result
   */
  result: T

  /**
   * Number of attempts made
   */
  attempts: number

  /**
   * Whether operation was retried
   */
  retried: boolean
}

// ============================================================================
// Base Adapter Class
// ============================================================================

/**
 * Abstract base class for all storage adapters
 *
 * Provides common functionality:
 * - Retry logic with exponential backoff
 * - In-memory caching
 * - Rate limiting
 * - Event emission for lifecycle hooks
 */
export abstract class BaseAdapter implements StorageAdapter {
  /**
   * Adapter name (e.g., 'filesystem', 's3', 'cloudflare', 'memory')
   */
  abstract readonly name: string

  /**
   * Storage type
   */
  abstract readonly type: StorageType

  /**
   * Adapter configuration
   */
  protected readonly config: BaseAdapterConfig

  /**
   * Internal cache (Map of key -> { value, expires })
   */
  protected readonly cache: Map<string, { value: unknown; expires: number }>

  /**
   * Rate limit state { count: number; resetAt: number }
   */
  protected rateLimitState = { count: 0, resetAt: Date.now() }

  /**
   * Event emitter for lifecycle events
   */
  protected readonly emitter: Map<string, Set<Function>> = new Map()

  // ========================================================================
  // Constructor
  // ========================================================================

  /**
   * Create base adapter with configuration
   */
  constructor(config: BaseAdapterConfig = {}) {
    // NOTE: no `super()` here — BaseAdapter has no superclass ("implements"
    // is type-level only). A SuperCall in a class without an `extends`
    // clause is a SyntaxError (esbuild: `Unexpected "super"`).
    this.config = config

    // The cache is always available. `config.cache` only tunes its behavior
    // (entry TTL, max size) — an adapter constructed without a cache config
    // must still be usable, so the map is created unconditionally.
    // (getCached/setCached fall back to a 60s default TTL via setCached.)
    this.cache = new Map()
  }

  // ========================================================================
  // Event Emitter Methods
  // ========================================================================

  /**
   * Register event listener
   * @param event - Event name
   * @param handler - Event handler function
   */
  on(event: string, handler: Function): void {
    if (!this.emitter.has(event)) {
      this.emitter.set(event, new Set())
    }
    this.emitter.get(event)!.add(handler)
  }

  /**
   * Remove event listener
   * @param event - Event name
   * @param handler - Event handler function
   */
  off(event: string, handler?: Function): void {
    const listeners = this.emitter.get(event)
    if (!listeners) return

    if (handler) {
      listeners.delete(handler)
    } else {
      listeners.clear()
    }
  }

  /**
   * Emit event to all listeners
   * @param event - Event name
   * @param data - Event data to emit
   */
  protected emit(event: string, data?: unknown): void {
    const listeners = this.emitter.get(event)
    if (listeners) {
      for (const handler of listeners) {
        try {
          handler(data)
        } catch (error) {
          console.error(`[BaseAdapter] Error in event handler for "${event}":`, error)
        }
      }
    }
  }

  // ========================================================================
  // Retry Logic
  // ========================================================================

  /**
   * Execute operation with retry logic
   * @param operation - Operation function to execute
   * @param context - Context for error messages
   * @returns Retryable result with attempts and retry status
   */
  protected async retry<T>(
    operation: () => Promise<T>,
    context: string
  ): Promise<RetryableResult<T>> {
    const retryConfig = this.config.retry
    if (!retryConfig) {
      return {
        result: await operation(),
        attempts: 1,
        retried: false
      }
    }

    let lastError: Error | null = null
    let attempts = 0
    const maxAttempts = retryConfig.maxAttempts ?? 3

    while (attempts < maxAttempts) {
      attempts++

      try {
        const result = await operation()

        this.emit('retry:success', { context, attempts, result })

        return {
          result,
          attempts,
          retried: attempts > 1
        }
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error))

        this.emit('retry:attempt', { context, attempts, error })

        // Check if we should retry
        if (attempts >= maxAttempts) {
          this.emit('retry:failed', { context, attempts, error, lastError })
          throw error
        }

        // Calculate delay with exponential backoff
        const baseDelay = retryConfig.baseDelay ?? 100
        const maxDelay = retryConfig.maxDelay ?? 10000
        const multiplier = retryConfig.backoffMultiplier ?? 2
        const delay = Math.min(baseDelay * Math.pow(multiplier, attempts - 1), maxDelay)

        this.emit('retry:delay', { context, attempts, delay })

        await this.sleep(delay)
      }
    }

    throw new Error(`Operation failed after ${attempts} attempts`)
  }

  /**
   * Sleep for specified milliseconds
   * @param ms - Milliseconds to sleep
   */
  protected async sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  // ========================================================================
  // Cache Methods
  // ========================================================================

  /**
   * Get cached value if exists and not expired
   * @param key - Cache key
   * @returns Cached value or undefined
   */
  protected getCached<T>(key: string): T | undefined {
    const cached = this.cache.get(key)
    if (!cached) return undefined

    if (Date.now() > cached.expires) {
      this.cache.delete(key)
      return undefined
    }

    return cached.value as T
  }

  /**
   * Set cached value
   * @param key - Cache key
   * @param value - Value to cache
   * @param ttl - Time-to-live in milliseconds (uses config default if not specified)
   */
  protected setCached<T>(key: string, value: T, ttl?: number): void {
    const cacheTtl = ttl ?? this.config.cache?.ttl ?? 60000 // Default 1 minute

    this.cache.set(key, {
      value,
      expires: Date.now() + cacheTtl
    })

    this.emit('cache:set', { key, ttl: cacheTtl })
  }

  /**
   * Delete cached value
   * @param key - Cache key
   */
  protected deleteCached(key: string): void {
    this.cache.delete(key)
    this.emit('cache:delete', { key })
  }

  /**
   * Clear all cache entries
   */
  protected clearCache(): void {
    this.cache.clear()
    this.emit('cache:clear')
  }

  // ========================================================================
  // Rate Limiting Methods
  // ========================================================================

  /**
   * Check if rate limit allows operation
   * @returns True if operation is allowed, false if rate limited
   */
  protected checkRateLimit(): boolean {
    const rateConfig = this.config.rateLimit
    if (!rateConfig) return true

    const { requests, window } = rateConfig
    const now = Date.now()

    // Reset window if expired
    if (now - this.rateLimitState.resetAt > window!) {
      this.rateLimitState = { count: 0, resetAt: now }
    }

    // Check if limit exceeded
    if (this.rateLimitState.count >= requests!) {
      this.emit('rateLimit:exceeded', { count: this.rateLimitState.count, limit: requests })
      return false
    }

    return true
  }

  /**
   * Increment rate limit counter
   */
  protected incrementRateLimit(): void {
    this.rateLimitState.count++
    this.emit('rateLimit:increment', { count: this.rateLimitState.count })
  }

  // ========================================================================
  // Abstract Methods (must be implemented by subclasses)
  // ========================================================================

  /**
   * Read a Idiomark file by ID
   * @param id - File identifier
   */
  abstract read(id: string): Promise<IdiomarkFile | null>

  /**
   * Write/create a Idiomark file
   * @param file - The Idiomark file to write
   */
  abstract write(file: IdiomarkFile): Promise<StorageResult>

  /**
   * Delete a Idiomark file by ID
   * @param id - File identifier
   */
  abstract delete(id: string): Promise<boolean>

  /**
   * List Idiomark files with optional filtering
   * @param options - List options (limit, offset, sort, filter)
   */
  abstract list(options?: import('../types.js').ListOptions): Promise<IdiomarkFile[]>

  /**
   * Check if a file exists
   * @param id - File identifier
   */
  abstract exists(id: string): Promise<boolean>

  /**
   * Get ETag for cache validation
   * @param id - File identifier
   */
  abstract getETag(id: string): Promise<string | null>

  /**
   * Get version history for a file
   * @param id - File identifier
   */
  abstract getVersions(id: string): Promise<import('../types.js').StorageVersion[]>

  /**
   * Health check for storage adapter
   */
  abstract healthCheck(): Promise<import('../types.js').StorageHealth>
}
