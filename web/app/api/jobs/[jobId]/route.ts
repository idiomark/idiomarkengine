/**
 * GET /api/jobs/[jobId]
 *
 * Job status polling endpoint.
 * Returns the current status of an extraction job, including the result when complete.
 */

import { NextRequest, NextResponse } from 'next/server'
import { jobStorage } from '@/lib/job-storage'

export const runtime = 'nodejs'

interface JobResponse {
  status: 'processing' | 'completed' | 'failed'
  result?: any // IdiomarkFile from @idiomark/core
  error?: string
  platforms?: string[]
  sampleSize?: number
  filename?: string
  createdAt?: string
}

interface ErrorResponse {
  error: string
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
): Promise<NextResponse<JobResponse | ErrorResponse>> {
  try {
    const { jobId } = await params

    if (!jobId) {
      return NextResponse.json(
        { error: 'Job ID is required' },
        { status: 400 }
      )
    }

    const job = jobStorage.get(jobId)

    if (!job) {
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      )
    }

    // Return job status with appropriate data based on status
    const response: JobResponse = {
      status: job.status,
      platforms: job.platforms,
      sampleSize: job.sampleSize,
      filename: job.filename,
      createdAt: job.createdAt
    }

    // Include result only if completed
    if (job.status === 'completed' && job.result) {
      response.result = job.result
    }

    // Include error only if failed
    if (job.status === 'failed' && job.error) {
      response.error = job.error
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error('Job status API error:', error)
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
