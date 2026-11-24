/**
 * Idiomark Sync - Offline Queue
 *
 * Offline queue for sync client operations
 */

import { v4 as uuidv4 } from 'uuid'

// ============================================================================
// Queue Types
// ============================================================================

/**
 * Queue operation type
 */
export type QueueOperationType = 'read' | 'write' | 'delete' | 'sync'

/**
 * Queue operation
 */
export interface QueueOperation {
  /**
   * Unique operation ID
   */
  id: string

  /**
   * Operation type
   */
  type: QueueOperationType

  /**
   * File ID for operation
   */
  fileId?: string

  /**
   * Operation data
   */
  data?: any

  /**
   * Number of retry attempts
   */
  attempts: number

  /**
   * Max retry attempts
   */
  maxAttempts: number

  /**
   * Created timestamp
   */
  createdAt: Date

  /**
   * Last error message
   */
  lastError?: string

    /**
     * Operation completed
     */
    completed: boolean
}

/**
 * Input for adding a new operation (id, bookkeeping fields are assigned)
 */
export type QueueOperationInput = Omit<
  QueueOperation,
  'id' | 'completed' | 'createdAt' | 'attempts' | 'maxAttempts'
> & {
  /**
   * Max retry attempts (default 3)
   */
  maxAttempts?: number
}

/**
 * Queue statistics
 */
export interface QueueStats {
  /**
   * Total operations
   */
  total: number

  /**
   * Pending operations
   */
  pending: number

  /**
   * Failed operations
   */
  failed: number

  /**
   * Completed operations
   */
  completed: number

  /**
   * Processing rate (operations/sec)
   */
  processingRate?: number
}

// ============================================================================
// Offline Queue
// ============================================================================

/**
 * Offline queue for sync client
 */
export class OfflineQueue {
  private readonly queue: Map<string, QueueOperation> = new Map()

  /**
   * Completed operations, kept for `get()` lookups but excluded from
   * `getAll()` (which reports the pending workload only). Session-scoped:
   * completed operations are not persisted.
   */
  private readonly completedOperations: Map<string, QueueOperation> = new Map()

  private readonly storageKey: string
  private processing = false
  private maxConcurrent: number
  private stats = {
    total: 0,
    pending: 0,
    failed: 0,
    completed: 0
  }

  constructor(config?: { storageKey?: string; maxConcurrent?: number }) {
    this.storageKey = config?.storageKey ?? 'idiomark-sync-queue'
    this.maxConcurrent = config?.maxConcurrent ?? 5
  }

  /**
   * Initialize queue from storage
   */
  async initialize(): Promise<void> {
    const stored = await this.loadFromStorage()

    if (stored) {
      for (const op of stored) {
        this.queue.set(op.id, op)
        this.stats.total++
        this.stats.pending++
      }
    }
  }

  /**
   * Add operation to queue
   */
  async add(operation: QueueOperationInput): Promise<string> {
    const id = uuidv4()

    const op: QueueOperation = {
      id,
      type: operation.type,
      fileId: operation.fileId,
      data: operation.data,
      attempts: 0,
      maxAttempts: operation.maxAttempts ?? 3,
      createdAt: new Date(),
      completed: false
    }

    this.queue.set(id, op)
    this.stats.total++
    this.stats.pending++

    await this.saveToStorage()

    return id
  }

  /**
   * Get operation by ID
   *
   * Completed operations remain lookupable here (with `completed: true`)
   * even though they are excluded from `getAll()`.
   */
  get(id: string): QueueOperation | undefined {
    return this.queue.get(id) ?? this.completedOperations.get(id)
  }

  /**
   * Get all operations
   */
  getAll(): QueueOperation[] {
    return Array.from(this.queue.values())
  }

  /**
   * Get operations by file ID
   */
  getByFileId(fileId: string): QueueOperation[] {
    return Array.from(this.queue.values()).filter(op => op.fileId === fileId)
  }

  /**
   * Get operations by type
   */
  getByType(type: QueueOperationType): QueueOperation[] {
    return Array.from(this.queue.values()).filter(op => op.type === type)
  }

