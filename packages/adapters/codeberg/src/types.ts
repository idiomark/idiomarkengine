/**
 * Codeberg Adapter Types
 *
 * Type definitions for Codeberg API (Gitea-based)
 */

export interface CodebergAuth {
  token: string
  username?: string
}

export interface CodebergUser {
  id: number
  login: string
  full_name?: string
  email?: string
  avatar_url: string
  website?: string
  location?: string
  description?: string
  created: string
  followers_count: number
  following_count: number
  public_repos: number
}

export interface CodebergRepository {
  id: number
  owner: CodebergUser
  name: string
  full_name: string
  description?: string
  private: boolean
  fork: boolean
  created_at: string
  updated_at: string
  size: number
  stars_count: number
  forks_count: number
  open_issues_count: number
  open_pr_count: number
  default_branch: string
  website?: string
  language?: string
  topics: string[]
  mirror: boolean
}

export interface CodebergCommit {
  sha: string
  html_url: string
  author: {
    name: string
    email: string
    username?: string
  }
  committer: {
    name: string
    email: string
  }
  message: string
  created: string
  parents: Array<{
    sha: string
  }>
}

export interface CodebergIssue {
  id: number
  number: number
  title: string
  body?: string
  user: CodebergUser
  labels: Array<{
    id: number
    name: string
    color: string
  }>
  state: 'open' | 'closed'
  created: string
  updated: string
  closed_at?: string
  assignee?: CodebergUser
  milestone?: {
    id: number
    title: string
  }
  reactions: Array<{
    user: CodebergUser
    reaction: string
  }>
  comments: number
}

export interface CodebergPullRequest {
  id: number
  number: number
  title: string
  body?: string
  user: CodebergUser
  state: 'open' | 'closed'
  created: string
  updated: string
  closed_at?: string
  head: {
    label: string
    ref: string
    repo: CodebergRepository
  }
  base: {
    label: string
    ref: string
    repo: CodebergRepository
  }
  mergeable: boolean
  merged: boolean
  merged_at?: string
  merged_by?: CodebergUser
  assignee?: CodebergUser
  labels: Array<{
    id: number
    name: string
    color: string
  }>
  review_comments: number
  comments: number
}

export interface CodebergComment {
  id: number
  html_url: string
  issue_url?: string
  pull_request_url?: string
  user: CodebergUser
  created: string
  updated: string
  body: string
  reactions: Array<{
    user: CodebergUser
    reaction: string
  }>
}

export interface CodebergFetchOptions {
  limit?: number
  startDate?: Date
  endDate?: Date
  includeComments?: boolean
}

export interface CodebergAdapterOutput {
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
      pullRequestsMerged: number
      issuesCreated: number
      issuesClosed: number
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
      communityEngagement: number
      openness: number
    }
  }
}
