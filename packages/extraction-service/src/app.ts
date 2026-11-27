/**
 * Extraction API — frozen contract (consumed by idiomark-mobile
 * src/features/extract/api.ts):
 *
 *   POST /v1/extract        { platform: 'github'|'reddit'|'x', authCode: string }
 *                            -> 200 { jobId: string }
 *   GET  /v1/extract/{jobId} -> { status: 'queued'|'running'|'done'|'error',
 *                                 profile?: IdiomarkFile (when done),
 *                                 error?: string  (when error) }
 *   GET  /healthz            -> 200 ok
 *
 * Jobs live in an in-memory map. The service boots and answers /healthz
 * with zero environment variables set; credential problems surface as a
 * per-job error status, never a boot failure.
 */

import { Hono } from 'hono'
import { exchangeAuthCode } from './oauth'
import { extractProfile } from './extract'
import type { Platform } from './oauth'

export type JobStatus = 'queued' | 'running' | 'done' | 'error'

export interface Job {
  status: JobStatus
  profile?: unknown
  error?: string
  createdAt: number
}

export type ExtractPlatform = Platform | 'x'

/** Injectable dependencies so tests can stub OAuth and extraction. */
export interface AppDeps {
  exchange?: typeof exchangeAuthCode
  extract?: typeof extractProfile
}

export function createApp(deps: AppDeps = {}) {
  const exchange = deps.exchange ?? exchangeAuthCode
  const extract = deps.extract ?? extractProfile

  const jobs = new Map<string, Job>()

  const app = new Hono()

  app.get('/healthz', c => c.text('ok'))

  app.post('/v1/extract', async c => {
    let body: { platform?: unknown; authCode?: unknown }
    try {
      body = await c.req.json()
    } catch {
      return c.json({ error: 'Invalid JSON body' }, 400)
    }

    const platform = body.platform
    const authCode = body.authCode

    if (platform !== 'github' && platform !== 'reddit' && platform !== 'x') {
      return c.json(
        { error: `Unsupported platform: ${JSON.stringify(platform ?? null)}. Supported: github, reddit (x deferred)` },
        400
      )
    }
    if (platform === 'x') {
      return c.json({ error: 'deferred' }, 400)
    }
    if (typeof authCode !== 'string' || authCode.length === 0) {
      return c.json({ error: 'authCode is required' }, 400)
    }

    const jobId = crypto.randomUUID()
    const job: Job = { status: 'queued', createdAt: Date.now() }
    jobs.set(jobId, job)

    // Fire-and-forget: POST returns immediately with the jobId; the client
    // polls GET /v1/extract/{jobId} for status transitions.
    void (async () => {
      job.status = 'running'
      try {
        const accessToken = await exchange(platform, authCode)
        job.profile = await extract(platform, accessToken)
        job.status = 'done'
      } catch (error) {
        job.status = 'error'
        job.error = error instanceof Error ? error.message : String(error)
      }
    })()

    return c.json({ jobId }, 200)
  })

  app.get('/v1/extract/:jobId', c => {
    const job = jobs.get(c.req.param('jobId'))
    if (!job) {
      return c.json({ error: 'Unknown jobId' }, 404)
    }
    if (job.status === 'done') {
      return c.json({ status: job.status, profile: job.profile })
    }
    if (job.status === 'error') {
      return c.json({ status: job.status, error: job.error })
    }
    return c.json({ status: job.status })
  })

  return { app, jobs }
}
