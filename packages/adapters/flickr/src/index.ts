/**
 * Flickr Adapter for Idiomark
 *
 * Fetches photos, comments, photostreams, and user data from Flickr
 * for personality analysis via the Idiomark protocol.
 *
 * Flickr API Documentation: https://www.flickr.com/services/api/
 * Rate Limits: 3600 calls per hour (authenticated)
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

export type {
  FlickrUser,
  FlickrUserInfo,
  FlickrPhoto,
  FlickrPhotoInfo,
  FlickrPhotoListResponse,
  FlickrPhotoContext,
  FlickrComment,
  FlickrPhotoset,
  FlickrGroup,
  FlickrFavorite,
  FlickrExif,
  FlickrSearchOptions,
  FlickrTag,
  FlickrLicense
} from './types'

import type {
  FlickrUser,
  FlickrUserInfo,
  FlickrPhoto,
  FlickrPhotoInfo,
  FlickrPhotoListResponse,
  FlickrPhotoContext,
  FlickrComment,
  FlickrPhotoset,
  FlickrGroup,
  FlickrFavorite,
  FlickrSearchOptions
} from './types'

/**
 * Flickr Authentication configuration
 *
 * For most read operations, only an API key is required.
 * For user-specific data, OAuth 1.0a authentication is needed.
 */
export interface FlickrAuth {
  apiKey: string
  apiSecret?: string // Required for OAuth
  accessToken?: string // OAuth access token
  accessSecret?: string // OAuth access token secret
  userId?: string // Optional user ID to fetch data for
}

/**
 * Output format for Flickr adapter
 */
export interface FlickrAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
}

/**
 * Flickr Adapter Implementation
 *
 * Implements the PlatformAdapter interface for Flickr.
 * Supports fetching photos, comments, photostreams, and user profile data.
 */
export class FlickrAdapter implements PlatformAdapter {
  readonly name = 'flickr'
  private auth: FlickrAuth
  private baseURL = 'https://api.flickr.com/services/rest'

  // Rate limiting (Flickr: 3600 calls per hour for authenticated requests)
  private rateLimiter = {
    remaining: 3600,
    reset: Date.now() + 3600000, // 1 hour from now
    limit: 3600
  }

  // Cached user data
  private userData?: FlickrUser
  private userId?: string

  // Metrics for API calls
  private metrics = {
    requests: 0,
    cacheHits: 0,
    errors: 0,
    avgLatency: 0,
    totalLatency: 0
  }

  constructor(auth: FlickrAuth) {
    this.auth = auth
    this.userId = auth.userId
  }

  /**
   * Authenticate with Flickr API
   *
   * For basic operations, only validates the API key.
   * For user-specific operations, validates OAuth credentials.
   */
  async authenticate(): Promise<boolean> {
    try {
      // Test the API key with a simple method call
      const response = await this.makeRequest<FlickrUserInfo>(
        'flickr.test.echo',
        {}
      )

      if (!response.ok) {
        console.error('Flickr authentication error: Invalid API key')
        return false
      }

      // If userId is provided, fetch user info to validate access
      if (this.userId) {
        const userResponse = await this.makeRequest<FlickrUserInfo>(
          'flickr.people.getInfo',
          { user_id: this.userId }
        )

        if (!userResponse.ok || !userResponse.data?.person) {
          console.warn('Could not fetch user info, continuing with limited access')
        } else {
          // Cache user data
          this.userData = this.userFromUserInfo(userResponse.data.person)
        }
      }

      return true
    } catch (error) {
      console.error('Flickr authentication error:', error)
      return false
    }
  }

