/**
 * In-memory job storage for PCP extraction jobs
 *
 * TODO: Replace with database persistence (Redis, PostgreSQL, etc.)
 */

import { IdiomarkFile } from '@idiomark/core'

export type JobStatus = 'processing' | 'completed' | 'failed'

export interface PCPJob {
  id: string
  status: JobStatus
  platforms: string[]
  sampleSize: number
  filename: string
  createdAt: string
  result?: IdiomarkFile // Properly typed result
  error?: string
}

class JobStorage {
  private jobs: Map<string, PCPJob> = new Map()

  createJob(job: Omit<PCPJob, 'id' | 'createdAt' | 'status'>): PCPJob {
    const id = this.generateId()
    const newJob: PCPJob = {
      ...job,
      id,
      status: 'processing',
      createdAt: new Date().toISOString()
    }
    this.jobs.set(id, newJob)
    return newJob
  }

  get(id: string): PCPJob | undefined {
    return this.jobs.get(id)
  }

  update(id: string, updates: Partial<PCPJob>): PCPJob | undefined {
    const job = this.jobs.get(id)
    if (!job) return undefined

    const updatedJob = { ...job, ...updates }
    this.jobs.set(id, updatedJob)
    return updatedJob
  }

  delete(id: string): boolean {
    return this.jobs.delete(id)
  }

  list(): PCPJob[] {
    return Array.from(this.jobs.values())
  }

  private generateId(): string {
    return `job_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`
  }
}

// Singleton instance
export const jobStorage = new JobStorage()
