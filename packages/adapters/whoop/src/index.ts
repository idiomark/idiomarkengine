/**
 * Whoop Adapter for Idiomark
 *
 * Fetches strain, recovery, sleep, workouts, and journal data from Whoop
 * for personality analysis via the Idiomark protocol.
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

export type {
  WhoopProfile,
  WhoopCycle,
  WhoopSleep,
  WhoopWorkout,
  WhoopBody,
  WhoopHRV,
  WhoopHeartRate,
  WhoopJournalEntry,
  WhoopSurvey,
  WhoopError
} from './types'

import type {
  WhoopProfile,
  WhoopCycle,
  WhoopSleep,
  WhoopWorkout,
  WhoopBody,
  WhoopJournalEntry
} from './types'

export interface WhoopAuth {
  accessToken: string
  userId?: string
}

export interface WhoopAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
}

export class WhoopAdapter implements PlatformAdapter {
  readonly name = 'whoop'
  private auth: WhoopAuth
  private baseURL = 'https://api.prod.whoop.com/development-proxy'

  // Rate limiting (Whoop: 1000 requests per 15 minutes)
  private rateLimiter = {
    remaining: 1000,
    reset: Date.now() + 900000,
    limit: 1000
  }

  // Cached user data
  private userData?: WhoopProfile

  constructor(auth: WhoopAuth) {
    this.auth = auth
  }

  /**
   * Authenticate with Whoop and optionally fetch user profile
   */
  async authenticate(): Promise<boolean> {
    try {
      const response = await this.makeRequest<WhoopProfile>('/users/profile/basic')

      if (!response.ok || !response.data) {
        return false
      }

      this.userData = response.data
      this.auth.userId = this.userData.userId
      return true
    } catch (error) {
      console.error('Whoop authentication error:', error)
      return false
    }
  }

  /**
   * Fetch all relevant data from Whoop for personality analysis
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const { limit = 100, startDate, endDate, includeReplies = true } = options

    // Ensure we're authenticated
    if (!this.auth.userId) {
      const authenticated = await this.authenticate()
      if (!authenticated || !this.auth.userId) {
        throw new Error('Whoop authentication failed')
      }
    }

    const allContent: RawContent[] = []
    const sources: string[] = []

    try {
      // 1. Fetch user profile
      const userProfile = await this.fetchUserProfile()
      if (userProfile) {
        allContent.push(this.profileToRawContent(userProfile))
        sources.push('profile')
      }

      // 2. Fetch cycles (daily strain/recovery)
      const cycles = await this.fetchCycles({ limit, startDate, endDate })
      allContent.push(...cycles.map(c => this.cycleToRawContent(c)))
      sources.push('cycles')

      // 3. Fetch sleep data
      const sleepData = await this.fetchSleep({ limit, startDate, endDate })
      allContent.push(...sleepData.map(s => this.sleepToRawContent(s)))
      sources.push('sleep')

      // 4. Fetch workouts
      const workouts = await this.fetchWorkouts({ limit, startDate, endDate })
      allContent.push(...workouts.map(w => this.workoutToRawContent(w)))
      sources.push('workouts')

      // 5. Fetch journal entries if requested
      if (includeReplies) {
        const journalEntries = await this.fetchJournalEntries({ limit, startDate, endDate })
        allContent.push(...journalEntries.map(j => this.journalToRawContent(j)))
        sources.push('journal')
      }

      // 6. Fetch body metrics
      const bodyData = await this.fetchBodyMetrics({ limit, startDate, endDate })
      allContent.push(...bodyData.map(b => this.bodyToRawContent(b)))
      sources.push('body')

      return allContent
    } catch (error) {
      throw new Error(`Failed to fetch Whoop data: ${(error as Error).message}`)
    }
  }

  /**
   * Normalize raw Whoop content to standard format
   */
  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  /**
   * Fetch user profile data
   */
  async fetchUserProfile(): Promise<WhoopProfile | null> {
    try {
      const response = await this.makeRequest<WhoopProfile>('/users/profile/basic')

      if (!response.ok || !response.data) {
        return null
      }

      return response.data
    } catch {
      return null
    }
  }

  /**
   * Fetch daily cycles (strain, recovery, sleep summary)
   */
  async fetchCycles(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<WhoopCycle[]> {
    const { limit = 100, startDate, endDate } = options
    const cycles: WhoopCycle[] = []

    try {
      const params = new URLSearchParams()

      if (startDate) {
        params.set('startDate', startDate.toISOString())
      }
      if (endDate) {
        params.set('endDate', endDate.toISOString())
      }

      const paramsString = params.toString() ? `?${params.toString()}` : ''

      const response = await this.makeRequest<{ records: WhoopCycle[] }>(
        `/cycles/users/${this.auth.userId}/cycles${paramsString}`
      )

      if (response.ok && response.data) {
        cycles.push(...response.data.records)
      }
    } catch (error) {
      console.error('Error fetching Whoop cycles:', error)
    }

    return cycles.slice(0, limit)
  }

  /**
   * Fetch sleep data
   */
  async fetchSleep(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<WhoopSleep[]> {
    const { limit = 100, startDate, endDate } = options
    const sleepData: WhoopSleep[] = []

    try {
      const params = new URLSearchParams()

      if (startDate) {
        params.set('startDate', startDate.toISOString())
      }
      if (endDate) {
        params.set('endDate', endDate.toISOString())
      }

      const paramsString = params.toString() ? `?${params.toString()}` : ''

      const response = await this.makeRequest<{ records: WhoopSleep[] }>(
        `/activities/sleep/users/${this.auth.userId}/sleeps${paramsString}`
      )

      if (response.ok && response.data) {
        sleepData.push(...response.data.records)
      }
    } catch (error) {
      console.error('Error fetching Whoop sleep data:', error)
    }

    return sleepData.slice(0, limit)
  }

  /**
   * Fetch workouts
   */
  async fetchWorkouts(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<WhoopWorkout[]> {
    const { limit = 100, startDate, endDate } = options
    const workouts: WhoopWorkout[] = []

    try {
      const params = new URLSearchParams()

      if (startDate) {
        params.set('startDate', startDate.toISOString())
      }
      if (endDate) {
        params.set('endDate', endDate.toISOString())
      }

      const paramsString = params.toString() ? `?${params.toString()}` : ''

      const response = await this.makeRequest<{ records: WhoopWorkout[] }>(
        `/activities/workouts/users/${this.auth.userId}/workouts${paramsString}`
      )

      if (response.ok && response.data) {
        workouts.push(...response.data.records)
      }
    } catch (error) {
      console.error('Error fetching Whoop workouts:', error)
    }

    return workouts.slice(0, limit)
  }

  /**
   * Fetch body metrics
   */
  async fetchBodyMetrics(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<WhoopBody[]> {
    const { limit = 50, startDate, endDate } = options
    const bodyData: WhoopBody[] = []

    try {
      const params = new URLSearchParams()

      if (startDate) {
        params.set('startDate', startDate.toISOString())
      }
      if (endDate) {
        params.set('endDate', endDate.toISOString())
      }

      const paramsString = params.toString() ? `?${params.toString()}` : ''

      const response = await this.makeRequest<{ records: WhoopBody[] }>(
        `/metrics/body/users/${this.auth.userId}/body${paramsString}`
      )

      if (response.ok && response.data) {
        bodyData.push(...response.data.records)
      }
    } catch (error) {
      console.error('Error fetching Whoop body metrics:', error)
    }

    return bodyData.slice(0, limit)
  }

  /**
   * Fetch journal entries
   */
  async fetchJournalEntries(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<WhoopJournalEntry[]> {
    const { limit = 100, startDate, endDate } = options
    const entries: WhoopJournalEntry[] = []

    try {
      const params = new URLSearchParams()

      if (startDate) {
        params.set('createdDateStart', startDate.toISOString().split('T')[0])
      }
      if (endDate) {
        params.set('createdDateEnd', endDate.toISOString().split('T')[0])
      }

      const paramsString = params.toString() ? `?${params.toString()}` : ''

      const response = await this.makeRequest<{ records: WhoopJournalEntry[] }>(
        `/journal-service/journal/users/${this.auth.userId}/journalEntries${paramsString}`
      )

      if (response.ok && response.data) {
        entries.push(...response.data.records)
      }
    } catch (error) {
      console.error('Error fetching Whoop journal entries:', error)
    }

    return entries.slice(0, limit)
  }

  /**
   * Convert user profile to raw content
   */
  private profileToRawContent(profile: WhoopProfile): RawContent {
    const textParts = [
      `${profile.firstName} ${profile.lastName}`,
      profile.email,
      profile.gender,
      profile.height_cm ? `Height: ${profile.height_cm}cm` : '',
      profile.weight_kg ? `Weight: ${profile.weight_kg}kg` : '',
      profile.max_hr ? `Max HR: ${profile.max_hr}bpm` : ''
    ].filter(Boolean).join('\n')

    return {
      id: `profile_${profile.userId}`,
      type: 'profile',
      text: textParts,
      created_at: profile.createdAt,
      author: {
        id: profile.userId,
        username: profile.email,
        name: `${profile.firstName} ${profile.lastName}`
      },
      metadata: {
        profile: {
          firstName: profile.firstName,
          lastName: profile.lastName,
          email: profile.email,
          gender: profile.gender,
          height_cm: profile.height_cm,
          weight_kg: profile.weight_kg
        }
      }
    }
  }

  /**
   * Convert cycle to raw content
   */
  private cycleToRawContent(cycle: WhoopCycle): RawContent {
    const text = [
      `Strain: ${cycle.strain.score}`,
      `Recovery: ${cycle.recovery.score}%`,
      `Sleep Score: ${cycle.sleep.score}%`,
      `Strain Delta: ${cycle.summary.day_strain_delta || 'N/A'}`,
      `Recovery Delta: ${cycle.summary.recovery_score_delta || 'N/A'}`
    ].join('\n')

    return {
      id: `cycle_${cycle.cycle_id}`,
      type: 'cycle',
      text,
      created_at: cycle.start,
      author: {
        id: this.auth.userId!,
        username: this.userData?.email || 'whoop_user',
        name: `${this.userData?.firstName || ''} ${this.userData?.lastName || ''}`.trim()
      },
      metadata: {
        strain_score: cycle.strain.score,
        recovery_score: cycle.recovery.score,
        sleep_score: cycle.sleep.score,
        start: cycle.start,
        end: cycle.end
      }
    }
  }

  /**
   * Convert sleep to raw content
   */
  private sleepToRawContent(sleep: WhoopSleep): RawContent {
    const stages = sleep.sleep_score.stage_summary
    const text = [
      `Sleep Score: ${sleep.recovery_score.score}%`,
      `Duration: ${Math.round((new Date(sleep.end).getTime() - new Date(sleep.start).getTime()) / 60000)}min`,
      `REM: ${Math.round(stages.rem)}min`,
      `Deep (SWS): ${Math.round(stages.slow_wave)}min`,
      `Light: ${Math.round(stages.light)}min`,
      `Awake: ${Math.round(stages.awake)}min`,
      `Respiratory Rate: ${sleep.sleep_score.respiration.respiratory_rate}/min`,
      `Cycles: ${sleep.sleep_score.sleep_architecture.sleep_cycles}`
    ].join('\n')

    return {
      id: `sleep_${sleep.sleep_id}`,
      type: 'sleep',
      text,
      created_at: sleep.start,
      author: {
        id: this.auth.userId!,
        username: this.userData?.email || 'whoop_user',
        name: `${this.userData?.firstName || ''} ${this.userData?.lastName || ''}`.trim()
      },
      metadata: {
        recovery_score: sleep.recovery_score.score,
        resting_hr: sleep.recovery_score.resting_heart_rate,
        hrv_rmssd: sleep.recovery_score.hrv_rmssd,
        sleep_performance: sleep.recovery_score.sleep_performance,
        is_nap: sleep.nap
      }
    }
  }

  /**
   * Convert workout to raw content
   */
  private workoutToRawContent(workout: WhoopWorkout): RawContent {
    const strain = workout.strain_score
    const text = [
      workout.sport_id.name,
      workout.sport_id.category,
      `Strain: ${strain.strain_score}`,
      `Cardio Strain: ${strain.cardiovascular_strain_score}`,
      `Avg HR: ${Math.round(strain.zone_calculations.average_heart_rate)}bpm`,
      `Max HR: ${Math.round(strain.zone_calculations.max_heart_rate)}bpm`,
      `Energy: ${Math.round(strain.zone_calculations.kilojoules)}kJ`
    ].join('\n')

    return {
      id: `workout_${workout.workout_id}`,
      type: 'workout',
      text,
      created_at: workout.start,
      author: {
        id: this.auth.userId!,
        username: this.userData?.email || 'whoop_user',
        name: `${this.userData?.firstName || ''} ${this.userData?.lastName || ''}`.trim()
      },
      metadata: {
        sport: workout.sport_id.name,
        category: workout.sport_id.category,
        strain_score: strain.strain_score,
        cardiovascular_strain: strain.cardiovascular_strain_score,
        average_hr: strain.zone_calculations.average_heart_rate,
        max_hr: strain.zone_calculations.max_heart_rate,
        kilojoules: strain.zone_calculations.kilojoules
      }
    }
  }

  /**
   * Convert body metrics to raw content
   */
  private bodyToRawContent(body: WhoopBody): RawContent {
    const metrics = body.metrics
    const text = [
      metrics.weight ? `Weight: ${metrics.weight}kg` : '',
      metrics.body_fat_percentage ? `Body Fat: ${metrics.body_fat_percentage}%` : '',
      metrics.lean_mass_percentage ? `Lean Mass: ${metrics.lean_mass_percentage}%` : '',
      metrics.bmi ? `BMI: ${metrics.bmi.toFixed(1)}` : ''
    ].filter(Boolean).join('\n')

    return {
      id: `body_${body.measurement_id}`,
      type: 'body',
      text,
      created_at: body.recorded_at,
      author: {
        id: this.auth.userId!,
        username: this.userData?.email || 'whoop_user',
        name: `${this.userData?.firstName || ''} ${this.userData?.lastName || ''}`.trim()
      },
      metadata: {
        weight: metrics.weight,
        body_fat_percentage: metrics.body_fat_percentage,
        lean_mass_percentage: metrics.lean_mass_percentage,
        bmi: metrics.bmi
      }
    }
  }

  /**
   * Convert journal entry to raw content
   */
  private journalToRawContent(entry: WhoopJournalEntry): RawContent {
    const parts = [
      entry.notes || '',
      entry.tags.join(', '),
      entry.metrics.pre_sleep_fatigue !== null ? `Fatigue: ${entry.metrics.pre_sleep_fatigue}/10` : '',
      entry.metrics.pre_sleep_stress !== null ? `Stress: ${entry.metrics.pre_sleep_stress}/10` : '',
      entry.metrics.pre_sleep_pain !== null ? `Pain: ${entry.metrics.pre_sleep_pain}/10` : '',
      entry.metrics.activity_strain !== null ? `Activity Strain: ${entry.metrics.activity_strain}` : ''
    ].filter(Boolean).join(' | ')

    return {
      id: `journal_${entry.journal_entry_id}`,
      type: 'journal',
      text: parts,
      created_at: entry.created_at,
      author: {
        id: this.auth.userId!,
        username: this.userData?.email || 'whoop_user',
        name: `${this.userData?.firstName || ''} ${this.userData?.lastName || ''}`.trim()
      },
      metadata: {
        tags: entry.tags,
        fatigue: entry.metrics.pre_sleep_fatigue,
        stress: entry.metrics.pre_sleep_stress,
        pain: entry.metrics.pre_sleep_pain,
        caffeine: entry.metrics.pre_sleep_caffeine,
        alcohol: entry.metrics.pre_sleep_alcohol
      }
    }
  }

  /**
   * Extract raw text content from Whoop data for personality analysis
   */
  async extractRawText(options: FetchOptions = {}): Promise<WhoopAdapterOutput> {
    const content = await this.fetchData(options)
    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate || new Date()

    const rawContent = content.map(item => item.text).filter(Boolean)

    const sources = Array.from(new Set(content.map(item => item.type)))

    return {
      rawContent,
      metadata: {
        sampleSize: rawContent.length,
        timeframe: {
          from: startDate.toISOString(),
          to: endDate.toISOString()
        },
        sources
      }
    }
  }

  /**
   * Make an authenticated request to Whoop API
   */
  private async makeRequest<T>(
    endpoint: string
  ): Promise<{ ok: boolean; data?: T; status: number }> {
    await this.checkRateLimit()

    const headers: Record<string, string> = {
      'Authorization': `Bearer ${this.auth.accessToken}`,
      'Accept': 'application/json'
    }

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, { headers })

      if (response.status === 401) {
        throw new Error('Whoop authentication failed - token may be expired')
      }

      if (response.status === 429) {
        await this.waitForRateLimitReset()
        return this.makeRequest(endpoint)
      }

      if (!response.ok) {
        return { ok: false, status: response.status }
      }

      const data = await response.json() as T
      return { ok: true, data, status: response.status }
    } catch (error) {
      console.error('Whoop API request error:', error)
      return { ok: false, status: 0 }
    }
  }

  /**
   * Check if we're approaching rate limits
   */
  private async checkRateLimit(): Promise<void> {
    if (this.rateLimiter.remaining <= 50) {
      await this.waitForRateLimitReset()
    }
  }

  /**
   * Wait for rate limit to reset
   */
  private async waitForRateLimitReset(): Promise<void> {
    const now = Date.now()
    const waitTime = Math.max(0, this.rateLimiter.reset - now + 1000)

    if (waitTime > 0) {
      console.log(`Whoop rate limit exceeded. Waiting ${Math.ceil(waitTime / 1000)}s for reset...`)
      await new Promise(resolve => setTimeout(resolve, waitTime))
    }
  }
}
