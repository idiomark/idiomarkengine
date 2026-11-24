/**
 * Idiomark Versioning - API Routes
 *
 * Express/Next.js API routes for version operations
 */

import type { Request, Response } from 'express'
import type { NextRequest, NextResponse } from 'next/server'
import { createVersionControl } from '../git/index.js'
import { createDiffGenerator } from '../diff/index.js'
import { createMergeEngine } from '../merge/index.js'
import { createRollbackManager } from '../rollback/index.js'
import type { HistoryOptions, DiffFormat, MergeStrategy } from '../types.js'

// ============================================================================
// Version Control API
// ============================================================================

/**
 * Get version history for a Idiomark file
 */
export async function getHistory(req: Request | NextRequest, res: Response | NextResponse): Promise<void> {
  try {
    const fileId = extractParam(req, 'fileId')

    if (!fileId) {
      sendError(res, 400, 'File ID is required')
      return
    }

    const options: HistoryOptions = {
      limit: parseInt(extractQuery(req, 'limit') || '50'),
      offset: parseInt(extractQuery(req, 'offset') || '0'),
      branch: extractQuery(req, 'branch') || undefined,
      author: extractQuery(req, 'author') || undefined,
      order: (extractQuery(req, 'order') as 'asc' | 'desc') || 'desc'
    }

    const vc = await createVersionControl()
    const history = await vc.getHistory(fileId, options)

    sendSuccess(res, { fileId, history, total: history.length })
  } catch (error) {
    sendError(res, 500, `Failed to get history: ${(error as Error).message}`)
  }
}

/**
 * Get a specific version
 */
export async function getVersion(req: Request | NextRequest, res: Response | NextResponse): Promise<void> {
  try {
    const fileId = extractParam(req, 'fileId')
    const sha = extractParam(req, 'sha')

    if (!fileId || !sha) {
      sendError(res, 400, 'File ID and SHA are required')
      return
    }

    const vc = await createVersionControl()
    const version = await vc.getVersion(fileId, sha)

    sendSuccess(res, { version })
  } catch (error) {
    sendError(res, 500, `Failed to get version: ${(error as Error).message}`)
  }
}

/**
 * Get diff between two versions
 */
export async function getDiff(req: Request | NextRequest, res: Response | NextResponse): Promise<void> {
  try {
    const fileId = extractParam(req, 'fileId')
    const from = extractQuery(req, 'from')
    const to = extractQuery(req, 'to')
    const format = (extractQuery(req, 'format') as DiffFormat) || 'json'

    if (!fileId || !from || !to) {
      sendError(res, 400, 'File ID, from, and to are required')
      return
    }

    const vc = await createVersionControl()
    const fromVersion = await vc.getVersion(fileId, from)
    const toVersion = await vc.getVersion(fileId, to)

    const diffGenerator = createDiffGenerator()
    const diff = await diffGenerator.generateDiff(
      fromVersion.file.content || null,
      toVersion.file.content || null,
      { format, fromSha: from, toSha: to }
    )

    sendSuccess(res, { diff })
  } catch (error) {
    sendError(res, 500, `Failed to get diff: ${(error as Error).message}`)
  }
}

/**
 * Create a branch
 */
export async function createBranch(req: Request | NextRequest, res: Response | NextResponse): Promise<void> {
  try {
    const fileId = extractParam(req, 'fileId')
    const body = await extractBody(req)

    const branchName = body?.branchName
    const startPoint = body?.startPoint

    if (!fileId || !branchName) {
      sendError(res, 400, 'File ID and branch name are required')
      return
    }

    const vc = await createVersionControl()
    await vc.createBranch(fileId, branchName, startPoint)

    sendSuccess(res, { message: `Branch ${branchName} created`, branchName })
  } catch (error) {
    sendError(res, 500, `Failed to create branch: ${(error as Error).message}`)
  }
}

/**
 * List branches
 */
export async function listBranches(req: Request | NextRequest, res: Response | NextResponse): Promise<void> {
  try {
    const fileId = extractParam(req, 'fileId')

    if (!fileId) {
      sendError(res, 400, 'File ID is required')
      return
    }

    const vc = await createVersionControl()
    const branches = await vc.listBranches(fileId)

    sendSuccess(res, { fileId, branches })
  } catch (error) {
    sendError(res, 500, `Failed to list branches: ${(error as Error).message}`)
  }
}

/**
 * Merge branches
 */
