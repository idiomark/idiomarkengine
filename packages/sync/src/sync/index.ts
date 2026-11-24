/**
 * Idiomark Sync - Orchestration
 *
 * Pure sync orchestration for Idiomark file synchronization.
 *
 * The orchestrator compares local and remote state maps and moves files with
 * injected fetch/push functions, so it carries no storage or network
 * dependencies of its own — callers decide how state is read and written.
 */

// ============================================================================
// Types
// ============================================================================

/**
 * Sync state of a single file
 */
export interface SyncStateEntry {
  version: number
  timestamp: number
  hash: string
}

/**
 * Sync state map (file ID -> state entry)
 */
export type SyncStateMap = Record<string, SyncStateEntry>

/**
 * Diff between local and remote state
 */
export interface StateDiff {
  /**
   * Files that exist only locally
   */
  localOnly: string[]

  /**
   * Files that exist only remotely
   */
  remoteOnly: string[]

  /**
   * Files that exist on both sides but differ
   */
  modified: string[]

  /**
   * Files that exist on both sides and are identical
   */
  unchanged: string[]
}

/**
 * A detected sync conflict
 */
export interface SyncConflictInfo {
  fileId: string
  localVersion: number
  remoteVersion: number
  localHash: string
  remoteHash: string
  localTimestamp: number
  remoteTimestamp: number
}

/**
 * Result of a pull operation
 */
export interface PullResult {
  filesPulled: number
  errors: string[]
}

/**
 * Result of a push operation
 */
export interface PushResult {
  filesPushed: number
  errors: string[]
}

/**
 * Result of a bidirectional sync
 */
export interface SyncResult {
  filesPulled: number
  filesPushed: number
  errors: string[]
}

/**
 * Orchestrator options
 */
export interface SyncOptions {
  /**
   * Maximum attempts per pushed file (default 3)
   */
  maxRetries?: number

  /**
   * Delay between push retries in milliseconds (default 100)
   */
  retryDelay?: number

  /**
   * Per-operation timeout in milliseconds (unused placeholder for transport
   * implementations; the orchestrator itself delegates to injected functions)
   */
  timeout?: number
}

/**
 * Fetches the current content of a remote file
 */
export type RemoteFileFetcher = (fileId: string) => Promise<unknown>

/**
 * Pushes a local file change to the remote
 */
export type RemoteFilePusher = (fileId: string, entry: SyncStateEntry) => Promise<unknown>

// ============================================================================
// Sync Orchestrator
// ============================================================================

/**
 * Main sync orchestrator
 */
export class SyncOrchestrator {
  private readonly options: Required<Pick<SyncOptions, 'maxRetries' | 'retryDelay'>> & SyncOptions

  constructor(options: SyncOptions = {}) {
    this.options = {
      maxRetries: options.maxRetries ?? 3,
      retryDelay: options.retryDelay ?? 100,
      timeout: options.timeout
    }
  }

  /**
   * Compare local and remote state maps
   */
  async compareStates(local: SyncStateMap, remote: SyncStateMap): Promise<StateDiff> {
    const diff: StateDiff = {
      localOnly: [],
      remoteOnly: [],
      modified: [],
      unchanged: []
    }

    for (const [fileId, localEntry] of Object.entries(local)) {
      const remoteEntry = remote[fileId]

      if (!remoteEntry) {
        diff.localOnly.push(fileId)
      } else if (remoteEntry.hash !== localEntry.hash) {
        diff.modified.push(fileId)
      } else {
        diff.unchanged.push(fileId)
      }
    }

    for (const fileId of Object.keys(remote)) {
      if (!local[fileId]) {
        diff.remoteOnly.push(fileId)
      }
    }

    return diff
  }

