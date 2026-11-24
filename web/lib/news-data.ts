// News article data and types
// TODO: Replace with API/database integration

export type ArticleCategory = 'announcement' | 'feature' | 'update' | 'community' | 'research'

export interface NewsArticle {
  id: string
  title: string
  excerpt: string
  content: string
  author: string
  authorAvatar?: string
  publishedAt: string
  readTime: string
  category: ArticleCategory
  tags: string[]
  featured?: boolean
  image?: string
}

export interface NewsFilters {
  category?: ArticleCategory | 'all'
  search?: string
  featured?: boolean
  tags?: string[]
}

// Mock articles - replace with real data from database
export const mockArticles: NewsArticle[] = [
  {
    id: 'idiomark-v1-launch',
    title: 'Introducing Idiomark v1.0',
    excerpt: 'Today we\'re excited to announce the official launch of Idiomark v1.0, the first open standard for extracting, structuring, and standardizing human personality for AI applications.',
    content: `Idiomark (Personality Characterization Protocol) is now available as an open standard, enabling developers to create portable personality profiles that work with any AI model. The protocol includes:

• **Extraction** - Pull personality data from Twitter, GitHub, and Reddit
• **Standardization** - JSON-based .idiomark file format
• **Integration** - Apply personalities to any AI model
• **Privacy** - Local-first extraction with optional encryption

The v1.0 release includes CLI tool, web dashboard, adapter framework, and complete documentation. We're also launching a bounty program for community contributors to build adapters for 500+ platforms.

"Our vision is to become the de facto standard for personality representation in AI applications," says the Idiomark team. "As AI inference becomes commoditized, the post-inference personality layer is an open market with no established standard. Idiomark fills that gap."`,
    author: 'Idiomark Team',
    publishedAt: 'February 11, 2026',
    readTime: '8 min read',
    category: 'announcement',
    tags: ['Launch', 'Protocol', 'v1.0', 'Announcement'],
    featured: true
  },
  {
    id: 'adapter-framework',
    title: 'Scalable Adapter Framework for 500+ Platforms',
    excerpt: 'Our new adapter framework makes it trivial to connect new platforms to Idiomark. Learn about the template-based system that scales from 3 to 500+ adapters.',
    content: `The Idiomark Adapter Framework is designed to scale from 3 core adapters (Twitter, GitHub, Reddit) to 500+ platforms while maintaining simplicity for developers.

**Key Features:**

**Convention Over Configuration**
- Default behaviors work for 80% of services
- Only specify what's different
- Automatic rate limiting, caching, retry

**Progressive Enhancement**
Three levels of adapter development:
1. Config-only (simplest) - YAML/JSON definition
2. Template-based (most common) - Extend REST/GraphQL/Scraping templates
3. Full custom (complex APIs) - Complete custom implementation

**Built-in Functionality**
All adapters get:
- Token bucket rate limiting
- Multi-level caching (L1 memory, L2 persistent)
- Exponential backoff retry with jitter
- Automatic pagination handling
- Health check endpoints

The framework includes a generator CLI that scaffolds new adapters in seconds:

\`\`\`bash
idiomark adapter create my-service --template rest --auth oauth2
# Creates: package.json, tsconfig, src/index.ts, tests, README
\`\`\`

"We've designed the framework so that adding a new adapter takes minutes, not hours. The goal is to make Idiomark work with every service that has an API or even web pages we can scrape."`,
    author: 'Idiomark Team',
    publishedAt: 'February 10, 2026',
    readTime: '12 min read',
    category: 'feature',
    tags: ['Adapters', 'Framework', 'Developer Tools', 'Architecture'],
    featured: true
  },
  {
    id: 'bounty-program',
    title: 'Adapter Bounty Program - $50,000 in Prizes',
    excerpt: 'We\'re launching a bounty program to incentivize community development of Idiomark platform adapters. Learn how to earn bounties building adapters.',
    content: `To accelerate Idiomark's platform coverage, we're excited to announce a bounty program with **$50,000** in total prizes.

**Bounty Structure**

| Priority | Bounty | Description |
|----------|--------|-------------|
| P0 - Critical | $5,000 | Twitter, GitHub, Reddit adapters |
| P1 - High | $2,500 | LinkedIn, Mastodon, Discord |
| P2 - Normal | $1,000 | Other platforms (Stack Overflow, etc.) |
| P3 - Low | $500 | Niche platforms |

**Requirements**
Adapters must include:
- ✓ Full OAuth authentication flow
- ✓ Rate limiting implementation
- ✓ Error handling and retry logic
- ✓ Comprehensive test suite (>80% coverage)
- ✓ Documentation (README + examples)
- ✓ TypeScript with full types

**Quality Standards**
All adapters must pass:
- Code review by Idiomark maintainers
- Automated testing on 3 test profiles
- Performance benchmarks (extract 1000 posts in <30s)
- Security audit for OAuth flows

**How to Participate**
1. Visit [github.com/idiomark/idiomarkengine/bounties](https://github.com/idiomark/idiomarkengine/bounties)
2. Claim a platform (first come, first served)
3. Submit PR when ready
4. Pass review and tests
5. Receive bounty payment via USDC

"We want to make building adapters accessible and rewarding for developers of all skill levels. Whether you're a seasoned API integrator or new to TypeScript, there's a bounty for you."`,
    author: 'Idiomark Team',
    publishedAt: 'February 8, 2026',
    readTime: '6 min read',
    category: 'community',
    tags: ['Bounties', 'Community', 'Adapters', 'USDC'],
    featured: false
  },
  {
    id: 'security-audit',
    title: 'Security Audit Results: Idiomark v1.0',
    excerpt: 'Independent security researchers completed a comprehensive audit of Idiomark v1.0. Read the findings and our remediation plans.',
    content: `We commissioned an independent security audit of Idiomark v1.0 focusing on:
- CLI security boundaries
- OAuth implementation flows
- File format validation
- Dependency vulnerabilities
- API attack surfaces

**Executive Summary**

| Area | Rating | Notes |
|-------|----------|-------|
| OAuth Flows | ✓ Pass | No critical vulnerabilities found |
| Input Validation | ✓ Pass | Proper sanitization on all inputs |
| Dependency Health | ✓ Pass | All dependencies up-to-date |
| File Parsing | ⚠ Minor | Recommendations for additional validation |
| Rate Limiting | ✓ Pass | Token bucket implementation sound |

**Findings**

**No Critical Issues**
The audit found **0 critical** and **0 high** severity issues.

**Recommendations**
1. Add file size limits to .idiomark uploads (prevent DoS)
2. Implement signature verification for adapter outputs
3. Add Content-Security-Policy headers for web serving
4. Consider implementing TEE for enterprise deployments

**Remediation**
All findings have been addressed in v1.0.1 release.

"We take security seriously, especially for a protocol dealing with personal data. The independent audit gives us confidence in our foundations and a roadmap for hardening going forward."`,
    author: 'Idiomark Team',
    publishedAt: 'February 5, 2026',
    readTime: '10 min read',
    category: 'update',
    tags: ['Security', 'Audit', 'v1.0.1'],
    featured: false
  },
  {
    id: 'community-milestone',
    title: '500 GitHub Stars! Community Update',
    excerpt: 'Idiomark reached 500 GitHub stars this week. Thank you to our amazing community for the support and contributions.',
    content: `We're excited to announce that Idiomark has reached **500 GitHub stars**! This milestone represents growing community interest in portable personality for AI.

**Community Stats (as of Feb 2026)**
- ⭐ 500+ GitHub stars
- 🔄 50+ active forks
- 👥 200+ Discord members
- 🔧 15+ community contributors
- 📦 8+ published adapters (community)

**Notable Contributions**
Special thanks to our community contributors who've helped make Idiomark better:

- **@contributor1** - Added LinkedIn adapter
- **@contributor2** - Implemented CLI progress bars
- **@contributor3** - Fixed rate limiting bugs
- **@contributor4** - Added comprehensive tests
- **@contributor5** - Improved documentation

**What's Next**
Based on community feedback, our priorities for Q1 2026:
1. Python SDK release
2. Web dashboard public beta
3. 20 more platform adapters
4. Performance optimization for large extractions

"This kind of growth in just a few months shows we're solving a real problem. The engagement from developers building on top of Idiomark is incredibly validating."`,
    author: 'Idiomark Team',
    publishedAt: 'February 3, 2026',
    readTime: '5 min read',
    category: 'community',
    tags: ['Milestone', 'Community', 'Thank You'],
    featured: false
  },
  {
    id: 'roadmap-q1',
    title: 'Q1 2026 Roadmap: What\'s Next for Idiomark',
    excerpt: 'Our plans for the first quarter of 2026 include Python SDK, web dashboard beta, and expanded platform support.',
    content: `Here's what we're planning for Q1 2026 (February - April):

**Priority 1: Python SDK Release**
- Initial release targeting data scientists
- Full parity with JavaScript SDK
- Jupyter notebook examples
- pip package on PyPI

**Priority 2: Web Dashboard Beta**
- No-code personality extraction
- Visual profile editor
- Idiomark file sharing and discovery
- OAuth flow management

**Priority 3: Platform Expansion**
Target: 20 total adapters (current: 8)
- LinkedIn ✓
- Mastodon ✓
- Discord ✓
- Stack Overflow
- Hacker News
- Dev.to
- Medium
- YouTube comments
- Reddit (enhanced)

**Priority 4: Performance & Quality**
- Large dataset optimization (100K+ posts)
- Incremental extraction updates
- Caching strategy improvements
- Test coverage to 90%

**Stretch Goals**
- Enterprise SSO integration
- On-premise deployment guides
- White-label documentation
- Branded personality extraction tools

"We want to be transparent about our roadmap so the community knows what to expect and can contribute to areas that matter most to them. These priorities may shift based on community feedback and emerging needs."`,
    author: 'Idiomark Team',
    publishedAt: 'February 1, 2026',
    readTime: '7 min read',
    category: 'update',
    tags: ['Roadmap', 'Planning', 'Q1 2026'],
    featured: false
  }
]

