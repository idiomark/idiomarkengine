/**
 * Bitbucket Adapter Types
 *
 * Type definitions for Bitbucket API v2.0
 */

export interface BitbucketAuth {
  username: string
  appPassword: string
  workspace?: string
}

export interface BitbucketUser {
  uuid: string
  username: string
  display_name: string
  nickname: string
  created_on: string
  is_staff: boolean
  location?: string
  website?: string
  type: 'user'
}

export interface BitbucketRepository {
  slug: string
  name: string
  description?: string
  full_name: string
  type: 'repository'
  owner: BitbucketUser
  links: {
    html: { href: string }
    commits: { href: string }
    pullrequests: { href: string }
    issues: { href: string }
  }
  created_on: string
  updated_on: string
  size: number
  is_private: boolean
  language?: string
  fork_of?: BitbucketRepository
  parent?: BitbucketRepository
}

export interface BitbucketCommit {
  hash: string
  date: string
  author: {
    raw: string
    user?: BitbucketUser
  }
  message: string
  type: 'commit'
  links: {
    html: { href: string }
  }
  parents: Array<{
    hash: string
    type: 'commit'
  }>
}

export interface BitbucketPullRequest {
  id: number
  title: string
  description: string
  state: 'OPEN' | 'MERGED' | 'DECLINED' | 'SUPERSEDED'
  created_on: string
  updated_on: string
  author: BitbucketUser
  reviewers: Array<{
    user: BitbucketUser
    role: string
  }>
  merge_commit?: BitbucketCommit
  source: {
    branch: {
      name: string
    }
    commit: BitbucketCommit
  }
  destination: {
    branch: {
      name: string
    }
    commit: BitbucketCommit
  }
  comment_count: number
  task_count: number
  closed_by?: BitbucketUser
  reason?: string
}

export interface BitbucketIssue {
  id: number
  title: string
  content?: {
    raw: string
  }
  state: 'new' | 'open' | 'resolved' | 'on hold' | 'invalid' | 'duplicate' | 'wontfix' | 'closed'
  kind: 'bug' | 'enhancement' | 'proposal' | 'task'
  created_on: string
  updated_on: string
  reporter: BitbucketUser
  assignee?: BitbucketUser
  votes: number
  has_duplicates: boolean
  duplicate_of?: BitbucketIssue
  priority: 'trivial' | 'minor' | 'major' | 'critical' | 'blocker'
  type: 'issue'
  links: {
    html: { href: string }
  }
}

export interface BitbucketComment {
  id: number
  content: {
    raw: string
    html: string
    markup: 'markdown' | 'text'
  }
  created_on: string
  updated_on: string
  user: BitbucketUser
  type: 'issue_comment' | 'pullrequest_comment'
  inline?: {
    to: number
    from: number
    path: string
    outdated: boolean
  }
  pullrequest?: number
  issue?: number
  deleted: boolean
}

export interface BitbucketPage<T> {
  page: number
  pagelen: number
  size: number
  values: T[]
  next?: string
}

export interface BitbucketFetchOptions {
  limit?: number
  startDate?: Date
  endDate?: Date
  includeComments?: boolean
}

export interface BitbucketAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
    commitCount: number
    prCount: number
    issueCount: number
    commentCount: number
  }
  personalitySignals?: {
    collaboration: {
      pullRequestsCreated: number
      pullRequestsReviewed: number
      issuesCreated: number
      issuesResolved: number
      commentsMade: number
    }
    communication: {
      averageCommitMessageLength: number
      averageDescriptionLength: number
      commitFrequency: number
    }
    interests: {
      languages: string[]
      topics: string[]
      repositories: string[]
    }
    values: {
      codeQuality: number
      responsiveness: number
      helpfulness: number
    }
  }
}
