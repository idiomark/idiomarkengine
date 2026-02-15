export interface ResearchPaper {
  id: string
  title: string
  authors: string[]
  abstract: string
  published: string
  category: 'technical' | 'product' | 'research'
  tags: string[]
  url: string
  pages?: number
  content?: string
  docFile?: string
}

export const researchPapers: ResearchPaper[] = [
  {
    id: 'prd-1.0',
    title: 'PCP Protocol: Product Requirements Document',
    authors: ['PCP Protocol Team'],
    abstract: 'PCP (Personality Characterization Protocol) is an open protocol for extracting, structuring, and standardizing human personality and communication style for AI applications. It positions itself as the "missing standard" for the post-inference personality layer.',
    published: 'February 2026',
    category: 'product',
    tags: ['Protocol', 'Product Requirements', 'Strategy', 'Go-to-Market'],
    url: '/docs/prd',
    pages: 42,
    docFile: 'prd'
  },
  {
    id: 'adapter-framework-1.0',
    title: 'PCP Adapter Framework: Scalable Plugin Architecture',
    authors: ['PCP Protocol Team'],
    abstract: 'A comprehensive system for creating and managing platform adapters that extract personality data from any source. The framework scales to support 500+ services while maintaining simplicity for developers.',
    published: 'February 2026',
    category: 'technical',
    tags: ['Adapters', 'Architecture', 'Framework', 'Plugin System'],
    url: '/docs/adapter-framework',
    pages: 85,
    docFile: 'adapter-framework'
  },
  {
    id: 'specification-1.0',
    title: 'PCP File Format Specification v1.0',
    authors: ['PCP Protocol Team'],
    abstract: 'The complete specification for PCP file format, defining the schema for personality representation including voice characteristics, communication patterns, domain expertise, values, and knowledge bases.',
    published: 'February 2026',
    category: 'technical',
    tags: ['Specification', 'Schema', 'JSON Format', 'Personality Model'],
    url: '/docs/spec',
    pages: 28,
    docFile: 'spec'
  },
  {
    id: 'quickstart-1.0',
    title: 'PCP Protocol Quick Start Guide',
    authors: ['PCP Protocol Team'],
    abstract: 'A comprehensive guide for getting started with PCP Protocol, covering installation, basic usage, personality extraction, validation, and integration with AI models.',
    published: 'February 2026',
    category: 'technical',
    tags: ['Documentation', 'Tutorial', 'Getting Started', 'CLI'],
    url: '/docs/quickstart',
    pages: 35,
    docFile: 'quickstart'
  },
  {
    id: 'security-1.0',
    title: 'PCP Protocol Security Documentation',
    authors: ['PCP Protocol Team'],
    abstract: 'Security guidelines and best practices for PCP Protocol implementation, covering data privacy, OAuth security, API key management, encryption, and compliance.',
    published: 'February 2026',
    category: 'technical',
    tags: ['Security', 'Privacy', 'GDPR', 'OAuth', 'Encryption'],
    url: '/docs/intro',
    pages: 18,
    docFile: 'intro'
  },
  {
    id: 'adapters-1.0',
    title: 'Platform Adapter Development Guide',
    authors: ['PCP Protocol Team'],
    abstract: 'Complete guide for developing PCP platform adapters, including adapter templates, configuration patterns, testing frameworks, and submission guidelines.',
    published: 'February 2026',
    category: 'technical',
    tags: ['Adapters', 'Development', 'Contributing', 'Templates'],
    url: '/docs/adapters',
    pages: 22,
    docFile: 'adapters'
  },
  {
    id: 'cli-1.0',
    title: 'PCP CLI Reference Documentation',
    authors: ['PCP Protocol Team'],
    abstract: 'Complete reference for PCP Command Line Interface, covering all commands for personality extraction, validation, serving, and adapter management.',
    published: 'February 2026',
    category: 'technical',
    tags: ['CLI', 'Commands', 'Terminal', 'Tooling'],
    url: '/docs/cli',
    pages: 40,
    docFile: 'cli'
  },
  {
    id: 'format-1.0',
    title: 'PCP File Format Documentation',
    authors: ['PCP Protocol Team'],
    abstract: 'Detailed documentation of PCP file format structure, data types, validation rules, and versioning strategy.',
    published: 'February 2026',
    category: 'technical',
    tags: ['File Format', 'Schema', 'JSON', 'Validation'],
    url: '/docs/format',
    pages: 25,
    docFile: 'format'
  }
]

export const categories = [
  { id: 'all', name: 'All Research', count: researchPapers.length },
  { id: 'product', name: 'Product & Strategy', count: 1 },
  { id: 'technical', name: 'Technical', count: 5 },
  { id: 'research', name: 'Research', count: 2 }
]
