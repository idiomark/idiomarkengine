/**
 * POST /api/extract
 *
 * Main extraction endpoint for generating PCP personality profiles.
 * Accepts platform selection, sample size, and filename options.
 * Returns a job ID for polling status.
 */

import { NextRequest, NextResponse } from 'next/server'
import { PCPExtractor } from '@pcp/core'
import { jobStorage } from '@/lib/job-storage'

export const runtime = 'nodejs'

// Validation schemas
const SUPPORTED_PLATFORMS = ['twitter', 'github', 'reddit'] as const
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
    (p) => !SUPPORTED_PLATFORMS.includes(p as any)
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

function validateFilename(filename: string): { valid: boolean; error?: string } {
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

  // Ensure .pcp extension or add it
  if (!filename.endsWith('.pcp')) {
    filename += '.pcp'
  }

  return { valid: true }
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
    const job = jobStorage.create({
      platforms: body.platforms,
      sampleSize: body.sampleSize,
      filename: body.filename.endsWith('.pcp') ? body.filename : `${body.filename}.pcp`
    })

    // Start extraction asynchronously
    processExtraction(job.id, body.platforms, body.sampleSize, body.filename).catch((error) => {
      console.error(`Extraction error for job ${job.id}:`, error)
      jobStorage.update(job.id, {
        status: 'failed',
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    })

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

async function processExtraction(
  jobId: string,
  platforms: string[],
  sampleSize: number,
  filename: string
): Promise<void> {
  try {
    // Initialize the extractor with the provided options
    const extractor = new PCPExtractor({
      sources: platforms,
      sampleSize,
      verbose: false
    })

    // Run the extraction
    const result = await extractor.extract()

    // Update job with result
    jobStorage.update(jobId, {
      status: 'completed',
      result: result.file
    })

    console.log(`Job ${jobId} completed successfully`)
  } catch (error) {
    console.error(`Extraction failed for job ${jobId}:`, error)
    throw error
  }
}
