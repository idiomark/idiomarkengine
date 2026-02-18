/**
 * Personality Profiles Database
 *
 * A comprehensive collection of archetypal personalities from mythology,
 * history, science, arts, and culture for use in AI personality extraction.
 *
 * @module personalities
 */

// Schema and types
export {
  type PersonalityProfile,
  type PersonalityCategory,
  type PersonalityStats,
  createProfile,
  getCategories,
  getByCategory,
  getById,
  searchProfiles,
  getStats,
} from './schema'

// Category exports
export { westernZodiac } from './categories/western-zodiac'
export { chineseZodiac } from './categories/chinese-zodiac'
export { greekPantheon } from './categories/greek-pantheon'
export { norsePantheon } from './categories/norse-pantheon'
export { egyptianPantheon } from './categories/egyptian-pantheon'
export { hinduDeities } from './categories/hindu-deities'
export { historicalIcons } from './categories/historical-icons'
export { artistsWriters } from './categories/artists-writers'
export { composers } from './categories/composers'
export { classicToons } from './categories/classic-toons'
export { philosophers } from './categories/philosophers'
export { scientists } from './categories/scientists'
export { cryptidsCreatures } from './categories/cryptids-creatures'
export { emojis } from './categories/emojis'
export { literaryCharacters } from './categories/literary-characters'
export { tarotArchetypes } from './categories/tarot-archetypes'
export { japaneseYokai } from './categories/japanese-yokai'
export { celticDeities } from './categories/celtic-deities'
export { mesopotamianGods } from './categories/mesopotamian-gods'
export { africanOrishas } from './categories/african-orishas'
export { techVisionaries } from './categories/tech-visionaries'
export { sportsLegends } from './categories/sports-legends'
export { goldenAgeComics } from './categories/golden-age-comics'
export { fairyTaleCharacters } from './categories/fairy-tale-characters'
export { folkHeroes } from './categories/folk-heroes'
export { pirates } from './categories/pirates'
export { arthurianLegends } from './categories/arthurian-legends'
export { operaCharacters } from './categories/opera-characters'
export { fablesLegends } from './categories/fables-legends'
export { preColumbianDeities } from './categories/pre-columbian-deities'
export { slavicDeities } from './categories/slavic-deities'
export { polynesianDeities } from './categories/polynesian-deities'

// Import all categories for combined exports
import { westernZodiac } from './categories/western-zodiac'
import { chineseZodiac } from './categories/chinese-zodiac'
import { greekPantheon } from './categories/greek-pantheon'
import { norsePantheon } from './categories/norse-pantheon'
import { egyptianPantheon } from './categories/egyptian-pantheon'
import { hinduDeities } from './categories/hindu-deities'
import { historicalIcons } from './categories/historical-icons'
import { artistsWriters } from './categories/artists-writers'
import { composers } from './categories/composers'
import { classicToons } from './categories/classic-toons'
import { philosophers } from './categories/philosophers'
import { scientists } from './categories/scientists'
import { cryptidsCreatures } from './categories/cryptids-creatures'
import { emojis } from './categories/emojis'
import { literaryCharacters } from './categories/literary-characters'
import { tarotArchetypes } from './categories/tarot-archetypes'
import { japaneseYokai } from './categories/japanese-yokai'
import { celticDeities } from './categories/celtic-deities'
import { mesopotamianGods } from './categories/mesopotamian-gods'
import { africanOrishas } from './categories/african-orishas'
import { techVisionaries } from './categories/tech-visionaries'
import { sportsLegends } from './categories/sports-legends'
import { goldenAgeComics } from './categories/golden-age-comics'
import { fairyTaleCharacters } from './categories/fairy-tale-characters'
import { folkHeroes } from './categories/folk-heroes'
import { pirates } from './categories/pirates'
import { arthurianLegends } from './categories/arthurian-legends'
import { operaCharacters } from './categories/opera-characters'
import { fablesLegends } from './categories/fables-legends'
import { preColumbianDeities } from './categories/pre-columbian-deities'
import { slavicDeities } from './categories/slavic-deities'
import { polynesianDeities } from './categories/polynesian-deities'
import type { PersonalityProfile, PersonalityCategory } from './schema'

/**
 * All personality profiles combined into a single array
 */
