/**
 * Idiomark Sync Package - Unit Tests
 *
 * Tests for sync orchestration, Merkle tree, protocol validation,
 * backpressure handler, and offline queue
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { SyncOrchestrator } from '../sync/index'
import { MerkleTreeBuilder } from '../sync/merkle'
import { SyncProtocolValidator } from '../protocol/validation'
import { BackpressureHandler } from '../utils/backpressure'
import { OfflineQueue } from '../client/queue'
import type { QueueOperation } from '../client/queue'

// ============================================================================
// Test Helpers
// ============================================================================

/**
 * Manually resolved promise, used to block handler slots deterministically
 */
function deferred<T = unknown>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>(res => {
    resolve = res
  })
  return { promise, resolve }
}

// ============================================================================
// Test Data
// ============================================================================

const mockFileState = {
  'file1': { version: 1, timestamp: Date.now(), hash: 'hash1' },
  'file2': { version: 2, timestamp: Date.now(), hash: 'hash2' },
  'file3': { version: 1, timestamp: Date.now(), hash: 'hash3' }
}

const mockRemoteState = {
  'file1': { version: 1, timestamp: Date.now(), hash: 'hash1' },
  'file2': { version: 3, timestamp: Date.now(), hash: 'hash2_new' },
  'file4': { version: 1, timestamp: Date.now(), hash: 'hash4' }
}

// ============================================================================
// Merkle Tree Tests
// ============================================================================

describe('MerkleTreeBuilder', () => {
  let builder: MerkleTreeBuilder

  beforeEach(() => {
    builder = new MerkleTreeBuilder()
  })

  describe('tree construction', () => {
    it('should build tree from single item', async () => {
      await builder.addLeaf('file1', 'content1')
      const tree = await builder.build()

      expect(tree).toBeDefined()
      expect(tree.rootHash).toBeDefined()
      expect(tree.leaves).toHaveLength(1)
    })

    it('should build tree from multiple items', async () => {
      await builder.addLeaf('file1', 'content1')
      await builder.addLeaf('file2', 'content2')
      await builder.addLeaf('file3', 'content3')
      const tree = await builder.build()

      expect(tree.leaves).toHaveLength(3)
      expect(tree.rootHash).toBeDefined()
    })

    it('should generate consistent root hash for same data', async () => {
      await builder.addLeaf('file1', 'content1')
      await builder.addLeaf('file2', 'content2')

      const tree1 = await builder.build()

      const builder2 = new MerkleTreeBuilder()
      await builder2.addLeaf('file1', 'content1')
      await builder2.addLeaf('file2', 'content2')
      const tree2 = await builder2.build()

      expect(tree1.rootHash).toBe(tree2.rootHash)
    })

    it('should generate different root hash for different data', async () => {
      await builder.addLeaf('file1', 'content1')
      const tree1 = await builder.build()

      const builder2 = new MerkleTreeBuilder()
      await builder2.addLeaf('file1', 'content2') // Different content
      const tree2 = await builder2.build()

      expect(tree1.rootHash).not.toBe(tree2.rootHash)
    })
  })

  describe('proof generation', () => {
    it('should generate proof for existing leaf', async () => {
      await builder.addLeaf('file1', 'content1')
      await builder.addLeaf('file2', 'content2')
      const tree = await builder.build()

      const proof = await tree.getProof('file1')

      expect(proof).not.toBeNull()
      expect(proof!.leafId).toBe('file1')
      expect(proof!.siblings).toBeInstanceOf(Array)
    })

    it('should return null for non-existent leaf', async () => {
      await builder.addLeaf('file1', 'content1')
      const tree = await builder.build()

      const proof = await tree.getProof('non_existent')

      expect(proof).toBeNull()
    })
  })

  describe('proof verification', () => {
    it('should verify valid proof', async () => {
      await builder.addLeaf('file1', 'content1')
      await builder.addLeaf('file2', 'content2')
      const tree = await builder.build()

      const proof = await tree.getProof('file1')

      expect(proof).not.toBeNull()
      const isValid = await tree.verifyProof(proof!, tree.rootHash)

      expect(isValid).toBe(true)
    })

    it('should reject invalid proof', async () => {
      await builder.addLeaf('file1', 'content1')
      const tree = await builder.build()

      const invalidProof = {
        leafId: 'file1',
        leafHash: 'wrong_hash',
        siblings: ['wrong_sibling'],
        path: [0]
      }

      const isValid = await tree.verifyProof(invalidProof, tree.rootHash)

      expect(isValid).toBe(false)
    })
  })

  describe('tree statistics', () => {
    it('should calculate correct statistics', async () => {
      // Add 7 items (should create tree with depth 3)
      for (let i = 0; i < 7; i++) {
        await builder.addLeaf(`file${i}`, `content${i}`)
      }

      const tree = await builder.build()
      const stats = tree.getStatistics()

      expect(stats.leafCount).toBe(7)
      expect(stats.depth).toBeGreaterThan(0)
      expect(stats.nodeCount).toBeGreaterThanOrEqual(7)
    })

    it('should calculate efficiency', async () => {
      await builder.addLeaf('file1', 'content1')
      await builder.addLeaf('file2', 'content2')
      await builder.addLeaf('file3', 'content3')
      await builder.addLeaf('file4', 'content4')

      const tree = await builder.build()
      const stats = tree.getStatistics()

      // Efficiency should be high (close to 1 for balanced tree)
      expect(stats.efficiency).toBeGreaterThan(0.5)
    })
  })
})

