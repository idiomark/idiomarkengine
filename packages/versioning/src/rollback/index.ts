/**
 * Idiomark Versioning - Rollback & Snapshot Management
 *
 * Create and manage rollback snapshots for Idiomark files
 */

import { v4 as uuidv4 } from 'uuid'
import { join } from 'path'
import type {
  RollbackSnapshot,
  IdiomarkFileContent,
  Commit
} from '../types.js'

// ============================================================================
// Snapshot Manager
// ============================================================================

/**
 * Snapshot manager for Idiomark file rollback
 */
export class SnapshotManager {
  private readonly snapshotsPath: string
  private readonly snapshots: Map<string, RollbackSnapshot> = new Map()

  constructor(snapshotsPath: string = './idiomark-snapshots') {
    this.snapshotsPath = snapshotsPath
  }

  /**
   * Create a snapshot from a commit
   */
  async createSnapshot(
    fileId: string,
    commit: Commit,
    description?: string,
    createdBy?: string
  ): Promise<RollbackSnapshot> {
    const snapshot: RollbackSnapshot = {
      id: uuidv4(),
      fileId,
      commitSha: commit.sha,
      timestamp: new Date(),
      description: description || this.generateDescription(commit),
      createdBy: createdBy || 'system',
      content: commit.file.content || this.createEmptyContent()
    }

    // Store in memory
    this.snapshots.set(snapshot.id, snapshot)

    // Persist to disk
    await this.persistSnapshot(snapshot)

    return snapshot
  }

  /**
   * Create a snapshot from file content
   */
  async createSnapshotFromContent(
    fileId: string,
    content: IdiomarkFileContent,
    description?: string,
    createdBy?: string
  ): Promise<RollbackSnapshot> {
    const snapshot: RollbackSnapshot = {
      id: uuidv4(),
      fileId,
      commitSha: (content as any).version || 'unknown',
      timestamp: new Date(),
      description,
      createdBy: createdBy || 'system',
      content
    }

    // Store in memory
    this.snapshots.set(snapshot.id, snapshot)

    // Persist to disk
    await this.persistSnapshot(snapshot)

    return snapshot
  }

  /**
   * Get a snapshot by ID
   */
  async getSnapshot(snapshotId: string): Promise<RollbackSnapshot | null> {
    // Check memory first
    if (this.snapshots.has(snapshotId)) {
      return this.snapshots.get(snapshotId)!
    }

    // Load from disk
    const snapshot = await this.loadSnapshot(snapshotId)

    if (snapshot) {
      this.snapshots.set(snapshotId, snapshot)
    }

    return snapshot
  }

  /**
   * Get all snapshots for a file
   */
  async getSnapshotsForFile(fileId: string): Promise<RollbackSnapshot[]> {
    const fileSnapshots: RollbackSnapshot[] = []

    for (const snapshot of this.snapshots.values()) {
      if (snapshot.fileId === fileId) {
        fileSnapshots.push(snapshot)
      }
    }

    // Load from disk
    const diskSnapshots = await this.loadSnapshotsForFile(fileId)

    for (const snapshot of diskSnapshots) {
      if (!this.snapshots.has(snapshot.id)) {
        this.snapshots.set(snapshot.id, snapshot)
        fileSnapshots.push(snapshot)
      }
    }

    // Sort by timestamp descending
    return fileSnapshots.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
  }

  /**
   * Delete a snapshot
   */
  async deleteSnapshot(snapshotId: string): Promise<boolean> {
    // Remove from memory
    this.snapshots.delete(snapshotId)

    // Remove from disk
    return await this.removeSnapshot(snapshotId)
  }

  /**
   * Delete all snapshots for a file
   */
  async deleteSnapshotsForFile(fileId: string): Promise<number> {
    const snapshots = await this.getSnapshotsForFile(fileId)
    let deleted = 0

    for (const snapshot of snapshots) {
      if (await this.deleteSnapshot(snapshot.id)) {
        deleted++
      }
    }

    return deleted
  }

  /**
   * Restore from a snapshot
   */
  async restoreSnapshot(snapshotId: string): Promise<IdiomarkFileContent | null> {
    const snapshot = await this.getSnapshot(snapshotId)

    if (!snapshot) {
      return null
    }

    // Return the content
    return snapshot.content
  }

  /**
   * Create automatic snapshot before major changes
   */
  async createAutoSnapshot(
    fileId: string,
    content: IdiomarkFileContent,
    reason: 'pre-update' | 'pre-merge' | 'pre-delete' | 'conflict'
  ): Promise<RollbackSnapshot> {
    const description = this.generateAutoDescription(reason)
    const createdBy = 'system:auto-snapshot'

    return await this.createSnapshotFromContent(fileId, content, description, createdBy)
  }

