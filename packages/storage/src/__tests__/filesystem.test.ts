/**
 * Idiomark Storage Package - Filesystem Adapter Tests
 *
 * Exercises the FilesystemAdapter against os.tmpdir()-based directories
 * (created and cleaned up per test).
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { FilesystemAdapter } from '../storage/filesystem'
import type { IdiomarkFile } from '../types'

// ============================================================================
// Test Data
// ============================================================================

// Fully valid IdiomarkFile per @idiomark/core's type contract
function makeIdiomarkFile(id: string): IdiomarkFile {
  return {
    id,
    idiomark: '1.0.0',
    created: '2026-01-01T00:00:00.000Z',
    updated: '2026-01-01T00:00:00.000Z',
    metadata: {
      entity: { name: 'Test Personality', type: 'bot', sources: ['test'] },
      extraction: {
        date: '2026-01-01T00:00:00.000Z',
        sample_size: 100,
        timeframe: {
          from: '2025-12-01T00:00:00.000Z',
          to: '2025-12-31T23:59:59.999Z'
        }
      }
    },
    personality: {
      voice: {
        tone: { primary: 'friendly', confidence: 0.9 },
        formality: 0.5,
        humor: 0.5,
        sarcasm: 0.2,
        enthusiasm: 0.7,
        directness: 0.8
      },
      patterns: {
        sentence_length: { mean: 12, stddev: 3 },
        emoji_usage: { frequency: 'low', top_emojis: [] },
        punctuation: { exclamation_frequency: 0.1, question_frequency: 0.2, ellipsis_usage: 'none' }
      },
      domains: [{ name: 'technology', confidence: 0.9 }],
      values: [{ name: 'honesty', sentiment: 'positive', confidence: 0.9 }],
      knowledge: {
        frequent_terms: ['idiomark'],
        mentions: {},
        topics: { primary: ['protocols'] }
      }
    }
  }
}

// ============================================================================
// Filesystem Adapter Tests
// ============================================================================

describe('FilesystemAdapter', () => {
  let adapter: FilesystemAdapter
  let rootDir: string

  beforeEach(() => {
    rootDir = mkdtempSync(join(tmpdir(), 'idiomark-fs-adapter-'))
    adapter = new FilesystemAdapter({ rootDir })
  })

  afterEach(() => {
    rmSync(rootDir, { recursive: true, force: true })
  })

  describe('basic operations', () => {
    it('should write a file successfully', async () => {
      const file = makeIdiomarkFile('idiomark_fs_test_123')
      const result = await adapter.write(file)

      // StorageResult contract (types.ts): { id, version, etag, createdAt, updatedAt }
      expect(result.id).toBe(file.id)
      expect(result.version).toBe('v1')
      expect(typeof result.etag).toBe('string')
      expect(result.etag.length).toBeGreaterThan(0)
      expect(result.createdAt).toBeInstanceOf(Date)
      expect(result.updatedAt).toBeInstanceOf(Date)
    })

    it('should write a file to disk as <id>.json', async () => {
      const file = makeIdiomarkFile('idiomark_fs_test_123')
      await adapter.write(file)

      expect(existsSync(join(rootDir, 'idiomark_fs_test_123.json'))).toBe(true)
    })

    it('should round-trip write -> read', async () => {
      const file = makeIdiomarkFile('idiomark_fs_test_123')
      await adapter.write(file)

      const read = await adapter.read(file.id)

      expect(read).not.toBeNull()
      expect(read?.id).toBe(file.id)
      expect(read?.idiomark).toBe(file.idiomark)
      expect(read?.personality.voice.tone.primary).toBe(file.personality.voice.tone.primary)
    })

    it('should reject writing a file without id or idiomark version', async () => {
      const invalid = makeIdiomarkFile('idiomark_fs_test_123')
      delete (invalid as Partial<IdiomarkFile>).idiomark

      await expect(adapter.write(invalid as IdiomarkFile)).rejects.toThrow(
        'Invalid Idiomark file: missing id or idiomark version'
      )
    })

    it('should return null for non-existent file', async () => {
      const file = await adapter.read('non_existent')

      expect(file).toBeNull()
    })

    it('should throw for a stored file with invalid Idiomark structure', async () => {
      // Valid JSON, but not a Idiomark file
      writeFileSync(join(rootDir, 'bad.json'), JSON.stringify({ foo: 'bar' }))

      await expect(adapter.read('bad')).rejects.toThrow('Invalid Idiomark file structure')
    })

    it('should delete a file successfully', async () => {
      const file = makeIdiomarkFile('idiomark_fs_test_123')
      await adapter.write(file)

      const deleted = await adapter.delete(file.id)

      expect(deleted).toBe(true)
      expect(await adapter.exists(file.id)).toBe(false)
      expect(existsSync(join(rootDir, 'idiomark_fs_test_123.json'))).toBe(false)
    })

    it('should return false when deleting a non-existent file', async () => {
      const deleted = await adapter.delete('non_existent')

      expect(deleted).toBe(false)
    })

    it('should check file existence', async () => {
      const file = makeIdiomarkFile('idiomark_fs_test_123')

      expect(await adapter.exists(file.id)).toBe(false)

      await adapter.write(file)

      expect(await adapter.exists(file.id)).toBe(true)
    })
  })

  describe('overwrite', () => {
    it('should overwrite an existing file with new content', async () => {
      const file = makeIdiomarkFile('idiomark_fs_test_123')
      const first = await adapter.write(file)

      const updated = {
        ...file,
        personality: {
          ...file.personality,
          knowledge: {
            ...file.personality.knowledge,
            frequent_terms: ['idiomark', 'updated']
          }
        }
      }
      const second = await adapter.write(updated)

      // Content changed, so the content-hash etag must change
      expect(second.etag).not.toBe(first.etag)

      const read = await adapter.read(file.id)
      expect(read?.personality.knowledge.frequent_terms).toEqual(['idiomark', 'updated'])
    })
  })

  describe('list operations', () => {
    beforeEach(async () => {
      await adapter.write(makeIdiomarkFile('idiomark_fs_test_a'))
      await adapter.write(makeIdiomarkFile('idiomark_fs_test_b'))
      await adapter.write(makeIdiomarkFile('idiomark_fs_test_c'))
    })

    it('should list all files', async () => {
      const files = await adapter.list()

      expect(files).toHaveLength(3)
    })

    it('should respect limit option', async () => {
      const files = await adapter.list({ limit: 2 })

      expect(files).toHaveLength(2)
    })

    it('should respect offset option', async () => {
      const files = await adapter.list({ offset: 1 })

      expect(files).toHaveLength(2)
    })

    it('should sort by name ascending', async () => {
      const files = await adapter.list({ sortBy: 'name', sortOrder: 'asc' })

      expect(files.map(f => f.id)).toEqual(['idiomark_fs_test_a', 'idiomark_fs_test_b', 'idiomark_fs_test_c'])
    })

    it('should skip files that fail to parse', async () => {
      // Valid JSON, but not a Idiomark file — must be skipped, not listed
      writeFileSync(join(rootDir, 'bad.json'), JSON.stringify({ foo: 'bar' }))

      const files = await adapter.list()

      expect(files).toHaveLength(3)
    })
  })

  describe('etag and versions', () => {
    it('should return an etag for an existing file', async () => {
      const file = makeIdiomarkFile('idiomark_fs_test_123')
      await adapter.write(file)

      const etag = await adapter.getETag(file.id)

      expect(etag).not.toBeNull()
      expect(typeof etag).toBe('string')
    })

    it('should return null etag for a non-existent file', async () => {
      const etag = await adapter.getETag('non_existent')

      expect(etag).toBeNull()
    })

    it('should return a single version for an existing file', async () => {
      const file = makeIdiomarkFile('idiomark_fs_test_123')
      await adapter.write(file)

      const versions = await adapter.getVersions(file.id)

      // Filesystem adapter stores a single version per file
      expect(versions).toHaveLength(1)
      expect(versions[0].version).toBe('v1')
      expect(typeof versions[0].etag).toBe('string')
      expect(versions[0].size).toBeGreaterThan(0)
      expect(versions[0].createdAt).toBeInstanceOf(Date)
    })

    it('should return no versions for a non-existent file', async () => {
      const versions = await adapter.getVersions('non_existent')

      expect(versions).toEqual([])
    })
  })

  describe('health check', () => {
    it('should return healthy status with capacity for an existing root', async () => {
      await adapter.write(makeIdiomarkFile('idiomark_fs_test_123'))

      const health = await adapter.healthCheck()

      // StorageHealth contract (types.ts): { healthy, latency?, error?, capacity? }
      expect(health.healthy).toBe(true)
      expect(health.error).toBeUndefined()
      expect(health.latency).toBeGreaterThanOrEqual(0)
      expect(health.capacity?.used).toBeGreaterThan(0)
      expect(health.capacity?.total).toBeGreaterThanOrEqual(health.capacity?.used ?? 0)
    })

    it('should return unhealthy status for a missing root', async () => {
      const missingAdapter = new FilesystemAdapter({ rootDir: join(rootDir, 'does-not-exist') })

      const health = await missingAdapter.healthCheck()

      expect(health.healthy).toBe(false)
      expect(health.error).toBeDefined()
    })
  })

  describe('configuration', () => {
    it('should create the root directory when createDir is set', () => {
      const nested = join(rootDir, 'nested', 'idiomark')
      const created = new FilesystemAdapter({ rootDir: nested, createDir: true })

      expect(existsSync(nested)).toBe(true)
      expect(created.name).toBe('filesystem')
      expect(created.type).toBe('local')
    })

    it('should default the root directory to $HOME/.idiomark', async () => {
      const prevHome = process.env.HOME
      const prevUserProfile = process.env.USERPROFILE
      process.env.HOME = rootDir
      delete process.env.USERPROFILE

      try {
        const defaultAdapter = new FilesystemAdapter()
        await defaultAdapter.write(makeIdiomarkFile('idiomark_fs_default'))

        expect(existsSync(join(rootDir, '.idiomark', 'idiomark_fs_default.json'))).toBe(true)
      } finally {
        if (prevHome === undefined) delete process.env.HOME
        else process.env.HOME = prevHome
        if (prevUserProfile === undefined) delete process.env.USERPROFILE
        else process.env.USERPROFILE = prevUserProfile
      }
    })
  })
})
