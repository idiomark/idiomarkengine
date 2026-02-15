/**
 * Fitbit API Response Types
 *
 * Types for Fitbit Web API responses
 * https://dev.fitbit.com/build/reference/web-api/
 */

// User Profile Types
export interface FitbitUser {
  encodedId: string
  avatar: string
  city: string
  country: string
  dateOfBirth: string
  displayName: string
  distanceUnit: string
  foodsLocale: string
  height: string
  heightUnit: string
  locale: string
  memberSince: string
  offsetFromUTCMillis: number
  startDayOfWeek: string
  strideLengthWalking: number
  timezone: string
  waterUnit: string
  weight: string
  weightUnit: string
}

// Activity Types
export interface FitbitActivitySummary {
  activeDuration: number
  activeScore: number
  activityCalories: number
  caloriesBMR: number
  caloriesOut: number
  distances: Array<{
    activity: string
    distance: number
  }>
  elevation: number
  fairlyActiveMinutes: number
  floors: number
  lightlyActiveMinutes: number
  marginalCalories: number
  minutesSedentary: number
  minutesVeryActive: number
  restingHeartRate: number
  sedentaryMinutes: number
  steps: number
  veryActiveMinutes: number
}

export interface FitbitActivityLog {
  activityId: number
  activityName: string
  activityTypeId: number
  averageHeartRate: number
  calories: number
  duration: number
  activeDuration: number
  distance: number
  distanceUnit: string
  hasActiveZoneMinutes: boolean
  hasGps: boolean
  heartRateZones: Array<{
    name: string
    minutes: number
    max: number
    min: number
  }>
  logId: number
  logType: string
  manualValuesSpecified: {
    calories: boolean
    distance: boolean
    steps: boolean
  }
  originalDuration: number
  startTime: string
  steps: number
}

// Sleep Types
export interface FitbitSleepSummary {
  efficiency: number
  isMainSleep: boolean
  latency: number
  logId: number
  minutesAsleep: number
  minutesAfterWakeup: number
  minutesAwake: number
  minutesToFallAsleep: number
  startTime: string
  timeInBed: number
  type: string
  levels: {
    summary: {
      deep: {
        count: number
        minutes: number
        thirtyDayAvgMinutes: number
      }
      wake: {
        count: number
        minutes: number
        thirtyDayAvgMinutes: number
      }
      light: {
        count: number
        minutes: number
        thirtyDayAvgMinutes: number
      }
      rem: {
        count: number
        minutes: number
        thirtyDayAvgMinutes: number
      }
    }
  }
}

export interface FitbitSleepLog {
  dateOfSleep: string
  duration: number
  efficiency: number
  isMainSleep: boolean
  levels: {
    data: Array<{
      datetime: string
      level: string
      seconds: number
    }>
    summary: {
      deep: { count: number; minutes: number; thirtyDayAvgMinutes: number }
      light: { count: number; minutes: number; thirtyDayAvgMinutes: number }
      rem: { count: number; minutes: number; thirtyDayAvgMinutes: number }
      wake: { count: number; minutes: number; thirtyDayAvgMinutes: number }
    }
  }
  logId: number
  minutesAfterWakeup: number
  minutesAsleep: number
  minutesAwake: number
  minutesToFallAsleep: number
  startTime: string
  timeInBed: number
}

// Heart Rate Types
export interface FitbitHeartRate {
  dateTime: string
  value: {
    customHeartRateZones: Array<{
      max: number
      min: number
      minutes: number
      name: string
    }>
    heartRateZones: Array<{
      max: number
      min: number
      minutes: number
      name: string
    }>
    restingHeartRate: number
  }
}

export interface FitbitHeartRateIntraday {
  dateTime: string
  value: number
}

// Steps Types
export interface FitbitSteps {
  dateTime: string
  value: string
}

// Weight Types
export interface FitbitWeight {
  bmi: number
  date: string
  fat: number
  logId: number
  time: string
  weight: number
  source: string
}

// Social Types
export interface FitbitFriend {
  user: {
    encodedId: string
    avatar: string
    displayName: string
  }
  averageDailySteps: number
  distance: number
  floors: number
  steps: number
  topBadges: Array<{
    image100px: string
    description: string
  }>
}

// Badges Types
export interface FitbitBadge {
  badgeGradientEndColor: string
  badgeGradientStartColor: string
  description: string
  earnedDate: string | null
  image100px: string
  image125px: string
  image300px: string
  image50px: string
  image75px: string
  marketingDescription: string
  marketingImage120px: string
  name: string
  shareImage640px: string
  shareText: string
  timesAchieved: number
  unit: string
  value: number
}

// Goals Types
export interface FitbitGoals {
  goals: {
    activeMinutes: number
    caloriesOut: number
    distance: number
    floors: number
    steps: number
  }
}

// Error Types
export interface FitbitError {
  success: boolean
  errors: Array<{
    fieldName: string
    errorType: string
    message: string
  }>
}
