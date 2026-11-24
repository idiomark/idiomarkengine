/**
 * POST /api/extract
 *
 * Main extraction endpoint for generating Idiomark personality profiles.
 * Accepts platform selection, sample size, and filename options.
 * Returns a job ID for polling status.
 */

import { NextRequest, NextResponse } from 'next/server'
import { IdiomarkExtractor } from '@idiomark/core'
import { jobStorage } from '@/lib/job-storage'

export const dynamic = 'force-dynamic'

// Import registry for dynamic platform support
const adapterRegistry = await import('../../../../packages/adapters/registry.json')
const SUPPORTED_PLATFORMS = adapterRegistry.adapters.map((a: { name: string }) => a.name)
const MIN_SAMPLE_SIZE = 10
const MAX_SAMPLE_SIZE = 10000

interface ExtractRequest {
  platforms: string[]
  sampleSize: number
  filename: string
}

interface ExtractResponse {
  jobId: string
  status: 'processing'
}

interface ErrorResponse {
  error: string
  details?: string
}

function validatePlatforms(platforms: string[]): { valid: boolean; error?: string } {
  if (!platforms || platforms.length === 0) {
    return { valid: false, error: 'At least one platform is required' }
  }

  const invalidPlatforms = platforms.filter(
    (p) => !SUPPORTED_PLATFORMS.includes(p)
  )

  if (invalidPlatforms.length > 0) {
    return {
      valid: false,
      error: `Invalid platforms: ${invalidPlatforms.join(', ')}. Supported: ${SUPPORTED_PLATFORMS.join(', ')}`
    }
  }

  return { valid: true }
}

function validateSampleSize(sampleSize: number): { valid: boolean; error?: string } {
  if (!sampleSize || typeof sampleSize !== 'number') {
    return { valid: false, error: 'Sample size is required and must be a number' }
  }

  if (sampleSize < MIN_SAMPLE_SIZE) {
    return { valid: false, error: `Sample size must be at least ${MIN_SAMPLE_SIZE}` }
  }

  if (sampleSize > MAX_SAMPLE_SIZE) {
    return { valid: false, error: `Sample size cannot exceed ${MAX_SAMPLE_SIZE}` }
  }

  return { valid: true }
}

function validateFilename(filename: string): { valid: boolean; error?: string; filename?: string } {
  if (!filename || typeof filename !== 'string') {
    return { valid: false, error: 'Filename is required' }
  }

  // Basic filename validation
  if (filename.length === 0 || filename.length > 255) {
    return { valid: false, error: 'Filename must be between 1 and 255 characters' }
  }

  // Check for invalid characters
  const invalidChars = /[<>:"/\\|?*\x00-\x1f]/
  if (invalidChars.test(filename)) {
    return { valid: false, error: 'Filename contains invalid characters' }
  }

  // Ensure .idiomark extension or add it
  const finalFilename = filename.endsWith('.idiomark') ? filename : `${filename}.idiomark`

  return { valid: true, filename: finalFilename }
}

export async function POST(request: NextRequest): Promise<NextResponse<ExtractResponse | ErrorResponse>> {
  try {
    const body: ExtractRequest = await request.json()

    // Validate platforms
    const platformValidation = validatePlatforms(body.platforms)
    if (!platformValidation.valid) {
      return NextResponse.json(
        { error: platformValidation.error! },
        { status: 400 }
      )
    }

    // Validate sample size
    const sampleSizeValidation = validateSampleSize(body.sampleSize)
    if (!sampleSizeValidation.valid) {
      return NextResponse.json(
        { error: sampleSizeValidation.error! },
        { status: 400 }
      )
    }

    // Validate filename
    const filenameValidation = validateFilename(body.filename)
    if (!filenameValidation.valid) {
      return NextResponse.json(
        { error: filenameValidation.error! },
        { status: 400 }
      )
    }

    // Create job
    const extractionJob = jobStorage.createJob({
      platforms: body.platforms,
      sampleSize: body.sampleSize,
      filename: filenameValidation.filename || body.filename
    })
    
    const job = extractionJob; // Semicolon needed here because next line starts with (
    
    // Start extraction asynchronously
    ;(async () => {
      console.log(`Processing extraction for job ${job.id}`)
      
      try {
        const extractor = new IdiomarkExtractor({
          sources: body.platforms,
          sampleSize: body.sampleSize,
          verbose: true
        }, {
          provider: 'mock', // Use mock provider for now (doesn't require API keys)
          cache: true
        })

        const result = await extractor.extract()
        
        jobStorage.update(job.id, {
          status: 'completed',
          result: result.file
        })

        console.log(`Job ${job.id} completed successfully`)
      } catch (error) {
        console.error(`Job ${job.id} failed:`, error)
        jobStorage.update(job.id, {
          status: 'failed',
          error: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    })()

    return NextResponse.json({
      jobId: job.id,
      status: 'processing'
    }, { status: 202 })
  } catch (error) {
    console.error('Extract API error:', error)
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