// ============================================================================
// Sync Orchestrator Tests
// ============================================================================

describe('SyncOrchestrator', () => {
  let orchestrator: SyncOrchestrator

  beforeEach(() => {
    orchestrator = new SyncOrchestrator({
      maxRetries: 3,
      retryDelay: 100,
      timeout: 5000
    })
  })

  describe('state comparison', () => {
    it('should detect new files on remote', async () => {
      const diff = await orchestrator.compareStates(mockFileState, mockRemoteState)

      expect(diff.remoteOnly).toContain('file4')
    })

    it('should detect deleted files on remote', async () => {
      const diff = await orchestrator.compareStates(mockFileState, mockRemoteState)

      expect(diff.localOnly).toContain('file3')
    })

    it('should detect modified files', async () => {
      const diff = await orchestrator.compareStates(mockFileState, mockRemoteState)

      expect(diff.modified).toContain('file2')
    })

    it('should detect unchanged files', async () => {
      const diff = await orchestrator.compareStates(mockFileState, mockRemoteState)

      expect(diff.unchanged).toContain('file1')
    })
  })

  describe('conflict detection', () => {
    it('should detect conflict when both modified', async () => {
      const localState = {
        'file1': { version: 2, timestamp: Date.now(), hash: 'local_hash' }
      }
      const remoteState = {
        'file1': { version: 2, timestamp: Date.now() + 1000, hash: 'remote_hash' }
      }

      const conflicts = await orchestrator.detectConflicts(localState, remoteState)

      expect(conflicts).toHaveLength(1)
      expect(conflicts[0].fileId).toBe('file1')
    })

    it('should not conflict if versions match', async () => {
      const localState = {
        'file1': { version: 2, timestamp: Date.now(), hash: 'same_hash' }
      }
      const remoteState = {
        'file1': { version: 2, timestamp: Date.now(), hash: 'same_hash' }
      }

      const conflicts = await orchestrator.detectConflicts(localState, remoteState)

      expect(conflicts).toHaveLength(0)
    })

    it('should not conflict if one is newer', async () => {
      const localState = {
        'file1': { version: 3, timestamp: Date.now(), hash: 'local_hash' }
      }
      const remoteState = {
        'file1': { version: 2, timestamp: Date.now() - 1000, hash: 'remote_hash' }
      }

      const conflicts = await orchestrator.detectConflicts(localState, remoteState)

      expect(conflicts).toHaveLength(0)
    })
  })

  describe('pull sync', () => {
    it('should pull new files from remote', async () => {
      const fetchFn = vi.fn().mockResolvedValue({
        id: 'file4',
        content: { data: 'new file' }
      })

      const result = await orchestrator.pull(mockFileState, mockRemoteState, fetchFn)

      expect(result.filesPulled).toBe(1)
      expect(fetchFn).toHaveBeenCalledWith('file4')
    })

    it('should handle fetch errors gracefully', async () => {
      const fetchFn = vi.fn().mockRejectedValue(new Error('Network error'))

      const result = await orchestrator.pull(mockFileState, mockRemoteState, fetchFn)

      expect(result.errors).toHaveLength(1)
      expect(result.filesPulled).toBe(0)
    })
  })

  describe('push sync', () => {
    it('should push local changes to remote', async () => {
      const pushFn = vi.fn().mockResolvedValue({ success: true })

      const localChanges = {
        'file3': { version: 1, timestamp: Date.now(), hash: 'hash3' }
      }

      const result = await orchestrator.push(localChanges, mockRemoteState, pushFn)

      expect(result.filesPushed).toBe(1)
      expect(pushFn).toHaveBeenCalled()
    })

    it('should retry failed pushes', async () => {
      const pushFn = vi.fn()
        .mockRejectedValueOnce(new Error('Timeout'))
        .mockRejectedValueOnce(new Error('Timeout'))
        .mockResolvedValueOnce({ success: true })

      const localChanges = {
        'file3': { version: 1, timestamp: Date.now(), hash: 'hash3' }
      }

      const result = await orchestrator.push(localChanges, {}, pushFn)

      expect(result.filesPushed).toBe(1)
      expect(pushFn).toHaveBeenCalledTimes(3)
    })
  })

  describe('bidirectional sync', () => {
    it('should merge both directions', async () => {
      const fetchFn = vi.fn().mockResolvedValue({ id: 'file4', content: {} })
      const pushFn = vi.fn().mockResolvedValue({ success: true })

      const result = await orchestrator.sync(
        mockFileState,
        mockRemoteState,
        fetchFn,
        pushFn
      )

      expect(result.filesPulled).toBeGreaterThan(0)
      expect(result.filesPushed).toBeGreaterThan(0)
    })
  })
})

