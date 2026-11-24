/**
 * Behance Adapter for Idiomark
 *
 * Fetches user data, projects, comments, and collections from Behance
 * for personality analysis via the Idiomark protocol.
 *
 * NOTE: Behance does not have a public API. This adapter uses web scraping
 * to extract personality-relevant signals from public profiles.
 *
 * Behance URL structure:
 * - User profile: https://www.behance.net/{username}
 * - Projects: https://www.behance.net/{username}/projects
 * - Project details: https://www.behance.net/gallery/{project_id}/{slug}
 *
 * This adapter:
 * 1. Scrapes public profile data
 * 2. Extracts project information and descriptions
 * 3. Gathers comments and engagement data
 * 4. Analyzes creative work patterns
 * 5. Respects rate limits to avoid blocking
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

export type {
  BehanceUser,
  BehanceProject,
  BehanceComment,
  BehanceSocialLinks,
  BehanceStats,
  BehanceProjectStats,
  BehanceCovers,
  BehanceColor,
  BehanceWorkExperience,
  BehanceEducation,
  BehanceEmployment,
  BehanceCompany,
  BehanceJob,
  BehanceCollection,
  BehanceMoodboard,
  BehanceMoodboardItem,
  BehanceToolUsage,
  BehanceSearchResult,
  BehancePagination,
  BehanceRateLimit,
  BehanceScrapingConfig,
  BehanceError,
  BehanceActivity,
  BehancePersonalitySignals
} from './types'

import type {
  BehanceUser,
  BehanceProject,
  BehanceComment,
  BehanceCollection,
  BehancePersonalitySignals
} from './types'

export interface BehanceAuth {
  username: string
  sessionCookie?: string // Optional: for authenticated requests
}

export interface BehanceAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
}

/**
 * Configuration for the Behance adapter
 */
export interface BehanceAdapterConfig {
  maxRetries?: number
  retryDelay?: number
  requestTimeout?: number
  userAgent?: string
  respectRateLimit?: boolean
  requestsPerMinute?: number
  cacheEnabled?: boolean
}

export class BehanceAdapter implements PlatformAdapter {
  readonly name = 'behance'
  private auth: BehanceAuth
  private config: Required<BehanceAdapterConfig>
  private baseURL = 'https://www.behance.net'

  // Rate limiting state - Behance doesn't have official limits but we should be conservative
  private rateLimiter = {
    remaining: 30, // Conservative limit: 30 requests per minute
    reset: Date.now() + 60000,
    limit: 30,
    requestCount: 0,
    windowStart: Date.now()
  }

  // Cached user data
  private userData?: BehanceUser
  private userProjects: BehanceProject[] = []
  private userCollections: BehanceCollection[] = []

  // Simple in-memory cache
  private cache = new Map<string, { data: any; timestamp: number }>()
  private readonly CACHE_DURATION = 30 * 60 * 1000 // 30 minutes

  constructor(auth: BehanceAuth, config: BehanceAdapterConfig = {}) {
    this.auth = auth
    this.config = {
      maxRetries: config.maxRetries ?? 3,
      retryDelay: config.retryDelay ?? 1000,
      requestTimeout: config.requestTimeout ?? 30000,
      userAgent: config.userAgent ?? 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      respectRateLimit: config.respectRateLimit ?? true,
      requestsPerMinute: config.requestsPerMinute ?? 30,
      cacheEnabled: config.cacheEnabled ?? true
    }
  }

  /**
   * Authenticate with Behance and fetch user profile
   * Since Behance doesn't have an API, we just verify the profile exists
   */
  async authenticate(): Promise<boolean> {
    try {
      const profile = await this.fetchUserProfile()

      if (!profile) {
        return false
      }

      this.userData = profile
      return true
    } catch (error) {
      console.error('Behance authentication error:', error)
      return false
    }
  }

