/**
 * Strava Adapter for Idiomark
 *
 * Fetches user data, activities, routes, comments, and stats from Strava
 * for personality analysis via the Idiomark protocol.
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

export type {
  StravaAthlete,
  StravaActivity,
  StravaComment,
  StravaRoute,
  StravaStats,
  StravaClub,
  StravaSegmentEffort,
  StravaRateLimit,
  StravaError
} from './types'

import type {
  StravaAthlete,
  StravaActivity,
  StravaComment,
  StravaRoute,
  StravaStats,
  StravaClub
} from './types'

export interface StravaAuth {
  accessToken: string
  refreshToken?: string
  athleteId?: number
}

export interface StravaAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
}

export class StravaAdapter implements PlatformAdapter {
  readonly name = 'strava'
  private auth: StravaAuth
  private baseURL = 'https://www.strava.com/api/v3'

  // Rate limiting (Strava: 100 requests per 15 minutes, 1000 per day)
  private rateLimiter = {
    shortTerm: { remaining: 100, reset: Date.now() + 900000, limit: 100 }, // 15 min
    longTerm: { remaining: 1000, reset: Date.now() + 86400000, limit: 1000 } // 24 hours
  }

  // Cached user data
  private userData?: StravaAthlete

  constructor(auth: StravaAuth) {
    this.auth = auth
  }

  /**
   * Authenticate with Strava and optionally fetch user profile
   */
  async authenticate(): Promise<boolean> {
    try {
      const response = await this.makeRequest<StravaAthlete>('/athlete')

      if (!response.ok || !response.data) {
        return false
      }

      this.userData = response.data
      this.auth.athleteId = this.userData.id
      return true
    } catch (error) {
      console.error('Strava authentication error:', error)
      return false
    }
  }

  /**
   * Fetch all relevant data from Strava for personality analysis
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const { limit = 100, startDate, endDate, includeReplies = true } = options

    // Ensure we're authenticated
    if (!this.auth.athleteId) {
      const authenticated = await this.authenticate()
      if (!authenticated || !this.auth.athleteId) {
        throw new Error('Strava authentication failed')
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

      // 2. Fetch activities
      const activities = await this.fetchActivities({ limit, startDate, endDate })
      allContent.push(...activities.map(a => this.activityToRawContent(a)))
      sources.push('activities')

      // 3. Fetch routes
      const routes = await this.fetchRoutes({ limit })
      allContent.push(...routes.map(r => this.routeToRawContent(r)))
      sources.push('routes')

      // 4. Fetch comments if requested
      if (includeReplies) {
        const comments = await this.fetchComments({ limit })
        allContent.push(...comments.map(c => this.commentToRawContent(c)))
        sources.push('comments')
      }

      // 5. Fetch stats
      const stats = await this.fetchStats()
      if (stats) {
        allContent.push(this.statsToRawContent(stats))
        sources.push('stats')
      }

      return allContent
    } catch (error) {
      throw new Error(`Failed to fetch Strava data: ${(error as Error).message}`)
    }
  }

  /**
   * Normalize raw Strava content to standard format
   */
  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  /**
   * Fetch user profile data
   */
  async fetchUserProfile(): Promise<StravaAthlete | null> {
    try {
      const response = await this.makeRequest<StravaAthlete>('/athlete')

      if (!response.ok || !response.data) {
        return null
      }

      return response.data
    } catch {
      return null
    }
  }

  /**
   * Fetch activities for the authenticated athlete
   */
  async fetchActivities(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<StravaActivity[]> {
    const { limit = 100, startDate, endDate } = options
    const activities: StravaActivity[] = []

    try {
      const page = 1
      const perPage = Math.min(200, limit)

      const params = new URLSearchParams({
        per_page: perPage.toString(),
        page: page.toString()
      })

      const response = await this.makeRequest<StravaActivity[]>(
        `/athlete/activities?${params.toString()}`
      )

      if (response.ok && response.data) {
        for (const activity of response.data) {
          // Filter by date range if specified
          if (startDate && new Date(activity.start_date) < startDate) continue
          if (endDate && new Date(activity.start_date) > endDate) continue
          activities.push(activity)
        }
      }
    } catch (error) {
      console.error('Error fetching Strava activities:', error)
    }

    return activities.slice(0, limit)
  }

  /**
   * Fetch routes created by the athlete
   */
  async fetchRoutes(options: { limit?: number } = {}): Promise<StravaRoute[]> {
    const { limit = 50 } = options
    const routes: StravaRoute[] = []

    try {
      const response = await this.makeRequest<StravaRoute[]>(
        `/athlete/routes?per_page=${limit}`
      )

      if (response.ok && response.data) {
        routes.push(...response.data)
      }
    } catch (error) {
      console.error('Error fetching Strava routes:', error)
    }

    return routes.slice(0, limit)
  }

  /**
   * Fetch comments made by the athlete
   */
  async fetchComments(options: { limit?: number } = {}): Promise<StravaComment[]> {
    const { limit = 100 } = options
    const comments: StravaComment[] = []

    try {
      // Strava doesn't have a direct endpoint for user's comments
      // We'll fetch recent activities and get comments from those
      const activities = await this.fetchActivities({ limit: 50 })

      for (const activity of activities.slice(0, 30)) {
        if (comments.length >= limit) break

        try {
          const response = await this.makeRequest<StravaComment[]>(
            `/activities/${activity.id}/comments`
          )

          if (response.ok && response.data) {
            // Filter comments by the authenticated user
            const userComments = response.data.filter(
              c => c.athlete.id === this.auth.athleteId
            )
            comments.push(...userComments)
          }
        } catch {
          // Skip activities we can't access
        }
      }
    } catch (error) {
      console.error('Error fetching Strava comments:', error)
    }

    return comments.slice(0, limit)
  }

  /**
   * Fetch athlete statistics
   */
  async fetchStats(): Promise<StravaStats | null> {
    if (!this.auth.athleteId) return null

    try {
      const response = await this.makeRequest<StravaStats>(
        `/athletes/${this.auth.athleteId}/stats`
      )

      if (response.ok && response.data) {
        return response.data
      }

      return null
    } catch {
      return null
    }
  }

  /**
   * Convert user profile to raw content
   */
  private profileToRawContent(athlete: StravaAthlete): RawContent {
    const textParts = [
      `${athlete.firstname} ${athlete.lastname}`,
      athlete.username ? `@${athlete.username}` : '',
      athlete.city ? `${athlete.city}, ${athlete.state}` : '',
      athlete.country
    ].filter(Boolean).join('\n')

    return {
      id: `profile_${athlete.id}`,
      type: 'profile',
      rawText: textParts,
      created_at: athlete.created_at,
      author: {
        id: athlete.id.toString(),
        username: athlete.username || athlete.firstname,
        name: `${athlete.firstname} ${athlete.lastname}`
      },
      metadata: {
        profile: {
          firstname: athlete.firstname,
          lastname: athlete.lastname,
          city: athlete.city,
          state: athlete.state,
          country: athlete.country,
          premium: athlete.premium,
          clubs: athlete.clubs.map(c => c.name)
        }
      }
    }
  }

  /**
   * Convert activity to raw content
   */
  private activityToRawContent(activity: StravaActivity): RawContent {
    const parts = [
      activity.name,
      activity.description || '',
      `Type: ${activity.type}`,
      activity.commute ? 'Commute ride' : '',
      activity.manual ? 'Manual entry' : ''
    ].filter(Boolean).join('\n')

    return {
      id: `activity_${activity.id}`,
      type: 'activity',
      text: parts,
      created_at: activity.start_date,
      author: {
        id: this.auth.athleteId!.toString(),
        username: this.userData?.username || 'strava_user',
        name: `${this.userData?.firstname || ''} ${this.userData?.lastname || ''}`.trim()
      },
      metrics: {
        likes: activity.kudos_count,
        replies: activity.comment_count
      },
      metadata: {
        distance: activity.distance,
        moving_time: activity.moving_time,
        elapsed_time: activity.elapsed_time,
        elevation_gain: activity.total_elevation_gain,
        type: activity.type,
        sport_type: activity.sport_type,
        calories: activity.calories,
        average_speed: activity.average_speed,
        max_speed: activity.max_speed,
        has_heartrate: activity.has_heartrate,
        average_heartrate: activity.average_heartrate,
        max_heartrate: activity.max_heartrate,
        suffer_score: activity.suffer_score
      }
    }
  }

  /**
   * Convert route to raw content
   */
  private routeToRawContent(route: StravaRoute): RawContent {
    const text = [
      route.name,
      route.description || '',
      `Distance: ${(route.distance / 1000).toFixed(1)}km`,
      `Elevation: ${route.total_elevation_gain}m`
    ].filter(Boolean).join('\n')

    return {
      id: `route_${route.id}`,
      type: 'route',
      text,
      created_at: route.created_at,
      author: {
        id: this.auth.athleteId!.toString(),
        username: this.userData?.username || 'strava_user',
        name: `${this.userData?.firstname || ''} ${this.userData?.lastname || ''}`.trim()
      },
      metadata: {
        distance: route.distance,
        moving_time: route.moving_time,
        elevation_gain: route.total_elevation_gain,
        type: route.type,
        sub_type: route.sub_type,
        private: route.private,
        starred: route.starred
      }
    }
  }

  /**
   * Convert comment to raw content
   */
  private commentToRawContent(comment: StravaComment): RawContent {
    return {
      id: `comment_${comment.id}`,
      type: 'comment',
      text: comment.text,
      created_at: comment.created_at,
      author: {
        id: comment.athlete.id.toString(),
        username: comment.athlete.name,
        name: comment.athlete.name
      },
      metadata: {
        activity_id: comment.activity_id
      }
    }
  }

  /**
   * Convert stats to raw content
   */
  private statsToRawContent(stats: StravaStats): RawContent {
    const text = [
      `Total ride distance: ${(stats.all_ride_totals.distance / 1000).toFixed(0)}km`,
      `Total run distance: ${(stats.all_run_totals.distance / 1000).toFixed(0)}km`,
      `Total swim distance: ${(stats.all_swim_totals.distance / 1000).toFixed(0)}km`,
      `Total rides: ${stats.all_ride_totals.count}`,
      `Total runs: ${stats.all_run_totals.count}`,
      `Total swims: ${stats.all_swim_totals.count}`
    ].join('\n')

    return {
      id: 'stats_summary',
      type: 'stats',
      text,
      created_at: new Date().toISOString(),
      author: {
        id: this.auth.athleteId!.toString(),
        username: this.userData?.username || 'strava_user',
        name: `${this.userData?.firstname || ''} ${this.userData?.lastname || ''}`.trim()
      },
      metadata: {
        stats: {
          biggest_ride_distance: stats.biggest_ride_distance,
          biggest_climb_elevation_gain: stats.biggest_climb_elevation_gain,
          all_ride_totals: stats.all_ride_totals,
          all_run_totals: stats.all_run_totals,
          all_swim_totals: stats.all_swim_totals
        }
      }
    }
  }

  /**
   * Extract raw text content from Strava data for personality analysis
   */
  async extractRawText(options: FetchOptions = {}): Promise<StravaAdapterOutput> {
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
   * Make an authenticated request to Strava API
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

      // Update rate limit from headers
      const usageHeader = response.headers.get('X-RateLimit-Usage')
      const limitHeader = response.headers.get('X-RateLimit-Limit')

      if (usageHeader && limitHeader) {
        const usage = usageHeader.split(',').map((v: string) => parseInt(v, 10))
        const limits = limitHeader.split(',').map((v: string) => parseInt(v, 10))
        this.rateLimiter.shortTerm.remaining = limits[0] - usage[0]
        this.rateLimiter.longTerm.remaining = limits[1] - usage[1]
      }

      if (response.status === 401) {
        throw new Error('Strava authentication failed - token may be expired')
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
      console.error('Strava API request error:', error)
      return { ok: false, status: 0 }
    }
  }

  /**
   * Check if we're approaching rate limits
   */
  private async checkRateLimit(): Promise<void> {
    if (this.rateLimiter.shortTerm.remaining <= 5 || this.rateLimiter.longTerm.remaining <= 50) {
      await this.waitForRateLimitReset()
    }
  }

  /**
   * Wait for rate limit to reset
   */
  private async waitForRateLimitReset(): Promise<void> {
    const now = Date.now()
    const waitTime = Math.max(0, this.rateLimiter.shortTerm.reset - now + 1000)

    if (waitTime > 0) {
      console.log(`Strava rate limit exceeded. Waiting ${Math.ceil(waitTime / 1000)}s for reset...`)
      await new Promise(resolve => setTimeout(resolve, waitTime))
    }
  }
}
