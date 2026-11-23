/**
 * Categories Routes
 *
 * Endpoints for browsing personality categories.
 */

import { Hono } from 'hono'
import { allPersonalities, getCategories, getByCategory } from '@/personalities'
import type { PersonalityCategory } from '@/personalities/schema'
import type { Category } from '@idiomark/cabinet-sdk/types'
import { createError } from '../middleware/error'
import { categoryToId, toSpecimenSummary } from './specimens'

const app = new Hono()

/**
 * Frame styles by category
 */
const frameStyles: Record<string, 'classical' | 'comic' | 'zodiac' | 'modern' | 'mystical'> = {
  'western-zodiac': 'zodiac',
  'chinese-zodiac': 'zodiac',
  'greek-pantheon': 'classical',
  'norse-pantheon': 'classical',
  'egyptian-pantheon': 'classical',
  'hindu-deities': 'mystical',
  'historical-icons': 'modern',
  'artists-writers': 'modern',
  'composers': 'classical',
  'classic-toons': 'comic',
  'philosophers': 'classical',
  'scientists': 'modern',
  'explorers': 'modern',
  'cryptids-creatures': 'mystical',
  'emojis': 'modern',
  'literary-characters': 'classical',
  'tarot-archetypes': 'mystical',
  'japanese-yokai': 'mystical',
  'celtic-deities': 'mystical',
  'mesopotamian-gods': 'classical',
  'african-orishas': 'mystical',
  'tech-visionaries': 'modern',
  'sports-legends': 'modern',
  'golden-age-comics': 'comic',
  'fairy-tale-characters': 'mystical',
  'folk-heroes': 'classical',
  'pirates': 'modern',
  'arthurian-legends': 'classical',
  'opera-characters': 'classical',
  'fables-legends': 'classical',
  'pre-columbian-deities': 'mystical',
  'slavic-deities': 'mystical',
  'polynesian-deities': 'mystical',
}

/**
 * Icons by category
 */
const categoryIcons: Record<string, string> = {
  'western-zodiac': 'stars',
  'chinese-zodiac': 'dragon',
  'greek-pantheon': 'temple',
  'norse-pantheon': 'axe',
  'egyptian-pantheon': 'pyramid',
  'hindu-deities': 'lotus',
  'historical-icons': 'crown',
  'artists-writers': 'palette',
  'composers': 'music',
  'classic-toons': 'tv',
  'philosophers': 'book',
  'scientists': 'beaker',
  'explorers': 'compass',
  'cryptids-creatures': 'footprint',
  'emojis': 'smile',
  'literary-characters': 'feather',
  'tarot-archetypes': 'cards',
  'japanese-yokai': 'mask',
  'celtic-deities': 'tree',
  'mesopotamian-gods': 'tower',
  'african-orishas': 'sun',
  'tech-visionaries': 'chip',
  'sports-legends': 'trophy',
  'golden-age-comics': 'pow',
  'fairy-tale-characters': 'castle',
  'folk-heroes': 'shield',
  'pirates': 'skull',
  'arthurian-legends': 'sword',
  'opera-characters': 'drama',
  'fables-legends': 'scroll',
  'pre-columbian-deities': 'feather',
  'slavic-deities': 'bear',
  'polynesian-deities': 'wave',
}

/**
 * Category descriptions
 */
const categoryDescriptions: Record<string, string> = {
  'western-zodiac': 'The twelve signs of the Western astrological tradition',
  'chinese-zodiac': 'The twelve animals of the Chinese zodiac cycle',
  'greek-pantheon': 'The Olympian gods and goddesses of Ancient Greece',
  'norse-pantheon': 'The Aesir and Vanir gods of Norse mythology',
  'egyptian-pantheon': 'The deities of Ancient Egypt',
  'hindu-deities': 'The major gods and goddesses of Hindu tradition',
  'historical-icons': 'Notable figures from world history',
  'artists-writers': 'Renowned painters, sculptors, and authors',
  'composers': 'Classical and contemporary music composers',
  'classic-toons': 'Beloved animated characters from classic cartoons',
  'philosophers': 'Thinkers who shaped human understanding',
  'scientists': 'Pioneers of scientific discovery',
  'explorers': 'Adventurers who mapped the unknown',
  'cryptids-creatures': 'Mythical beasts and legendary creatures',
  'emojis': 'Digital expressions as personalities',
  'literary-characters': 'Iconic characters from literature',
  'tarot-archetypes': 'The major arcana of tarot',
  'japanese-yokai': 'Spirits and supernatural beings from Japanese folklore',
  'celtic-deities': 'Gods and goddesses of Celtic tradition',
  'mesopotamian-gods': 'Deities of ancient Mesopotamia',
  'african-orishas': 'Yoruba deities and spiritual forces',
  'tech-visionaries': 'Pioneers of the digital age',
  'sports-legends': 'Athletic heroes and champions',
  'golden-age-comics': 'Classic superheroes from the golden age',
  'fairy-tale-characters': 'Characters from beloved fairy tales',
  'folk-heroes': 'Legendary heroes from folk traditions',
  'pirates': 'Notorious pirates of the high seas',
  'arthurian-legends': 'Knights and figures of Camelot',
  'opera-characters': 'Dramatic characters from opera',
  'fables-legends': 'Characters from timeless fables',
  'pre-columbian-deities': 'Gods of the Americas before Columbus',
  'slavic-deities': 'Deities from Slavic mythology',
  'polynesian-deities': 'Gods and goddesses of the Pacific islands',
}

/**
 * GET /categories - List all categories
 */
app.get('/', (c) => {
  const categories = getCategories(allPersonalities)

  const data: Category[] = categories.map(cat => {
    const id = categoryToId(cat)
    const count = getByCategory(allPersonalities, cat).length

    return {
      id,
      name: cat,
      displayName: cat,
      description: categoryDescriptions[id],
      specimenCount: count,
      icon: categoryIcons[id],
      frameStyle: frameStyles[id] || 'classical',
    }
  })

  // Sort by name
  data.sort((a, b) => a.name.localeCompare(b.name))

  return c.json({ data })
})

/**
 * GET /categories/:id/specimens - Get specimens by category
 */
app.get('/:id/specimens', (c) => {
  const categoryId = c.req.param('id')
  const page = parseInt(c.req.query('page') || '1')
  const limit = Math.min(parseInt(c.req.query('limit') || '20'), 100)

  // Find category from kebab-case ID
  const categories = getCategories(allPersonalities)
  const matchedCategory = categories.find(
    cat => categoryToId(cat) === categoryId
  )

  if (!matchedCategory) {
    throw createError('CATEGORY_NOT_FOUND', `Category not found: ${categoryId}`, { id: categoryId })
  }

  const profiles = getByCategory(allPersonalities, matchedCategory)
  const total = profiles.length
  const totalPages = Math.ceil(total / limit)
  const offset = (page - 1) * limit
  const paginated = profiles.slice(offset, offset + limit)

  return c.json({
    data: paginated.map(toSpecimenSummary),
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  })
})

export { app as categoriesRoutes }
