/**
 * PCP Sync API Routes
 *
 * Next.js API routes for sync operations
 * Wired to @pcp/sync package
 */

import { NextRequest, NextResponse } from 'next/server'
import {
  SyncOrchestrator,
  createDiffGenerator,
  type SyncPullOptions,
  type SyncState,
  SYNC_PROTOCOL_VERSION
} from '@pcp/sync'
import { StorageManager, MemoryAdapter } from '@pcp/storage'

// ============================================================================
// Sync Orchestrator Instance
// ============================================================================

// Create a singleton storage manager for sync operations
const globalForSync = global as unknown as {
  storageManager: StorageManager | undefined
  syncOrchestrator: SyncOrchestrator | undefined
}

// Initialize storage manager
const storageManager = globalForSync.storageManager ?? new StorageManager()
if (!globalForSync.storageManager) {
  storageManager.registerProvider('default', new MemoryAdapter())
  globalForSync.storageManager = storageManager
}

// Initialize sync orchestrator
const syncOrchestrator = globalForSync.syncOrchestrator ?? new SyncOrchestrator(storageManager)
if (!globalForSync.syncOrchestrator) {
  globalForSync.syncOrchestrator = syncOrchestrator
}

// ============================================================================
// Sync API Routes
// ============================================================================

/**
 * GET /api/sync - Root handler
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')

  if (action === 'history') {
    return handleGetHistory(request)
  } else if (action === 'status') {
    return handleGetStatus(request)
  } else if (action === 'state') {
    return handleGetState(request)
  }

  return NextResponse.json({
    message: 'PCP Sync API',
    protocolVersion: SYNC_PROTOCOL_VERSION,
    endpoints: [
      'GET /api/sync?action=status',
      'GET /api/sync?action=history&fileId=xxx',
      'GET /api/sync?action=state&fileId=xxx',
      'POST /api/sync?action=subscribe',
      'POST /api/sync?action=pull',
      'POST /api/sync?action=push',
      'POST /api/sync?action=presence',
    ]
  })
}

/**
 * POST /api/sync - Root handler for sync operations
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json()
    const action = body.action

    switch (action) {
      case 'subscribe':
        return handleSubscribe(request)
      case 'pull':
        return handlePull(request)
      case 'push':
        return handlePush(request)
      case 'presence':
        return handlePresence(request)
      case 'diff':
        return handleDiff(request)
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    }
  } catch (error) {
    return NextResponse.json({
      error: 'Request failed',
      message: (error as Error).message
    }, { status: 500 })
  }
}

async function handleGetStatus(request: NextRequest): Promise<NextResponse> {
  const status = {
    online: true,
    protocolVersion: SYNC_PROTOCOL_VERSION,
    connections: 0, // Would be populated by actual WebSocket server
    uptime: process.uptime(),
    storage: {
      provider: 'memory',
      status: 'connected'
    },
    timestamp: new Date().toISOString()
  }

  return NextResponse.json(status)
}

async function handleGetState(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(request.url)
  const fileId = searchParams.get('fileId')

  if (!fileId) {
    return NextResponse.json({ error: 'File ID required' }, { status: 400 })
  }

  try {
    // Get sync state using the orchestrator
    const state: SyncState = await syncOrchestrator.getState(fileId)

    return NextResponse.json({
      fileId,
      state,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to get sync state',
      message: (error as Error).message
    }, { status: 500 })
  }
}

async function handleSubscribe(request: NextRequest): Promise<NextResponse> {
  const body = await request.json()

  if (!body.channels || !Array.isArray(body.channels)) {
    return NextResponse.json({ error: 'Invalid channels' }, { status: 400 })
  }

  // In a real implementation, this would register the client with the WebSocket server
  return NextResponse.json({
    channels: body.channels,
    subscribed: true,
    protocolVersion: SYNC_PROTOCOL_VERSION,
    timestamp: new Date().toISOString()
  })
}

async function handleGetHistory(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(request.url)
  const fileId = searchParams.get('fileId')

  if (!fileId) {
    return NextResponse.json({ error: 'File ID required' }, { status: 400 })
  }

  // Get file history from storage
  try {
    const file = await storageManager.read(fileId)

    return NextResponse.json({
      fileId,
      history: file ? [{
        version: 1,
        timestamp: new Date().toISOString(),
        action: 'created'
      }] : [],
      total: file ? 1 : 0
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to get history',
      message: (error as Error).message
    }, { status: 500 })
  }
}

async function handlePull(request: NextRequest): Promise<NextResponse> {
  const body = await request.json()

  if (!body.fileId) {
    return NextResponse.json({ error: 'File ID required' }, { status: 400 })
  }

  try {
    // Perform pull sync using the orchestrator
    const options: SyncPullOptions = {
      since: body.since ? new Date(body.since) : undefined,
      limit: body.limit || 100
    }

    const result = await syncOrchestrator.pull(body.fileId, options)

    return NextResponse.json({
      fileId: body.fileId,
      success: result.success,
      pulled: result.pulled,
      failed: result.failed,
      duration: result.duration,
      serverChanges: result.serverChanges,
      error: result.error,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Pull failed',
      message: (error as Error).message
    }, { status: 500 })
  }
}

async function handlePush(request: NextRequest): Promise<NextResponse> {
  const body = await request.json()

  if (!body.fileId) {
    return NextResponse.json({ error: 'File ID required' }, { status: 400 })
  }

  if (!body.changes || !Array.isArray(body.changes)) {
    return NextResponse.json({ error: 'Changes required' }, { status: 400 })
  }

  try {
    // Perform push sync using the orchestrator
    const result = await syncOrchestrator.push(body.fileId)

    return NextResponse.json({
      fileId: body.fileId,
      success: result.success,
      pushed: result.pushed,
      errors: result.errors,
      duration: result.duration,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Push failed',
      message: (error as Error).message
    }, { status: 500 })
  }
}

async function handlePresence(request: NextRequest): Promise<NextResponse> {
  const body = await request.json()

  if (!body.status || !['online', 'offline', 'away', 'busy'].includes(body.status)) {
    return NextResponse.json({ error: 'Invalid presence status' }, { status: 400 })
  }

  // In a real implementation, this would broadcast presence via WebSocket
  return NextResponse.json({
    status: body.status,
    userId: body.userId || 'anonymous',
    fileId: body.fileId,
    timestamp: new Date().toISOString()
  })
}

async function handleDiff(request: NextRequest): Promise<NextResponse> {
  const body = await request.json()

  if (!body.from || !body.to) {
    return NextResponse.json({ error: 'From and to files required' }, { status: 400 })
  }

  try {
    // Generate diff using the diff generator
    const diffGen = createDiffGenerator()
    const diff = await diffGen.generateDiff(body.from, body.to, {
      format: body.format || 'json',
      fromSha: body.fromSha,
      toSha: body.toSha
    })

    return NextResponse.json({
      diff,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Diff generation failed',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * GET /api/sync/status - Get WebSocket server status
 */