  /**
   * Fetch all relevant data from Flickr for personality analysis
   *
   * Collects:
   * - User profile information
   * - Recent photos with descriptions and tags
   * - Comments made by user
   * - Favorites (indicative of interests)
   * - Group memberships (indicative of communities)
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const { limit = 100, startDate, endDate, includeReplies = true } = options

    // Ensure we have a userId
    if (!this.userId) {
      const authenticated = await this.authenticate()
      if (!authenticated) {
        throw new Error('Flickr authentication failed')
      }

      // If still no userId, we can only fetch public data
      if (!this.userId) {
        throw new Error('User ID required for Flickr data fetching. Please provide userId in auth config.')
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

      // 2. Fetch user's photos
      const photos = await this.fetchPhotos({ limit, startDate, endDate })
      allContent.push(...photos.map(p => this.photoToRawContent(p)))
      sources.push('photos')

      // 3. Fetch comments made by user if requested
      if (includeReplies) {
        const comments = await this.fetchComments({ limit: Math.floor(limit / 2), startDate, endDate })
        allContent.push(...comments.map(c => this.commentToRawContent(c)))
        sources.push('comments')
      }

      // 4. Fetch user's favorites (indicative of interests)
      try {
        const favorites = await this.fetchFavorites({ limit: Math.floor(limit / 3) })
        allContent.push(...favorites.map(f => this.favoriteToRawContent(f)))
        sources.push('favorites')
      } catch {
        // Favorites might not be accessible
        console.debug('Could not fetch Flickr favorites')
      }

      // 5. Fetch user's groups (community indicators)
      try {
        const groups = await this.fetchGroups({ limit: 20 })
        allContent.push(...groups.map(g => this.groupToRawContent(g)))
        sources.push('groups')
      } catch {
        // Groups might not be accessible
        console.debug('Could not fetch Flickr groups')
      }

      return allContent
    } catch (error) {
      throw new Error(`Failed to fetch Flickr data: ${(error as Error).message}`)
    }
  }

  /**
   * Normalize raw Flickr content to standard format
   */
  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  /**
   * Fetch user profile data
   */
  async fetchUserProfile(): Promise<FlickrUser | null> {
    if (!this.userId) {
      return null
    }

    try {
      const response = await this.makeRequest<FlickrUserInfo>(
        'flickr.people.getInfo',
        { user_id: this.userId }
      )

      if (!response.ok || !response.data?.person) {
        return null
      }

      const user = this.userFromUserInfo(response.data.person)
      this.userData = user
      return user
    } catch (error) {
      console.error('Error fetching Flickr user profile:', error)
      return null
    }
  }

