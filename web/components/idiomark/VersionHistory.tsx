/**
 * Idiomark Version History Component
 *
 * Display and navigate version history for Idiomark files
 */

'use client'

import { useState, useEffect } from 'react'

// ============================================================================
// Types
// ============================================================================

interface Commit {
  sha: string
  shortSha: string
  message: string
  author: {
    name: string
    email: string
  }
  timestamp: string
  file: any
}

interface VersionHistoryProps {
  fileId: string
  commits?: Commit[]
  loading?: boolean
  onRestore?: (commit: Commit) => void
  onCompare?: (from: Commit | null, to: Commit | null) => void
}

interface VersionListProps {
  commits: Commit[]
  selectedCommit?: Commit | null
  onSelect?: (commit: Commit) => void
  onRestore?: (commit: Commit) => void
  onCompare: (from: Commit | null, to: Commit | null) => void
}

// ============================================================================
// Version History Component
// ============================================================================

/**
 * Version history panel for a single file
 */
export function VersionHistory({ fileId, commits, loading, onRestore, onCompare }: VersionHistoryProps) {
  const [selectedCommit, setSelectedCommit] = useState<Commit | null>(null)
  const [viewMode, setViewMode] = useState<'list' | 'timeline' | 'tree'>('list')

  useEffect(() => {
    setSelectedCommit(commits?.[0] || null)
  }, [fileId, commits])

  const handleRestore = () => {
    if (selectedCommit && onRestore) {
      onRestore(selectedCommit)
    }
  }

  const handleCompare = () => {
    if (onCompare && selectedCommit) {
      onCompare(null, selectedCommit)
    }
  }

  return (
    <div className="idiomark-version-history" data-file-id={fileId}>
      {/* Header */}
      <div className="version-history-header">
        <h3>Version History</h3>
        <button onClick={() => setViewMode(viewMode === 'list' ? 'timeline' : 'list')}>
          Switch to {viewMode === 'list' ? 'timeline' : 'tree'} view
        </button>
        <div className="version-count">
          {commits?.length || 0} versions
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="version-loading">Loading...</div>
      ) : viewMode === 'tree' ? (
        <VersionTree commits={commits || []} selectedCommit={selectedCommit} onSelect={setSelectedCommit} onCompare={handleCompare} />
      ) : (
        <VersionTimeline commits={commits || []} selectedCommit={selectedCommit} onRestore={handleRestore} onCompare={handleCompare} />
      )}
    </div>
  )
}

// ============================================================================
// Sub-Components
// ============================================================================

/**
 * Tree view of version history
 */
function VersionTree({ commits, selectedCommit, onSelect, onCompare }: VersionListProps) {
  return (
    <div className="version-tree">
      {commits.map((commit, index) => (
        <div
          key={commit.sha}
          className={`commit-item ${selectedCommit?.sha === commit.sha ? 'selected' : ''}`}
          onClick={() => onSelect?.(commit)}
        >
            <div className="commit-sha">{commit.shortSha}</div>
            <div className="commit-message">{commit.message}</div>
            <div className="commit-author">{commit.author.name}</div>
            <div className="commit-timestamp">
              {new Date(commit.timestamp).toLocaleString()}
            </div>
        </div>
      ))}
    </div>
  )
}

/**
 * Timeline view of version history
 */
function VersionTimeline({ commits, selectedCommit, onRestore, onCompare }: VersionListProps) {
  return (
    <div className="version-timeline">
      {commits.map((commit, index) => (
        <div
          key={commit.sha}
          className={`commit-item ${selectedCommit?.sha === commit.sha ? 'selected' : ''}`}
          onClick={() => onRestore?.(commit)}
        >
          <div className="commit-marker"></div>
          <div className="commit-content">
            <div className="commit-sha">{commit.shortSha}</div>
            <div className="commit-message">{commit.message}</div>
            <div className="commit-meta">
              <span className="commit-author">{commit.author.name}</span>
              <span className="commit-timestamp">
                {new Date(commit.timestamp).toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

// ============================================================================
// Export as default
// ============================================================================

export default VersionHistory