  /**
   * Detect conflicting files
   *
   * A conflict occurs when both sides have the same version but different
   * content hashes — neither side can win by version comparison. When the
   * versions differ, the higher version is authoritative and no conflict is
   * reported.
   */
  async detectConflicts(local: SyncStateMap, remote: SyncStateMap): Promise<SyncConflictInfo[]> {
    const conflicts: SyncConflictInfo[] = []

    for (const [fileId, localEntry] of Object.entries(local)) {
      const remoteEntry = remote[fileId]

      if (!remoteEntry) {
        continue
      }

      if (localEntry.version === remoteEntry.version && localEntry.hash !== remoteEntry.hash) {
        conflicts.push({
          fileId,
          localVersion: localEntry.version,
          remoteVersion: remoteEntry.version,
          localHash: localEntry.hash,
          remoteHash: remoteEntry.hash,
          localTimestamp: localEntry.timestamp,
          remoteTimestamp: remoteEntry.timestamp
        })
      }
    }

    return conflicts
  }

  /**
   * Perform pull sync (fetch remote-only files from the server)
   */
  async pull(
    local: SyncStateMap,
    remote: SyncStateMap,
    fetchFn: RemoteFileFetcher
  ): Promise<PullResult> {
    const diff = await this.compareStates(local, remote)

    const filesPulled: string[] = []
    const errors: string[] = []

    for (const fileId of diff.remoteOnly) {
      try {
        await fetchFn(fileId)
        filesPulled.push(fileId)
      } catch (error) {
        errors.push((error as Error).message)
      }
    }

    return { filesPulled: filesPulled.length, errors }
  }

  /**
   * Perform push sync (send local changes to the server)
   *
   * Files already present on the remote with an identical hash are skipped.
   * Failed pushes are retried up to `maxRetries` attempts with `retryDelay`
   * between attempts.
   */
  async push(
    localChanges: SyncStateMap,
    remote: SyncStateMap,
    pushFn: RemoteFilePusher
  ): Promise<PushResult> {
    const filesPushed: string[] = []
    const errors: string[] = []

    for (const [fileId, entry] of Object.entries(localChanges)) {
      const remoteEntry = remote[fileId]

      // Already synced — nothing to push
      if (remoteEntry && remoteEntry.hash === entry.hash) {
        continue
      }

      let pushed = false

      for (let attempt = 1; attempt <= this.options.maxRetries; attempt++) {
        try {
          await pushFn(fileId, entry)
          pushed = true
          break
        } catch (error) {
          if (attempt === this.options.maxRetries) {
            errors.push((error as Error).message)
          } else {
            await new Promise(resolve => setTimeout(resolve, this.options.retryDelay))
          }
        }
      }

      if (pushed) {
        filesPushed.push(fileId)
      }
    }

    return { filesPushed: filesPushed.length, errors }
  }

  /**
   * Perform bidirectional sync
   *
   * Pulls remote-only files and pushes local-only files plus modified files
   * whose local version is not older than the remote version (a newer remote
   * version wins and is left to `pull`/conflict resolution).
   */
  async sync(
    local: SyncStateMap,
    remote: SyncStateMap,
    fetchFn: RemoteFileFetcher,
    pushFn: RemoteFilePusher
  ): Promise<SyncResult> {
    const pullResult = await this.pull(local, remote, fetchFn)

    const pushable: SyncStateMap = {}

    for (const fileId of Object.keys(local)) {
      const localEntry = local[fileId]
      const remoteEntry = remote[fileId]

      if (!remoteEntry) {
        pushable[fileId] = localEntry
      } else if (remoteEntry.hash !== localEntry.hash && localEntry.version >= remoteEntry.version) {
        pushable[fileId] = localEntry
      }
    }

    const pushResult = await this.push(pushable, remote, pushFn)

    return {
      filesPulled: pullResult.filesPulled,
      filesPushed: pushResult.filesPushed,
      errors: [...pullResult.errors, ...pushResult.errors]
    }
  }
}

// ============================================================================
// Factory Functions
// ============================================================================

/**
 * Create sync orchestrator
 */
export function createSyncOrchestrator(options?: SyncOptions): SyncOrchestrator {
  return new SyncOrchestrator(options)
}
