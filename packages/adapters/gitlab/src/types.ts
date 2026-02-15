/**
 * GitLab API Response Types
 *
 * Types for GitLab REST API v4 responses
 * https://docs.gitlab.com/ee/api/
 */

// User Profile Types
export interface GitLabUser {
  id: number
  username: string
  name: string
  email: string | null
  bio: string | null
  avatar_url: string
  location: string | null
  website_url: string | null
  linkedin: string | null
  twitter: string | null
  skype: string | null
  discord: string | null
  organization: string | null
  job_title: string | null
  pronouns: string | null
  public_email: string | null
  state: 'active' | 'blocked'
  created_at: string
  updated_at: string
  last_sign_in_at: string | null
  confirmed_at: string | null
  last_activity_on: string | null
  current_sign_in_at: string | null
  two_factor_enabled: boolean
  external: boolean
  is_admin: boolean
  bot: boolean
  work_information: string | null
  followers: number
  following: number
  public_projects: number
}

// Project/Repository Types
export interface GitLabProject {
  id: number
  description: string | null
  default_branch: string | null
  visibility: 'public' | 'private' | 'internal'
  ssh_url_to_repo: string
  http_url_to_repo: string
  web_url: string
  readme_url: string | null
  tag_list: string[]
  owner: GitLabUserSimple
  name: string
  name_with_namespace: string
  path: string
  path_with_namespace: string
  issues_enabled: boolean
  merge_requests_enabled: boolean
  wiki_enabled: boolean
  jobs_enabled: boolean
  snippets_enabled: boolean
  container_registry_enabled: boolean
  service_desk_enabled: boolean
  can_create_merge_request_in: boolean
  forking_access_level: string
  emails_disabled: boolean
  shared_runners_enabled: boolean
  lfs_enabled: boolean
  creator_id: number
  import_status: string
  import_error: string | null
  open_issues_count: number
  description_html: string | null
  updated_at: string
  created_at: string
  star_count: number
  last_activity_at: string
  archived: boolean
  avatar_url: string | null
  license_url: string | null
  license: GitLabLicense | null
  shared_with_groups: any[]
  contains_merge_requests: boolean
  topics: string[]
}

export interface GitLabUserSimple {
  id: number
  username: string
  name: string
  state: string
  avatar_url: string
  web_url: string
}

export interface GitLabLicense {
  key: string
  name: string
  nickname: string | null
  html_url: string
  source_url: string | null
}

// Commit Types
export interface GitLabCommit {
  id: string
  short_id: string
  title: string
  message: string | null
  author_name: string
  author_email: string
  authored_date: string
  committer_name: string
  committer_email: string
  committed_date: string
  created_at: string
  web_url: string
  project_id: number
  stats: {
    additions: number
    deletions: number
    total: number
  } | null
  status: string | null
  last_pipeline: GitLabPipeline | null
}

export interface GitLabPipeline {
  id: number
  project_id: number
  sha: string
  ref: string
  status: string
}

// Issue Types
export interface GitLabIssue {
  id: number
  iid: number
  project_id: number
  title: string
  description: string | null
  state: 'opened' | 'closed' | 'edited'
  created_at: string
  updated_at: string
  closed_at: string | null
  labels: string[]
  assignees: GitLabUserSimple[]
  author: GitLabUserSimple
  assignee: GitLabUserSimple | null
  user_notes_count: number
  merge_requests_count: number
  upvotes: number
  downvotes: number
  due_date: string | null
  confidential: boolean
  discussion_locked: boolean
  web_url: string
  time_stats: {
    time_estimate: number
    total_time_spent: number
    human_time_estimate: string | null
    human_total_time_spent: string | null
  }
  has_tasks: boolean
  task_status: string
  task_completion_status: {
    completed_count: number
    count: number
  }
  links: {
    self: string
    notes: string
    award_emoji: string
    project: string
  }
  severity: string
  type: string | null
  weight: number | null
}

// Merge Request Types
export interface GitLabMergeRequest {
  id: number
  iid: number
  project_id: number
  title: string
  description: string | null
  state: 'opened' | 'closed' | 'locked' | 'merged'
  created_at: string
  updated_at: string
  merged_at: string | null
  merged_by: GitLabUserSimple | null
  closed_by: GitLabUserSimple | null
  target_branch: string
  source_branch: string
  author: GitLabUserSimple
  assignees: GitLabUserSimple[]
  assignee: GitLabUserSimple | null
  reviewers: GitLabUserSimple[]
  labels: string[]
  work_in_progress: boolean
  milestone: GitLabMilestone | null
  merge_when_pipeline_succeeds: boolean
  merge_status: string
  detailed_merge_status: string
  sha: string
  merge_commit_sha: string | null
  squash_commit_sha: string | null
  user_notes_count: number
  discussion_locked: boolean
  should_remove_source_branch: boolean | null
  force_remove_source_branch: boolean
  allow_collaboration: boolean
  allow_maintainer_to_push: boolean
  web_url: string
  references: {
    short: string
    relative: string
    full: string
  }
  time_stats: {
    time_estimate: number
    total_time_spent: number
    human_time_estimate: string | null
    human_total_time_spent: string | null
  }
  has_conflicts: boolean
  blocking_discussions_resolved: boolean
  approvals_before_merge: number | null
  upvotes: number
  downvotes: number
  first_contribution: boolean
  changes_count: string
  latest_build_started_at: string | null
  latest_build_finished_at: string | null
  head_pipeline: GitLabPipeline | null
  diff_refs: {
    base_sha: string
    head_sha: string
    start_sha: string
  }
  merge_error: string | null
  first_deployed_to_production_at: string | null
  pipeline: GitLabPipeline | null
}

export interface GitLabMilestone {
  id: number
  iid: number
  project_id: number
  title: string
  description: string | null
  state: string
  created_at: string
  updated_at: string
  due_date: string | null
  start_date: string | null
  expired: boolean | null
}

// Note/Comment Types
export interface GitLabNote {
  id: number
  type: string | null
  body: string
  author: GitLabUserSimple
  created_at: string
  updated_at: string
  system: boolean
  noteable_id: number
  noteable_type: string
  confidential: boolean
  resolvable: boolean
  resolved: boolean
  discussion_id: string | null
  note: string | null
  award_emoji: GitLabAwardEmoji[]
}

export interface GitLabAwardEmoji {
  id: number
  name: string
  user: GitLabUserSimple
  created_at: string
  updated_at: string
  awardable_id: number
  awardable_type: string
}

// Snippet Types
export interface GitLabSnippet {
  id: number
  title: string
  file_name: string
  description: string | null
  visibility: 'public' | 'private' | 'internal'
  author: GitLabUserSimple
  project_id: number | null
  created_at: string
  updated_at: string
  expires_at: string | null
  web_url: string
  raw_url: string
  ssh_url_to_repo: string | null
  http_url_to_repo: string | null
  files: GitLabSnippetFile[]
}

export interface GitLabSnippetFile {
  path: string
  raw_url: string
}

// Discussion Types
export interface GitLabDiscussion {
  id: string
  individual_note: boolean
  notes: GitLabNote[]
}

// Pagination Types
export interface GitLabPaginationHeaders {
  'x-total': string
  'x-total-pages': string
  'x-per-page': string
  'x-page': string
  'x-next-page': string | null
  'x-prev-page': string | null
}

// Error Types
export interface GitLabError {
  message: string
  error?: string
  detailed_error?: string[]
}

// Search Result Types
export interface GitLabSearchResult<T> {
  data?: T[]
  headers?: GitLabPaginationHeaders
}
