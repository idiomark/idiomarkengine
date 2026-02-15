import { NextResponse } from 'next/server'
import { getArticles, getCategories } from '@/lib/news-data'

export const dynamic = 'force-dynamic'

/**
 * GET /api/news
 * Get all articles with optional filtering
 *
 * Query params:
 * - category: Filter by category (announcement, feature, update, community, research)
 * - search: Search in title, excerpt, tags
 * - featured: Return only featured articles
 * - tags: Filter by tag(s)
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category') || undefined
    const searchQuery = searchParams.get('search') || undefined
    const featured = searchParams.get('featured') === 'true'
    const tagsParam = searchParams.get('tags')
    const tags = tagsParam ? tagsParam.split(',') : undefined

    const filters = {
      category: category as any,
      search: searchQuery,
      featured: featured || undefined,
      tags
    }

    const articles = getArticles(filters)

    return NextResponse.json({
      articles,
      count: articles.length,
      filters: {
        category,
        search: searchQuery,
        featured,
        tags
      }
    })
  } catch (error) {
    console.error('Failed to fetch articles:', error)
    return NextResponse.json(
      { articles: [], error: 'Failed to fetch articles' },
      { status: 500 }
    )
  }
}
