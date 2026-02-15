import { NextResponse } from 'next/server'
import { getArticleById, getAdjacentArticles, getRelatedArticles } from '@/lib/news-data'

export const dynamic = 'force-dynamic'

/**
 * GET /api/news/[id]
 * Get a single article by ID
 *
 * Returns the article with navigation data (prev/next) and related articles
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const article = getArticleById(id)

    if (!article) {
      return NextResponse.json(
        { error: 'Article not found' },
        { status: 404 }
      )
    }

    // Get navigation data
    const { prev, next } = getAdjacentArticles(id)

    // Get related articles
    const related = getRelatedArticles(id, 3)

    return NextResponse.json({
      article,
      navigation: {
        prev: prev ? { id: prev.id, title: prev.title } : null,
        next: next ? { id: next.id, title: next.title } : null
      },
      related: related.map(a => ({
        id: a.id,
        title: a.title,
        excerpt: a.excerpt,
        category: a.category,
        publishedAt: a.publishedAt
      }))
    })
  } catch (error) {
    console.error('Failed to fetch article:', error)
    return NextResponse.json(
      { error: 'Failed to fetch article' },
      { status: 500 }
    )
  }
}