// ============================================================================
// Protocol Validator Tests
// ============================================================================

describe('SyncProtocolValidator', () => {
  let validator: SyncProtocolValidator

  beforeEach(() => {
    validator = new SyncProtocolValidator()
  })

  describe('client event validation', () => {
    it('should validate valid subscribe event', () => {
      const event = {
        type: 'subscribe',
        channels: ['idiomark:file1', 'presence:user1'],
        timestamp: Date.now()
      }

      const result = validator.validateClientEvent(event)

      expect(result.valid).toBe(true)
    })

    it('should reject subscribe without channels', () => {
      const event = {
        type: 'subscribe',
        timestamp: Date.now()
      }

      const result = validator.validateClientEvent(event)

      expect(result.valid).toBe(false)
      expect(result.errors).toBeDefined()
    })

    it('should validate valid pull request', () => {
      const event = {
        type: 'pull_request',
        since: Date.now() - 10000,
        timestamp: Date.now()
      }

      const result = validator.validateClientEvent(event)

      expect(result.valid).toBe(true)
    })

    it('should validate valid push event', () => {
      const event = {
        type: 'push',
        file: {
          id: 'file1',
          version: 1,
          content: {}
        },
        timestamp: Date.now()
      }

      const result = validator.validateClientEvent(event)

      expect(result.valid).toBe(true)
    })
  })

  describe('server event validation', () => {
    it('should validate valid file update event', () => {
      const event = {
        type: 'file:updated',
        fileId: 'file1',
        version: 2,
        timestamp: Date.now()
      }

      const result = validator.validateServerEvent(event)

      expect(result.valid).toBe(true)
    })

    it('should validate valid presence event', () => {
      const event = {
        type: 'presence:online',
        userId: 'user1',
        timestamp: Date.now()
      }

      const result = validator.validateServerEvent(event)

      expect(result.valid).toBe(true)
    })

    it('should reject invalid event type', () => {
      const event = {
        type: 'invalid_type',
        timestamp: Date.now()
      }

      const result = validator.validateServerEvent(event)

      expect(result.valid).toBe(false)
    })
  })

  describe('message validation', () => {
    it('should validate sync message', () => {
      const message = {
        id: 'msg1',
        type: 'file_updated',
        payload: { fileId: 'file1' },
        timestamp: Date.now()
      }

      const result = validator.validateMessage(message)

      expect(result.valid).toBe(true)
    })

    it('should reject message without id', () => {
      const message = {
        type: 'file_updated',
        payload: {},
        timestamp: Date.now()
      }

      const result = validator.validateMessage(message)

      expect(result.valid).toBe(false)
    })
  })
})

