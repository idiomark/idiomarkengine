/**
 * Fitbit Adapter for Idiomark
 *
 * Fetches user data, activities, sleep, heart rate, and more from Fitbit
 * for personality analysis via the Idiomark protocol.
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

export type {
  FitbitUser,
  FitbitActivitySummary,
  FitbitActivityLog,
  FitbitSleepSummary,
  FitbitSleepLog,
  FitbitHeartRate,
  FitbitHeartRateIntraday,
  FitbitSteps,
  FitbitWeight,
  FitbitFriend,
  FitbitBadge,
  FitbitGoals,
  FitbitError
} from './types'

import type {
  FitbitUser,
  FitbitActivitySummary,
  FitbitActivityLog,
  FitbitSleepLog,
  FitbitHeartRate,
  FitbitHeartRateIntraday,
  FitbitSteps,
  FitbitWeight,
  FitbitFriend,
  FitbitBadge
} from './types'

export interface FitbitAuth {
  accessToken: string
  userId?: string
}

export interface FitbitAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
}

export class FitbitAdapter implements PlatformAdapter {
  readonly name = 'fitbit'
  private auth: FitbitAuth
  private baseURL = 'https://api.fitbit.com/1'

  // Rate limiting (Fitbit: 150 requests per hour)
  private rateLimiter = {
    remaining: 150,
    reset: Date.now() + 3600000,
    limit: 150
  }

  // Cached user data
  private userData?: FitbitUser

  constructor(auth: FitbitAuth) {
    this.auth = auth
  }

  /**
   * Authenticate with Fitbit and optionally fetch user profile
   */
  async authenticate(): Promise<boolean> {
    try {
      const response = await this.makeRequest<FitbitUser>('/user/-/profile.json')

      if (!response.ok || !response.data) {
        return false
      }

      this.userData = response.data
      this.auth.userId = this.userData.encodedId
      return true
    } catch (error) {
      console.error('Fitbit authentication error:', error)
      return false
    }
  }

  /**
   * Fetch all relevant data from Fitbit for personality analysis
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const { limit = 100, startDate, endDate, includeReplies = true } = options

    // Ensure we're authenticated
    if (!this.auth.userId) {
      const authenticated = await this.authenticate()
      if (!authenticated || !this.auth.userId) {
        throw new Error('Fitbit authentication failed')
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

      // 2. Fetch activity summaries
      const activitySummaries = await this.fetchActivitySummaries({ limit, startDate, endDate })
      allContent.push(...activitySummaries.map(a => this.activitySummaryToRawContent(a)))
      sources.push('activity')

      // 3. Fetch activity logs (workouts)
      const activityLogs = await this.fetchActivityLogs({ limit, startDate, endDate })
      allContent.push(...activityLogs.map(a => this.activityLogToRawContent(a)))
      sources.push('workouts')

      // 4. Fetch sleep data
      const sleepLogs = await this.fetchSleepLogs({ limit, startDate, endDate })
      allContent.push(...sleepLogs.map(s => this.sleepToRawContent(s)))
      sources.push('sleep')

      // 5. Fetch heart rate data
      const heartRateData = await this.fetchHeartRate({ limit, startDate, endDate })
      allContent.push(...heartRateData.map(h => this.heartRateToRawContent(h)))
      sources.push('heart_rate')

      // 6. Fetch weight data
      const weightData = await this.fetchWeight({ limit, startDate, endDate })
      allContent.push(...weightData.map(w => this.weightToRawContent(w)))
      sources.push('weight')

      // 7. Fetch badges (achievements)
      const badges = await this.fetchBadges()
      allContent.push(...badges.map(b => this.badgeToRawContent(b)))
      sources.push('badges')

      // 8. Fetch friends if requested
      if (includeReplies) {
        const friends = await this.fetchFriends()
        allContent.push(...friends.map(f => this.friendToRawContent(f)))
        sources.push('friends')
      }

      return allContent
    } catch (error) {
      throw new Error(`Failed to fetch Fitbit data: ${(error as Error).message}`)
    }
  }

  /**
   * Normalize raw Fitbit content to standard format
   */
  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  /**
   * Fetch user profile data
   */
  async fetchUserProfile(): Promise<FitbitUser | null> {
    try {
      const response = await this.makeRequest<FitbitUser>('/user/-/profile.json')

      if (!response.ok || !response.data) {
        return null
      }

      return response.data
    } catch {
      return null
    }
  }

  /**
   * Fetch activity summaries by day
   */
  async fetchActivitySummaries(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<FitbitActivitySummary[]> {
    const { limit = 100, startDate, endDate } = options
    const summaries: FitbitActivitySummary[] = []

    try {
      // Calculate date range
      const start = startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
      const end = endDate || new Date()

      // Generate date array
      const dates = this.getDateRange(start, end, limit)

      for (const date of dates) {
        try {
          const response = await this.makeRequest<{
            'activities-steps': FitbitSteps[]
            'activities-heart': FitbitHeartRate
          }>(
            `/user/-/activities/date/${date}/1d.json`
          )

          if (response.ok && response.data) {
            const summary: any = response.data
            summary.dateTime = date
            summaries.push(summary as unknown as FitbitActivitySummary)
          }
        } catch {
          // Skip dates we can't access
        }
      }
    } catch (error) {
      console.error('Error fetching Fitbit activity summaries:', error)
    }

    return summaries.slice(0, limit)
  }

  /**
   * Fetch activity logs (workouts)
   */
  async fetchActivityLogs(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<FitbitActivityLog[]> {
    const { limit = 100, startDate, endDate } = options
    const logs: FitbitActivityLog[] = []

    try {
      const start = startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
      const end = endDate || new Date()

      const response = await this.makeRequest<{ activities: FitbitActivityLog[] }>(
        `/user/-/activities/list.json?startDate=${this.formatDate(start)}&endDate=${this.formatDate(end)}&sort=asc&limit=${limit}&detail=true`
      )

      if (response.ok && response.data) {
        logs.push(...response.data.activities)
      }
    } catch (error) {
      console.error('Error fetching Fitbit activity logs:', error)
    }

    return logs.slice(0, limit)
  }

  /**
   * Fetch sleep logs
   */
  async fetchSleepLogs(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<FitbitSleepLog[]> {
    const { limit = 100, startDate, endDate } = options
    const logs: FitbitSleepLog[] = []

    try {
      const start = startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
      const end = endDate || new Date()

      const response = await this.makeRequest<{ sleep: FitbitSleepLog[] }>(
        `/user/-/sleep/list.json?startDate=${this.formatDate(start)}&endDate=${this.formatDate(end)}&sort=asc&limit=${limit}`
      )

      if (response.ok && response.data) {
        logs.push(...response.data.sleep)
      }
    } catch (error) {
      console.error('Error fetching Fitbit sleep logs:', error)
    }

    return logs.slice(0, limit)
  }

  /**
   * Fetch heart rate data
   */
  async fetchHeartRate(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<FitbitHeartRate[]> {
    const { limit = 100, startDate, endDate } = options
    const hrData: FitbitHeartRate[] = []

    try {
      const dates = this.getDateRange(
        startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
        endDate || new Date(),
        limit
      )

      for (const date of dates) {
        try {
          const response = await this.makeRequest<{
            'activities-heart': FitbitHeartRate
          }>(
            `/user/-/activities/heart/date/${date}/1d.json`
          )

          if (response.ok && response.data?.['activities-heart']) {
            hrData.push(response.data['activities-heart'])
          }
        } catch {
          // Skip dates we can't access
        }
      }
    } catch (error) {
      console.error('Error fetching Fitbit heart rate:', error)
    }

    return hrData.slice(0, limit)
  }

  /**
   * Fetch weight logs
   */
  async fetchWeight(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<FitbitWeight[]> {
    const { limit = 50, startDate, endDate } = options
    const weights: FitbitWeight[] = []

    try {
      const start = startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
      const end = endDate || new Date()

      const response = await this.makeRequest<{ weight: FitbitWeight[] }>(
        `/user/-/body/log/weight/list.json?startDate=${this.formatDate(start)}&endDate=${this.formatDate(end)}&sort=asc&limit=${limit}`
      )

      if (response.ok && response.data) {
        weights.push(...response.data.weight)
      }
    } catch (error) {
      console.error('Error fetching Fitbit weight data:', error)
    }

    return weights.slice(0, limit)
  }

  /**
   * Fetch user badges
   */
  async fetchBadges(): Promise<FitbitBadge[]> {
    try {
      const response = await this.makeRequest<FitbitBadge[]>(
        '/user/-/badges.json'
      )

      if (response.ok && response.data) {
        return response.data
      }

      return []
    } catch {
      return []
    }
  }

  /**
   * Fetch friends
   */
  async fetchFriends(): Promise<FitbitFriend[]> {
    try {
      const response = await this.makeRequest<FitbitFriend[]>(
        '/user/-/friends.json'
      )

      if (response.ok && response.data) {
        return response.data
      }

      return []
    } catch {
      return []
    }
  }

  /**
   * Convert user profile to raw content
   */
  private profileToRawContent(user: FitbitUser): RawContent {
    const textParts = [
      user.displayName,
      user.city ? `${user.city}, ${user.country}` : user.country,
      user.height ? `Height: ${user.height}` : '',
      user.weight ? `Weight: ${user.weight}` : '',
      user.memberSince
    ].filter(Boolean).join('\n')

    return {
      id: `profile_${user.encodedId}`,
      type: 'profile',
      text: textParts,
      created_at: user.memberSince,
      author: {
        id: user.encodedId,
        username: user.displayName,
        name: user.displayName
      },
      metadata: {
        profile: {
          displayName: user.displayName,
          city: user.city,
          country: user.country,
          timezone: user.timezone
        }
      }
    }
  }

  /**
   * Convert activity summary to raw content
   */
  private activitySummaryToRawContent(summary: any): RawContent {
    const text = [
      summary.steps ? `Steps: ${summary.steps[0]?.value || 'N/A'}` : '',
      summary.floors !== undefined ? `Floors: ${summary.floors}` : '',
      summary.caloriesOut !== undefined ? `Calories: ${summary.caloriesOut}` : '',
      summary.activeMinutes !== undefined ? `Active Minutes: ${summary.activeMinutes}` : '',
      summary.distance !== undefined ? `Distance: ${summary.distance}` : ''
    ].filter(Boolean).join('\n')

    return {
      id: `activity_${summary.dateTime}`,
      type: 'activity_summary',
      text,
      created_at: summary.dateTime,
      author: {
        id: this.auth.userId!,
        username: this.userData?.displayName || 'fitbit_user',
        name: this.userData?.displayName || 'User'
      },
      metadata: {
        steps: summary.steps?.[0]?.value,
        floors: summary.floors,
        calories: summary.caloriesOut,
        active_minutes: summary.activeMinutes
      }
    }
  }

  /**
   * Convert activity log to raw content
   */
  private activityLogToRawContent(log: FitbitActivityLog): RawContent {
    const text = [
      log.activityName,
      `Duration: ${Math.round(log.duration / 60000)}min`,
      log.steps ? `Steps: ${log.steps}` : '',
      log.calories ? `Calories: ${log.calories}` : '',
      log.distance ? `Distance: ${log.distance} ${log.distanceUnit}` : '',
      log.averageHeartRate ? `Avg HR: ${log.averageHeartRate}bpm` : ''
    ].filter(Boolean).join('\n')

    return {
      id: `workout_${log.logId}`,
      type: 'workout',
      text,
      created_at: log.startTime,
      author: {
        id: this.auth.userId!,
        username: this.userData?.displayName || 'fitbit_user',
        name: this.userData?.displayName || 'User'
      },
      metadata: {
        activity_name: log.activityName,
        duration: log.duration,
        steps: log.steps,
        calories: log.calories,
        distance: log.distance
      }
    }
  }

  /**
   * Convert sleep log to raw content
   */
  private sleepToRawContent(sleep: FitbitSleepLog): RawContent {
    const levels = sleep.levels?.summary
    const text = [
      `Efficiency: ${sleep.efficiency}%`,
      `Time Asleep: ${Math.round(sleep.minutesAsleep)}min`,
      `Time Awake: ${Math.round(sleep.minutesAwake)}min`,
      levels ? `Deep: ${Math.round(levels.deep.minutes)}min` : '',
      levels ? `REM: ${Math.round(levels.rem.minutes)}min` : '',
      levels ? `Light: ${Math.round(levels.light.minutes)}min` : '',
      `Latency: ${sleep.minutesToFallAsleep}min`
    ].filter(Boolean).join('\n')

    return {
      id: `sleep_${sleep.logId}`,
      type: 'sleep',
      text,
      created_at: sleep.startTime,
      author: {
        id: this.auth.userId!,
        username: this.userData?.displayName || 'fitbit_user',
        name: this.userData?.displayName || 'User'
      },
      metadata: {
        efficiency: sleep.efficiency,
        minutes_asleep: sleep.minutesAsleep,
        minutes_awake: sleep.minutesAwake,
        deep_minutes: levels?.deep.minutes,
        rem_minutes: levels?.rem.minutes,
        light_minutes: levels?.light.minutes
      }
    }
  }

  /**
   * Convert heart rate to raw content
   */
  private heartRateToRawContent(hr: FitbitHeartRate): RawContent {
    const resting = hr.value?.restingHeartRate
    const zones = hr.value?.heartRateZones || []

    const text = [
      resting ? `Resting HR: ${resting}bpm` : '',
      zones.map(z => `${z.name}: ${z.minutes}min`).join(', ')
    ].filter(Boolean).join('\n')

    return {
      id: `hr_${hr.dateTime}`,
      type: 'heart_rate',
      text,
      created_at: hr.dateTime,
      author: {
        id: this.auth.userId!,
        username: this.userData?.displayName || 'fitbit_user',
        name: this.userData?.displayName || 'User'
      },
      metadata: {
        resting_heart_rate: resting,
        heart_rate_zones: zones
      }
    }
  }

  /**
   * Convert weight to raw content
   */
  private weightToRawContent(weight: FitbitWeight): RawContent {
    const text = [
      `Weight: ${weight.weight}`,
      weight.bmi ? `BMI: ${weight.bmi.toFixed(1)}` : '',
      weight.fat ? `Body Fat: ${weight.fat}%` : ''
    ].filter(Boolean).join('\n')

    return {
      id: `weight_${weight.logId}`,
      type: 'weight',
      text,
      created_at: weight.date,
      author: {
        id: this.auth.userId!,
        username: this.userData?.displayName || 'fitbit_user',
        name: this.userData?.displayName || 'User'
      },
      metadata: {
        weight: weight.weight,
        bmi: weight.bmi,
        body_fat: weight.fat
      }
    }
  }

  /**
   * Convert badge to raw content
   */
  private badgeToRawContent(badge: FitbitBadge): RawContent {
    const text = [
      badge.name,
      badge.description,
      badge.earnedDate ? `Earned: ${badge.earnedDate}` : 'Not earned',
      badge.timesAchieved ? `Achieved ${badge.timesAchieved} times` : ''
    ].filter(Boolean).join('\n')

    return {
      id: `badge_${badge.name}`,
      type: 'badge',
      text,
      created_at: badge.earnedDate || new Date().toISOString(),
      author: {
        id: this.auth.userId!,
        username: this.userData?.displayName || 'fitbit_user',
        name: this.userData?.displayName || 'User'
      },
      metadata: {
        name: badge.name,
        description: badge.description,
        earned: badge.earnedDate !== null,
        times_achieved: badge.timesAchieved
      }
    }
  }

  /**
   * Convert friend to raw content
   */
  private friendToRawContent(friend: FitbitFriend): RawContent {
    const text = [
      friend.user.displayName,
      `Average Steps: ${friend.averageDailySteps}`,
      `Steps Today: ${friend.steps}`,
      friend.distance ? `Distance: ${friend.distance}` : ''
    ].filter(Boolean).join('\n')

    return {
      id: `friend_${friend.user.encodedId}`,
      type: 'friend',
      text,
      created_at: new Date().toISOString(),
      author: {
        id: this.auth.userId!,
        username: this.userData?.displayName || 'fitbit_user',
        name: this.userData?.displayName || 'User'
      },
      metadata: {
        friend_name: friend.user.displayName,
        friend_steps: friend.steps,
        friend_avg_steps: friend.averageDailySteps
      }
    }
  }

  /**
   * Extract raw text content from Fitbit data for personality analysis
   */
  async extractRawText(options: FetchOptions = {}): Promise<FitbitAdapterOutput> {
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
   * Make an authenticated request to Fitbit API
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
        throw new Error('Fitbit authentication failed - token may be expired')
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
      console.error('Fitbit API request error:', error)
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
      console.log(`Fitbit rate limit exceeded. Waiting ${Math.ceil(waitTime / 1000)}s for reset...`)
      await new Promise(resolve => setTimeout(resolve, waitTime))
    }
  }

  /**
   * Helper: Format date for API (YYYY-MM-DD)
   */
  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0]
  }

  /**
   * Helper: Get date range array
   */
  private getDateRange(start: Date, end: Date, maxDays: number): string[] {
    const dates: string[] = []
    const current = new Date(start)

    while (current <= end && dates.length < maxDays) {
      dates.push(this.formatDate(current))
      current.setDate(current.getDate() + 1)
    }

    return dates
  }
}