  /**
   * Cleanup old snapshots
   */
  async cleanupOldSnapshots(
    fileId: string,
    keepRecent: number = 10,
    maxAge: number = 30 * 24 * 60 * 60 * 1000 // 30 days
  ): Promise<number> {
    const snapshots = await this.getSnapshotsForFile(fileId)
    const now = Date.now()
    let cleaned = 0

    for (const snapshot of snapshots) {
      const age = now - snapshot.timestamp.getTime()

      // Keep recent snapshots
      if (cleaned < snapshots.length - keepRecent) {
        // Keep snapshots newer than maxAge
        if (age > maxAge) {
          // Don't delete user-created snapshots
          if (!snapshot.createdBy.startsWith('system:')) {
            continue
          }

          await this.deleteSnapshot(snapshot.id)
          cleaned++
        }
      }
    }

    return cleaned
  }

  /**
   * Get snapshot statistics
   */
  async getSnapshotStats(fileId?: string): Promise<SnapshotStats> {
    let snapshots: RollbackSnapshot[]

    if (fileId) {
      snapshots = await this.getSnapshotsForFile(fileId)
    } else {
      snapshots = Array.from(this.snapshots.values())
    }

    const totalSnapshots = snapshots.length
    const totalSize = snapshots.reduce((sum, s) => sum + JSON.stringify(s.content).length, 0)
    const oldestSnapshot = snapshots.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())[0]
    const newestSnapshot = snapshots.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())[0]

    const userCreated = snapshots.filter(s => !s.createdBy.startsWith('system:')).length
    const autoCreated = snapshots.filter(s => s.createdBy.startsWith('system:')).length

    return {
      totalSnapshots,
      totalSize,
      oldestSnapshot: oldestSnapshot?.timestamp,
      newestSnapshot: newestSnapshot?.timestamp,
      userCreated,
      autoCreated
    }
  }

  // ========================================================================
  // Private Methods
  // ========================================================================

  private generateDescription(commit: Commit): string {
    const date = commit.timestamp.toLocaleDateString()
    const time = commit.timestamp.toLocaleTimeString()
    const message = commit.message.substring(0, 50)

    return `${date} ${time}: ${message}${message.length >= 50 ? '...' : ''}`
  }

  private generateAutoDescription(reason: 'pre-update' | 'pre-merge' | 'pre-delete' | 'conflict'): string {
    const now = new Date()

    switch (reason) {
      case 'pre-update':
        return `Auto-snapshot before update (${now.toLocaleString()})`
      case 'pre-merge':
        return `Auto-snapshot before merge (${now.toLocaleString()})`
      case 'pre-delete':
        return `Auto-snapshot before delete (${now.toLocaleString()})`
      case 'conflict':
        return `Auto-snapshot before conflict resolution (${now.toLocaleString()})`
    }
  }

  private createEmptyContent(): IdiomarkFileContent {
    return {
      idiomark: '1.0.0',
      created: new Date().toISOString(),
      updated: new Date().toISOString(),
      metadata: {},
      personality: {}
    }
  }

  private async persistSnapshot(snapshot: RollbackSnapshot): Promise<void> {
    const filePath = join(this.snapshotsPath, `${snapshot.id}.json`)

    await Bun.write(filePath, JSON.stringify(snapshot, null, 2))
  }

  private async loadSnapshot(snapshotId: string): Promise<RollbackSnapshot | null> {
    try {
      const filePath = join(this.snapshotsPath, `${snapshotId}.json`)
      const file = Bun.file(filePath)

      if (!file.exists) {
        return null
      }

      const content = await file.text()
      return JSON.parse(content) as RollbackSnapshot
    } catch {
      return null
    }
  }

  private async loadSnapshotsForFile(fileId: string): Promise<RollbackSnapshot[]> {
    const snapshots: RollbackSnapshot[] = []

    try {
      // Read all snapshot files
      const files = Bun.glob(`${this.snapshotsPath}/*.json`)

      for (const filePath of files) {
        try {
          const file = Bun.file(filePath)
          const content = await file.text()
          const snapshot = JSON.parse(content) as RollbackSnapshot

          if (snapshot.fileId === fileId) {
            snapshots.push(snapshot)
          }
        } catch {
          // Skip invalid files
        }
      }
    } catch {
      // Directory doesn't exist yet
    }

    return snapshots
  }

  private async removeSnapshot(snapshotId: string): Promise<boolean> {
    try {
      const filePath = join(this.snapshotsPath, `${snapshotId}.json`)
      await Bun.rm(filePath)

      return true
    } catch {
      return false
    }
  }
}

