/**
 * Idiomark Storage API Routes
 *
 * Next.js API routes for storage operations
 * Wired to @idiomark/storage package
 */

import { NextRequest, NextResponse } from 'next/server'
import {
  StorageManager,
  MemoryAdapter,
  StorageValidator,
  type IdiomarkFile,
  type StorageResult,
  type StorageHealth
} from '@idiomark/storage'

// ============================================================================
// In-Memory Storage Instance (for demo)
// ============================================================================

// Create a singleton storage manager with memory adapter for demo purposes
// In production, this would use S3Adapter, R2Adapter, or FilesystemAdapter
const globalForStorage = global as unknown as { storageManager: StorageManager | undefined }

const storageManager = globalForStorage.storageManager ?? new StorageManager()
if (!globalForStorage.storageManager) {
  // Register memory adapter as default for demo
  storageManager.registerProvider('default', new MemoryAdapter())
  storageManager.registerProvider('memory', new MemoryAdapter())
  globalForStorage.storageManager = storageManager
}

const validator = new StorageValidator()

// ============================================================================
// Types
// ============================================================================

interface IdiomarkFileWithMeta extends IdiomarkFile {
  createdAt?: string
  updatedAt?: string
}

// ============================================================================
// Storage API Routes
// ============================================================================

/**
 * GET /api/storage - Root handler
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  return NextResponse.json({
    message: 'Idiomark Storage API',
    endpoints: [
      'GET /api/storage/files',
      'GET /api/storage/files/:id',
      'POST /api/storage/files',
      'PUT /api/storage/files/:id',
      'DELETE /api/storage/files/:id',
      'GET /api/storage/sync',
      'GET /api/storage/health',
    ],
    providers: ['memory', 'default']
  })
}

/**
 * POST /api/storage - Root handler for file operations
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  return NextResponse.json({
    message: 'Use /api/storage/files endpoint for file operations'
  })
}

/**
 * GET /api/storage/files - List all Idiomark files
 */
export async function GET_files(request: NextRequest): Promise<NextResponse> {
  try {
    // Query parameters
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')
    const provider = searchParams.get('provider') || undefined

    // List files using storage manager
    const files = await storageManager.list({ limit, offset }, provider)

    return NextResponse.json({
      files,
      pagination: {
        limit,
        offset,
        total: files.length,
        hasMore: files.length === limit
      }
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to list files',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * GET /api/storage/files/:id - Get specific Idiomark file
 */
export async function GET_file(request: NextRequest, { params }: { params: { id: string } }): Promise<NextResponse> {
  try {
    const fileId = params.id
    const { searchParams } = new URL(request.url)
    const provider = searchParams.get('provider') || undefined

    // Read file using storage manager
    const file = await storageManager.read(fileId, provider)

    if (!file) {
      return NextResponse.json({
        error: 'File not found',
        fileId
      }, { status: 404 })
    }

    return NextResponse.json({ file })
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to get file',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * POST /api/storage/files - Upload/create Idiomark file
 */
export async function POST_files(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json()
    const { searchParams } = new URL(request.url)
    const provider = searchParams.get('provider') || undefined

    // Validate idiomark file
    if (!body.idiomark || !body.id) {
      return NextResponse.json({
        error: 'Invalid idiomark file',
        errors: ['Missing idiomark version or file ID']
      }, { status: 400 })
    }

    // Use storage validator to validate the file
    const validation = validator.validateIdiomarkFile(body)
    if (!validation.success) {
      return NextResponse.json({
        error: 'Invalid idiomark file structure',
        errors: validation.errors?.map(e => `${e.field}: ${e.message}`)
      }, { status: 400 })
    }

    // Add timestamps if not present
    const file: IdiomarkFileWithMeta = {
      ...body,
      createdAt: body.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    // Write file using storage manager
    const result: StorageResult = await storageManager.write(file, provider)

    return NextResponse.json({
      file,
      result,
      created: true,
      message: 'File created successfully'
    }, { status: 201 })
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to create file',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * PUT /api/storage/files/:id - Update Idiomark file
 */
export async function PUT_file(request: NextRequest, { params }: { params: { id: string } }): Promise<NextResponse> {
  try {
    const fileId = params.id
    const body = await request.json()
    const { searchParams } = new URL(request.url)
    const provider = searchParams.get('provider') || undefined

    // Check if file exists
    const existing = await storageManager.read(fileId, provider)
    if (!existing) {
      return NextResponse.json({
        error: 'File not found',
        fileId
      }, { status: 404 })
    }

    // Merge updates with existing file
    const file: IdiomarkFileWithMeta = {
      ...existing,
      ...body,
      id: fileId, // Preserve original ID
      updatedAt: new Date().toISOString()
    }

    // Write updated file
    const result = await storageManager.write(file, provider)

    return NextResponse.json({
      file,
      result,
      updated: true
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to update file',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * DELETE /api/storage/files/:id - Delete Idiomark file
 */
export async function DELETE_file(request: NextRequest, { params }: { params: { id: string } }): Promise<NextResponse> {
  try {
    const fileId = params.id
    const { searchParams } = new URL(request.url)
    const provider = searchParams.get('provider') || undefined

    // Check if file exists
    const existing = await storageManager.read(fileId, provider)
    if (!existing) {
      return NextResponse.json({
        error: 'File not found',
        fileId
      }, { status: 404 })
    }

    // Delete file using storage manager
    const success = await storageManager.delete(fileId, provider)

    return NextResponse.json({
      success,
      fileId,
      message: 'File deleted successfully'
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to delete file',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * GET /api/storage/sync - Trigger sync
 */
export async function GET_sync(request: NextRequest): Promise<NextResponse> {
  try {
    // This would trigger a sync operation using @idiomark/sync
    // For now, return sync status
    return NextResponse.json({
      message: 'Sync triggered',
      timestamp: new Date().toISOString(),
      status: 'pending',
      note: 'Connect @idiomark/sync for full sync functionality'
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to trigger sync',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * GET /api/storage/health - Storage health check
 */
export async function GET_health(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url)
    const provider = searchParams.get('provider') || undefined

    // Health check using storage manager
    const health: StorageHealth = await storageManager.healthCheck(provider)

    return NextResponse.json({
      status: health.healthy ? 'healthy' : 'unhealthy',
      providers: ['memory', 'default'],
      latency: health.latency,
      error: health.error,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    return NextResponse.json({
      status: 'unhealthy',
      error: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * GET /api/storage/exists/:id - Check if file exists
 */
export async function GET_exists(request: NextRequest, { params }: { params: { id: string } }): Promise<NextResponse> {
  try {
    const fileId = params.id
    const { searchParams } = new URL(request.url)
    const provider = searchParams.get('provider') || undefined

    const exists = await storageManager.exists(fileId, provider)

    return NextResponse.json({
      fileId,
      exists
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to check file existence',
      message: (error as Error).message
    }, { status: 500 })
  }
}
