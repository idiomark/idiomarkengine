'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { Calendar, Clock, User, ArrowRight, TrendingUp, Tag } from 'lucide-react'
import { NewsArticle, getArticles, getCategories } from '@/lib/news-data'

export default function BlogPage() {
  const router = useRouter()
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')

  const categories = getCategories()
  const featuredPosts = getArticles({ featured: true })
  const regularPosts = getArticles()

  const filteredPosts = regularPosts.filter(post => {
    const matchesCategory = selectedCategory === 'all' || post.category === selectedCategory
    const matchesSearch = !searchQuery ||
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesCategory && matchesSearch
  })

  function navigateToArticle(id: string) {
    router.push(`/news/${id}`)
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Ambient archival glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl"></div>
      </div>

      <Navigation />

      <main className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-32 pb-24">
        {/* Header with Logo */}
        <div className="mb-8 animate-entry">
          {/* PCP Logo */}
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="relative">
              <div className="w-16 h-16 bg-primary/10 archive-border-thick flex items-center justify-center">
                <span className="font-display font-bold text-2xl text-primary">P</span>
              </div>
              {/* Corner accents */}
              <div className="absolute -top-0.5 -left-0.5 w-2 h-2 border-t border-l border-primary"></div>
              <div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 border-b border-r border-primary"></div>
            </div>
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-light text-center mb-2">
            Latest from <span className="text-primary italic">PCP Protocol</span>
          </h1>
        </div>

        {/* Featured Post */}
        {selectedCategory === 'all' && featuredPosts.length > 0 && (
          <div className="mb-12 animate-entry animate-entry-2">
            <div className="grid md:grid-cols-2 gap-6">
              {featuredPosts.slice(0, 1).map(post => (
                <article
                  key={post.id}
                  onClick={() => navigateToArticle(post.id)}
                  className="specimen-card archive-border-thick bg-primary/10 p-8 aged-paper hover-lift cursor-pointer md:col-span-2 md:p-10"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <span className="text-2xl">⭐</span>
                    <Badge className="bg-accent/50 text-primary border-primary/30 archive-border font-mono-display text-xs">
                      {post.category}
                    </Badge>
                    <span className="font-mono-display text-xs text-primary/70 flex items-center gap-2">
                      <Calendar className="w-3 h-3" />
                      {post.publishedAt}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl md:text-3xl font-light mb-4">
                    {post.title}
                  </h3>
                  <p className="font-display text-base text-muted-foreground mb-6 line-clamp-2 max-w-2xl">
                    {post.excerpt}
                  </p>
                  <Button className="bg-primary text-background hover:bg-accent archive-border-thick font-mono-display text-sm px-6 py-3 emboss-raised hover-lift">
                    Read Full Article
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Trending Tags */}
        <div className="archive-border-thick bg-card/50 p-6 mb-8 aged-paper animate-entry animate-entry-3">
          <div className="flex items-center gap-3 mb-4">
            <TrendingUp className="w-5 h-5 text-primary" />
            <span className="font-mono-display text-sm uppercase text-primary tracking-wider">Trending Topics</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {['PCP Protocol', 'Adapters', 'Security', 'Bounties', 'Roadmap', 'Community'].map(tag => (
              <button
                key={tag}
                type="button"
                onClick={() => setSearchQuery(tag)}
                className="px-3 py-1.5 archive-border font-mono-display text-xs bg-card/50 hover:bg-primary/10 hover:text-primary hover-lift transition-all"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-12 animate-entry animate-entry-4">
          {categories.map(cat => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 archive-border font-mono-display text-sm transition-all emboss ${
                selectedCategory === cat.id
                  ? 'bg-primary text-background emboss-raised'
                  : 'bg-card/50 hover:bg-primary/10 hover:text-primary hover-lift'
              }`}
            >
              {cat.name} ({cat.count})
            </button>
          ))}
        </div>

        {/* Featured Posts Grid */}
        {selectedCategory === 'all' && featuredPosts.length > 1 && (
          <div className="mb-16 animate-entry animate-entry-4">
            <div className="flex items-center gap-3 mb-8">
              <span className="text-2xl">⭐</span>
              <h2 className="font-display text-2xl font-light">Featured</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              {featuredPosts.slice(1).map(post => (
                <article
                  key={post.id}
                  onClick={() => navigateToArticle(post.id)}
                  className="specimen-card archive-border-thick bg-primary/10 p-8 md:p-10 aged-paper hover-lift cursor-pointer"
                >
                  {/* Category & Date */}
                  <div className="flex items-center justify-between gap-4 mb-6">
                    <Badge className="bg-accent/50 text-primary border-primary/30 archive-border font-mono-display text-xs">
                      {post.category}
                    </Badge>
                    <span className="font-mono-display text-xs text-primary/70 flex items-center gap-2">
                      <Calendar className="w-3 h-3" />
                      {post.publishedAt}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="font-display text-2xl md:text-3xl font-light mb-4">
                    {post.title}
                  </h3>

                  {/* Excerpt */}
                  <p className="font-display text-base text-muted-foreground mb-6 line-clamp-3">
                    {post.excerpt}
                  </p>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-2 mb-8">
                    {post.tags.map(tag => (
                      <span key={tag} className="px-3 py-1 archive-border font-mono-display text-xs text-primary bg-primary/10">
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Read More */}
                  <Button className="bg-primary text-background hover:bg-accent archive-border-thick font-mono-display text-sm px-6 py-3 emboss-raised hover-lift">
                    Read Full Article
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Regular Posts */}
        <div className="grid md:grid-cols-3 gap-6 animate-entry animate-entry-5">
          {filteredPosts.map(post => (
            <article
              key={post.id}
              onClick={() => navigateToArticle(post.id)}
              className="specimen-card archive-border bg-card/50 hover-lift flex flex-col cursor-pointer"
            >
              <div className="p-6 flex flex-col flex-1">
                {/* Category & Date */}
                <div className="flex items-center justify-between gap-2 mb-4">
                  <Badge className="bg-secondary/50 archive-border font-mono-display text-xs text-primary">
                    {post.category}
                  </Badge>
                  <div className="flex items-center gap-1.5 font-mono-display text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    {post.readTime}
                  </div>
                </div>

                {/* Title */}
                <h3 className="font-display text-lg font-light mb-3">
                  {post.title}
                </h3>

                {/* Excerpt */}
                <p className="font-display text-sm text-muted-foreground mb-4 line-clamp-3 flex-1">
                  {post.excerpt}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {post.tags.slice(0, 4).map(tag => (
                    <span key={tag} className="flex items-center gap-1 px-2 py-1 archive-border font-mono-display text-xs text-muted-foreground bg-card/30">
                      <Tag className="w-3 h-3 text-primary" />
                      {tag}
                    </span>
                  ))}
                  {post.tags.length > 4 && (
                    <span className="font-mono-display text-xs text-primary">
                      +{post.tags.length - 4} more
                    </span>
                  )}
                </div>

                {/* Author & Date */}
                <div className="flex items-center justify-between pt-4 border-t border-primary/20 mt-auto">
                  <div className="flex items-center gap-2 font-mono-display text-xs text-muted-foreground">
                    <User className="w-4 h-4 text-primary" />
                    {post.author}
                  </div>
                  <span className="font-mono-display text-xs text-muted-foreground">{post.publishedAt}</span>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Newsletter Signup */}
        <div className="archive-border-thick bg-primary/10 p-8 md:p-12 mt-16 aged-paper">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="font-display text-3xl font-light mb-3">Stay Updated</h2>
            <p className="font-display text-lg text-muted-foreground mb-8 max-w-lg mx-auto">
              Get the latest PCP Protocol news, announcements, and updates delivered to your inbox.
            </p>
            <div className="flex gap-3 max-w-md mx-auto">
              <input
                type="email"
                placeholder="your@email.com"
                className="flex-1 px-4 py-3 bg-background/50 archive-border font-mono-display text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-muted-foreground"
              />
              <Button className="bg-primary text-background hover:bg-accent archive-border-thick font-mono-display text-sm px-6 py-3 emboss-raised hover-lift">
                SUBSCRIBE
              </Button>
            </div>
          </div>
        </div>

        {/* Footer Links */}
        <div className="section-divider my-16"></div>

        <div className="mt-16 pt-8">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-display text-lg font-light mb-3">PCP Protocol News</h3>
              <p className="font-mono-display text-xs text-muted-foreground leading-relaxed">
                Official news and updates from the PCP Protocol team. Covering product launches, features, community highlights, and technical developments.
              </p>
            </div>
            <div>
              <h3 className="font-display text-lg font-light mb-3">RSS Feed</h3>
              <p className="font-mono-display text-xs text-muted-foreground leading-relaxed">
                Subscribe to our RSS feed for real-time updates in your favorite reader. Available in JSON and XML formats.
              </p>
            </div>
            <div>
              <h3 className="font-display text-lg font-light mb-3">Press & Media</h3>
              <p className="font-mono-display text-xs text-muted-foreground leading-relaxed">
                Media inquiries, press kit downloads, and official brand assets for journalists and content creators.
              </p>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-primary/20 text-center">
            <p className="font-mono-display text-xs text-muted-foreground">
              PCP Protocol • News & Updates • Last updated February 2026
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
