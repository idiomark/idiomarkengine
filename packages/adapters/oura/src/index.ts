/**
 * Oura Ring Adapter for Idiomark
 *
 * Fetches sleep, activity, heart rate, readiness, and workout data from Oura Ring
 * for personality analysis via the Idiomark protocol.
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

export type {
  OuraPersonalInfo,
  OuraSleep,
  OuraDailySleep,
  OuraDailyActivity,
  OuraHeartRate,
  OuraDailyHeartRate,
  OuraDailyReadiness,
  OuraSleepSession,
  OuraWorkout,
  OuraTag,
  OuraError
} from './types'

import type {
  OuraPersonalInfo,
  OuraDailySleep,
  OuraDailyActivity,
  OuraDailyHeartRate,
  OuraDailyReadiness,
  OuraSleepSession,
  OuraWorkout,
  OuraTag
} from './types'

export interface OuraAuth {
  accessToken: string
  userId?: string
}

export interface OuraAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
}

export class OuraAdapter implements PlatformAdapter {
  readonly name = 'oura'
  private auth: OuraAuth
  private baseURL = 'https://api.ouraring.com/v2'

  // Rate limiting (Oura: Rate limit based on subscription tier)
  private rateLimiter = {
    remaining: 1000,
    reset: Date.now() + 86400000, // 24 hours
    limit: 1000
  }

  // Cached user data
  private userData?: OuraPersonalInfo

  constructor(auth: OuraAuth) {
    this.auth = auth
  }

  /**
   * Authenticate with Oura and optionally fetch user profile
   */
  async authenticate(): Promise<boolean> {
    try {
      const response = await this.makeRequest<OuraPersonalInfo>('/usercollection/personalinfo')

      if (!response.ok || !response.data) {
        return false
      }

      this.userData = response.data
      this.auth.userId = this.userData.email
      return true
    } catch (error) {
      console.error('Oura authentication error:', error)
      return false
    }
  }

  /**
   * Fetch all relevant data from Oura for personality analysis
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const { limit = 100, startDate, endDate, includeReplies = true } = options

    // Ensure we're authenticated
    if (!this.auth.userId) {
      const authenticated = await this.authenticate()
      if (!authenticated || !this.auth.userId) {
        throw new Error('Oura authentication failed')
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

      // 2. Fetch daily sleep data
      const sleepData = await this.fetchDailySleep({ limit, startDate, endDate })
      allContent.push(...sleepData.map(s => this.dailySleepToRawContent(s)))
      sources.push('sleep')

      // 3. Fetch daily activity data
      const activityData = await this.fetchDailyActivity({ limit, startDate, endDate })
      allContent.push(...activityData.map(a => this.dailyActivityToRawContent(a)))
      sources.push('activity')

      // 4. Fetch daily readiness data
      const readinessData = await this.fetchDailyReadiness({ limit, startDate, endDate })
      allContent.push(...readinessData.map(r => this.dailyReadinessToRawContent(r)))
      sources.push('readiness')

      // 5. Fetch heart rate data
      const heartRateData = await this.fetchDailyHeartRate({ limit, startDate, endDate })
      allContent.push(...heartRateData.map(h => this.dailyHeartRateToRawContent(h)))
      sources.push('heart_rate')

      // 6. Fetch sleep sessions
      const sleepSessions = await this.fetchSleepSessions({ limit, startDate, endDate })
      allContent.push(...sleepSessions.map(s => this.sleepSessionToRawContent(s)))
      sources.push('sleep_sessions')

      // 7. Fetch workouts
      const workouts = await this.fetchWorkouts({ limit, startDate, endDate })
      allContent.push(...workouts.map(w => this.workoutToRawContent(w)))
      sources.push('workouts')

      // 8. Fetch tags (notes)
      if (includeReplies) {
        const tags = await this.fetchTags({ limit })
        allContent.push(...tags.map(t => this.tagToRawContent(t)))
        sources.push('tags')
      }

      return allContent
    } catch (error) {
      throw new Error(`Failed to fetch Oura data: ${(error as Error).message}`)
    }
  }

  /**
   * Normalize raw Oura content to standard format
   */
  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  /**
   * Fetch user profile data
   */
  async fetchUserProfile(): Promise<OuraPersonalInfo | null> {
    try {
      const response = await this.makeRequest<OuraPersonalInfo>('/usercollection/personalinfo')

      if (!response.ok || !response.data) {
        return null
      }

      return response.data
    } catch {
      return null
    }
  }

  /**
   * Fetch daily sleep data
   */
  async fetchDailySleep(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<OuraDailySleep[]> {
    const { limit = 100, startDate, endDate } = options
    const sleepData: OuraDailySleep[] = []

    try {
      const params = new URLSearchParams()

      if (startDate) {
        params.set('start_datetime', startDate.toISOString())
      }
      if (endDate) {
        params.set('end_datetime', endDate.toISOString())
      }

      const paramsString = params.toString() ? `?${params.toString()}` : ''

      const response = await this.makeRequest<{ data: OuraDailySleep[] }>(
        `/usercollection/daily_sleep${paramsString}`
      )

      if (response.ok && response.data) {
        sleepData.push(...response.data.data)
      }
    } catch (error) {
      console.error('Error fetching Oura sleep data:', error)
    }

    return sleepData.slice(0, limit)
  }

  /**
   * Fetch daily activity data
   */
  async fetchDailyActivity(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<OuraDailyActivity[]> {
    const { limit = 100, startDate, endDate } = options
    const activityData: OuraDailyActivity[] = []

    try {
      const params = new URLSearchParams()

      if (startDate) {
        params.set('start_datetime', startDate.toISOString())
      }
      if (endDate) {
        params.set('end_datetime', endDate.toISOString())
      }

      const paramsString = params.toString() ? `?${params.toString()}` : ''

      const response = await this.makeRequest<{ data: OuraDailyActivity[] }>(
        `/usercollection/daily_activity${paramsString}`
      )

      if (response.ok && response.data) {
        activityData.push(...response.data.data)
      }
    } catch (error) {
      console.error('Error fetching Oura activity data:', error)
    }

    return activityData.slice(0, limit)
  }

  /**
   * Fetch daily readiness data
   */
  async fetchDailyReadiness(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<OuraDailyReadiness[]> {
    const { limit = 100, startDate, endDate } = options
    const readinessData: OuraDailyReadiness[] = []

    try {
      const params = new URLSearchParams()

      if (startDate) {
        params.set('start_datetime', startDate.toISOString())
      }
      if (endDate) {
        params.set('end_datetime', endDate.toISOString())
      }

      const paramsString = params.toString() ? `?${params.toString()}` : ''

      const response = await this.makeRequest<{ data: OuraDailyReadiness[] }>(
        `/usercollection/daily_readiness${paramsString}`
      )

      if (response.ok && response.data) {
        readinessData.push(...response.data.data)
      }
    } catch (error) {
      console.error('Error fetching Oura readiness data:', error)
    }

    return readinessData.slice(0, limit)
  }

  /**
   * Fetch daily heart rate data
   */
  async fetchDailyHeartRate(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<OuraDailyHeartRate[]> {
    const { limit = 100, startDate, endDate } = options
    const heartRateData: OuraDailyHeartRate[] = []

    try {
      const params = new URLSearchParams()

      if (startDate) {
        params.set('start_datetime', startDate.toISOString())
      }
      if (endDate) {
        params.set('end_datetime', endDate.toISOString())
      }

      const paramsString = params.toString() ? `?${params.toString()}` : ''

      const response = await this.makeRequest<{ data: OuraDailyHeartRate[] }>(
        `/usercollection/heartrate${paramsString}`
      )

      if (response.ok && response.data) {
        heartRateData.push(...response.data.data)
      }
    } catch (error) {
      console.error('Error fetching Oura heart rate data:', error)
    }

    return heartRateData.slice(0, limit)
  }

  /**
   * Fetch sleep sessions
   */
  async fetchSleepSessions(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<OuraSleepSession[]> {
    const { limit = 100, startDate, endDate } = options
    const sessions: OuraSleepSession[] = []

    try {
      const params = new URLSearchParams()

      if (startDate) {
        params.set('start_datetime', startDate.toISOString())
      }
      if (endDate) {
        params.set('end_datetime', endDate.toISOString())
      }

      const paramsString = params.toString() ? `?${params.toString()}` : ''

      const response = await this.makeRequest<{ data: OuraSleepSession[] }>(
        `/usercollection/daily_sleep${paramsString}`
      )

      if (response.ok && response.data) {
        // For detailed sessions, we'd need a different endpoint
        // For now, convert daily sleep to session-like data
        sessions.push(...response.data.data.slice(0, limit).map(d => ({
          id: d.timestamp,
          start_time: d.timestamp,
          end_time: d.timestamp,
          type: 'long_sleep',
          time_zone_offset: 0,
          average_heart_rate: { value: 0, source: 'accelerometer' },
          lowest_heart_rate: { value: 0, source: 'accelerometer' },
          average_hrv: { value: 0, source: 'accelerometer' },
          hrv_standard_deviation: { value: 0, source: 'accelerometer' },
          breath_average: { value: 0, source: 'accelerometer' },
          rem_sleep_duration: d.score_metrics.rem_sleep_duration.value,
          deep_sleep_duration: d.score_metrics.deep_sleep_duration.value,
          light_sleep_duration: d.score_metrics.total_sleep_duration.value - d.score_metrics.rem_sleep_duration.value - d.score_metrics.deep_sleep_duration.value,
          awake_duration: 0,
          total_sleep_duration: d.score_metrics.total_sleep_duration.value,
          sleep_efficiency: d.score_metrics.sleep_efficiency.value,
          sleep_latency: d.score_metrics.sleep_latency.value,
          bedtime_start: '',
          bedtime_end: '',
          time_in_bed: 0,
          restless_periods: 0
        } as OuraSleepSession)))
      }
    } catch (error) {
      console.error('Error fetching Oura sleep sessions:', error)
    }

    return sessions.slice(0, limit)
  }

  /**
   * Fetch workouts
   */
  async fetchWorkouts(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<OuraWorkout[]> {
    const { limit = 100, startDate, endDate } = options
    const workouts: OuraWorkout[] = []

    try {
      const params = new URLSearchParams()

      if (startDate) {
        params.set('start_datetime', startDate.toISOString())
      }
      if (endDate) {
        params.set('end_datetime', endDate.toISOString())
      }

      const paramsString = params.toString() ? `?${params.toString()}` : ''

      const response = await this.makeRequest<{ data: OuraWorkout[] }>(
        `/usercollection/workout${paramsString}`
      )

      if (response.ok && response.data) {
        workouts.push(...response.data.data)
      }
    } catch (error) {
      console.error('Error fetching Oura workouts:', error)
    }

    return workouts.slice(0, limit)
  }

  /**
   * Fetch user tags (notes)
   */
  async fetchTags(options: { limit?: number } = {}): Promise<OuraTag[]> {
    const { limit = 100 } = options
    const tags: OuraTag[] = []

    try {
      const response = await this.makeRequest<{ data: OuraTag[] }>(
        '/usercollection/tag?limit=' + limit
      )

      if (response.ok && response.data) {
        tags.push(...response.data.data)
      }
    } catch (error) {
      console.error('Error fetching Oura tags:', error)
    }

    return tags.slice(0, limit)
  }

  /**
   * Convert user profile to raw content
   */
  private profileToRawContent(user: OuraPersonalInfo): RawContent {
    const textParts = [
      user.first_name,
      user.email,
      user.gender || '',
      user.age ? `Age: ${user.age}` : '',
      user.height ? `Height: ${user.height}cm` : '',
      user.weight ? `Weight: ${user.weight}kg` : ''
    ].filter(Boolean).join('\n')

    return {
      id: `profile_${user.user_id}`,
      type: 'profile',
      text: textParts,
      created_at: user.onboarding_start_date,
      author: {
        id: user.user_id,
        username: user.email,
        name: user.first_name
      },
      metadata: {
        profile: {
          email: user.email,
          first_name: user.first_name,
          gender: user.gender,
          age: user.age,
          weight: user.weight,
          height: user.height
        }
      }
    }
  }

  /**
   * Convert daily sleep to raw content
   */
  private dailySleepToRawContent(sleep: OuraDailySleep): RawContent {
    const text = [
      `Sleep Score: ${sleep.score}`,
      `Total Sleep: ${Math.round(sleep.score_metrics.total_sleep_duration.value)}min`,
      `Sleep Efficiency: ${Math.round(sleep.score_metrics.sleep_efficiency.value)}%`,
      `REM: ${Math.round(sleep.score_metrics.rem_sleep_duration.value)}min`,
      `Deep: ${Math.round(sleep.score_metrics.deep_sleep_duration.value)}min`,
      `Bedtime: ${sleep.score_metrics.bedtime.value}`
    ].join('\n')

    return {
      id: `sleep_${sleep.timestamp}`,
      type: 'sleep',
      text,
      created_at: sleep.timestamp_iso,
      author: {
        id: this.auth.userId!,
        username: this.userData?.email || 'oura_user',
        name: this.userData?.first_name || 'User'
      },
      metadata: {
        score: sleep.score,
        total_sleep_duration: sleep.score_metrics.total_sleep_duration.value,
        sleep_efficiency: sleep.score_metrics.sleep_efficiency.value,
        rem_sleep_duration: sleep.score_metrics.rem_sleep_duration.value,
        deep_sleep_duration: sleep.score_metrics.deep_sleep_duration.value,
        sleep_latency: sleep.score_metrics.sleep_latency.value
      }
    }
  }

  /**
   * Convert daily activity to raw content
   */
  private dailyActivityToRawContent(activity: OuraDailyActivity): RawContent {
    const text = [
      `Activity Score: ${activity.score}`,
      `Steps: ${activity.score_metrics.step_count.value}`,
      `Active Calories: ${activity.score_metrics.active_calories.value}`,
      `Total Calories: ${activity.score_metrics.total_calories.value}`,
      `Standing Hours: ${activity.score_metrics.standing_hours.value}`,
      `Cardio: ${activity.score_metrics.cardio_volume.value}min`
    ].join('\n')

    return {
      id: `activity_${activity.timestamp}`,
      type: 'activity',
      text,
      created_at: activity.timestamp_iso,
      author: {
        id: this.auth.userId!,
        username: this.userData?.email || 'oura_user',
        name: this.userData?.first_name || 'User'
      },
      metadata: {
        score: activity.score,
        step_count: activity.score_metrics.step_count.value,
        active_calories: activity.score_metrics.active_calories.value,
        total_calories: activity.score_metrics.total_calories.value,
        standing_hours: activity.score_metrics.standing_hours.value
      }
    }
  }

  /**
   * Convert daily readiness to raw content
   */
  private dailyReadinessToRawContent(readiness: OuraDailyReadiness): RawContent {
    const text = [
      `Readiness Score: ${readiness.score}`,
      `Sleep Score: ${readiness.score_metrics.sleep_score.value}`,
      `Activity Balance: ${readiness.score_metrics.activity_balance.value}`,
      `Recovery Index: ${readiness.score_metrics.recovery_index.value}`,
      `Previous Night: ${readiness.score_metrics.previous_night.value}`
    ].join('\n')

    return {
      id: `readiness_${readiness.timestamp}`,
      type: 'readiness',
      text,
      created_at: readiness.timestamp_iso,
      author: {
        id: this.auth.userId!,
        username: this.userData?.email || 'oura_user',
        name: this.userData?.first_name || 'User'
      },
      metadata: {
        score: readiness.score,
        sleep_score: readiness.score_metrics.sleep_score.value,
        activity_balance: readiness.score_metrics.activity_balance.value,
        recovery_index: readiness.score_metrics.recovery_index.value
      }
    }
  }

  /**
   * Convert daily heart rate to raw content
   */
  private dailyHeartRateToRawContent(hr: OuraDailyHeartRate): RawContent {
    const text = [
      `Resting HR: ${Math.round(hr.resting_heart_rate)}bpm`,
      `Lowest HR: ${Math.round(hr.lowest_heart_rate)}bpm`,
      `Highest HR: ${Math.round(hr.highest_heart_rate)}bpm`,
      `Average HR: ${Math.round(hr.avg_heart_rate)}bpm`,
      `HRV: ${Math.round(hr.resting_hrv_daily_avg)}ms`
    ].join('\n')

    return {
      id: `heartrate_${hr.timestamp}`,
      type: 'heart_rate',
      text,
      created_at: hr.timestamp,
      author: {
        id: this.auth.userId!,
        username: this.userData?.email || 'oura_user',
        name: this.userData?.first_name || 'User'
      },
      metadata: {
        resting_heart_rate: hr.resting_heart_rate,
        avg_heart_rate: hr.avg_heart_rate,
        resting_hrv: hr.resting_hrv_daily_avg
      }
    }
  }

  /**
   * Convert sleep session to raw content
   */
  private sleepSessionToRawContent(session: OuraSleepSession): RawContent {
    const text = [
      session.type,
      `Sleep: ${Math.round(session.total_sleep_duration / 60)}h`,
      `Efficiency: ${Math.round(session.sleep_efficiency)}%`,
      `REM: ${Math.round(session.rem_sleep_duration)}min`,
      `Deep: ${Math.round(session.deep_sleep_duration)}min`,
      `Avg HR: ${session.average_heart_rate?.value || 'N/A'}`,
      `HRV: ${session.average_hrv?.value || 'N/A'}`
    ].filter(Boolean).join('\n')

    return {
      id: `session_${session.id}`,
      type: 'sleep_session',
      text,
      created_at: session.start_time_iso,
      author: {
        id: this.auth.userId!,
        username: this.userData?.email || 'oura_user',
        name: this.userData?.first_name || 'User'
      },
      metadata: {
        type: session.type,
        total_sleep_duration: session.total_sleep_duration,
        sleep_efficiency: session.sleep_efficiency,
        average_heart_rate: session.average_heart_rate?.value,
        average_hrv: session.average_hrv?.value
      }
    }
  }

  /**
   * Convert workout to raw content
   */
  private workoutToRawContent(workout: OuraWorkout): RawContent {
    const text = [
      workout.activity_type,
      workout.labels.join(', '),
      workout.metrics.energy ? `${workout.metrics.energy.value} kcal` : '',
      workout.metrics.distance ? `${workout.metrics.distance.value} ${workout.metrics.distance.unit}` : '',
      workout.metrics.steps ? `${workout.metrics.steps.value} steps` : ''
    ].filter(Boolean).join('\n')

    return {
      id: `workout_${workout.cluster_id}`,
      type: 'workout',
      text,
      created_at: workout.start_datetime,
      author: {
        id: this.auth.userId!,
        username: this.userData?.email || 'oura_user',
        name: this.userData?.first_name || 'User'
      },
      metadata: {
        activity_type: workout.activity_type,
        labels: workout.labels,
        energy: workout.metrics.energy?.value,
        distance: workout.metrics.distance?.value
      }
    }
  }

  /**
   * Convert tag to raw content
   */
  private tagToRawContent(tag: OuraTag): RawContent {
    return {
      id: `tag_${tag.id}`,
      type: 'tag',
      text: tag.text,
      created_at: tag.created_at,
      author: {
        id: this.auth.userId!,
        username: this.userData?.email || 'oura_user',
        name: this.userData?.first_name || 'User'
      },
      metadata: {
        timestamp: tag.timestamp
      }
    }
  }

  /**
   * Extract raw text content from Oura data for personality analysis
   */
  async extractRawText(options: FetchOptions = {}): Promise<OuraAdapterOutput> {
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
   * Make an authenticated request to Oura API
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
        throw new Error('Oura authentication failed - token may be expired')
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
      console.error('Oura API request error:', error)
      return { ok: false, status: 0 }
    }
  }

  /**
   * Check if we're approaching rate limits
   */
  private async checkRateLimit(): Promise<void> {
    if (this.rateLimiter.remaining <= 10) {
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
      console.log(`Oura rate limit exceeded. Waiting ${Math.ceil(waitTime / 1000)}s for reset...`)
      await new Promise(resolve => setTimeout(resolve, waitTime))
    }
  }
}