export async function GET_status(request: NextRequest): Promise<NextResponse> {
  const status = {
    online: true,
    protocolVersion: SYNC_PROTOCOL_VERSION,
    connections: 0,
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  }

  return NextResponse.json(status)
}

/**
 * POST /api/sync/subscribe - Subscribe to channels
 */
export async function POST_subscribe(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json()

    // Validate subscription
    if (!body.channels || !Array.isArray(body.channels)) {
      return NextResponse.json({
        error: 'Invalid channels'
      }, { status: 400 })
    }

    // Return subscription confirmation
    return NextResponse.json({
      channels: body.channels,
      subscribed: true,
      protocolVersion: SYNC_PROTOCOL_VERSION,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Subscription failed',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * GET /api/sync/history - Get sync history for a file
 */
export async function GET_history(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(request.url)
  const fileId = searchParams.get('fileId')

  if (!fileId) {
    return NextResponse.json({
      error: 'File ID required'
    }, { status: 400 })
  }

  try {
    const file = await storageManager.read(fileId)

    return NextResponse.json({
      fileId,
      history: file ? [{
        version: 1,
        timestamp: new Date().toISOString(),
        action: 'created'
      }] : [],
      total: file ? 1 : 0
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to get history',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * POST /api/sync/pull - Pull changes from server
 */
export async function POST_pull(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json()

    // Validate pull request
    if (!body.fileId) {
      return NextResponse.json({
        error: 'File ID required'
      }, { status: 400 })
    }

    const options: SyncPullOptions = {
      since: body.since ? new Date(body.since) : undefined,
      limit: body.limit || 100
    }

    const result = await syncOrchestrator.pull(body.fileId, options)

    return NextResponse.json({
      fileId: body.fileId,
      success: result.success,
      pulled: result.pulled,
      failed: result.failed,
      duration: result.duration,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Pull failed',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * POST /api/sync/push - Push local changes to server
 */
export async function POST_push(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json()

    // Validate push request
    if (!body.fileId) {
      return NextResponse.json({
        error: 'File ID required'
      }, { status: 400 })
    }

    if (!body.changes || !Array.isArray(body.changes)) {
      return NextResponse.json({
        error: 'Changes required'
      }, { status: 400 })
    }

    const result = await syncOrchestrator.push(body.fileId)

    return NextResponse.json({
      success: result.success,
      pushed: result.pushed,
      errors: result.errors,
      duration: result.duration,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Push failed',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * POST /api/sync/presence - Update presence status
 */
export async function POST_presence(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json()

    // Validate presence update
    if (!body.status || !['online', 'offline', 'away', 'busy'].includes(body.status)) {
      return NextResponse.json({
        error: 'Invalid presence status'
      }, { status: 400 })
    }

    return NextResponse.json({
      status: body.status,
      userId: body.userId || 'anonymous',
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Presence update failed',
      message: (error as Error).message
    }, { status: 500 })
  }
}