  /**
   * Fetch all relevant data from Behance for personality analysis
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const { limit = 100, startDate, endDate, includeReplies = true } = options

    // Ensure we're authenticated
    if (!this.userData) {
      const authenticated = await this.authenticate()
      if (!authenticated) {
        throw new Error('Behance authentication failed')
      }
    }

    const allContent: RawContent[] = []
    const sources: string[] = []

    try {
      // 1. Fetch user profile (bio, skills, etc.)
      const userProfile = await this.fetchUserProfile()
      if (userProfile) {
        allContent.push(this.profileToRawContent(userProfile))
        sources.push('profile')
      }

      // 2. Fetch user's projects
      const projects = await this.fetchProjects({ limit, startDate, endDate })
      allContent.push(...projects.map(p => this.projectToRawContent(p)))
      sources.push('projects')

      // 3. Fetch project comments if requested
      if (includeReplies) {
        const comments = await this.fetchProjectComments({ limit, startDate, endDate })
        allContent.push(...comments.map(c => this.commentToRawContent(c)))
        sources.push('comments')
      }

      // 4. Fetch collections (if available)
      const collections = await this.fetchCollections({ limit })
      allContent.push(...collections.map(c => this.collectionToRawContent(c)))
      sources.push('collections')

      return allContent
    } catch (error) {
      throw new Error(`Failed to fetch Behance data: ${(error as Error).message}`)
    }
  }

  /**
   * Normalize raw Behance content to standard format
   */
  normalize(raw: RawContent): NormalizedContent {
    return {
      id: raw.id,
      platform: this.name,
      type: raw.type as 'post' | 'comment' | 'reply',
      text: raw.text,
      timestamp: raw.created_at,
      author: raw.author,
      metrics: raw.metrics,
      metadata: raw.metadata,
      raw
    }
  }

  /**
   * Fetch user profile data via web scraping
   */
  async fetchUserProfile(): Promise<BehanceUser | null> {
    try {
      const cacheKey = `profile_${this.auth.username}`
      const cached = this.getFromCache<BehanceUser>(cacheKey)
      if (cached) return cached

      const url = `${this.baseURL}/${this.auth.username}`
      const html = await this.scrapePage(url)

      if (!html) {
        return null
      }

      // Extract user data from HTML
      const user = this.parseUserProfile(html)

      if (user) {
        this.setCache(cacheKey, user)
        this.userData = user
      }

      return user
    } catch {
      return null
    }
  }

