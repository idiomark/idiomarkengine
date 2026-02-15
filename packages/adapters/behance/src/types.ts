/**
 * Behance API/Web Scraping Types
 *
 * Types for Behance data structures scraped from public profiles
 * https://www.behance.net/
 *
 * Note: Behance does not have a public API. This adapter uses web scraping
 * to extract personality-relevant signals from public profiles.
 */

// User Profile Types
export interface BehanceUser {
  id: number
  username: string
  displayName: string
  avatarUrl: string
  bannerUrl?: string
  bio?: string
  location?: string
  website?: string
  socialLinks: BehanceSocialLinks
  stats: BehanceStats
  createdAt?: string
  lastActivity?: string
  isPro: boolean
  isVerified: boolean
  company?: string
  jobTitle?: string
  skills: string[]
  availableForHire: boolean
}

export interface BehanceSocialLinks {
  linkedin?: string
  twitter?: string
  instagram?: string
  dribbble?: string
  github?: string
  website?: string
  youtube?: string
  vimeo?: string
  facebook?: string
  email?: string
}

export interface BehanceStats {
  followers: number
  following: number
  projectViews: number
  projectAppreciations: number
  projectsCount: number
  collectionsCount?: number
}

// Project Types
export interface BehanceProject {
  id: number
  name: string
  url: string
  slug: string
  publishedOn: string
  modifiedOn: string
  createdOn: string
  description?: string
  shortDescription?: string
  covers: BehanceCovers
  owner: BehanceUser
  stats: BehanceProjectStats
  fields: string[]
  tags: string[]
  tools: string[]
  colors: BehanceColor[]
  styles: string[]
  matureContent: boolean
  isFeatured: boolean
  collaborators?: BehanceUser[]
  companyProject?: boolean
  teamMembers?: BehanceUser[]
}

export interface BehanceCovers {
  original?: string
  size115?: string
  size202?: string
  size230?: string
  size404?: string
  size506?: string
  size608?: string
  size806?: string
}

export interface BehanceProjectStats {
  views: number
  appreciations: number
  comments: number
  likes: number
}

export interface BehanceColor {
  r: number
  g: number
  b: number
}

// Comment Types
export interface BehanceComment {
  id: number
  comment: string
  createdOn: string
  modifiedOn?: string
  user: BehanceUser
  parentCommentId?: number
  replies?: BehanceComment[]
  isDeleted: boolean
}

// Work Experience Types
export interface BehanceWorkExperience {
  company: string
  position: string
  startDate?: string
  endDate?: string
  current: boolean
  description?: string
}

// Education Types
export interface BehanceEducation {
  school: string
  degree?: string
  field?: string
  startDate?: string
  endDate?: string
  current: boolean
}

// Employment/Career Data (scraped from profile)
export interface BehanceEmployment {
  currentCompany?: string
  pastCompanies: string[]
  jobTitles: string[]
  yearsOfExperience: number
  isFreelancer: boolean
  isAvailableForHire: boolean
}

// Company/Organization Types
export interface BehanceCompany {
  id: number
  name: string
  displayName: string
  username: string
  avatarUrl: string
  bannerUrl?: string
  bio?: string
  location?: string
  website?: string
  stats: {
    followers: number
    projectsCount: number
  }
  industries: string[]
  createdAt?: string
  isVerified: boolean
}

// Job/Opportunity Types
export interface BehanceJob {
  id: string
  title: string
  company: string
  location?: string
  type: 'full-time' | 'part-time' | 'contract' | 'freelance' | 'internship'
  remote: boolean
  description: string
  requirements: string[]
  skills: string[]
  postedOn: string
  expiresOn?: string
  status: 'active' | 'closed' | 'draft'
  applicationCount?: number
  salaryRange?: {
    min?: number
    max?: number
    currency?: string
  }
  companyInfo: {
    name: string
    logoUrl?: string
    website?: string
  }
}

// Collection Types
export interface BehanceCollection {
  id: number
  name: string
  url: string
  slug: string
  description?: string
  publishedOn: string
  modifiedOn: string
  owner: BehanceUser
  stats: {
    projectsCount: number
    followers: number
  }
  tags: string[]
  isFeatured: boolean
}

// Moodboard Types
export interface BehanceMoodboard {
  id: number
  name: string
  url: string
  description?: string
  owner: BehanceUser
  items: BehanceMoodboardItem[]
  createdAt: string
  modifiedAt: string
  privacy: 'public' | 'private'
}

export interface BehanceMoodboardItem {
  id: number
  source: string
  imageUrl: string
  description?: string
  addedAt: string
  sourceProject?: {
    id: number
    name: string
    owner: BehanceUser
  }
}

// Tool/Creative Skills
export interface BehanceToolUsage {
  tool: string
  usageCount: number
  lastUsed: string
  proficiencyLevel: 'beginner' | 'intermediate' | 'advanced' | 'expert'
}

// Search/Discovery Types
export interface BehanceSearchResult {
  type: 'project' | 'user' | 'collection'
  id: number
  title: string
  url: string
  owner?: BehanceUser
  stats?: BehanceProjectStats
  thumbnail?: string
  tags?: string[]
}

// Pagination Types
export interface BehancePagination {
  page: number
  perPage: number
  totalPages: number
  totalItems: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

// Rate Limit Types
export interface BehanceRateLimit {
  requestsPerMinute: number
  requestsPerHour: number
  requestCount: number
  windowStart: number
  resetAt: number
  remaining: number
}

// Scraping Configuration Types
export interface BehanceScrapingConfig {
  maxRetries: number
  retryDelay: number
  requestTimeout: number
  userAgent: string
  respectRobotsTxt: boolean
  cacheEnabled: boolean
  cacheDuration: number
  rateLimitEnabled: boolean
}

// Error Types
export interface BehanceError {
  message: string
  code: string
  statusCode?: number
  details?: string
  retryable: boolean
}

// Activity Types
export interface BehanceActivity {
  id: string
  type: 'project_published' | 'appreciation' | 'comment' | 'follow' | 'collection_created'
  actor: BehanceUser
  target?: {
    type: string
    id: number
    name: string
  }
  timestamp: string
  metadata?: Record<string, any>
}

// Personality Signal Types (extracted from Behance data)
export interface BehancePersonalitySignals {
  profile: {
    displayName: string
    bio?: string
    location?: string
    website?: string
    isPro: boolean
    isVerified: boolean
    availableForHire: boolean
  }
  skills: {
    primary: string[]
    tools: string[]
    domains: string[]
  }
  workStyle: {
    freelance: boolean
    remoteWork?: boolean
    companyWork: boolean
  }
  engagement: {
    projectCount: number
    avgProjectViews: number
    avgProjectAppreciations: number
    totalComments: number
    totalFollowers: number
  }
  creativity: {
    tags: string[]
    fields: string[]
    styles: string[]
    colorPreferences: string[]
  }
  collaboration: {
    collaboratorCount: number
    teamProjectsCount: number
    soloProjectsCount: number
  }
}