export async function merge(req: Request | NextRequest, res: Response | NextResponse): Promise<void> {
  try {
    const fileId = extractParam(req, 'fileId')
    const body = await extractBody(req)

    const source = body?.source
    const target = body?.target
    const strategy = (body?.strategy as MergeStrategy) || 'auto'

    if (!fileId || !source || !target) {
      sendError(res, 400, 'File ID, source, and target are required')
      return
    }

    const vc = await createVersionControl()
    const mergeEngine = createMergeEngine()

    // Get the commits for each branch
    const sourceCommit = await vc.getVersion(fileId, source)
    const targetCommit = await vc.getVersion(fileId, target)

    // Get a common ancestor (simplified - use first parent)
    const baseSha = sourceCommit.parents[0] || source
    const baseCommit = await vc.getVersion(fileId, baseSha)

    // Perform merge
    const result = await mergeEngine.mergeCommits(
      baseCommit,
      targetCommit,
      sourceCommit,
      strategy
    )

    if (result.success) {
      // Create merge commit
      const mergeCommit = await vc.commitVersion(
        fileId,
        targetCommit.file.content!,
        `Merge ${source} into ${target}`,
        { name: 'System', email: 'system@idiomark.protocol' }
      )

      sendSuccess(res, {
        message: 'Merge successful',
        mergeCommit: mergeCommit.sha,
        conflicts: result.conflicts.length,
        strategy: result.strategy
      })
    } else {
      sendSuccess(res, {
        message: 'Merge conflicts detected',
        conflicts: result.conflicts,
        requiresResolution: true
      }, 409) // 409 Conflict
    }
  } catch (error) {
    sendError(res, 500, `Failed to merge: ${(error as Error).message}`)
  }
}

/**
 * Rollback to a version
 */
export async function rollback(req: Request | NextRequest, res: Response | NextResponse): Promise<void> {
  try {
    const fileId = extractParam(req, 'fileId')
    const body = await extractBody(req)

    const target = body?.target // Snapshot ID, commit SHA, or date
    const description = body?.description

    if (!fileId || !target) {
      sendError(res, 400, 'File ID and target are required')
      return
    }

    const vc = await createVersionControl()
    const rollbackManager = createRollbackManager()

    // Get the target version
    const version = await vc.getVersion(fileId, target)

    // Rollback
    const result = await rollbackManager.rollback(fileId, version)

    if (result.success && result.content) {
      // Create new commit with rolled back content
      const newCommit = await vc.commitVersion(
        fileId,
        result.content,
        `Rollback to ${target}${description ? ': ' + description : ''}`,
        { name: 'System', email: 'system@idiomark.protocol' }
      )

      sendSuccess(res, {
        message: 'Rollback successful',
        commit: newCommit.sha,
        rolledBackTo: result.rolledBackTo
      })
    } else {
      sendError(res, 404, result.error || 'Rollback failed')
    }
  } catch (error) {
    sendError(res, 500, `Failed to rollback: ${(error as Error).message}`)
  }
}

/**
 * List rollback points
 */
export async function listRollbackPoints(req: Request | NextRequest, res: Response | NextResponse): Promise<void> {
  try {
    const fileId = extractParam(req, 'fileId')

    if (!fileId) {
      sendError(res, 400, 'File ID is required')
      return
    }

    const rollbackManager = createRollbackManager()
    const points = await rollbackManager.listRollbackPoints(fileId)

    sendSuccess(res, { fileId, rollbackPoints: points })
  } catch (error) {
    sendError(res, 500, `Failed to list rollback points: ${(error as Error).message}`)
  }
}

/**
 * Create rollback snapshot
 */
export async function createSnapshot(req: Request | NextRequest, res: Response | NextResponse): Promise<void> {
  try {
    const fileId = extractParam(req, 'fileId')
    const body = await extractBody(req)

    const sha = body?.sha
    const description = body?.description
    const createdBy = body?.createdBy

    if (!fileId || !sha) {
      sendError(res, 400, 'File ID and SHA are required')
      return
    }

    const vc = await createVersionControl()
    const version = await vc.getVersion(fileId, sha)

    const rollbackManager = createRollbackManager()
    const snapshot = await rollbackManager.createRollbackPoint(
      fileId,
      version,
      description,
      createdBy
    )

    sendSuccess(res, { message: 'Snapshot created', snapshot })
  } catch (error) {
    sendError(res, 500, `Failed to create snapshot: ${(error as Error).message}`)
  }
}

/**
 * Delete snapshot
 */
