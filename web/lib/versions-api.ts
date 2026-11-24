/**
 * Idiomark Versions API Client
 *
 * Client for interacting with the Idiomark versioning API
 * Handles commits, branches, snapshots, and diffs
 */

export interface Commit {
  sha: string
  shortSha: string
  message: string
  author: {
    name: string
    email: string
  }
  timestamp: string
  file?: any
}

export interface Branch {
  name: string
  sha: string
  createdAt: string
  lastCommit?: string
  isDefault: boolean
}

export interface Snapshot {
  id: string
  name: string
  sha: string
  createdAt: string
  description?: string
}

export interface DiffResult {
  from: string
  to: string
  changes: DiffChange[]
}

export interface DiffChange {
  path: string
  type: 'added' | 'removed' | 'modified'
  before?: any
  after?: any
}

export interface RepoStatus {
  branch: string
  ahead: number
  behind: number
  hasChanges: boolean
}

const API_BASE = '/api/versions'

/**
 * Get commit history for a file
 */
export async function getCommitHistory(
  fileId: string,
  options?: { limit?: number; offset?: number; order?: 'asc' | 'desc' }
): Promise<Commit[]> {
  const params = new URLSearchParams()
  if (options?.limit) params.append('limit', options.limit.toString())
  if (options?.offset) params.append('offset', options.offset.toString())
  if (options?.order) params.append('order', options.order)

  const response = await fetch(`${API_BASE}/${fileId}?${params.toString()}`)
  if (!response.ok) {
    throw new Error('Failed to fetch commit history')
  }
  return response.json()
}

/**
 * Get a specific version of a file
 */
export async function getVersion(fileId: string, sha: string): Promise<any> {
  const response = await fetch(`${API_BASE}/${fileId}/${sha}`)
  if (!response.ok) {
    throw new Error('Failed to fetch version')
  }
  return response.json()
}

/**
 * Get diff between two versions
 */
export async function getDiff(
  fileId: string,
  from: string,
  to: string
): Promise<DiffResult> {
  const response = await fetch(`${API_BASE}/${fileId}/diff?from=${from}&to=${to}`)
  if (!response.ok) {
    throw new Error('Failed to fetch diff')
  }
  return response.json()
}

/**
 * Get all branches for a file
 */
export async function getBranches(fileId: string): Promise<Branch[]> {
  const response = await fetch(`${API_BASE}/${fileId}/branches`)
  if (!response.ok) {
    throw new Error('Failed to fetch branches')
  }
  return response.json()
}

/**
 * Create a new branch
 */
export async function createBranch(
  fileId: string,
  name: string,
  fromSha?: string
): Promise<Branch> {
  const response = await fetch(`${API_BASE}/${fileId}/branch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, from: fromSha })
  })
  if (!response.ok) {
    throw new Error('Failed to create branch')
  }
  return response.json()
}

/**
 * Merge a branch
 */
export async function mergeBranch(
  fileId: string,
  from: string,
  to: string
): Promise<Commit> {
  const response = await fetch(`${API_BASE}/${fileId}/merge`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to })
  })
  if (!response.ok) {
    throw new Error('Failed to merge branch')
  }
  return response.json()
}

/**
 * Get all snapshots (rollback points)
 */
export async function getSnapshots(fileId: string): Promise<Snapshot[]> {
  const response = await fetch(`${API_BASE}/${fileId}/snapshots`)
  if (!response.ok) {
    throw new Error('Failed to fetch snapshots')
  }
  return response.json()
}

/**
 * Create a snapshot
 */
export async function createSnapshot(
  fileId: string,
  name: string,
  sha: string,
  description?: string
): Promise<Snapshot> {
  const response = await fetch(`${API_BASE}/${fileId}/snapshot`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, sha, description })
  })
  if (!response.ok) {
    throw new Error('Failed to create snapshot')
  }
  return response.json()
}

/**
 * Delete a snapshot
 */
export async function deleteSnapshot(snapshotId: string): Promise<void> {
  const response = await fetch(`/api/snapshots/${snapshotId}`, {
    method: 'DELETE'
  })
  if (!response.ok) {
    throw new Error('Failed to delete snapshot')
  }
}

/**
 * Rollback to a specific version
 */
export async function rollbackToVersion(
  fileId: string,
  sha: string,
  message?: string
): Promise<Commit> {
  const response = await fetch(`${API_BASE}/${fileId}/rollback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sha, message })
  })
  if (!response.ok) {
    throw new Error('Failed to rollback')
  }
  return response.json()
}

/**
 * Get repository status
 */
export async function getRepoStatus(fileId: string): Promise<RepoStatus> {
  const response = await fetch(`${API_BASE}/${fileId}/status`)
  if (!response.ok) {
    throw new Error('Failed to fetch status')
  }
  return response.json()
}

// Namespace export for convenient importing
export const versionsApi = {
  getCommitHistory,
  getVersion,
  getDiff,
  getBranches,
  createBranch,
  mergeBranch,
  getSnapshots,
  createSnapshot,
  deleteSnapshot,
  rollbackToVersion,
  getRepoStatus
}