// ============================================================================
// Backpressure Handler Tests
// ============================================================================

describe('BackpressureHandler', () => {
  let handler: BackpressureHandler

  beforeEach(() => {
    handler = new BackpressureHandler({
      maxQueueSize: 10,
      strategy: 'buffer'
    })
  })

  afterEach(() => {
    handler.clear()
  })

  describe('queue management', () => {
    it('should accept and run operations when under limit', async () => {
      const result = await handler.add(async () => 'done')

      expect(result).toBe('done')
      expect(handler.getStats().dropped).toBe(0)
    })

    it('should derive strategy from config and default to drop', () => {
      // Regression: the constructor used to assign the getter-only
      // `strategy` property, which threw on every construction.
      expect(new BackpressureHandler().strategy).toBe('drop')
      expect(handler.strategy).toBe('buffer')
    })

    it('should reject operations when full (drop strategy)', async () => {
      const dropHandler = new BackpressureHandler({
        maxQueueSize: 1,
        maxConcurrent: 1,
        strategy: 'drop'
      })

      const gate = deferred()
      const first = dropHandler.add(() => gate.promise) // occupies the slot
      const second = dropHandler.add(async () => 'second') // fills the queue

      await expect(dropHandler.add(async () => 'third')).rejects.toThrow(
        'Queue full - operation dropped'
      )
      expect(dropHandler.getStats().dropped).toBe(1)

      gate.resolve('first')
      await expect(first).resolves.toBe('first')
      await expect(second).resolves.toBe('second')
      dropHandler.clear()
    })

    it('should buffer operations while a slot is busy (buffer strategy)', async () => {
      const buffering = new BackpressureHandler({
        maxQueueSize: 10,
        maxConcurrent: 1,
        strategy: 'buffer'
      })

      const gate = deferred()
      const first = buffering.add(() => gate.promise)
      const second = buffering.add(async () => 'second')

      // Second operation is buffered while the first occupies the slot
      expect(buffering.getStats().pending).toBe(1)

      gate.resolve('first')
      await expect(first).resolves.toBe('first')
      await expect(second).resolves.toBe('second')
      expect(buffering.getStats().pending).toBe(0)
      buffering.clear()
    })

    it('should throttle operations (throttle strategy)', async () => {
      const throttleHandler = new BackpressureHandler({
        maxQueueSize: 5,
        strategy: 'throttle',
        throttleDelay: 100 // 100ms before each operation runs
      })

      const start = Date.now()
      await throttleHandler.add(async () => 'ok')
      const elapsed = Date.now() - start

      expect(elapsed).toBeGreaterThanOrEqual(100)
    })
  })

  describe('processing', () => {
    it('should process queued operations in order', async () => {
      const processor = new BackpressureHandler({
        maxQueueSize: 10,
        maxConcurrent: 1,
        strategy: 'buffer'
      })

      const order: string[] = []
      const first = processor.add(async () => {
        await new Promise(resolve => setTimeout(resolve, 20))
        order.push('one')
        return 1
      })
      const second = processor.add(async () => {
        order.push('two')
        return 2
      })

      await expect(first).resolves.toBe(1)
      await expect(second).resolves.toBe(2)
      expect(order).toEqual(['one', 'two'])
      processor.clear()
    })

    it('should update statistics after processing', async () => {
      await handler.add(async () => 'done')

      const stats = handler.getStats()
      expect(stats.pending).toBe(0)
      expect(stats.processing).toBe(0)
    })
  })

  describe('statistics', () => {
    it('should track queue size', async () => {
      const gated = new BackpressureHandler({
        maxQueueSize: 10,
        maxConcurrent: 1,
        strategy: 'buffer'
      })

      const gate = deferred()
      void gated.add(() => gate.promise)
      void gated.add(async () => 1)
      void gated.add(async () => 2)

      expect(gated.queueSize).toBe(2)
      expect(gated.getStats().pending).toBe(2)
      expect(gated.getStats().processing).toBe(1)

      gate.resolve('done')
      gated.clear()
    })

    it('should track dropped items', async () => {
      const dropHandler = new BackpressureHandler({
        maxQueueSize: 1,
        maxConcurrent: 1,
        strategy: 'drop'
      })

      const gate = deferred()
      const first = dropHandler.add(() => gate.promise)
      void dropHandler.add(async () => 'second')

      await expect(dropHandler.add(async () => 'third')).rejects.toThrow(/Queue full/)

      const stats = dropHandler.getStats()
      expect(stats.dropped).toBe(1)

      gate.resolve('done')
      await first
      dropHandler.clear()
    })

    it('should track in-flight processing', async () => {
      const gate = deferred()
      const inFlight = handler.add(() => gate.promise)

      expect(handler.getStats().processing).toBe(1)

      gate.resolve('done')
      await inFlight
      expect(handler.getStats().processing).toBe(0)
    })
  })
})

