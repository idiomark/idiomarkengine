/**
 * Reddit API Types
 */

export interface RedditUser {
  id: string
  name: string
  created_utc: number
  link_karma: number
  comment_karma: number
  awardee_karma: number
  awarder_karma: number
  total_karma: number
  subreddit_karma: { [subreddit: string]: number }
  has_verified_email: boolean
  is_gold: boolean
  is_mod: boolean
  has_subscribed_to Premium: boolean
  snoovatar_size: string | null
  coins: number
  over_18: boolean
}

export interface RedditPost {
  id: string
  title: string
  author: string
  created_utc: number
  subreddit: string
  selftext: string
  selftext_html: string | null
  url: string
  permalink: string
  ups: number
  downs: number
  upvote_ratio: number
  score: number
  num_comments: number
  over_18: boolean
  spoiler: boolean
  locked: boolean
  distinguished: string | null
  stickied: boolean
  gilded: number
  post_hint: string | null
  link_flair_text: string | null
  link_flair_css_class: string | null
}

export interface RedditComment {
  id: string
  author: string
  body: string
  body_html: string
  created_utc: number
  subreddit: string
  parent_id: string
  link_id: string
  score: number
  ups: number
  downs: number
  controversiality: number
  depth: number
  is_submitter: boolean
  edited: number | boolean
  distinguished: string | null
  stickied: boolean
  replies: RedditComment[] | RedditCommentMore
  gilded: number
  collapsed: boolean
  collapsed_because_crowd_control: boolean | null
}

export interface RedditCommentMore {
  kind: 'more'
  children: string[]
  count: number
  parent_id: string
}

export interface RedditSubreddit {
  id: string
  display_name: string
  title: string
  description: string
  subscribers: number
  created_utc: number
  over18: boolean
  public_description: string
  subscribers: number
  user_is_subscriber: boolean
}

export interface RedditListing<T> {
  kind: string
  data: {
    modhash: string | null
    dist: number | null
    children: RedditThing<T>[]
    after: string | null
    before: string | null
  }
}

export type RedditThing<T> = RedditThingData<T>

export interface RedditThingData<T> {
  kind: string
  data: T
}

export interface RedditResponse<T> {
  json: {
    data: {
      things: {
        data: T
      }[]
    }
    errors: (string | unknown)[]
  }
  error: number
}

export interface RedditRateLimit {
  used: number
  remaining: number
  reset: number
}

export interface RedditError {
  error: number
  message: string
}
