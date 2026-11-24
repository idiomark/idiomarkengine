/**
 * Idiomark Versioning Types
 *
 * Git-based version control for Idiomark files
 */

import { z } from 'zod'

// ============================================================================
// Type Definitions
// ============================================================================

/**
 * Version control operation types
 */
export type VersionOperation =
  | 'commit'
  | 'branch'
  | 'merge'
  | 'checkout'
  | 'revert'
  | 'diff'
  | 'log'

/**
 * Merge strategy
 */
export type MergeStrategy =
  | 'auto'          // Auto-merge if possible
  | 'manual'        // Require manual conflict resolution
  | 'ours'          // Always prefer our changes
  | 'theirs'         // Always prefer their changes
  | 'union'          // Include both versions

/**
 * Diff format
 */
export type DiffFormat = 'json' | 'unified' | 'minimal'

/**
 * Commit information
 */
export interface Commit {
  /** Commit hash (SHA) */
  sha: string

  /** Abbreviated commit hash (7 chars) */
  shortSha: string

  /** Commit message */
  message: string

  /** Commit author */
  author: CommitAuthor

  /** Commit timestamp */
  timestamp: Date

  /** Parent commit hashes */
  parents: string[]

  /** Idiomark file state at this commit */
  file: IdiomarkFileState

  /** Branch names pointing to this commit */
  branches: string[]

  /** Tags pointing to this commit */
  tags: string[]
}

/**
 * Commit author info
 */
export interface CommitAuthor {
  /** Author name */
  name: string

  /** Email address */
  email: string

  /** Author identifier (user ID) */
  userId?: string
}

/**
 * Idiomark file state at a commit
 */
export interface IdiomarkFileState {
  /** File ID */
  id: string

  /** File content (optional for large files) */
  content?: IdiomarkFileContent

  /** Content hash for verification (optional when state is a summary, e.g. history listings) */
  contentHash?: string

  /** File size in bytes (optional when state is a summary, e.g. history listings) */
  size?: number

  /** Metadata change summary */
  metadataSummary?: MetadataChange

  /** Personality change summary */
  personalitySummary?: PersonalityChange
}

/**
 * Idiomark file content
 */
export interface IdiomarkFileContent {
  /** Idiomark protocol version */
  idiomark: string

  /** Creation timestamp */
  created: string

  /** Last update timestamp */
  updated: string

  /** File metadata */
  metadata?: Record<string, unknown>

  /** Personality data */
  personality?: Record<string, unknown>

  /** Digital signature */
  signature?: string
}

/**
 * Metadata change summary
 */
export interface MetadataChange {
  /** Fields that were added */
  added?: string[]

  /** Fields that were removed */
  removed?: string[]

  /** Fields that were modified */
  modified?: string[]
}

/**
 * Personality change summary
 */
export interface PersonalityChange {
  /** Voice changes */
  voice?: {
    added?: string[]
    removed?: string[]
    modified?: string[]
  }

  /** Pattern changes */
  patterns?: {
    added?: string[]
    removed?: string[]
    modified?: string[]
  }

  /** Domain changes */
  domains?: {
    added?: DomainChange[]
    removed?: DomainChange[]
    modified?: DomainChange[]
  }

  /** Value changes */
  values?: {
    added?: ValueChange[]
    removed?: ValueChange[]
    modified?: ValueChange[]
  }
}

/**
 * Domain change
 */
export interface DomainChange {
  name: string
  action: 'added' | 'removed' | 'modified'
  oldConfidence?: number
  newConfidence?: number
}

/**
 * Value change
 */
export interface ValueChange {
  name: string
  action: 'added' | 'removed' | 'modified'
  oldSentiment?: string
  newSentiment?: string
  oldConfidence?: number
  newConfidence?: number
}

/**
 * Branch information
 */
export interface Branch {
  /** Branch name */
  name: string

  /** Branch type */
  type: 'main' | 'feature' | 'release'

  /** Head commit SHA */
  head: string

  /** Branch creation timestamp */
  createdAt: Date

  /** Last update timestamp */
  updatedAt: Date

  /** Is branch protected (cannot be deleted) */
  protected: boolean

  /** Number of commits ahead/behind main branch */
  ahead?: number
  behind?: number
}

/**
 * Diff result between two commits
 */
export interface Diff {
  /** From commit SHA */
  fromSha: string

  /** To commit SHA */
  toSha: string

  /** Diff format */
  format: DiffFormat

  /** File changes */
  changes: FileChange[]

  /** Summary statistics */
  summary: DiffSummary

  /** Generated timestamp */
  timestamp: Date
}

/**
 * File change in diff
 */
export interface FileChange {
  /** Change type */
  type: 'added' | 'modified' | 'deleted'

  /** File path/identifier */
  path: string

  /** Old content (for modifications/deletions) */
  oldContent?: IdiomarkFileContent

  /** New content (for additions/modifications) */
  newContent?: IdiomarkFileContent

  /** Unified diff */
  unifiedDiff?: string

  /** JSON patch (RFC 6902) */
  jsonPatch?: Array<{
    op: 'add' | 'remove' | 'replace' | 'move' | 'copy' | 'test'
    path: string
    value?: unknown
    old?: unknown
  }>
}

/**
 * Diff summary statistics
 */
export interface DiffSummary {
  /** Total files changed */
  filesChanged: number

  /** Number of additions */
  additions: number

  /** Number of deletions */
  deletions: number

