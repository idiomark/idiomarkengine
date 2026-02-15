// News API Client
// In production, this would make real HTTP requests to /api/news endpoints
// For MVP, we use mock data from news-data.ts

import {
  NewsArticle,
  NewsFilters,
  getArticles,
  getArticleById,
  getFeaturedArticles,
  getRegularArticles,
  getCategories,
  getAdjacentArticles,
  getRelatedArticles
} from './news-data'

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

export class NewsAPI {
  /**
   * Get all articles with optional filtering
   */
  static async listArticles(filters?: NewsFilters): Promise<NewsArticle[]> {
    await delay(100) // Simulate network delay
    return getArticles(filters)
  }

  /**
   * Get a single article by ID
   */
  static async getArticle(id: string): Promise<NewsArticle | null> {
    await delay(50)
    return getArticleById(id)
  }

  /**
   * Get featured articles
   */
  static async getFeaturedArticles(): Promise<NewsArticle[]> {
    await delay(100)
    return getFeaturedArticles()
  }

  /**
   * Get regular (non-featured) articles
   */
  static async getRegularArticles(): Promise<NewsArticle[]> {
    await delay(100)
    return getRegularArticles()
  }

  /**
   * Get categories with counts
   */
  static async getCategories(): Promise<Array<{ id: string; name: string; count: number }>> {
    await delay(50)
    return getCategories()
  }

  /**
   * Get adjacent articles for navigation (prev/next)
   */
  static async getAdjacentArticles(currentId: string): Promise<{ prev: NewsArticle | null; next: NewsArticle | null }> {
    await delay(50)
    return getAdjacentArticles(currentId)
  }

  /**
   * Get related articles based on category and tags
   */
  static async getRelatedArticles(currentId: string, limit = 3): Promise<NewsArticle[]> {
    await delay(100)
    return getRelatedArticles(currentId, limit)
  }

  /**
   * Search articles
   */
  static async searchArticles(query: string): Promise<NewsArticle[]> {
    await delay(150)
    const searchLower = query.toLowerCase()
    return getArticles().filter(article =>
      article.title.toLowerCase().includes(searchLower) ||
      article.excerpt.toLowerCase().includes(searchLower) ||
      article.tags.some(tag => tag.toLowerCase().includes(searchLower))
    )
  }

  /**
   * Get articles by category
   */
  static async getArticlesByCategory(category: string): Promise<NewsArticle[]> {
    await delay(100)
    return getArticles({ category: category as any })
  }

  /**
   * Get articles by tag
   */
  static async getArticlesByTag(tag: string): Promise<NewsArticle[]> {
    await delay(100)
    return getArticles({ tags: [tag] })
  }
}

// Export a singleton instance
export default NewsAPI