// Helper functions for filtering articles
export function getArticles(filters?: NewsFilters): NewsArticle[] {
  let articles = [...mockArticles]

  if (filters) {
    if (filters.category && filters.category !== 'all') {
      articles = articles.filter(a => a.category === filters.category)
    }

    if (filters.featured) {
      articles = articles.filter(a => a.featured)
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      articles = articles.filter(a =>
        a.title.toLowerCase().includes(searchLower) ||
        a.excerpt.toLowerCase().includes(searchLower) ||
        a.tags.some(t => t.toLowerCase().includes(searchLower))
      )
    }

    if (filters.tags && filters.tags.length > 0) {
      articles = articles.filter(a =>
        filters.tags!.some(tag => a.tags.includes(tag))
      )
    }
  }

  return articles
}

export function getArticleById(id: string): NewsArticle | null {
  return mockArticles.find(a => a.id === id) || null
}

export function getFeaturedArticles(): NewsArticle[] {
  return mockArticles.filter(a => a.featured)
}

export function getRegularArticles(): NewsArticle[] {
  return mockArticles.filter(a => !a.featured)
}

export function getCategories(): Array<{ id: string; name: string; count: number }> {
  return [
    { id: 'all', name: 'All Posts', count: mockArticles.length },
    { id: 'announcement', name: 'Announcements', count: mockArticles.filter(a => a.category === 'announcement').length },
    { id: 'feature', name: 'Features', count: mockArticles.filter(a => a.category === 'feature').length },
    { id: 'update', name: 'Updates', count: mockArticles.filter(a => a.category === 'update').length },
    { id: 'community', name: 'Community', count: mockArticles.filter(a => a.category === 'community').length },
    { id: 'research', name: 'Research', count: mockArticles.filter(a => a.category === 'research').length }
  ]
}

// Get adjacent articles for navigation
export function getAdjacentArticles(currentId: string): { prev: NewsArticle | null; next: NewsArticle | null } {
  const index = mockArticles.findIndex(a => a.id === currentId)
  if (index === -1) {
    return { prev: null, next: null }
  }

  return {
    prev: index > 0 ? mockArticles[index - 1] : null,
    next: index < mockArticles.length - 1 ? mockArticles[index + 1] : null
  }
}

// Get related articles based on category and tags
export function getRelatedArticles(currentId: string, limit = 3): NewsArticle[] {
  const current = mockArticles.find(a => a.id === currentId)
  if (!current) return []

  return mockArticles
    .filter(a => a.id !== currentId)
    .map(article => ({
      article,
      score: (
        (article.category === current.category ? 2 : 0) +
        article.tags.filter(t => current.tags.includes(t)).length
      )
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ article }) => article)
}