  /**
   * Mark operation as completed
   *
   * The operation moves out of the active queue (so `getAll()` no longer
   * reports it) but stays lookupable via `get()` with `completed: true`.
   */
  async complete(id: string, result?: any): Promise<void> {
    const op = this.queue.get(id)

    if (!op) {
      return
    }

    op.completed = true

    if (result !== undefined) {
      op.data = result
    }

    this.queue.delete(id)
    this.completedOperations.set(id, op)
    this.stats.pending--
    this.stats.completed++

    await this.saveToStorage()
  }

  /**
   * Mark operation as failed
   */
  async fail(id: string, error: string): Promise<void> {
    const op = this.queue.get(id)

    if (!op) {
      return
    }

    op.lastError = error
    op.attempts++

    if (op.attempts >= op.maxAttempts) {
      // Max retries reached, remove from queue
      this.queue.delete(id)
      this.stats.pending--
      this.stats.failed++
    } else {
      // Re-queue for retry
      op.createdAt = new Date()
    }

    await this.saveToStorage()
  }

  /**
   * Process queue (send to server when online)
   */
  async process(online: boolean, handler: (operation: QueueOperation) => Promise<void>): Promise<{ processed: number; failed: number }> {
    if (this.processing) {
      return { processed: 0, failed: 0 }
    }

    this.processing = true

    let processed = 0
    let failed = 0

    for (const [id, op] of this.queue) {
      if (!online || op.completed) {
        continue
      }

      try {
        await handler(op)
        await this.complete(id)
        processed++
      } catch (error) {
        await this.fail(id, (error as Error).message)
        failed++
      }
    }

    this.processing = false

    await this.saveToStorage()

    return { processed, failed }
  }

  /**
   * Clear all operations
   */
  async clear(): Promise<void> {
    this.queue.clear()
    this.completedOperations.clear()
    this.stats = {
      total: 0,
      pending: 0,
      failed: 0,
      completed: 0
    }

    await this.saveToStorage()
  }

  /**
   * Get queue statistics
   */
  getStatistics(): QueueStats {
    return {
      ...this.stats,
      processingRate: this.stats.total > 0 ? this.stats.completed / this.stats.total : undefined
    }
  }

  /**
   * Retry failed operations
   */
  async retryFailed(): Promise<void> {
    const operations = Array.from(this.queue.values()).filter(op => {
      return !op.completed && op.lastError && op.attempts < op.maxAttempts
    })

    for (const op of operations) {
      // Reset for retry
      op.attempts = 0
      op.lastError = undefined
      op.createdAt = new Date()
    }

    await this.saveToStorage()
  }

  // ========================================================================
  // Storage Persistence
  // ========================================================================

  /**
   * Save queue to storage
   */
  private async saveToStorage(): Promise<void> {
    const operations = Array.from(this.queue.values())

    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.storageKey, JSON.stringify(operations))
    } else if (typeof require !== 'undefined') {
      const fs = require('fs')
      const path = require('path')
      const os = require('os')

      const home = process.env.HOME || os.homedir()
      const dataDir = path.join(home, '.idiomark')
      const queueFile = path.join(dataDir, 'sync-queue.json')

      // The data directory does not exist on fresh installs — create it
      // before writing (ENOENT otherwise, notably on Windows).
      fs.mkdirSync(dataDir, { recursive: true })

      fs.writeFileSync(queueFile, JSON.stringify(operations, null, 2))
    }
  }

  /**
   * Load queue from storage
   */
  private async loadFromStorage(): Promise<QueueOperation[] | null> {
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem(this.storageKey)
      if (stored) {
        return JSON.parse(stored)
      }
      return null
    } else if (typeof require !== 'undefined') {
      const fs = require('fs')
      const path = require('path')

      const dataDir = path.join(process.env.HOME || require('os').homedir(), '.idiomark')
      const queueFile = path.join(dataDir, 'sync-queue.json')

      try {
        const content = fs.readFileSync(queueFile, 'utf-8')
        return JSON.parse(content)
      } catch {
        return null
      }
    }

    return null
  }
}

// ============================================================================
// Factory Functions
// ============================================================================

/**
 * Create an offline queue
 */
export function createOfflineQueue(): OfflineQueue {
  return new OfflineQueue()
}

/**
 * Create offline queue with custom config
 */
export function createOfflineQueueWithConfig(config: { storageKey?: string; maxConcurrent?: number }): OfflineQueue {
  return new OfflineQueue(config)
}