// ============================================================================
// Rollback Manager
// ============================================================================

/**
 * Rollback manager for Idiomark files
 */
export class RollbackManager {
  private readonly snapshotManager: SnapshotManager

  constructor(snapshotsPath?: string) {
    this.snapshotManager = new SnapshotManager(snapshotsPath)
  }

  /**
   * Create a rollback point
   */
  async createRollbackPoint(
    fileId: string,
    commit: Commit,
    description?: string,
    createdBy?: string
  ): Promise<RollbackSnapshot> {
    return await this.snapshotManager.createSnapshot(fileId, commit, description, createdBy)
  }

  /**
   * Rollback to a snapshot
   */
  async rollback(
    fileId: string,
    target: string | Date | Commit
  ): Promise<RollbackResult> {
    let snapshot: RollbackSnapshot | null = null

    if (typeof target === 'string') {
      // Snapshot ID
      snapshot = await this.snapshotManager.getSnapshot(target)
    } else if (target instanceof Date) {
      // Find snapshot nearest to date
      const snapshots = await this.snapshotManager.getSnapshotsForFile(fileId)
      const targetTime = target.getTime()

      snapshot = snapshots.reduce((closest, current) => {
        const currentDiff = Math.abs(current.timestamp.getTime() - targetTime)
        const closestDiff = closest ? Math.abs(closest.timestamp.getTime() - targetTime) : Infinity

        return currentDiff < closestDiff ? current : closest
      }, null as RollbackSnapshot | null)
    } else {
      // Commit - create snapshot from commit
      snapshot = await this.snapshotManager.createSnapshot(
        fileId,
        target,
        `Rollback to commit ${target.shortSha}`
      )
    }

    if (!snapshot) {
      return {
        success: false,
        content: null,
        snapshotId: null,
        error: 'Snapshot not found'
      }
    }

    const content = await this.snapshotManager.restoreSnapshot(snapshot.id)

    return {
      success: true,
      content,
      snapshotId: snapshot.id,
      rolledBackTo: snapshot.timestamp
    }
  }

  /**
   * List rollback points
   */
  async listRollbackPoints(fileId: string): Promise<RollbackPoint[]> {
    const snapshots = await this.snapshotManager.getSnapshotsForFile(fileId)

    return snapshots.map(s => ({
      id: s.id,
      timestamp: s.timestamp,
      description: s.description || '',
      createdBy: s.createdBy,
      commitSha: s.commitSha
    }))
  }

  /**
   * Delete a rollback point
   */
  async deleteRollbackPoint(snapshotId: string): Promise<boolean> {
    return await this.snapshotManager.deleteSnapshot(snapshotId)
  }

  /**
   * Get rollback statistics
   */
  async getRollbackStats(fileId: string): Promise<SnapshotStats> {
    return await this.snapshotManager.getSnapshotStats(fileId)
  }

  /**
   * Cleanup old rollback points
   */
  async cleanup(fileId: string, options?: CleanupOptions): Promise<CleanupResult> {
    const keepRecent = options?.keepRecent || 10
    const maxAge = options?.maxAge || 30 * 24 * 60 * 60 * 1000

    const deleted = await this.snapshotManager.cleanupOldSnapshots(fileId, keepRecent, maxAge)
    const remaining = await this.snapshotManager.getSnapshotStats(fileId)

    return {
      deleted,
      remaining: remaining.totalSnapshots
    }
  }
}

// ============================================================================
// Types
// ============================================================================

/**
 * Rollback result
 */
export interface RollbackResult {
  success: boolean
  content: IdiomarkFileContent | null
  snapshotId: string | null
  rolledBackTo?: Date
  error?: string
}

/**
 * Rollback point
 */
export interface RollbackPoint {
  id: string
  timestamp: Date
  description: string
  createdBy: string
  commitSha: string
}

/**
 * Snapshot statistics
 */
export interface SnapshotStats {
  totalSnapshots: number
  totalSize: number
  oldestSnapshot?: Date
  newestSnapshot?: Date
  userCreated: number
  autoCreated: number
}

/**
 * Cleanup options
 */
export interface CleanupOptions {
  keepRecent?: number
  maxAge?: number
}

/**
 * Cleanup result
 */
export interface CleanupResult {
  deleted: number
  remaining: number
}

// ============================================================================
// Factory Functions
// ============================================================================

/**
 * Create a snapshot manager
 */
export function createSnapshotManager(snapshotsPath?: string): SnapshotManager {
  return new SnapshotManager(snapshotsPath)
}

/**
 * Create a rollback manager
 */
export function createRollbackManager(snapshotsPath?: string): RollbackManager {
  return new RollbackManager(snapshotsPath)
}
