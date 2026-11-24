# Idiomark Versioning

[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)](https://www.typescriptlang.org)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

Git-based version control for [Idiomark](https://github.com/idiomark/idiomarkengine) files with diff generation, merge support, and rollback capabilities.

## Features

- 📝 **Version History** - Full git-based version tracking for Idiomark files
- 🔀 **Branching** - Create and manage branches for parallel development
- 📊 **Diff Generation** - JSON patch, unified diff, and minimal formats
- 🔄 **3-Way Merge** - Automatic conflict detection and resolution
- ⏪ **Rollback** - Snapshot-based rollback to any previous version
- 🔌 **API Routes** - RESTful API for integration with web applications

## Installation

```bash
npm install @idiomark/versioning
```

## Quick Start

```typescript
import { createVersionControl } from '@idiomark/versioning'

// Initialize version control
const vc = await createVersionControl('./idiomark-repos')

// Commit a new version
const commit = await vc.commitVersion(
  'file-id',
  idiomarkFileContent,
  'Added new personality traits',
  { name: 'John Doe', email: 'john@example.com' }
)

// Get version history
const history = await vc.getHistory('file-id', { limit: 10 })

// Create a branch
await vc.createBranch('file-id', 'experiment-v2')

// Rollback to previous version
const rollbackManager = vc.createRollbackManager()
const result = await rollbackManager.rollback('file-id', commit.sha)
```

## Core Concepts

### Version Control

Each Idiomark file gets its own git repository for version tracking:

```typescript
import { createVersionControl } from '@idiomark/versioning'

const vc = await createVersionControl('./idiomark-repos')

// Commit changes
const commit = await vc.commitVersion(
  fileId,
  content,
  'Updated personality voice settings',
  { name: 'User', email: 'user@example.com' }
)

console.log(`Commit ${commit.shortSha}: ${commit.message}`)

// Get history
const history = await vc.getHistory(fileId, {
  limit: 20,
  order: 'desc',
  author: 'User'
})

// Get specific version
const version = await vc.getVersion(fileId, commit.sha)

// Create branch
await vc.createBranch(fileId, 'feature-branch')

// List branches
const branches = await vc.listBranches(fileId)

// Checkout branch
await vc.checkout(fileId, 'feature-branch')
```

### Diff Generation

Compare two versions of a Idiomark file:

```typescript
import { createDiffGenerator } from '@idiomark/versioning'

const diffGen = createDiffGenerator()

// Generate diff between commits
const diff = await diffGen.generateDiff(
  fromCommit.file.content,
  toCommit.file.content,
  {
    format: 'json',
    fromSha: fromCommit.sha,
    toSha: toCommit.sha
  }
)

console.log(`Changes: ${diff.summary.additions} additions, ${diff.summary.deletions} deletions`)

// Get JSON Patch (RFC 6902)
for (const change of diff.changes) {
  for (const op of change.jsonPatch || []) {
    console.log(`${op.op} ${op.path}`)
  }
}

// Unified diff format
const unified = diff.changes[0].unifiedDiff
```

### Merge & Conflict Resolution

Merge changes from different branches:

```typescript
import { createMergeEngine } from '@idiomark/versioning'

const mergeEngine = createMergeEngine()

// Three-way merge
const result = await mergeEngine.merge(
  baseContent,    // Common ancestor
  ourContent,     // Our changes
  theirContent,   // Their changes
  'auto'          // Strategy: auto, manual, ours, theirs, union
)

if (result.success) {
  console.log('Merge successful!')
} else {
  console.log(`Found ${result.conflicts.length} conflicts`)

  // Resolve conflicts manually
  for (const conflict of result.conflicts) {
    console.log(`Conflict at ${conflict.path}:`)
    console.log(`  Base: ${JSON.stringify(conflict.base)}`)
    console.log(`  Ours: ${JSON.stringify(conflict.ours)}`)
    console.log(`  Theirs: ${JSON.stringify(conflict.theirs)}`)
  }
}

// Auto-resolve with strategy
const { resolved, remaining } = await mergeEngine.autoResolve(
  result.conflicts,
  'ours'
)
```

### Rollback & Snapshots

Create snapshots and rollback to previous versions:

```typescript
import { createRollbackManager } from '@idiomark/versioning'

const rollbackManager = createRollbackManager('./idiomark-snapshots')

// Create a snapshot
const snapshot = await rollbackManager.createRollbackPoint(
  fileId,
  commit,
  'Stable version before major changes',
  'user-id'
)

// List rollback points
const points = await rollbackManager.listRollbackPoints(fileId)
for (const point of points) {
  console.log(`${point.timestamp}: ${point.description}`)
}

// Rollback to snapshot
const result = await rollbackManager.rollback(fileId, snapshot.id)
if (result.success) {
  console.log('Rolled back to', result.rolledBackTo)
}

// Rollback to specific commit
const result2 = await rollbackManager.rollback(fileId, commit.sha)

// Cleanup old snapshots
const cleanup = await rollbackManager.cleanup(fileId, {
  keepRecent: 10,
  maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
})
console.log(`Deleted ${cleanup.deleted} snapshots`)

// Get statistics
const stats = await rollbackManager.getRollbackStats(fileId)
console.log(`Total snapshots: ${stats.totalSnapshots}`)
console.log(`Total size: ${stats.totalSize} bytes`)
```

### Auto-Snapshots

Create automatic snapshots before major operations:

```typescript
import { createSnapshotManager } from '@idiomark/versioning'

const snapshotManager = createSnapshotManager()

// Auto-snapshot before update
const snapshot1 = await snapshotManager.createAutoSnapshot(
  fileId,
  currentContent,
  'pre-update'
)

// Auto-snapshot before merge
const snapshot2 = await snapshotManager.createAutoSnapshot(
  fileId,
  currentContent,
  'pre-merge'
)

// Auto-snapshot before conflict resolution
const snapshot3 = await snapshotManager.createAutoSnapshot(
  fileId,
  currentContent,
  'conflict'
)
```

## API Reference

### VersionControl

| Method | Description |
|--------|-------------|
| `getRepository(fileId)` | Get or create repository for a file |
| `commitVersion(fileId, content, message, author)` | Commit a new version |
| `getHistory(fileId, options)` | Get commit history |
| `getVersion(fileId, sha)` | Get specific version |
| `createBranch(fileId, name, startPoint)` | Create branch |
| `listBranches(fileId)` | List all branches |
| `checkout(fileId, branchOrSha)` | Checkout branch/commit |
| `getStatus(fileId)` | Get repository status |
| `deleteRepository(fileId)` | Delete repository |

### DiffGenerator

| Method | Description |
|--------|-------------|
| `generateDiff(from, to, options)` | Generate diff between two versions |
| `generateJSONPatch(from, to)` | Generate RFC 6902 JSON Patch |
| `generateUnifiedDiff(from, to)` | Generate unified diff format |

### MergeEngine

| Method | Description |
|--------|-------------|
| `merge(base, ours, theirs, strategy)` | Perform three-way merge |
| `mergeCommits(base, ours, theirs, strategy)` | Merge commits |
| `detectConflicts(ours, theirs, base)` | Detect conflicts |
| `resolveConflict(conflict, resolution)` | Resolve a conflict |
| `autoResolve(conflicts, strategy)` | Auto-resolve conflicts |

### RollbackManager

| Method | Description |
|--------|-------------|
| `createRollbackPoint(fileId, commit, description, createdBy)` | Create rollback point |
| `rollback(fileId, target)` | Rollback to snapshot/commit/date |
| `listRollbackPoints(fileId)` | List all rollback points |
| `deleteRollbackPoint(snapshotId)` | Delete a snapshot |
| `getRollbackStats(fileId)` | Get statistics |
| `cleanup(fileId, options)` | Cleanup old snapshots |

### SnapshotManager

| Method | Description |
|--------|-------------|
| `createSnapshot(fileId, commit, description, createdBy)` | Create snapshot |
| `createSnapshotFromContent(fileId, content, description, createdBy)` | Snapshot from content |
| `getSnapshot(snapshotId)` | Get snapshot by ID |
| `getSnapshotsForFile(fileId)` | Get all snapshots for file |
| `deleteSnapshot(snapshotId)` | Delete snapshot |
| `restoreSnapshot(snapshotId)` | Restore from snapshot |
| `createAutoSnapshot(fileId, content, reason)` | Create auto-snapshot |
| `cleanupOldSnapshots(fileId, keepRecent, maxAge)` | Cleanup old snapshots |

## REST API

The package includes REST API routes for integration with web applications:

```
GET    /api/versions/:fileId              - Get version history
GET    /api/versions/:fileId/:sha          - Get specific version
GET    /api/versions/:fileId/diff          - Get diff between versions
GET    /api/versions/:fileId/branches      - List branches
GET    /api/versions/:fileId/status        - Get repository status
GET    /api/versions/:fileId/rollback      - List rollback points
POST   /api/versions/:fileId/branch        - Create branch
POST   /api/versions/:fileId/merge         - Merge branches
POST   /api/versions/:fileId/rollback      - Rollback to version
POST   /api/versions/:fileId/snapshot      - Create snapshot
DELETE /api/snapshots/:snapshotId          - Delete snapshot
```

### API Example

```typescript
import { versionRoutes } from '@idiomark/versioning'
import express from 'express'

const app = express()
app.use(express.json())

// Register routes
for (const [route, handler] of Object.entries(versionRoutes)) {
  const [method, path] = route.split(' ')
  app[method.toLowerCase()](path, handler)
}

app.listen(3000)
```

## Types

### MergeStrategy

- `auto` - Auto-merge if possible, prefer content with more data
- `manual` - Require manual conflict resolution
- `ours` - Always prefer our changes
- `theirs` - Always prefer their changes
- `union` - Include both versions

### DiffFormat

- `json` - JSON Patch (RFC 6902) format
- `unified` - Unified diff format
- `minimal` - Minimal diff showing only changes

### HistoryOptions

```typescript
interface HistoryOptions {
  limit?: number          // Limit number of results
  offset?: number         // Offset for pagination
  includeContent?: boolean // Include file content
  branch?: string         // Filter by branch
  author?: string         // Filter by author
  since?: Date           // Since timestamp
  until?: Date           // Until timestamp
  order?: 'asc' | 'desc' // Sort order
}
```

## Integration with Idiomark Workflow

```typescript
import { createVersionControl } from '@idiomark/versioning'
import { IdiomarkFile } from '@idiomark/core'

const vc = await createVersionControl()

// Before updating a Idiomark file, create snapshot
const snapshot = await vc.createRollbackPoint(
  fileId,
  currentCommit,
  'Before updating personality domains'
)

// Update the file
idiomarkFile.personality.domains.push(newDomain)

// Commit changes
const newCommit = await vc.commitVersion(
  fileId,
  idiomarkFile,
  'Added new domain expertise',
  { name: 'User', email: 'user@example.com' }
)

// Something went wrong? Rollback
if (error) {
  await vc.rollback(fileId, snapshot.id)
}
```

## License

MIT License - see [LICENSE](LICENSE) for details.

## Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md).