  /**
   * Fetch user's projects
   */
  async fetchProjects(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<BehanceProject[]> {
    const { limit = 100 } = options

    // Return cached projects if available
    if (this.userProjects.length > 0) {
      return this.userProjects.slice(0, limit)
    }

    try {
      const cacheKey = `projects_${this.auth.username}`
      const cached = this.getFromCache<BehanceProject[]>(cacheKey)
      if (cached) return cached.slice(0, limit)

      const url = `${this.baseURL}/${this.auth.username}/projects`
      const html = await this.scrapePage(url)

      if (!html) {
        return []
      }

      // Extract projects from HTML
      const projects = this.parseProjectsPage(html)

      // Filter by date if specified
      let filteredProjects = projects
      if (options.startDate) {
        filteredProjects = filteredProjects.filter(
          p => new Date(p.publishedOn) >= options.startDate!
        )
      }
      if (options.endDate) {
        filteredProjects = filteredProjects.filter(
          p => new Date(p.publishedOn) <= options.endDate!
        )
      }

      this.userProjects = filteredProjects
      this.setCache(cacheKey, filteredProjects)

      return filteredProjects.slice(0, limit)
    } catch {
      return []
    }
  }

  /**
   * Fetch comments from user's projects
   */
  async fetchProjectComments(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<BehanceComment[]> {
    const { limit = 100 } = options
    const comments: BehanceComment[] = []

    try {
      const projects = await this.fetchProjects({ limit: 20 })

      for (const project of projects.slice(0, 10)) {
        if (comments.length >= limit) break

        try {
          const url = project.url
          const html = await this.scrapePage(url)

          if (!html) continue

          // Extract comments from project page
          const projectComments = this.parseProjectComments(html, project)
          comments.push(...projectComments)
        } catch {
          // Skip projects we can't access
          console.debug(`Could not fetch comments from ${project.name}`)
        }
      }

      return comments.slice(0, limit)
    } catch {
      return []
    }
  }

  /**
   * Fetch user's collections
   */
  async fetchCollections(options: { limit?: number } = {}): Promise<BehanceCollection[]> {
    const { limit = 50 } = options

    // Return cached collections if available
    if (this.userCollections.length > 0) {
      return this.userCollections.slice(0, limit)
    }

    try {
      const cacheKey = `collections_${this.auth.username}`
      const cached = this.getFromCache<BehanceCollection[]>(cacheKey)
      if (cached) return cached.slice(0, limit)

      const url = `${this.baseURL}/${this.auth.username}/collections`
      const html = await this.scrapePage(url)

      if (!html) {
        return []
      }

      // Extract collections from HTML
      const collections = this.parseCollectionsPage(html)

      this.userCollections = collections
      this.setCache(cacheKey, collections)

      return collections.slice(0, limit)
    } catch {
      return []
    }
  }

  /**
   * Convert user profile to raw content
   */
  private profileToRawContent(user: BehanceUser): RawContent {
    const textParts = [
      user.displayName,
      user.bio || '',
      user.location || '',
      user.company || '',
      user.jobTitle || '',
      user.website || '',
      user.skills.join(', ')
    ].filter(Boolean).join(' ')

    return {
      id: `profile_${user.id}`,
      type: 'profile',
      text: textParts,
      created_at: user.createdAt || new Date().toISOString(),
      author: {
        id: user.id.toString(),
        username: user.username,
        name: user.displayName
      },
      metadata: {
        profile: {
          bio: user.bio,
          location: user.location,
          company: user.company,
          job_title: user.jobTitle,
          website: user.website,
          skills: user.skills,
          is_pro: user.isPro,
          is_verified: user.isVerified,
          available_for_hire: user.availableForHire,
          stats: user.stats
        }
      }
    }
  }

  /**
   * Convert project to raw content
   */
  private projectToRawContent(project: BehanceProject): RawContent {
    const text = `${project.name}\n\n${project.description || ''}\n\nFields: ${project.fields.join(', ')}\n\nTags: ${project.tags.join(', ')}\n\nTools: ${project.tools.join(', ')}`

    return {
      id: `project_${project.id}`,
      type: 'project',
      text,
      created_at: project.createdOn,
      author: {
        id: project.owner.id.toString(),
        username: project.owner.username,
        name: project.owner.displayName
      },
      metrics: {
        likes: project.stats.appreciations,
        replies: project.stats.comments,
        shares: project.stats.views
      },
      metadata: {
        url: project.url,
        slug: project.slug,
        fields: project.fields,
        tags: project.tags,
        tools: project.tools,
        colors: project.colors,
        styles: project.styles,
        stats: project.stats,
        is_featured: project.isFeatured,
        collaborators: project.collaborators?.map(c => ({
          id: c.id.toString(),
          username: c.username,
          name: c.displayName
        }))
      }
    }
  }

  /**
   * Convert comment to raw content
   */
  private commentToRawContent(comment: BehanceComment): RawContent {
    return {
      id: `comment_${comment.id}`,
      type: 'comment',
      text: comment.comment,
      created_at: comment.createdOn,
      author: {
        id: comment.user.id.toString(),
        username: comment.user.username,
        name: comment.user.displayName
      },
      metrics: {
        replies: comment.replies?.length || 0
      },
      metadata: {
        parent_comment_id: comment.parentCommentId,
        is_deleted: comment.isDeleted
      }
    }
  }

  /**
   * Convert collection to raw content
   */
  private collectionToRawContent(collection: BehanceCollection): RawContent {
    const text = `${collection.name}\n\n${collection.description || ''}\n\nTags: ${collection.tags.join(', ')}`

    return {
      id: `collection_${collection.id}`,
      type: 'collection',
      text,
      created_at: collection.publishedOn,
      author: {
        id: collection.owner.id.toString(),
        username: collection.owner.username,
        name: collection.owner.displayName
      },
      metadata: {
        url: collection.url,
        slug: collection.slug,
        tags: collection.tags,
        stats: collection.stats,
        is_featured: collection.isFeatured
      }
    }
  }

  /**
   * Extract personality signals from Behance data
   */
  async extractPersonalitySignals(): Promise<BehancePersonalitySignals | null> {
    try {
      const profile = await this.fetchUserProfile()
      if (!profile) return null

      const projects = await this.fetchProjects({ limit: 100 })
      const collections = await this.fetchCollections({ limit: 50 })

      // Extract all unique tags and fields
      const allTags = new Set<string>()
      const allFields = new Set<string>()
      const allTools = new Set<string>()
      const allStyles = new Set<string>()
      const colorPreferences: string[] = []

      projects.forEach(p => {
        p.tags.forEach(t => allTags.add(t))
        p.fields.forEach(f => allFields.add(f))
        p.tools.forEach(t => allTools.add(t))
        p.styles.forEach(s => allStyles.add(s))
        if (p.colors[0]) {
          colorPreferences.push(`rgb(${p.colors[0].r},${p.colors[0].g},${p.colors[0].b})`)
        }
      })

      // Calculate collaboration stats
      let collaboratorCount = 0
      let teamProjectsCount = 0
      let soloProjectsCount = 0

      projects.forEach(p => {
        if (p.collaborators && p.collaborators.length > 0) {
          teamProjectsCount++
          collaboratorCount += p.collaborators.length
        } else {
          soloProjectsCount++
        }
      })

      // Calculate engagement metrics
      const totalViews = projects.reduce((sum, p) => sum + p.stats.views, 0)
      const totalAppreciations = projects.reduce((sum, p) => sum + p.stats.appreciations, 0)
      const avgViews = projects.length > 0 ? totalViews / projects.length : 0
      const avgAppreciations = projects.length > 0 ? totalAppreciations / projects.length : 0

      return {
        profile: {
          displayName: profile.displayName,
          bio: profile.bio,
          location: profile.location,
          website: profile.website,
          isPro: profile.isPro,
          isVerified: profile.isVerified,
          availableForHire: profile.availableForHire
        },
        skills: {
          primary: profile.skills.slice(0, 10),
          tools: Array.from(allTools),
          domains: Array.from(allFields)
        },
        workStyle: {
          freelance: profile.availableForHire,
          companyWork: !!profile.company
        },
        engagement: {
          projectCount: projects.length,
          avgProjectViews: avgViews,
          avgProjectAppreciations: avgAppreciations,
          totalComments: 0, // Would need to fetch all comments
          totalFollowers: profile.stats.followers
        },
        creativity: {
          tags: Array.from(allTags),
          fields: Array.from(allFields),
          styles: Array.from(allStyles),
          colorPreferences
        },
        collaboration: {
          collaboratorCount,
          teamProjectsCount,
          soloProjectsCount
        }
      }
    } catch {
      return null
    }
  }

  /**
   * Extract raw text content from Behance data for personality analysis
   */
  async extractRawText(options: FetchOptions = {}): Promise<BehanceAdapterOutput> {
    const content = await this.fetchData(options)
    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate || new Date()

    const rawContent = content.map(item => item.text).filter(Boolean)

    // Extract unique sources from content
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
   * Scrape a Behance page and return HTML
   */
  private async scrapePage(url: string): Promise<string | null> {
    await this.checkRateLimit()

    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': this.config.userAgent,
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
          'Accept-Encoding': 'gzip, deflate, br',
          'DNT': '1',
          'Connection': 'keep-alive',
          'Upgrade-Insecure-Requests': '1'
        },
        signal: AbortSignal.timeout(this.config.requestTimeout)
      })

      this.updateRateLimits()

      if (!response.ok) {
        if (response.status === 429) {
          await this.waitForRateLimitReset()
          return this.scrapePage(url)
        }
        return null
      }

      const html = await response.text()
      return html
    } catch (error) {
      console.error('Behance scraping error:', error)
      return null
    }
  }

  /**
   * Parse user profile from HTML
   */
  private parseUserProfile(html: string): BehanceUser | null {
    try {
      // Try to extract JSON data from embedded script tags
      const jsonMatch = html.match(/window\.bootstrapData\s*=\s*({.+?});?\s*<\/script>/)

      if (jsonMatch) {
        const data = JSON.parse(jsonMatch[1])

        // Navigate the bootstrap data structure
        // The structure varies, so we try multiple paths
        const userData = this.extractUserFromBootstrap(data)
        if (userData) return userData
      }

      // Fallback: Parse using regex for basic info
      const username = this.auth.username

      // Extract display name
      const nameMatch = html.match(/<meta\s+property="og:title"\s+content="([^"]+)"/)
      const displayName = nameMatch ? nameMatch[1] : username

      // Extract description/bio
      const bioMatch = html.match(/<meta\s+property="og:description"\s+content="([^"]+)"/)
      const bio = bioMatch ? bioMatch[1] : undefined

      // Extract avatar
      const avatarMatch = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/)
      const avatarUrl = avatarMatch ? avatarMatch[1] : ''

      // Extract skills from profile page
      const skills: string[] = []
      const skillsMatch = html.match(/<span[^>]*class="[^"]*skill[^"]*"[^>]*>([^<]+)<\/span>/g)
      if (skillsMatch) {
        skillsMatch.forEach(skill => {
          const skillName = skill.replace(/<[^>]+>/g, '').trim()
          if (skillName) skills.push(skillName)
        })
      }

      return {
        id: this.generateId(username),
        username,
        displayName,
        avatarUrl,
        bio,
        skills,
        socialLinks: {},
        stats: {
          followers: 0,
          following: 0,
          projectViews: 0,
          projectAppreciations: 0,
          projectsCount: 0
        },
        isPro: false,
        isVerified: false,
        availableForHire: false
      }
    } catch {
      return null
    }
  }

  /**
   * Extract user data from Behance's bootstrap data
   */
  private extractUserFromBootstrap(data: any): BehanceUser | null {
    try {
      // The structure varies, try different paths
      const paths = [
        data?.users?.profile?.user,
        data?.profile?.user,
        data?.user,
        data?.account?.user
      ]

      for (const user of paths) {
        if (user && user.username) {
          return {
            id: user.id || this.generateId(user.username),
            username: user.username,
            displayName: user.display_name || user.username,
            avatarUrl: user.images?.['138'] || user.avatar_url || '',
            bannerUrl: user.cover_image_url || undefined,
            bio: user.bio || undefined,
            location: user.location || user.city || undefined,
            website: user.website_url || user.web?.url || undefined,
            socialLinks: user.social_links || {},
            stats: {
              followers: user.stats?.followers || 0,
              following: user.stats?.following || 0,
              projectViews: user.stats?.views || 0,
              projectAppreciations: user.stats?.appreciations || 0,
              projectsCount: user.stats?.projects || 0
            },
            createdAt: user.created_on || undefined,
            lastActivity: user.last_activity || undefined,
            isPro: user.is_pro || false,
            isVerified: user.verified || false,
            company: user.company || undefined,
            jobTitle: user.occupation || user.job_title || undefined,
            skills: user.skills || [],
            availableForHire: user.available_for_hire || false
          }
        }
      }

      return null
    } catch {
      return null
    }
  }

  /**
   * Parse projects page HTML
   */
  private parseProjectsPage(html: string): BehanceProject[] {
    const projects: BehanceProject[] = []

    try {
      // Try to extract from bootstrap data first
      const jsonMatch = html.match(/window\.bootstrapData\s*=\s*({.+?});?\s*<\/script>/)

      if (jsonMatch) {
        const data = JSON.parse(jsonMatch[1])
        const projectData = this.extractProjectsFromBootstrap(data)
        if (projectData.length > 0) {
          return projectData
        }
      }

      // Fallback to regex parsing
      const projectMatches = html.match(/<a[^>]*class="[^"]*project-cover[^"]*"[^>]*href="\/gallery\/(\d+)\/([^"]+)"[^>]*>/g)

      if (projectMatches) {
        projectMatches.forEach((match, index) => {
          const idMatch = match.match(/href="\/gallery\/(\d+)\//)
          const slugMatch = match.match(/href="\/gallery\/\d+\/([^"]+)"/)
          const imgMatch = match.match(/src="([^"]+)"/)

          if (idMatch && slugMatch) {
            projects.push({
              id: parseInt(idMatch[1], 10),
              name: slugMatch[1].replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
              url: `${this.baseURL}/gallery/${idMatch[1]}/${slugMatch[1]}`,
              slug: slugMatch[1],
              publishedOn: new Date().toISOString(),
              modifiedOn: new Date().toISOString(),
              createdOn: new Date().toISOString(),
              covers: {
                original: imgMatch ? imgMatch[1] : undefined
              },
              owner: this.userData!,
              stats: {
                views: 0,
                appreciations: 0,
                comments: 0,
                likes: 0
              },
              fields: [],
              tags: [],
              tools: [],
              colors: [],
              styles: [],
              matureContent: false,
              isFeatured: false
            })
          }
        })
      }
    } catch (error) {
      console.error('Error parsing projects page:', error)
    }

    return projects
  }

  /**
   * Extract projects from bootstrap data
   */
  private extractProjectsFromBootstrap(data: any): BehanceProject[] {
    try {
      const paths = [
        data?.projects?.personal_projects,
        data?.projects,
        data?.profile?.projects
      ]

      for (const projects of paths) {
        if (Array.isArray(projects) && projects.length > 0) {
          return projects.map(p => ({
            id: p.id,
            name: p.name,
            url: p.url || `${this.baseURL}/gallery/${p.id}/${p.slug || ''}`,
            slug: p.slug || '',
            publishedOn: p.published_on || p.created_on || new Date().toISOString(),
            modifiedOn: p.modified_on || new Date().toISOString(),
            createdOn: p.created_on || new Date().toISOString(),
            description: p.description || undefined,
            shortDescription: p.short_description || undefined,
            covers: p.covers || {},
            owner: this.userData!,
            stats: {
              views: p.stats?.views || 0,
              appreciations: p.stats?.appreciations || 0,
              comments: p.stats?.comments || 0,
              likes: p.stats?.likes || 0
            },
            fields: p.fields || [],
            tags: p.tags || [],
            tools: p.tools || [],
            colors: p.colors || [],
            styles: p.styles || [],
            matureContent: p.mature_content || false,
            isFeatured: p.featured || false,
            collaborators: p.owners?.filter((o: any) => o.id !== this.userData?.id).map((c: any) => ({
              id: c.id,
              username: c.username,
              displayName: c.display_name,
              avatarUrl: c.images?.['138'] || ''
            }))
          }))
        }
      }

      return []
    } catch {
      return []
    }
  }

  /**
   * Parse project comments from HTML
   */
  private parseProjectComments(html: string, project: BehanceProject): BehanceComment[] {
    const comments: BehanceComment[] = []

    try {
      // Try bootstrap data first
      const jsonMatch = html.match(/window\.bootstrapData\s*=\s*({.+?});?\s*<\/script>/)

      if (jsonMatch) {
        const data = JSON.parse(jsonMatch[1])
        const commentData = this.extractCommentsFromBootstrap(data)
        if (commentData.length > 0) {
          return commentData
        }
      }

      // Fallback: regex parsing (limited functionality)
      // Comments are often loaded dynamically, so this may not catch all comments
    } catch (error) {
      console.error('Error parsing project comments:', error)
    }

    return comments
  }

  /**
   * Extract comments from bootstrap data
   */
  private extractCommentsFromBootstrap(data: any): BehanceComment[] {
    try {
      const paths = [
        data?.project_comments,
        data?.comments,
        data?.project?.comments
      ]

      for (const comments of paths) {
        if (Array.isArray(comments) && comments.length > 0) {
          return comments.map((c: any) => ({
            id: c.id,
            comment: c.comment || c.body || '',
            createdOn: c.created_on || new Date().toISOString(),
            modifiedOn: c.modified_on,
            user: {
              id: c.user?.id || 0,
              username: c.user?.username || '',
              displayName: c.user?.display_name || '',
              avatarUrl: c.user?.images?.['138'] || '',
              socialLinks: {},
              stats: {
                followers: 0,
                following: 0,
                projectViews: 0,
                projectAppreciations: 0,
                projectsCount: 0
              },
              isPro: false,
              isVerified: false,
              availableForHire: false,
              skills: []
            },
            parentCommentId: c.parent_comment_id,
            replies: c.replies?.map((r: any) => ({
              id: r.id,
              comment: r.comment || r.body || '',
              createdOn: r.created_on || new Date().toISOString(),
              user: {
                id: r.user?.id || 0,
                username: r.user?.username || '',
                displayName: r.user?.display_name || '',
                avatarUrl: r.user?.images?.['138'] || '',
                socialLinks: {},
                stats: {
                  followers: 0,
                  following: 0,
                  projectViews: 0,
                  projectAppreciations: 0,
                  projectsCount: 0
                },
                isPro: false,
                isVerified: false,
                availableForHire: false,
                skills: []
              },
              isDeleted: false
            })),
            isDeleted: false
          }))
        }
      }

      return []
    } catch {
      return []
    }
  }

  /**
   * Parse collections page HTML
   */
  private parseCollectionsPage(html: string): BehanceCollection[] {
    const collections: BehanceCollection[] = []

    try {
      // Try bootstrap data first
      const jsonMatch = html.match(/window\.bootstrapData\s*=\s*({.+?});?\s*<\/script>/)

      if (jsonMatch) {
        const data = JSON.parse(jsonMatch[1])
        const collectionData = this.extractCollectionsFromBootstrap(data)
        if (collectionData.length > 0) {
          return collectionData
        }
      }

      // Fallback: regex parsing
    } catch (error) {
      console.error('Error parsing collections page:', error)
    }

    return collections
  }

  /**
   * Extract collections from bootstrap data
   */
  private extractCollectionsFromBootstrap(data: any): BehanceCollection[] {
    try {
      const paths = [
        data?.collections,
        data?.profile?.collections,
        data?.user?.collections
      ]

      for (const collections of paths) {
        if (Array.isArray(collections) && collections.length > 0) {
          return collections.map(c => ({
            id: c.id,
            name: c.name,
            url: c.url || `${this.baseURL}/collection/${c.id}`,
            slug: c.slug || '',
            description: c.description || undefined,
            publishedOn: c.published_on || new Date().toISOString(),
            modifiedOn: c.modified_on || new Date().toISOString(),
            owner: this.userData!,
            stats: {
              projectsCount: c.project_count || c.projects?.length || 0,
              followers: c.followers || 0
            },
            tags: c.tags || [],
            isFeatured: c.featured || false
          }))
        }
      }

      return []
    } catch {
      return []
    }
  }

  /**
   * Check if we're approaching rate limits
   */
  private async checkRateLimit(): Promise<void> {
    if (!this.config.respectRateLimit) return

    const now = Date.now()
    const windowElapsed = now - this.rateLimiter.windowStart

    // Reset window if more than a minute has passed
    if (windowElapsed >= 60000) {
      this.rateLimiter.requestCount = 0
      this.rateLimiter.windowStart = now
      this.rateLimiter.remaining = this.rateLimiter.limit
    }

    // If we've used 90% of our limit, wait for reset
    if (this.rateLimiter.requestCount >= this.rateLimiter.limit * 0.9) {
      await this.waitForRateLimitReset()
    }
  }

  /**
   * Wait for rate limit to reset
   */
  private async waitForRateLimitReset(): Promise<void> {
    const now = Date.now()
    const windowElapsed = now - this.rateLimiter.windowStart
    const waitTime = Math.max(0, 60000 - windowElapsed + 1000)

    if (waitTime > 0) {
      console.log(`Behance rate limit approaching. Waiting ${Math.ceil(waitTime / 1000)}s for reset...`)
      await new Promise(resolve => setTimeout(resolve, waitTime))

      // Reset counters
      this.rateLimiter.requestCount = 0
      this.rateLimiter.windowStart = Date.now()
      this.rateLimiter.remaining = this.rateLimiter.limit
    }
  }

  /**
   * Update rate limit tracking from request
   */
  private updateRateLimits(): void {
    this.rateLimiter.requestCount++
    this.rateLimiter.remaining = Math.max(0, this.rateLimiter.limit - this.rateLimiter.requestCount)
  }

  /**
   * Cache management
   */
  private getFromCache<T>(key: string): T | null {
    if (!this.config.cacheEnabled) return null

    const cached = this.cache.get(key)
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.data as T
    }

    this.cache.delete(key)
    return null
  }

  private setCache(key: string, data: any): void {
    if (!this.config.cacheEnabled) return

    this.cache.set(key, {
      data,
      timestamp: Date.now()
    })
  }

  private clearCache(): void {
    this.cache.clear()
  }

  /**
   * Generate a numeric ID from username
   */
  private generateId(username: string): number {
    // Simple hash function to generate a numeric ID
    let hash = 0
    for (let i = 0; i < username.length; i++) {
      const char = username.charCodeAt(i)
      hash = ((hash << 5) - hash) + char
      hash = hash & hash // Convert to 32-bit integer
    }
    return Math.abs(hash)
  }

  /**
   * Health check for the adapter
   */
  async healthCheck(): Promise<{ healthy: boolean; latency?: number; error?: string }> {
    const start = Date.now()

    try {
      const profile = await this.fetchUserProfile()

      if (profile) {
        return {
          healthy: true,
          latency: Date.now() - start
        }
      }

      return {
        healthy: false,
        latency: Date.now() - start,
        error: 'Profile not found or inaccessible'
      }
    } catch (error) {
      return {
        healthy: false,
        error: (error as Error).message
      }
    }
  }

  /**
   * Reset cached data
   */
  async reset(): Promise<void> {
    this.userData = undefined
    this.userProjects = []
    this.userCollections = []
    this.clearCache()
    this.rateLimiter = {
      remaining: this.config.requestsPerMinute,
      reset: Date.now() + 60000,
      limit: this.config.requestsPerMinute,
      requestCount: 0,
      windowStart: Date.now()
    }
  }

  /**
   * Get metrics for monitoring
   */
  getMetrics(): {
    requests: number
    cacheHits: number
    cacheMisses: number
    retries: number
    errors: number
    avgLatency: number
  } {
    return {
      requests: this.rateLimiter.requestCount,
      cacheHits: this.cache.size,
      cacheMisses: 0,
      retries: 0,
      errors: 0,
      avgLatency: 0
    }
  }

  /**
   * Dispose of resources
   */
  async dispose(): Promise<void> {
    await this.reset()
  }
}