// ============================================================================
// Offline Queue Tests
// ============================================================================

describe('OfflineQueue', () => {
  let queue: OfflineQueue

  beforeEach(async () => {
    queue = new OfflineQueue()
    await queue.initialize()
  })

  afterEach(async () => {
    await queue.clear()
  })

  describe('queue operations', () => {
    it('should add operation to queue', async () => {
      const opId = await queue.add({
        type: 'write',
        fileId: 'file1',
        data: { content: 'test' }
      })

      const op = queue.get(opId)
      expect(op).toBeDefined()
      expect(op?.type).toBe('write')
    })

    it('should get all operations', async () => {
      await queue.add({ type: 'read', fileId: 'file1' })
      await queue.add({ type: 'write', fileId: 'file2' })

      const all = queue.getAll()
      expect(all).toHaveLength(2)
    })

    it('should get operations by file ID', async () => {
      await queue.add({ type: 'read', fileId: 'file1' })
      await queue.add({ type: 'write', fileId: 'file1' })
      await queue.add({ type: 'read', fileId: 'file2' })

      const file1Ops = queue.getByFileId('file1')
      expect(file1Ops).toHaveLength(2)
    })

    it('should get operations by type', async () => {
      await queue.add({ type: 'read', fileId: 'file1' })
      await queue.add({ type: 'write', fileId: 'file2' })
      await queue.add({ type: 'read', fileId: 'file3' })

      const readOps = queue.getByType('read')
      expect(readOps).toHaveLength(2)
    })
  })

  describe('operation lifecycle', () => {
    it('should mark operation as completed', async () => {
      const opId = await queue.add({ type: 'read', fileId: 'file1' })

      await queue.complete(opId, { result: 'data' })

      const op = queue.get(opId)
      expect(op?.completed).toBe(true)
    })

    it('should remove completed operations', async () => {
      const opId = await queue.add({ type: 'read', fileId: 'file1' })

      await queue.complete(opId)

      const all = queue.getAll()
      expect(all).toHaveLength(0)
    })

    it('should mark operation as failed', async () => {
      const opId = await queue.add({ type: 'read', fileId: 'file1' })

      await queue.fail(opId, 'Network error')

      const op = queue.get(opId)
      expect(op?.lastError).toBe('Network error')
      expect(op?.attempts).toBe(1)
    })

    it('should remove operation after max attempts', async () => {
      const opId = await queue.add({ type: 'read', fileId: 'file1', maxAttempts: 2 })

      await queue.fail(opId, 'Error 1')
      await queue.fail(opId, 'Error 2')

      const op = queue.get(opId)
      expect(op).toBeUndefined()
    })
  })

  describe('queue processing', () => {
    it('should process operations when online', async () => {
      await queue.add({ type: 'read', fileId: 'file1' })
      await queue.add({ type: 'write', fileId: 'file2' })

      const processed: string[] = []
      const handler = async (op: QueueOperation) => {
        processed.push(op.fileId!)
      }

      const result = await queue.process(true, handler)

      expect(result.processed).toBe(2)
      expect(processed).toEqual(['file1', 'file2'])
    })

    it('should not process when offline', async () => {
      await queue.add({ type: 'read', fileId: 'file1' })

      const result = await queue.process(false, async () => {})

      expect(result.processed).toBe(0)
    })

    it('should handle processing errors', async () => {
      await queue.add({ type: 'read', fileId: 'file1' })

      const result = await queue.process(true, async () => {
        throw new Error('Processing error')
      })

      expect(result.failed).toBe(1)
    })
  })

  describe('statistics', () => {
    it('should calculate queue statistics', async () => {
      await queue.add({ type: 'read', fileId: 'file1' })
      await queue.add({ type: 'write', fileId: 'file2' })

      const opId = await queue.add({ type: 'read', fileId: 'file3' })
      await queue.complete(opId)

      const stats = queue.getStatistics()

      expect(stats.total).toBe(3)
      expect(stats.pending).toBe(2)
      expect(stats.completed).toBe(1)
    })

    it('should calculate processing rate', async () => {
      await queue.add({ type: 'read', fileId: 'file1' })

      const opId = await queue.add({ type: 'read', fileId: 'file2' })
      await queue.complete(opId)

      const stats = queue.getStatistics()
      expect(stats.processingRate).toBe(0.5)
    })
  })

  describe('retry logic', () => {
    it('should retry failed operations', async () => {
      const opId = await queue.add({ type: 'read', fileId: 'file1' })

      await queue.fail(opId, 'Error')

      await queue.retryFailed()

      const op = queue.get(opId)
      expect(op?.attempts).toBe(0)
      expect(op?.lastError).toBeUndefined()
    })

    it('should only retry operations below max attempts', async () => {
      const opId = await queue.add({ type: 'read', fileId: 'file1', maxAttempts: 2 })

      await queue.fail(opId, 'Error 1')
      await queue.fail(opId, 'Error 2')

      await queue.retryFailed()

      const op = queue.get(opId)
      expect(op).toBeUndefined()
    })
  })

  describe('clear operations', () => {
    it('should clear all operations', async () => {
      await queue.add({ type: 'read', fileId: 'file1' })
      await queue.add({ type: 'write', fileId: 'file2' })

      await queue.clear()

      expect(queue.getAll()).toHaveLength(0)
    })

    it('should reset statistics after clear', async () => {
      await queue.add({ type: 'read', fileId: 'file1' })

      await queue.clear()

      const stats = queue.getStatistics()
      expect(stats.total).toBe(0)
      expect(stats.pending).toBe(0)
    })
  })
})
