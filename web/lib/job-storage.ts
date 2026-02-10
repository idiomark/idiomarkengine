/**
 * In-memory job storage for PCP extraction jobs
 *
 * TODO: Replace with database persistence (Redis, PostgreSQL, etc.)
 */

export type JobStatus = 'processing' | 'completed' | 'failed'

export interface Job {
  id: string
  status: JobStatus
  platforms: string[]
  sampleSize: number
  filename: string
  createdAt: string
  result?: any // PCPFile from @pcp/core
  error?: string
}

class JobStorage {
  private jobs: Map<string, Job> = new Map()

  create(job: Omit<Job, 'id' | 'createdAt' | 'status'>): Job {
    const id = this.generateId()
    const newJob: Job = {
      ...job,
      id,
      status: 'processing',
      createdAt: new Date().toISOString()
    }
    this.jobs.set(id, newJob)
    return newJob
  }

  get(id: string): Job | undefined {
    return this.jobs.get(id)
  }

  update(id: string, updates: Partial<Job>): Job | undefined {
    const job = this.jobs.get(id)
    if (!job) return undefined

    const updatedJob = { ...job, ...updates }
    this.jobs.set(id, updatedJob)
    return updatedJob
  }

  delete(id: string): boolean {
    return this.jobs.delete(id)
  }

  list(): Job[] {
    return Array.from(this.jobs.values())
  }

  private generateId(): string {
    return `job_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`
  }
}

// Singleton instance
export const jobStorage = new JobStorage()
