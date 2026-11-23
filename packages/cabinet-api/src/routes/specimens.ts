/**
 * Specimens Routes
 *
 * Endpoints for browsing and retrieving personality specimens.
 */

import { Hono } from 'hono'
import { allPersonalities, getById, getByCategory, searchProfiles, getCategories } from '@/personalities'
import type { PersonalityProfile, PersonalityCategory } from '@/personalities/schema'
import type { Specimen, SpecimenSummary, PersonalityCategory as SDKCategory } from '@idiomark/cabinet-sdk/types'
import { createError } from '../middleware/error'

const app = new Hono()

/**
 * Convert category display name to kebab-case ID
 */
export function categoryToId(category: PersonalityCategory): SDKCategory {
  return category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') as SDKCategory
}

/**
 * Convert PersonalityProfile to Specimen format
 */
function toSpecimen(profile: PersonalityProfile): Specimen {
  return {
    id: profile.id,
    name: profile.name,
    shortName: profile.shortName,
    image: profile.image,
    color: profile.color,
    era: profile.era,
    title: profile.title,
    tagline: profile.tagline,
    quote: profile.quote,
    category: categoryToId(profile.category),
    profile: {
      voice: profile.profile.voice,
      expertise: profile.profile.expertise,
    },
    fun: profile.fun,
  }
}

/**
 * Convert PersonalityProfile to SpecimenSummary format
 */
export function toSpecimenSummary(profile: PersonalityProfile): SpecimenSummary {
  return {
    id: profile.id,
    name: profile.name,
    shortName: profile.shortName,
    title: profile.title,
    category: categoryToId(profile.category),
    color: profile.color,
    image: profile.image,
    tagline: profile.tagline,
  }
}

/**
 * GET /specimens - List all specimens
 */
app.get('/', (c) => {
  const category = c.req.query('category')
  const search = c.req.query('search')
  const page = parseInt(c.req.query('page') || '1')
  const limit = Math.min(parseInt(c.req.query('limit') || '20'), 100)
  const sort = c.req.query('sort') || 'name'

  // Filter profiles
  let filtered = [...allPersonalities]

  if (category) {
    // Find category from kebab-case ID
    const categories = getCategories(allPersonalities)
    const matchedCategory = categories.find(
      cat => categoryToId(cat) === category
    )
    if (matchedCategory) {
      filtered = getByCategory(filtered, matchedCategory)
    }
  }

  if (search) {
    filtered = searchProfiles(filtered, search)
  }

  // Sort
  if (sort === 'name') {
    filtered.sort((a, b) => a.name.localeCompare(b.name))
  } else if (sort === 'category') {
    filtered.sort((a, b) => a.category.localeCompare(b.category))
  } else if (sort === 'spiciness') {
    filtered.sort((a, b) => b.fun.spiciness - a.fun.spiciness)
  }

  // Paginate
  const total = filtered.length
  const totalPages = Math.ceil(total / limit)
  const offset = (page - 1) * limit
  const paginated = filtered.slice(offset, offset + limit)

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

/**
 * GET /specimens/:id - Get specimen by ID
 */
app.get('/:id', (c) => {
  const id = c.req.param('id')
  const profile = getById(allPersonalities, id)

  if (!profile) {
    throw createError('SPECIMEN_NOT_FOUND', `Specimen not found: ${id}`, { id })
  }

  return c.json(toSpecimen(profile))
})

/**
 * POST /specimens/:id/match - Match extracted personality against specimen
 */
app.post('/:id/match', async (c) => {
  const specimenId = c.req.param('id')
  const body = await c.req.json<{ extractedId?: string }>()

  const profile = getById(allPersonalities, specimenId)
  if (!profile) {
    throw createError('SPECIMEN_NOT_FOUND', `Specimen not found: ${specimenId}`, { id: specimenId })
  }

  if (!body.extractedId) {
    throw createError('INVALID_REQUEST', 'extractedId is required')
  }

  // TODO: Implement actual matching algorithm using @idiomark/core
  // For now, return a placeholder response
  const similarity = Math.random() * 0.3 + 0.5 // Random 0.5-0.8

  return c.json({
    specimenId,
    extractedId: body.extractedId,
    similarity: Math.round(similarity * 100) / 100,
    voiceMatch: Math.round((similarity + (Math.random() * 0.2 - 0.1)) * 100) / 100,
    domainMatch: Math.round((similarity + (Math.random() * 0.2 - 0.1)) * 100) / 100,
    patternMatch: Math.round((similarity + (Math.random() * 0.2 - 0.1)) * 100) / 100,
  })
})

export { app as specimensRoutes }