  /** Number of modifications */
  modifications: number
}

/**
 * Merge result
 */
export interface MergeResult {
  /** Merge success status */
  success: boolean

  /** Resulting commit SHA */
  sha?: string

  /** Merge strategy used */
  strategy: MergeStrategy

  /** Conflicts detected */
  conflicts: MergeConflict[]

  /** Number of commits merged */
  commitsMerged: number
}

/**
 * Merge conflict
 */
export interface MergeConflict {
  /** Conflict type */
  type: 'content' | 'metadata' | 'personality'

  /** Field path to conflict */
  path: string

  /** Our version */
  ours: unknown

  /** Their version */
  theirs: unknown

  /** Base version */
  base: unknown

  /** Resolution (if resolved) */
  resolution?: 'ours' | 'theirs' | 'custom'
}

/**
 * Rollback snapshot
 */
export interface RollbackSnapshot {
  /** Snapshot ID */
  id: string

  /** File ID this snapshot is for */
  fileId: string

  /** Commit SHA this snapshot represents */
  commitSha: string

  /** Snapshot timestamp */
  timestamp: Date

  /** Snapshot description */
  description?: string

  /** Snapshot creator */
  createdBy: string

  /** File content at snapshot */
  content: IdiomarkFileContent
}

/**
 * Version history query options
 */
export interface HistoryOptions {
  /** Limit number of results */
  limit?: number

  /** Offset for pagination */
  offset?: number

  /** Include file content (can be large) */
  includeContent?: boolean

  /** Filter by branch */
  branch?: string

  /** Filter by author */
  author?: string

  /** Since timestamp */
  since?: Date

  /** Until timestamp */
  until?: Date

  /** Sort order */
  order?: 'asc' | 'desc'
}

// ============================================================================
// Zod Schemas
// ============================================================================

export const CommitSchema = z.object({
  sha: z.string(),
  shortSha: z.string().length(7),
  message: z.string(),
  author: z.object({
    name: z.string(),
    email: z.string().email(),
    userId: z.string().optional()
  }),
  timestamp: z.date(),
  parents: z.array(z.string()),
  file: z.object({
    id: z.string(),
    content: z.any().optional(),
    contentHash: z.string().optional(),
    size: z.number().int().nonnegative().optional(),
    metadataSummary: z.object({
      added: z.array(z.string()).optional(),
      removed: z.array(z.string()).optional(),
      modified: z.array(z.string()).optional()
    }).optional(),
    personalitySummary: z.object({
      voice: z.object({
        added: z.array(z.string()).optional(),
        removed: z.array(z.string()).optional(),
        modified: z.array(z.string()).optional()
      }).optional(),
      patterns: z.object({
        added: z.array(z.string()).optional(),
        removed: z.array(z.string()).optional(),
        modified: z.array(z.string()).optional()
      }).optional(),
      domains: z.array(z.object({
        name: z.string(),
        action: z.enum(['added', 'removed', 'modified']),
        oldConfidence: z.number().optional(),
        newConfidence: z.number().optional()
      })).optional(),
      values: z.array(z.object({
        name: z.string(),
        action: z.enum(['added', 'removed', 'modified']),
        oldSentiment: z.enum(['positive', 'negative', 'neutral']).optional(),
        newSentiment: z.enum(['positive', 'negative', 'neutral']).optional(),
        oldConfidence: z.number().optional(),
        newConfidence: z.number().optional()
      })).optional()
    }).optional()
  }),
  branches: z.array(z.string()),
  tags: z.array(z.string())
})

export const BranchSchema = z.object({
  name: z.string().regex(/^[a-zA-Z0-9/_-]+$/),
  type: z.enum(['main', 'feature', 'release']),
  head: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
  protected: z.boolean(),
  ahead: z.number().int().optional(),
  behind: z.number().int().optional()
})

export const DiffSchema = z.object({
  fromSha: z.string(),
  toSha: z.string(),
  format: z.enum(['json', 'unified', 'minimal']),
  changes: z.array(z.object({
    type: z.enum(['added', 'modified', 'deleted']),
    path: z.string(),
    oldContent: z.any().optional(),
    newContent: z.any().optional(),
    unifiedDiff: z.string().optional(),
    jsonPatch: z.array(z.object({
      op: z.enum(['add', 'remove', 'replace', 'move', 'copy', 'test']),
      path: z.string(),
      value: z.any().optional(),
      old: z.any().optional()
    }))
  })),
  summary: z.object({
    filesChanged: z.number().int().nonnegative(),
    additions: z.number().int().nonnegative(),
    deletions: z.number().int().nonnegative(),
    modifications: z.number().int().nonnegative()
  }),
  timestamp: z.date()
})

export const MergeResultSchema = z.object({
  success: z.boolean(),
  sha: z.string().optional(),
  strategy: z.enum(['auto', 'manual', 'ours', 'theirs', 'union']),
  conflicts: z.array(z.object({
    type: z.enum(['content', 'metadata', 'personality']),
    path: z.string(),
    ours: z.any(),
    theirs: z.any(),
    base: z.any(),
    resolution: z.enum(['ours', 'theirs', 'custom']).optional()
  })),
  commitsMerged: z.number().int().nonnegative()
})

export const RollbackSnapshotSchema = z.object({
  id: z.string().uuid(),
  fileId: z.string(),
  commitSha: z.string(),
  timestamp: z.date(),
  description: z.string().optional(),
  createdBy: z.string(),
  content: z.any()
})
