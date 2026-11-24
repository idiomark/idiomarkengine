/**
 * Idiomark API Client
 *
 * This module provides a TypeScript client for interacting with the Idiomark extraction API.
 * For production, this will make real API calls to the backend.
 * For development/demo, it provides mock responses.
 */

export interface ExtractionInput {
  platforms: ('twitter' | 'github' | 'reddit')[]
  sampleSize: number
  filename?: string
  dateRange?: {
    from: Date
    to: Date
  }
}

export interface JobResponse {
  jobId: string
  status: 'processing' | 'completed' | 'failed'
  platforms?: string[]
  sampleSize?: number
  filename?: string
  createdAt?: string
  result?: any
  error?: string
}

export interface PlatformConfig {
  id: string
  name: string
  website: string
  category: string
  description: string
  status: string
  authentication?: {
    type?: string
  }
}

export interface PlatformsResponse {
  platforms: PlatformConfig[]
}

export interface ValidationResult {
  valid: boolean
  version?: string
  errors?: Array<{
    path: string
    message: string
  }>
  warnings?: Array<{
    path: string
    message: string
  }>
}

/**
 * Get available platforms from registry
 */
export async function getPlatforms(): Promise<PlatformsResponse> {
  const response = await fetch('/api/platforms')

  if (!response.ok) {
    throw new Error('Failed to fetch platforms')
  }

  return response.json()
}

/**
 * Extract personality from social platforms
 * TODO: Call actual Idiomark API endpoint
 */
export async function extractPersonality(data: ExtractionInput): Promise<JobResponse> {
  'use client'

  const response = await fetch('/api/extract', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      platforms: data.platforms,
      sampleSize: data.sampleSize,
      filename: data.filename || 'personality.idiomark'
    })
  })

  if (!response.ok) {
    throw new Error('Failed to start extraction')
  }

  return response.json()
}

/**
 * Poll job status for extraction progress
 * TODO: Call actual job status API endpoint
 */
export async function getJobStatus(jobId: string): Promise<JobResponse> {
  const response = await fetch(`/api/jobs/${jobId}`)

  if (!response.ok) {
    throw new Error('Failed to fetch job status')
  }

  return response.json()
}

/**
 * Validate a Idiomark file
 * TODO: Implement actual validation logic according to Idiomark schema
 */
export async function validateIdiomark(file: File): Promise<ValidationResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const content = e.target?.result as string
        const idiomark = JSON.parse(content)

        // Basic validation
        const errors: Array<{ path: string; message: string }> = []
        const warnings: Array<{ path: string; message: string }> = []

        // Check version
        if (!idiomark.idiomark) {
          errors.push({ path: 'idiomark', message: 'Missing format version' })
        }

        // Check ID
        if (!idiomark.id) {
          errors.push({ path: 'id', message: 'Missing Idiomark ID' })
        }

        // Check personality object
        if (!idiomark.personality) {
          errors.push({ path: 'personality', message: 'Missing personality object' })
        } else {
          // Check voice
          if (!idiomark.personality.voice) {
            warnings.push({ path: 'personality.voice', message: 'Voice profile missing' })
          }

          // Check patterns
          if (!idiomark.personality.patterns) {
            warnings.push({ path: 'personality.patterns', message: 'Patterns missing' })
          }
        }

        // Check metadata
        if (!idiomark.metadata) {
          warnings.push({ path: 'metadata', message: 'Metadata missing' })
        } else if (!idiomark.metadata.extraction) {
          warnings.push({ path: 'metadata.extraction', message: 'Extraction metadata missing' })
        }

        resolve({
          valid: errors.length === 0,
          version: idiomark.idiomark,
          errors: errors.length > 0 ? errors : undefined,
          warnings: warnings.length > 0 ? warnings : undefined
        })
      } catch (err) {
        reject(new Error('Invalid JSON file'))
      }
    }

    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsText(file)
  })
}

/**
 * Initiate OAuth flow for a platform
 */
export async function initiateOAuth(platform: 'twitter' | 'github'): Promise<{ authUrl: string; state: string }> {
  const response = await fetch(`/api/oauth/${platform}`, {
    method: 'POST'
  })

  if (!response.ok) {
    throw new Error(`Failed to initiate ${platform} OAuth`)
  }

  return response.json()
}
