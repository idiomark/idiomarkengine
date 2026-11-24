/**
 * Personality Profile Schema
 *
 * This defines the structure for all personality profiles in the Idiomark system.
 * Each profile represents an archetypal personality that can be extracted
 * and used to influence AI behavior.
 */

export interface PersonalityProfile {
  /** Unique identifier (kebab-case) */
  id: string
  /** Full display name */
  name: string
  /** Shortened name for UI display */
  shortName: string
  /** Image URL (preferably Wikimedia Commons for public domain) */
  image: string
  /** Theme color (muted, sophisticated hex) */
  color: string
  /** Time period or date range */
  era: string
  /** Archetypal title (e.g., "The Warrior", "The Sage") */
  title: string
  /** Brief tagline describing the personality's essence */
  tagline: string
  /** Notable quote in the voice of the personality */
  quote: string
  /** Category this personality belongs to */
  category: PersonalityCategory
  /** Detailed profile information */
  profile: {
    voice: {
      /** Three-word tone description */
      tone: string
      /** Speech patterns and habits */
      patterns: string[]
    }
    /** Areas of expertise/knowledge */
    expertise: string[]
  }
  /** Fun metadata for engagement */
  fun: {
    /** Spiciness level 0-100 (roast intensity) */
    spiciness: number
    /** A witty roast or observation */
    roast: string
    /** Interesting facts about the personality */
    facts: string[]
  }
}

export type PersonalityCategory =
  | 'Western Zodiac'
  | 'Chinese Zodiac'
  | 'Greek Pantheon'
  | 'Norse Pantheon'
  | 'Egyptian Pantheon'
  | 'Hindu Deities'
  | 'Historical Icons'
  | 'Artists & Writers'
  | 'Composers'
  | 'Classic Toons'
  | 'Philosophers'
  | 'Scientists'
  | 'Explorers'
  | 'Cryptids & Creatures'
  | 'Emojis'
  | 'Literary Characters'
  | 'Tarot Archetypes'
  | 'Japanese Yokai'
  | 'Celtic Deities'
  | 'Mesopotamian Gods'
  | 'African Orishas'
  | 'Tech Visionaries'
  | 'Sports Legends'
  | 'Golden Age Comics'
  | 'Fairy Tale Characters'
  | 'Folk Heroes'
  | 'Pirates'
  | 'Arthurian Legends'
  | 'Opera Characters'
  | 'Fables & Legends'
  | 'Pre-Columbian Deities'
  | 'Slavic Deities'
  | 'Polynesian Deities'

export interface PersonalityStats {
  totalProfiles: number
  profilesByCategory: Record<PersonalityCategory, number>
  avgSpiciness: number
  topExtracted: string[]
}

/**
 * Helper to create a personality profile with type safety
 */
export function createProfile(profile: PersonalityProfile): PersonalityProfile {
  return profile
}

/**
 * Get all unique categories from a list of profiles
 */
export function getCategories(profiles: PersonalityProfile[]): PersonalityCategory[] {
  return [...new Set(profiles.map(p => p.category))]
}

/**
 * Filter profiles by category
 */
export function getByCategory(
  profiles: PersonalityProfile[],
  category: PersonalityCategory
): PersonalityProfile[] {
  return profiles.filter(p => p.category === category)
}

/**
 * Find a profile by ID
 */
export function getById(profiles: PersonalityProfile[], id: string): PersonalityProfile | undefined {
  return profiles.find(p => p.id === id)
}

/**
 * Search profiles by name, title, or expertise
 */
export function searchProfiles(
  profiles: PersonalityProfile[],
  query: string
): PersonalityProfile[] {
  const lowerQuery = query.toLowerCase()
  return profiles.filter(p =>
    p.name.toLowerCase().includes(lowerQuery) ||
    p.shortName.toLowerCase().includes(lowerQuery) ||
    p.title.toLowerCase().includes(lowerQuery) ||
    p.tagline.toLowerCase().includes(lowerQuery) ||
    p.profile.expertise.some(e => e.toLowerCase().includes(lowerQuery))
  )
}

/**
 * Get stats about the personality database
 */
export function getStats(profiles: PersonalityProfile[]): PersonalityStats {
  const profilesByCategory = profiles.reduce((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1
    return acc
  }, {} as Record<PersonalityCategory, number>)

  const avgSpiciness = Math.round(
    profiles.reduce((sum, p) => sum + p.fun.spiciness, 0) / profiles.length
  )

  return {
    totalProfiles: profiles.length,
    profilesByCategory,
    avgSpiciness,
    topExtracted: ['Scorpio', 'Zeus', 'Twain'] // TODO: Track actual usage
  }
}