export const allPersonalities: PersonalityProfile[] = [
  ...westernZodiac,
  ...chineseZodiac,
  ...greekPantheon,
  ...norsePantheon,
  ...egyptianPantheon,
  ...hinduDeities,
  ...historicalIcons,
  ...artistsWriters,
  ...composers,
  ...classicToons,
  ...philosophers,
  ...scientists,
  ...cryptidsCreatures,
  ...emojis,
  ...literaryCharacters,
  ...tarotArchetypes,
  ...japaneseYokai,
  ...celticDeities,
  ...mesopotamianGods,
  ...africanOrishas,
  ...techVisionaries,
  ...sportsLegends,
  ...goldenAgeComics,
  ...fairyTaleCharacters,
  ...folkHeroes,
  ...pirates,
  ...arthurianLegends,
  ...operaCharacters,
  ...fablesLegends,
  ...preColumbianDeities,
  ...slavicDeities,
  ...polynesianDeities,
]

/**
 * All available categories with their profile counts
 */
export const categoryStats: Record<PersonalityCategory, number> = {
  'Western Zodiac': westernZodiac.length,
  'Chinese Zodiac': chineseZodiac.length,
  'Greek Pantheon': greekPantheon.length,
  'Norse Pantheon': norsePantheon.length,
  'Egyptian Pantheon': egyptianPantheon.length,
  'Hindu Deities': hinduDeities.length,
  'Historical Icons': historicalIcons.length,
  'Artists & Writers': artistsWriters.length,
  'Composers': composers.length,
  'Classic Toons': classicToons.length,
  'Philosophers': philosophers.length,
  'Scientists': scientists.length,
  'Explorers': 0, // Reserved for future expansion
  'Cryptids & Creatures': cryptidsCreatures.length,
  'Emojis': emojis.length,
  'Literary Characters': literaryCharacters.length,
  'Tarot Archetypes': tarotArchetypes.length,
  'Japanese Yokai': japaneseYokai.length,
  'Celtic Deities': celticDeities.length,
  'Mesopotamian Gods': mesopotamianGods.length,
  'African Orishas': africanOrishas.length,
  'Tech Visionaries': techVisionaries.length,
  'Sports Legends': sportsLegends.length,
  'Golden Age Comics': goldenAgeComics.length,
  'Fairy Tale Characters': fairyTaleCharacters.length,
  'Folk Heroes': folkHeroes.length,
  'Pirates': pirates.length,
  'Arthurian Legends': arthurianLegends.length,
  'Opera Characters': operaCharacters.length,
  'Fables & Legends': fablesLegends.length,
  'Pre-Columbian Deities': preColumbianDeities.length,
  'Slavic Deities': slavicDeities.length,
  'Polynesian Deities': polynesianDeities.length,
}

/**
 * Get total number of profiles
 */
export function getTotalProfiles(): number {
  return allPersonalities.length
}

/**
 * Get all category names that have profiles
 */
export function getActiveCategories(): PersonalityCategory[] {
  return Object.entries(categoryStats)
    .filter(([, count]) => count > 0)
    .map(([category]) => category as PersonalityCategory)
}

/**
 * Get profiles by multiple categories
 */
export function getByCategories(categories: PersonalityCategory[]): PersonalityProfile[] {
  return allPersonalities.filter(p => categories.includes(p.category))
}

/**
 * Get random profiles
 */
export function getRandomProfiles(count: number): PersonalityProfile[] {
  const shuffled = [...allPersonalities].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}

/**
 * Get profiles by spiciness range
 */
export function getBySpiciness(min: number, max: number): PersonalityProfile[] {
  return allPersonalities.filter(p => p.fun.spiciness >= min && p.fun.spiciness <= max)
}

/**
 * Get the spiciest profiles
 */
export function getSpiciest(count: number = 10): PersonalityProfile[] {
  return [...allPersonalities]
    .sort((a, b) => b.fun.spiciness - a.fun.spiciness)
    .slice(0, count)
}

/**
 * Get profiles matching expertise
 */
export function getByExpertise(expertise: string): PersonalityProfile[] {
  const lowerExpertise = expertise.toLowerCase()
  return allPersonalities.filter(p =>
    p.profile.expertise.some(e => e.toLowerCase().includes(lowerExpertise))
  )
}

/**
 * Database summary for debugging/display
 */
export function getDatabaseSummary(): {
  totalProfiles: number
  categories: number
  avgSpiciness: number
  topCategories: Array<{ category: PersonalityCategory; count: number }>
} {
  const totalSpiciness = allPersonalities.reduce((sum, p) => sum + p.fun.spiciness, 0)
  const avgSpiciness = Math.round(totalSpiciness / allPersonalities.length)

  const sortedCategories = Object.entries(categoryStats)
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([category, count]) => ({
      category: category as PersonalityCategory,
      count,
    }))

  return {
    totalProfiles: allPersonalities.length,
    categories: getActiveCategories().length,
    avgSpiciness,
    topCategories: sortedCategories,
  }
}