export async function deleteSnapshot(req: Request | NextRequest, res: Response | NextResponse): Promise<void> {
  try {
    const snapshotId = extractParam(req, 'snapshotId')

    if (!snapshotId) {
      sendError(res, 400, 'Snapshot ID is required')
      return
    }

    const rollbackManager = createRollbackManager()
    const deleted = await rollbackManager.deleteRollbackPoint(snapshotId)

    if (deleted) {
      sendSuccess(res, { message: 'Snapshot deleted', snapshotId })
    } else {
      sendError(res, 404, 'Snapshot not found')
    }
  } catch (error) {
    sendError(res, 500, `Failed to delete snapshot: ${(error as Error).message}`)
  }
}

/**
 * Get repository status
 */
export async function getStatus(req: Request | NextRequest, res: Response | NextResponse): Promise<void> {
  try {
    const fileId = extractParam(req, 'fileId')

    if (!fileId) {
      sendError(res, 400, 'File ID is required')
      return
    }

    const vc = await createVersionControl()
    const status = await vc.getStatus(fileId)

    sendSuccess(res, { fileId, status })
  } catch (error) {
    sendError(res, 500, `Failed to get status: ${(error as Error).message}`)
  }
}

// ============================================================================
// Next.js Route Handlers
// ============================================================================

/**
 * Next.js GET handler for version history
 */
export async function GET_history(req: NextRequest, { params }: { params: { fileId: string } }) {
  const response = {
    status: 200,
    json: (data: any) => Promise.resolve(new Response(JSON.stringify(data), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    }))
  }

  await getHistory(req as any, response as any)
  return response.json({})
}

/**
 * Next.js POST handler for operations
 */
export async function POST_operation(
  req: NextRequest,
  { params }: { params: { fileId: string; operation: string } }
) {
  const response = {
    status: 200,
    json: (data: any) => Promise.resolve(new Response(JSON.stringify(data), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    }))
  }

  switch (params.operation) {
    case 'branch':
      await createBranch(req as any, response as any)
      break
    case 'merge':
      await merge(req as any, response as any)
      break
    case 'rollback':
      await rollback(req as any, response as any)
      break
    case 'snapshot':
      await createSnapshot(req as any, response as any)
      break
    default:
      response.status = 404
      return response.json({ error: 'Unknown operation' })
  }

  return response.json({})
}

// ============================================================================
// Helper Functions
// ============================================================================

function extractParam(req: Request | NextRequest, name: string): string | undefined {
  // Express style
  if ('params' in req && req.params) {
    return (req.params as any)[name]
  }

  // Next.js style
  const url = new URL(req.url)
  const pathParts = url.pathname.split('/')
  const paramIndex = pathParts.indexOf(name)

  if (paramIndex !== -1 && paramIndex + 1 < pathParts.length) {
    return pathParts[paramIndex + 1]
  }

  return undefined
}

function extractQuery(req: Request | NextRequest, name: string): string | undefined {
  const url = new URL(req.url)
  return url.searchParams.get(name) || undefined
}

async function extractBody(req: Request | NextRequest): Promise<any> {
  if ('json' in req && typeof req.json === 'function') {
    return await req.json()
  }

  if ('body' in req) {
    return (req as any).body
  }

  return {}
}

function sendSuccess(res: Response | NextResponse | any, data: any, status: number = 200): void {
  if ('status' in res && typeof res.status === 'function') {
    res.status(status).json(data)
  } else if ('json' in res && typeof res.json === 'function') {
    res.status = status
    return res.json(data)
  }
}

function sendError(res: Response | NextResponse | any, status: number, message: string): void {
  if ('status' in res && typeof res.status === 'function') {
    res.status(status).json({ error: message })
  } else if ('json' in res && typeof res.json === 'function') {
    res.status = status
    return res.json({ error: message })
  }
}

// ============================================================================
// Route Exports
// ============================================================================

/**
 * Express router configuration
 */
export const versionRoutes = {
  'GET /api/versions/:fileId': getHistory,
  'GET /api/versions/:fileId/:sha': getVersion,
  'GET /api/versions/:fileId/diff': getDiff,
  'GET /api/versions/:fileId/branches': listBranches,
  'GET /api/versions/:fileId/status': getStatus,
  'GET /api/versions/:fileId/rollback': listRollbackPoints,
  'POST /api/versions/:fileId/branch': createBranch,
  'POST /api/versions/:fileId/merge': merge,
  'POST /api/versions/:fileId/rollback': rollback,
  'POST /api/versions/:fileId/snapshot': createSnapshot,
  'DELETE /api/snapshots/:snapshotId': deleteSnapshot
}
