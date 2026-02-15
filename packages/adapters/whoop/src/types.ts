/**
 * Whoop API Response Types
 *
 * Types for Whoop API responses
 * https://developer.whoop.com/docs/developing-guide
 */

// Profile Types
export interface WhoopProfile {
  userId: string
  email: string
  firstName: string
  lastName: string
  gender: 'Male' | 'Female' | 'Non-binary' | 'Prefer not to say'
  height_cm: number | null
  weight_kg: number | null
  max_hr: number | null
  athlete_id: string | null
  createdAt: string
  modifiedAt: string
}

// Cycle Types
export interface WhoopCycle {
  cycle_id: string
  user_id: string
  created_at: string
  updated_at: string
  start: string
  end: string
  timezone_offset: string
  score_state: string
  strain: {
    score: number
    high_strain_activity_id: string | null
  }
  recovery: {
    score: number
    sleep_performance: number | null
  }
  sleep: {
    score: number
  }
  summary: {
    recovery_score_delta: number | null
    day_strain_delta: number | null
    night_strain_delta: number | null
    naps_count: number | null
    naps_total_duration_in_minutes: number | null
  }
}

// Sleep Types
export interface WhoopSleep {
  sleep_id: string
  user_id: string
  created_at: string
  updated_at: string
  start: string
  end: string
  timezone_offset: string
  nap: boolean
  score_state: string
  sleep_score: {
    stage_summary: {
      total: number
      awake: number
      light: number
      rem: number
      slow_wave: number
    }
    respiration: {
      respiratory_rate: number
      breaths_recorded: boolean
    }
    sleep_architecture: {
      sleep_cycles: number
      regular_cycles: number
    }
    sleep_needed: {
      baseline_sleep_need: number
      from_sleep_debt: number
      from_recent_nap: number
      from_recent_strain: number
      total: number
    }
    sleep_performance: {
      sleep_performance_percentage: number
      sleep_baseline: number
      in_bed_duration: number
    }
  }
  recovery_score: {
    score: number
    resting_heart_rate: number
    hrv_rmssd: number
    spontaneous_energy_exp: number
    day_strain: number
    sleep_performance: number
  }
}

// Workout Types
export interface WhoopWorkout {
  workout_id: string
  user_id: string
  created_at: string
  updated_at: string
  start: string
  end: string
  timezone_offset: string
  score_state: string
  sport_id: {
    id: string
    name: string
    category: string
    type: string
  }
  strain_score: {
    zone_calculations: {
      weighted_kilojoules: number
      average_heart_rate: number
      max_heart_rate: number
      kilojoules: number
      energy_expended_from_strain: number
    }
    cardiovascular_strain_score: number
    cardiovascular_load: number
    percent_recorded: number
    strain_score: number
    perceived_difficulty_id: string | null
  }
}

// Body Types
export interface WhoopBody {
  measurement_id: string
  user_id: string
  created_at: string
  updated_at: string
  recorded_at: string
  timezone_offset: string
  source: string
  metrics: {
    weight: number | null
    lean_mass_percentage: number | null
    body_fat_percentage: number | null
    bmi: number | null
  }
}

// HRV Types
export interface WhoopHRV {
  hrv_sample_id: string
  user_id: string
  created_at: string
  updated_at: string
  recorded_at: string
  timezone_offset: string
  hrv_rmssd: number
  breathing_rate: number
}

// Heart Rate Types
export interface WhoopHeartRate {
  user_id: string
  data: Array<{
    timestamp: string
    heart_rate: number
    zone: 'out_of_range' | 'fat_burn' | 'cardio' | 'peak'
  }>
}

// Journal Types
export interface WhoopJournalEntry {
  journal_entry_id: string
  user_id: string
  created_at: string
  updated_at: string
  created_at_date: string
  tags: string[]
  behaviors: Array<{
    name: string
    behavior_id: string
    value: boolean
  }>
  metrics: {
    pre_sleep_start_time: string | null
    pre_sleep_nap: boolean | null
    pre_sleep_fatigue: number | null
    pre_sleep_pain: number | null
    pre_sleep_stress: number | null
    pre_sleep_caffeine: boolean | null
    pre_sleep_alcohol: boolean | null
    pre_sleep_nsaids: boolean | null
    pre_sleep_thc: boolean | null
    activity_start_time: string | null
    activity_strain: number | null
    activity_perceived_difficulty: number | null
    activity_fatigue: number | null
    activity_pain: number | null
    activity_hydration: number | null
    activity_fuel: number | null
  }
  notes: string | null
}

// Surveys Types
export interface WhoopSurvey {
  survey_id: string
  name: string
  description: string
  status: string
  created_at: string
  updated_at: string
  questions: Array<{
    question_id: string
    type: string
    text: string
    options?: Array<{
      value: string
      text: string
    }>
  }>
}

// Error Types
export interface WhoopError {
  error: string
  message: string
  statusCode: number
}
