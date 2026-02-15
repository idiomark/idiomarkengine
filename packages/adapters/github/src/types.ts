/**
 * GitHub API Response Types
 *
 * Types for GitHub REST API v3 responses
 * https://docs.github.com/en/rest
 */

// User Profile Types
export interface GitHubUser {
  id: number
  login: string
  name: string | null
  email: string | null
  bio: string | null
  avatar_url: string
  location: string | null
  blog: string | null
  company: string | null
  hireable: boolean | null
  twitter_username: string | null
  public_repos: number
  public_gists: number
  followers: number
  following: number
  created_at: string
  updated_at: string
  type: 'User' | 'Bot'
  site_admin: boolean
}

// Repository Types
export interface GitHubRepository {
  id: number
  name: string
  full_name: string
  owner: {
    login: string
    id: number
  }
  private: boolean
  description: string | null
  language: string | null
  forks_count: number
  stargazers_count: number
  watchers_count: number
  size: number
  open_issues_count: number
  created_at: string
  updated_at: string
  pushed_at: string
  topics: string[]
}

// Commit Types
export interface GitHubCommit {
  sha: string
  node_id: string
  commit: {
    author: {
      name: string
      email: string
      date: string
    }
    committer: {
      name: string
      email: string
      date: string
    }
    message: string
    tree: {
      sha: string
    }
    comment_count: number
  }
  url: string
  html_url: string
  comments_url: string
  author: GitHubUserSimple | null
  committer: GitHubUserSimple | null
  parents: Array<{
    sha: string
    url: string
  }>
}

export interface GitHubUserSimple {
  login: string
  id: number
  avatar_url: string
  gravatar_id: string
  type: string
  site_admin: boolean
}

// Issue Types
export interface GitHubIssue {
  id: number
  node_id: string
  number: number
  title: string
  body: string | null
  created_at: string
  updated_at: string
  closed_at: string | null
  user: GitHubUserSimple
  labels: GitHubLabel[]
  state: 'open' | 'closed'
  locked: boolean
  assignee: GitHubUserSimple | null
  assignees: GitHubUserSimple[]
  comments: number
  pull_request?: {
    html_url: string
    diff_url: string
    patch_url: string
    merged_at: string | null
  }
  reactions: GitHubReactions
  repository_url: string
}

export interface GitHubLabel {
  id: number
  node_id: string
  url: string
  name: string
  color: string
  default: boolean
  description: string | null
}

// Comment Types
export interface GitHubComment {
  id: number
  node_id: string
  body: string
  created_at: string
  updated_at: string
  user: GitHubUserSimple
  reactions: GitHubReactions
  html_url: string
  author_association: string
}

export interface GitHubReactions {
  url: string
  total_count: number
  '+1': number
  '-1': number
  laugh: number
  hooray: number
  confused: number
  heart: number
  rocket: number
  eyes: number
}

// Pull Request Types
export interface GitHubPullRequest {
  id: number
  number: number
  state: 'open' | 'closed'
  title: string
  body: string | null
  created_at: string
  updated_at: string
  closed_at: string | null
  merged_at: string | null
  merge_commit_sha: string | null
  user: GitHubUserSimple
  head: {
    label: string
    ref: string
    sha: string
    repo: GitHubRepository | null
  }
  base: {
    label: string
    ref: string
    sha: string
    repo: GitHubRepository
  }
  merged: boolean
  mergeable: boolean | null
  mergeable_state: string
  merged_by: GitHubUserSimple | null
  comments: number
  review_comments: number
  additions: number
  deletions: number
  changed_files: number
  reactions: GitHubReactions
}

// Discussion Types (GitHub Discussions API)
export interface GitHubDiscussion {
  id: string
  node_id: string
  title: string
  body: string
  body_html: string
  body_version: string
  created_at: string
  last_edited_at: string | null
  upvote_count: number
  author: GitHubUserSimple
  category: {
    id: string
    name: string
    emoji: string
    slug: string
    description: string
  }
  labels: GitHubLabel[]
  answer_chosen_at: string | null
  answer_chosen_by: GitHubUserSimple | null
  url: string
  comments: GitHubDiscussionComment[]
}

export interface GitHubDiscussionComment {
  id: string
  node_id: string
  body: string
  body_html: string
  body_version: string
  created_at: string
  last_edited_at: string | null
  upvote_count: number
  author: GitHubUserSimple
  replies: GitHubDiscussionReply[]
  url: string
}

export interface GitHubDiscussionReply {
  id: string
  node_id: string
  body: string
  body_html: string
  body_version: string
  created_at: string
  last_edited_at: string | null
  upvote_count: number
  author: GitHubUserSimple
  url: string
}

// Search Response Types
export interface GitHubSearchResponse<T> {
  total_count: number
  incomplete_results: boolean
  items: T[]
}

// Rate Limit Types
export interface GitHubRateLimit {
  resources: {
    core: {
      limit: number
      remaining: number
      reset: number
      used: number
    }
    search: {
      limit: number
      remaining: number
      reset: number
      used: number
    }
  }
  rate: {
    limit: number
    remaining: number
    reset: number
  }
}

// Error Types
export interface GitHubError {
  message: string
  documentation_url: string
  errors?: Array<{
    resource: string
    field: string
    code: string
  }>
}
