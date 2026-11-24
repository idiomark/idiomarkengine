/**
 * Idiomark Versioning - Main Export
 *
 * Git-based version control for Idiomark files with diff, merge, and rollback
 */

// ============================================================================
// Types
// ============================================================================

export type {
  // Operation types
  VersionOperation,
  MergeStrategy,
  DiffFormat,

  // Core types
  Commit,
  CommitAuthor,
  IdiomarkFileState,
  IdiomarkFileContent,
  MetadataChange,
  PersonalityChange,
  DomainChange,
  ValueChange,

  // Branch
  Branch,

  // Diff
  Diff,
  FileChange,
  DiffSummary,

  // Merge
  MergeResult,
  MergeConflict,

  // Rollback
  RollbackSnapshot,
  HistoryOptions
} from './types.js'

// ============================================================================
// Git Operations
// ============================================================================

export {
  GitRepository,
  VersionControl,
  createVersionControl
} from './git/index.js'

export type { GitStatus } from './git/index.js'

// ============================================================================
// Diff Generation
// ============================================================================

export {
  DiffGenerator,
  createDiffGenerator
} from './diff/index.js'

export type { DiffOptions } from './diff/index.js'

// ============================================================================
// Merge Engine
// ============================================================================

export {
  MergeEngine,
  MergeResultBuilder,
  createMergeEngine,
  createMergeResultBuilder
} from './merge/index.js'

// ============================================================================
// Rollback & Snapshots
// ============================================================================

export {
  SnapshotManager,
  RollbackManager,
  createSnapshotManager,
  createRollbackManager
} from './rollback/index.js'

export type {
  RollbackResult,
  RollbackPoint,
  SnapshotStats,
  CleanupOptions,
  CleanupResult
} from './rollback/index.js'

// ============================================================================
// API Routes
// ============================================================================

export {
  getHistory,
  getVersion,
  getDiff,
  createBranch,
  listBranches,
  merge,
  rollback,
  listRollbackPoints,
  createSnapshot,
  deleteSnapshot,
  getStatus,
  GET_history,
  POST_operation,
  versionRoutes
} from './api/routes.js'