  /**
   * Fetch photos from user's photostream
   *
   * Fetches photos with full metadata including:
   * - Title and description
   * - Tags
   * - Upload/taken dates
   * - View counts
   * - Location data (if available)
   */
  async fetchPhotos(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<FlickrPhoto[]> {
    const { limit = 100, startDate, endDate } = options

    if (!this.userId) {
      return []
    }

    // Build search options as a plain object for API request
    const searchOptions: Record<string, string | number | boolean> = {
      user_id: this.userId,
      extras: 'description,license,date_upload,date_taken,views,geo,tags,machine_tags,original_format',
      per_page: Math.min(500, limit),
      page: 1,
      sort: 'date-posted-desc'
    }

    if (startDate) {
      searchOptions.min_upload_date = Math.floor(startDate.getTime() / 1000).toString()
    }
    if (endDate) {
      searchOptions.max_upload_date = Math.floor(endDate.getTime() / 1000).toString()
    }

    const photos: FlickrPhoto[] = []

    try {
      const response = await this.makeRequest<FlickrPhotoListResponse>(
        'flickr.people.getPhotos',
        searchOptions
      )

      if (response.ok && response.data?.photos?.photo) {
        photos.push(...response.data.photos.photo.slice(0, limit))
      }
    } catch (error) {
      console.error('Error fetching Flickr photos:', error)
    }

    return photos
  }

  /**
   * Fetch detailed information for a specific photo
   *
   * Includes full description, comments, tags, and metadata.
   */
  async fetchPhotoInfo(photoId: string): Promise<FlickrPhotoInfo | null> {
    try {
      const response = await this.makeRequest<FlickrPhotoInfo>(
        'flickr.photos.getInfo',
        { photo_id: photoId }
      )

      if (!response.ok || !response.data?.photo) {
        return null
      }

      return response.data
    } catch (error) {
      console.error(`Error fetching Flickr photo info for ${photoId}:`, error)
      return null
    }
  }

  /**
   * Fetch comments for a specific photo
   */
  async fetchPhotoComments(photoId: string): Promise<FlickrComment[]> {
    try {
      const response = await this.makeRequest<{ comments: { comment: FlickrComment[] } }>(
        'flickr.photos.comments.getList',
        { photo_id: photoId }
      )

      if (response.ok && response.data?.comments?.comment) {
        return response.data.comments.comment
      }

      return []
    } catch (error) {
      console.error(`Error fetching comments for photo ${photoId}:`, error)
      return []
    }
  }

  /**
   * Fetch comments made by the user
   *
   * Searches for comments the user has made on various photos.
   */
  async fetchComments(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<FlickrComment[]> {
    const { limit = 50 } = options

    if (!this.userId) {
      return []
    }

    const comments: FlickrComment[] = []

    try {
      // Get user's photos first, then fetch comments on those photos
      const photos = await this.fetchPhotos({ limit: 100 })

      for (const photo of photos) {
        if (comments.length >= limit) break

        const photoComments = await this.fetchPhotoComments(photo.id)
        const userComments = photoComments.filter(c => c.author === this.userId)
        comments.push(...userComments)
      }
    } catch (error) {
      console.error('Error fetching Flickr comments:', error)
    }

    return comments.slice(0, limit)
  }

  /**
   * Fetch user's favorite photos
   *
   * Favorites are strong indicators of user interests and preferences.
   */
  async fetchFavorites(options: { limit?: number } = {}): Promise<FlickrFavorite[]> {
    const { limit = 50 } = options

    if (!this.userId) {
      return []
    }

    try {
      const response = await this.makeRequest<{ photos: { photo: FlickrPhoto[] }; total: string }>(
        'flickr.favorites.getList',
        {
          user_id: this.userId,
          extras: 'description,views,license,geo,tags',
          per_page: limit,
          page: 1
        }
      )

      if (response.ok && response.data?.photos?.photo) {
        return response.data.photos.photo.map(photo => ({
          photo,
          favedate: photo.dateupload
        }))
      }

      return []
    } catch (error) {
      console.error('Error fetching Flickr favorites:', error)
      return []
    }
  }

  /**
   * Fetch groups the user is a member of
   *
   * Group memberships indicate community interests and social circles.
   */
  async fetchGroups(options: { limit?: number } = {}): Promise<FlickrGroup[]> {
    const { limit = 20 } = options

    if (!this.userId) {
      return []
    }

    try {
      const response = await this.makeRequest<{ groups: { group: FlickrGroup[] } }>(
        'flickr.people.getGroups',
        {
          user_id: this.userId,
          per_page: limit
        }
      )

      if (response.ok && response.data?.groups?.group) {
        return response.data.groups.group
      }

      return []
    } catch (error) {
      console.error('Error fetching Flickr groups:', error)
      return []
    }
  }

  /**
   * Fetch user's albums (photosets)
   *
   * Albums show how users organize their content by theme.
   */
  async fetchAlbums(options: { limit?: number } = {}): Promise<FlickrPhotoset[]> {
    const { limit = 20 } = options

    if (!this.userId) {
      return []
    }

    try {
      const response = await this.makeRequest<{ photosets: { photoset: FlickrPhotoset[] } }>(
        'flickr.photosets.getList',
        {
          user_id: this.userId,
          per_page: limit
        }
      )

      if (response.ok && response.data?.photosets?.photoset) {
        return response.data.photosets.photoset
      }

      return []
    } catch (error) {
      console.error('Error fetching Flickr albums:', error)
      return []
    }
  }

  /**
   * Convert user profile to raw content
   */
  private profileToRawContent(user: FlickrUser): RawContent {
    const textParts = [
      user.realname?._content || user.username._content,
      user.description?._content || '',
      user.location?._content || ''
    ].filter(Boolean).join('\n\n')

    return {
      id: `profile_${user.id}`,
      type: 'profile',
      text: textParts,
      created_at: new Date().toISOString(),
      author: {
        id: user.id,
        username: user.username._content,
        name: user.realname?._content || user.username._content
      },
      metadata: {
        profile: {
          location: user.location?._content,
          profile_url: user.profileurl?._content,
          photos_url: user.photosurl?._content
        }
      }
    }
  }

  /**
   * Convert photo to raw content
   */
  private photoToRawContent(photo: FlickrPhoto): RawContent {
    // Combine title, description, and tags
    const textParts = [
      photo.title,
      photo.description?._content || '',
      photo.tags || ''
    ].filter(Boolean).join('\n\n')

    return {
      id: `photo_${photo.id}`,
      type: 'photo',
      text: textParts,
      created_at: photo.datetaken || photo.dateupload,
      author: {
        id: photo.owner,
        username: photo.owner,
        name: photo.owner
      },
      metrics: {
        views: photo.views ? parseInt(photo.views, 10) : undefined
      },
      metadata: {
        photo: {
          id: photo.id,
          title: photo.title,
          tags: photo.tags,
          date_upload: photo.dateupload,
          date_taken: photo.datetaken,
          views: photo.views,
          is_public: photo.ispublic === 1,
          location: photo.latitude && photo.longitude
            ? { lat: photo.latitude, lon: photo.longitude }
            : undefined
        }
      }
    }
  }

  /**
   * Convert comment to raw content
   */
  private commentToRawContent(comment: FlickrComment): RawContent {
    return {
      id: `comment_${comment.id}`,
      type: 'comment',
      text: comment.content || comment._content || '',
      created_at: new Date(parseInt(comment.datecreate) * 1000).toISOString(),
      author: {
        id: comment.author,
        username: comment.authorname,
        name: comment.realname || comment.authorname
      },
      metadata: {
        comment: {
          id: comment.id,
          permalink: comment.permalink
        }
      }
    }
  }

  /**
   * Convert favorite to raw content
   */
  private favoriteToRawContent(favorite: FlickrFavorite): RawContent {
    const photo = favorite.photo
    const textParts = [
      photo.title,
      photo.description?._content || '',
      photo.tags || ''
    ].filter(Boolean).join('\n\n')

    return {
      id: `favorite_${photo.id}`,
      type: 'favorite',
      text: textParts,
      created_at: new Date(parseInt(favorite.favedate) * 1000).toISOString(),
      author: {
        id: photo.owner,
        username: photo.owner,
        name: photo.owner
      },
      metadata: {
        favorite: {
          favedate: favorite.favedate,
          photo_id: photo.id,
          photo_title: photo.title
        }
      }
    }
  }

  /**
   * Convert group to raw content
   */
  private groupToRawContent(group: FlickrGroup): RawContent {
    return {
      id: `group_${group.nsid}`,
      type: 'group',
      text: group.name._content,
      created_at: new Date().toISOString(),
      author: {
        id: 'system',
        username: 'flickr',
        name: 'Flickr'
      },
      metadata: {
        group: {
          nsid: group.nsid,
          name: group.name._content,
          members: group.members,
          privacy: group.privacy
        }
      }
    }
  }

  /**
   * Extract raw text content from Flickr data for personality analysis
   */
  async extractRawText(options: FetchOptions = {}): Promise<FlickrAdapterOutput> {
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
   * Get adapter metrics
   */
  getMetrics() {
    return {
      ...this.metrics,
      avgLatency: this.metrics.requests > 0
        ? this.metrics.totalLatency / this.metrics.requests
        : 0
    }
  }

  /**
   * Reset adapter state
   */
  async reset(): Promise<void> {
    this.userData = undefined
    this.metrics = {
      requests: 0,
      cacheHits: 0,
      errors: 0,
      avgLatency: 0,
      totalLatency: 0
    }
  }

  /**
   * Dispose of adapter resources
   */
  async dispose(): Promise<void> {
    await this.reset()
  }

  /**
   * Health check for the adapter
   */
  async healthCheck(): Promise<{ healthy: boolean; latency?: number; error?: string }> {
    const startTime = Date.now()

    try {
      const response = await this.makeRequest<FlickrUserInfo>(
        'flickr.test.echo',
        {}
      )

      const latency = Date.now() - startTime

      if (response.ok) {
        return { healthy: true, latency }
      }

      return {
        healthy: false,
        latency,
        error: response.data ? 'Invalid response' : 'Unknown error'
      }
    } catch (error) {
      return {
        healthy: false,
        latency: Date.now() - startTime,
        error: (error as Error).message
      }
    }
  }

  /**
   * Make an authenticated request to Flickr API
   *
   * Flickr uses REST API with parameter-based authentication.
   * For non-authenticated requests, only API key is required.
   */
  private async makeRequest<T>(
    method: string,
    params: Record<string, string | number | boolean> = {}
  ): Promise<{ ok: boolean; data?: T; status: number }> {
    const startTime = Date.now()

    await this.checkRateLimit()

    // Build query parameters
    const queryParams = new URLSearchParams({
      method,
      format: 'json',
      nojsoncallback: '1',
      api_key: this.auth.apiKey,
      ...Object.fromEntries(
        Object.entries(params).map(([k, v]) => [k, String(v)])
      )
    })

    // Add OAuth parameters if available
    if (this.auth.accessToken && this.auth.accessSecret) {
      // For full OAuth 1.0a implementation, you would need to sign the request
      // For now, we'll add the token as a parameter
      queryParams.append('auth_token', this.auth.accessToken)
    }

    const url = `${this.baseURL}?${queryParams.toString()}`

    const headers: Record<string, string> = {
      'User-Agent': 'idiomark-flickr-adapter/1.0',
      'Accept': 'application/json'
    }

    try {
      const response = await fetch(url, { headers })
      this.metrics.requests++

      // Update rate limit tracking (Flickr doesn't provide rate limit headers)
      this.rateLimiter.remaining--

      const latency = Date.now() - startTime
      this.metrics.totalLatency += latency

      // Handle Flickr API responses
      if (!response.ok) {
        this.metrics.errors++
        return { ok: false, status: response.status }
      }

      const data = await response.json() as T & { stat: string; code?: number; msg?: string }

      // Check for Flickr API errors
      if (data.stat === 'fail') {
        this.metrics.errors++

        if (data.code === 100) {
          // Invalid API key
          throw new Error('Invalid Flickr API key')
        } else if (data.code === 105) {
          // Service currently unavailable
          throw new Error('Flickr service currently unavailable')
        } else if (data.code === 108) {
          // Invalid frob
          throw new Error('Invalid Flickr authentication token')
        }

        console.warn(`Flickr API error (${data.code}): ${data.msg}`)
        return { ok: false, status: 400 }
      }

      return { ok: true, data, status: response.status }
    } catch (error) {
      this.metrics.requests++
      this.metrics.errors++
      console.error('Flickr API request error:', error)
      return { ok: false, status: 0 }
    }
  }

  /**
   * Check if we're approaching rate limits
   */
  private async checkRateLimit(): Promise<void> {
    const now = Date.now()

    // Reset the counter if we've passed the reset time
    if (now > this.rateLimiter.reset) {
      this.rateLimiter.remaining = this.rateLimiter.limit
      this.rateLimiter.reset = now + 3600000 // 1 hour from now
    }

    // If we're running low on requests, wait
    if (this.rateLimiter.remaining <= 10) {
      const waitTime = Math.max(0, this.rateLimiter.reset - now + 1000)
      if (waitTime > 0) {
        console.log(`Flickr rate limit approaching. Waiting ${Math.ceil(waitTime / 1000)}s...`)
        await new Promise(resolve => setTimeout(resolve, waitTime))
      }
    }
  }

  /**
   * Convert Flickr user info response to FlickrUser type
   */
  private userFromUserInfo(person: FlickrUserInfo['person']): FlickrUser {
    return {
      id: person.id,
      nsid: person.nsid,
      username: person.username,
      realname: person.realname,
      location: person.location,
      description: person.description,
      photosurl: person.photosurl,
      profileurl: person.profileurl,
      mobileurl: person.mobileurl,
      iconserver: person.iconserver,
      iconfarm: person.iconfarm,
      path_alias: person.path_alias,
      url: person.photosurl._content
    }
  }
}
