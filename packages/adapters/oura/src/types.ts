/**
 * Oura API Response Types
 *
 * Types for Oura API v3 responses
 * https://cloud.ouraring.com/docs/authentication
 */

// User Profile Types
export interface OuraPersonalInfo {
  email: string
  first_name: string
  onboarding_start_date: string
  user_id: string
  gender: 'male' | 'female' | 'other' | null
  age: number | null
  weight: number | null
  height: number | null
  email_marketing_consent: boolean
  data_analytics_consent: boolean
  third_party_data_sharing_consent: boolean
}

// Sleep Data Types
export interface OuraSleep {
  timestamp: string
  score: number
  total_sleep_duration: number
  total_awake_duration: number
  total_rem_sleep_duration: number
  total_deep_sleep_duration: number
  total_light_sleep_duration: number
  sleep_efficiency: number
  sleep_latency: number
  sleep_algorithm: {
    type: 'restful' | 'restful_beta'
    version: string
  }
  onset_latency: number
  onset_start_time: string
  onset_end_time: string
  bedtime_start: string
  bedtime_end: string
  type: 'long_sleep' | 'nap' | 'restful_nap'
  average_hr: number | null
  lowest_hr: number | null
  average_hrv: number | null
  hrv_standard_deviation: number | null
  breath_average: number | null
  rem_sleep_duration: number
  deep_sleep_duration: number
  light_sleep_duration: number
  awake_duration: number
  time_in_bed: number
  sleep_phase_5_min: string
  restless_periods: number
  movement_30_sec: string
}

// Daily Sleep Summary Types
export interface OuraDailySleep {
  timestamp: string
  score: number
  timestamp_iso: string
  score_metrics: {
    total_sleep_duration: {
      score: number
      threshold_optimal: number
      unit: 'minutes'
      value: number
    }
    sleep_efficiency: {
      score: number
      threshold_optimal: number
      unit: 'percentage'
      value: number
    }
    rem_sleep_duration: {
      score: number
      threshold_optimal: number
      unit: 'minutes'
      value: number
    }
    deep_sleep_duration: {
      score: number
      threshold_optimal: number
      unit: 'minutes'
      value: number
    }
    sleep_latency: {
      score: number
      threshold_optimal: number
      unit: 'minutes'
      value: number
    }
    bedtime: {
      score: number
      threshold_optimal_start: string
      threshold_optimal_end: string
      unit: 'time'
      value: string
    }
  }
  contributors: {
    total_sleep_duration: number
    sleep_efficiency: number
    rem_sleep_duration: number
    deep_sleep_duration: number
    sleep_latency: number
    bedtime: number
  }
}

// Activity Types
export interface OuraDailyActivity {
  timestamp: string
  score: number
  timestamp_iso: string
  score_metrics: {
    step_count: {
      score: number
      threshold_optimal: number
      unit: 'steps'
      value: number
    }
    move_every_hour: {
      score: number
      threshold_optimal: number
      unit: 'hours'
      value: number
    }
    standing_hours: {
      score: number
      threshold_optimal: number
      unit: 'hours'
      value: number
    }
    total_calories: {
      score: number
      threshold_optimal: number
      unit: 'kcal'
      value: number
    }
    active_calories: {
      score: number
      threshold_optimal: number
      unit: 'kcal'
      value: number
    }
    target_calories: {
      score: number
      threshold_optimal: number
      unit: 'kcal'
      value: number
    }
    cardio_volume: {
      score: number
      threshold_optimal: number
      unit: 'minutes'
      value: number
    }
  }
  contributors: {
    step_count: number
    move_every_hour: number
    standing_hours: number
    total_calories: number
    active_calories: number
    target_calories: number
    cardio_volume: number
  }
}

// Heart Rate Types
export interface OuraHeartRate {
  timestamp: string
  heart_rate: number
  zone: 'out_of_range' | 'fat_burn' | 'cardio' | 'peak'
}

export interface OuraDailyHeartRate {
  timestamp: string
  resting_heart_rate: number
  lowest_heart_rate: number
  highest_heart_rate: number
  avg_heart_rate: number
  resting_hrv_daily_avg: number
  resting_hrv_daily_max: number
  resting_hrv_daily_min: number
  hrv_balance_avg: number
  hrv_balance_max: number
  hrv_balance_min: number
}

// Readiness Types
export interface OuraDailyReadiness {
  timestamp: string
  score: number
  timestamp_iso: string
  score_metrics: {
    sleep_score: {
      score: number
      unit: 'score'
      value: number
    }
    activity_balance: {
      score: number
      unit: 'score'
      value: number
    }
    recovery_index: {
      score: number
      unit: 'score'
      value: number
    }
    previous_night: {
      score: number
      unit: 'score'
      value: number
    }
  }
  contributors: {
    sleep_score: number
    activity_balance: number
    recovery_index: number
    previous_night: number
  }
}

// Sleep Session Types
export interface OuraSleepSession {
  id: string
  start_time: string
  start_time_iso: string
  end_time: string
  end_time_iso: string
  type: 'long_sleep' | 'nap' | 'restful_nap'
  time_zone_offset: number
  average_heart_rate: {
    value: number
    source: 'accelerometer'
  }
  lowest_heart_rate: {
    value: number
    source: 'accelerometer'
  }
  average_hrv: {
    value: number
    source: 'accelerometer'
  }
  hrv_standard_deviation: {
    value: number
    source: 'accelerometer'
  }
  breath_average: {
    value: number
    source: 'accelerometer'
  }
  rem_sleep_duration: number
  deep_sleep_duration: number
  light_sleep_duration: number
  awake_duration: number
  total_sleep_duration: number
  sleep_efficiency: number
  sleep_latency: number
  bedtime_start: string
  bedtime_end: string
  time_in_bed: number
  restless_periods: number
}

// Workouts Types
export interface OuraWorkout {
  cluster_id: string
  start_datetime: string
  end_datetime: string
  activity_type: string
  source: {
    name: string
    version: string
  }
  labels: string[]
  metrics: {
    distance?: {
      unit: 'km' | 'miles' | 'm'
      source: string
      value: number
    }
    energy?: {
      unit: 'kcal'
      source: string
      value: number
    }
    steps?: {
      unit: 'steps'
      source: string
      value: number
    }
    heart_rate?: {
      unit: 'bpm'
      source: string
      values: OuraHeartRateSample[]
    }
    speed?: {
      unit: 'km/h' | 'mph' | 'm/s'
      source: string
      values: OuraSpeedSample[]
    }
    power?: {
      unit: 'watts'
      source: string
      values: OuraPowerSample[]
    }
  }
}

export interface OuraHeartRateSample {
  timestamp: string
  value: number
}

export interface OuraSpeedSample {
  timestamp: string
  value: number
}

export interface OuraPowerSample {
  timestamp: string
  value: number
}

// Tags Types
export interface OuraTag {
  id: string
  text: string
  timestamp: string
  created_at: string
}

// Error Types
export interface OuraError {
  error: string
  message: string
  details?: any
}

// Session Token Response
export interface OuraSessionToken {
  access_token: string
  refresh_token: string
  expires_in: number
  token_type: string
}
