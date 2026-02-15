/**
 * Strava API Response Types
 *
 * Types for Strava API v3 responses
 * https://developers.strava.com/docs/reference/
 */

// Athlete Profile Types
export interface StravaAthlete {
  id: number
  username: string | null
  resource_state: number
  firstname: string
  lastname: string
  city: string | null
  state: string | null
  country: string | null
  sex: string | null
  premium: boolean
  created_at: string
  updated_at: string
  badge_type_id: number
  profile_medium: string | null
  profile: string | null
  friend: string | null
  follower: string | null
  email: string | null
  clubs: StravaClub[]
  ftp: number | null
  weight: number | null
  bikes: StravaGear[]
  shoes: StravaGear[]
}

export interface StravaClub {
  id: number
  resource_state: number
  name: string
  profile_medium: string | null
  profile: string | null
  city: string | null
  state: string | null
  country: string | null
  private: boolean
  member_count: number
  featured: boolean
  verified: boolean
  url: string | null
}

export interface StravaGear {
  id: string
  primary: boolean
  resource_state: number
  name: string
  distance: number
}

// Activity Types
export interface StravaActivity {
  id: number
  name: string
  distance: number
  moving_time: number
  elapsed_time: number
  total_elevation_gain: number
  type: string
  sport_type: string
  workout_type: number | null
  id_str: string
  external_id: string | null
  upload_id_str: string | null
  start_date: string
  start_date_local: string
  timezone: string
  utc_offset: number
  achievement_count: number
  kudos_count: number
  comment_count: number
  athlete_count: number
  photo_count: number
  trainer: boolean
  commute: boolean
  manual: boolean
  private: boolean
  flagged: boolean
  gear_id: string | null
  from_accepted_tag: boolean
  average_speed: number
  max_speed: number
  average_cadence: number | null
  average_watts: number | null
  weighted_average_watts: number | null
  max_watts: number
  has_heartrate: boolean
  average_heartrate: number | null
  max_heartrate: number | null
  max_heartrate_source: string | null
  heartrate_opt_out: boolean
  display_hide_heartrate_option: boolean
  elev_high: number | null
  elev_low: number | null
  pr_count: number
  total_photo_count: number
  has_kudoed: boolean
  suffer_score: number | null
  description: string | null
  calories: number | null
  segment_efforts: StravaSegmentEffort[]
  splits_metric: StravaSplit[]
  splits_standard: StravaSplit[]
  laps: StravaLap[]
  best_efforts: StravaSegmentEffort[]
}

export interface StravaSegmentEffort {
  id: number
  resource_state: number
  name: string
  activity: StravaActivityCompact
  athlete: StravaAthleteCompact
  elapsed_time: number
  moving_time: number
  start_date: string
  start_date_local: string
  distance: number
  average_speed: number
  max_speed: number
  average_heartrate: number | null
  max_heartrate: number | null
  average_cadence: number | null
  average_watts: number | null
  device_watts: boolean
  pr_rank: number | null
  achievements: string[]
  kom_rank: number | null
  pr_elapsed_time: number | null
  pr_activity_id: number | null
  pr_date: string | null
  hidden: boolean
}

export interface StravaActivityCompact {
  id: number
  name: string
}

export interface StravaAthleteCompact {
  id: number
  name: string
}

export interface StravaSplit {
  distance: number
  elapsed_time: number
  elevation_difference: number
  moving_time: number
  average_speed: number
  split: number
}

export interface StravaLap {
  id: number
  resource_state: number
  name: string
  activity: StravaActivityCompact
  athlete: StravaAthleteCompact
  elapsed_time: number
  moving_time: number
  start_date: string
  start_date_local: string
  distance: number
  average_speed: number
  max_speed: number
  average_heartrate: number | null
  max_heartrate: number | null
  average_cadence: number | null
  average_watts: number | null
  total_elevation_gain: number
  device_watts: boolean
  split: number
}

// Comment Types
export interface StravaComment {
  id: number
  activity_id: number
  resource_state: number
  text: string
  created_at: string
  athlete: StravaAthleteCompact
  mentions: StravaAthleteCompact[]
}

// Route Types
export interface StravaRoute {
  id: number
  name: string
  description: string | null
  athlete: StravaAthleteCompact
  created_at: string
  updated_at: string
  distance: number
  moving_time: number
  elapsed_time: number
  total_elevation_gain: number
  elevation_profile: string | null
  map: StravaMap
  type: number
  sub_type: number
  private: boolean
  starred: boolean
  segments: StravaSegmentEffort[]
}

export interface StravaMap {
  id: string
  polyline: string
  resource_state: number
  summary_polyline: string | null
}

// Stats Types
export interface StravaStats {
  biggest_ride_distance: number
  biggest_climb_elevation_gain: number
  recent_ride_totals: StravaActivityTotals
  recent_run_totals: StravaActivityTotals
  recent_swim_totals: StravaActivityTotals
  ytd_ride_totals: StravaActivityTotals
  ytd_run_totals: StravaActivityTotals
  ytd_swim_totals: StravaActivityTotals
  all_ride_totals: StravaActivityTotals
  all_run_totals: StravaActivityTotals
  all_swim_totals: StravaActivityTotals
}

export interface StravaActivityTotals {
  count: number
  distance: number
  moving_time: number
  elapsed_time: number
  elevation_gain: number
  achievement_count: number
}

// Rate Limit Types
export interface StravaRateLimit {
  message: string
  usage: number[]
}

// Error Types
export interface StravaError {
  message: string
  errors: Array<{
    resource: string
    field: string
    code: string
  }>
}
