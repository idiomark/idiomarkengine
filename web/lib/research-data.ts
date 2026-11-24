export interface ResearchPaper {
  id: string
  title: string
  authors: string[]
  abstract: string
  published: string
  category: 'technical' | 'product' | 'research' | 'methodology' | 'standards'
  tags: string[]
  url: string
  pages?: number
  content?: string
  docFile?: string
  citations?: string[]
  status?: 'draft' | 'review' | 'final' | 'active' | 'irb-pending'
}

export const researchPapers: ResearchPaper[] = [
  // === Idiomark OVER TOR (Featured) ===
  {
    id: 'idiomark-over-tor',
    title: 'Idiomark over Tor: Composable Privacy for Identity Verification',
    authors: ['Idiomark Research Team'],
    abstract: 'We present Idiomark over Tor, a privacy-preserving identity verification system that combines four independent privacy layers into a unified protocol. By composing Tor hidden services, VOPRF-based anonymous credentials, Path ORAM for access pattern privacy, and a consent engine for content privacy, we achieve complete identity verification privacy with competitive performance (154ms latency, 50K QPS throughput). Our formal analysis shows a de-anonymization probability of approximately 2^(-342), making Idiomark over Tor the first system to provide composable privacy across all layers of identity verification.',
    published: 'February 2026',
    category: 'research',
    tags: ['Tor', 'VOPRF', 'ORAM', 'Identity Verification', 'Privacy', 'USENIX Security'],
    url: 'https://github.com/idiomark/idiomarkengine/tree/main/docs/research',
    pages: 26,
    status: 'final',
    citations: [
      'RFC 9497: Oblivious Pseudorandom Functions (OPRFs)',
      'Syverson et al. (2014). Tor: The Second-Generation Onion Router',
      'Stefanov & Shi (2013). Path ORAM: An Extremely Simple Oblivious RAM Protocol',
      'Davidson et al. (2018). Privacy Pass: Bypassing Internet Challenges Anonymously'
    ]
  },

  // === GOLD PAPERS ===
  {
    id: 'gold-paper-v1',
    title: 'Idiomark Gold Paper v1.0',
    authors: ['Idiomark Contributors'],
    abstract: 'The foundational gold paper defining the Personality Characterization Protocol - an open standard for portable digital personality representation. Covers the five-layer personality model, technical specification, and design philosophy.',
    published: 'February 2026',
    category: 'standards',
    tags: ['Gold Paper', 'Specification', 'Protocol', 'v1.0'],
    url: '/gold-paper',
    pages: 45,
    status: 'final'
  },
  {
    id: 'gold-paper-v2',
    title: 'Idiomark Gold Paper v2.0 (Aspirational)',
    authors: ['Idiomark Contributors'],
    abstract: 'The aspirational vision for Idiomark v2.0, including advanced features: real-time personality evolution, multi-modal capture, federated identity, and zero-knowledge proof integration.',
    published: 'February 2026',
    category: 'standards',
    tags: ['Gold Paper', 'Vision', 'v2.0', 'Future'],
    url: '/research/gold-paper-v2',
    pages: 60,
    status: 'draft'
  },
  {
    id: 'idiomark-fun-v0',
    title: 'Idiomark-Fun: Viral Personality Minting',
    authors: ['Idiomark Team'],
    abstract: 'Technical specification for Idiomark-Fun, the viral personality extraction tool for GitHub and Twitter. Defines the extraction methodology, personality dimensions, and gamification mechanics.',
    published: 'February 2026',
    category: 'product',
    tags: ['Idiomark-Fun', 'Viral', 'GitHub', 'Twitter', 'Minting'],
    url: '/research/idiomark-fun-v0',
    pages: 35,
    status: 'active'
  },

  // === RESEARCH METHODOLOGY ===
  {
    id: 'authenticity-research-plan',
    title: 'Computational Modeling of Human Authenticity: Research Plan',
    authors: ['Idiomark Research Team'],
    abstract: 'A comprehensive 6-phase research plan exploring how to computationally distinguish authentic human expression from performance, synthetic generation, or degraded communication.',
    published: 'February 2026',
    category: 'methodology',
    tags: ['Research', 'Authenticity', 'Methodology', 'Cognitive Science', 'Linguistics'],
    url: '/research/authenticity-research-plan',
    pages: 42,
    status: 'final',
    citations: [
      'Pennebaker, J.W. (2011). The Secret Life of Pronouns',
      'Newman, M.L. et al. (2020). Deception Detection in Digital Communication',
      'Costa, P.T. & McCrae, R.R. (1992). Big Five Inventory (α = 0.85)',
      'Frederick, S. (2005). Cognitive Reflection Test (α = 0.78)'
    ]
  },
  {
    id: 'irb-application',
    title: 'IRB Application: Authenticity Research Protocol',
    authors: ['Idiomark Research Team'],
    abstract: 'Complete IRB application for human subjects research on authenticity detection. Includes study design, participant criteria, risk assessment, privacy protections, informed consent documentation, and ethical considerations.',
    published: 'February 2026',
    category: 'methodology',
    tags: ['IRB', 'Ethics', 'Human Subjects', 'Consent', 'Privacy'],
    url: '/research/irb-application',
    pages: 85,
    status: 'irb-pending'
  },
  {
    id: 'irb-appendix-data-instruments',
    title: 'IRB Appendix B: Data Collection Instruments',
    authors: ['Idiomark Research Team'],
    abstract: 'Comprehensive documentation of data collection methodology including communication export forms, browser extension for metadata logging, mobile app data collection, and authenticity rating interfaces.',
    published: 'February 2026',
    category: 'methodology',
    tags: ['Methodology', 'Data Collection', 'Instruments', 'Validation'],
    url: '/research/irb-appendix-data-instruments',
    pages: 55,
    status: 'final'
  },
  {
    id: 'irb-appendix-cognitive',
    title: 'IRB Appendix E: Cognitive Assessment Battery',
    authors: ['Idiomark Research Team'],
    abstract: 'The cognitive assessment battery used in authenticity research. Measures problem-solving style, information preference, decision-making patterns, learning style, and uncertainty handling.',
    published: 'February 2026',
    category: 'methodology',
    tags: ['Cognitive Assessment', 'Validation', 'Testing', 'Methodology'],
    url: '/research/irb-appendix-cognitive',
    pages: 40,
    status: 'final'
  },

  // === COMPETITIVE ANALYSIS ===
  {
    id: 'competitive-landscape',
    title: 'Idiomark: Competitive Landscape Research',
    authors: ['Idiomark Strategy Team'],
    abstract: 'Comprehensive analysis of the digital identity and gaming platform landscape. Covers gaming platform identity systems (Steam, Xbox, PlayStation, Nintendo, Epic), identity verification infrastructure, cross-platform standards (eIDAS 2.0, W3C DID, OpenID), and strategic positioning.',
    published: 'February 2026',
    category: 'research',
    tags: ['Competitive Analysis', 'Market Research', 'Identity', 'Standards', 'Strategy'],
    url: '/research/competitive-platform-research',
    pages: 48,
    status: 'final',
    citations: [
      'W3C DID Working Group Charter (April 2024)',
      'W3C DID Resolution v1.0 (November 2024)',
      'eIDAS 2.0 EU Digital Identity Wallet Specification'
    ]
  },
  {
    id: 'mcp-competitive-analysis',
    title: 'Idiomark vs MCP: Market Positioning Analysis',
    authors: ['Idiomark Strategy Team'],
    abstract: 'Competitive analysis of personality MCP servers and related platforms including Clueo, Peripheral, Kamato.AI, Masot.bot, Inworld, and Convai. Includes threat matrix and first-mover advantage analysis.',
    published: 'February 2026',
    category: 'research',
    tags: ['Competitive Analysis', 'MCP', 'AI Personality', 'Positioning'],
    url: '/research/mcp-competitive-analysis',
    pages: 32,
    status: 'final'
  },
  {
    id: 'identity-ecosystem-design',
    title: 'Idiomark Identity Ecosystem Design',
    authors: ['Idiomark Team'],
    abstract: 'Design document for the universal identity layer, comparing 11 identity/social protocols (W3C DID, ActivityPub, AT Protocol, Solid, etc.) and defining Idiomark\'s position as "The TCP/IP of digital identity."',
    published: 'February 2026',
    category: 'research',
    tags: ['Identity', 'Architecture', 'Standards', 'W3C', 'Decentralized'],
    url: '/research/identity-ecosystem-design',
    pages: 38,
    status: 'final'
  },

  // === STANDARDS TRACK (PEPs) ===
  {
    id: 'pep-0000',
    title: 'PEP-0: Idiomark-Fun Specification',
    authors: ['Idiomark Contributors'],
    abstract: 'The Idiomark-Fun extension for viral personality minting. Defines the GitHub/Twitter extraction adapter, gamification mechanics, and sharing features.',
    published: 'February 2026',
    category: 'standards',
    tags: ['PEP', 'Extension', 'Idiomark-Fun', 'Standards Track'],
    url: '/research/pep-0000',
    pages: 25,
    status: 'final'
  },
  {
    id: 'pep-0001',
    title: 'PEP-1: IdiomarkD (Developer Personality Extension)',
    authors: ['Idiomark Contributors'],
    abstract: 'The IdiomarkD extension for developer behavioral analysis. Captures coding style, workflow patterns, tool preferences, and technical communication traits.',
    published: 'February 2026',
    category: 'standards',
    tags: ['PEP', 'Extension', 'IdiomarkD', 'Developer', 'Standards Track'],
    url: '/research/pep-0001',
    pages: 30,
    status: 'active'
  },
  {
    id: 'pep-0002',
    title: 'PEP-2: IdiomarkH (Healthcare Extension)',
    authors: ['Idiomark Contributors'],
    abstract: 'The IdiomarkH extension for healthcare applications. Covers patient communication style, health literacy assessment, and medical context adaptation.',
    published: 'February 2026',
    category: 'standards',
    tags: ['PEP', 'Extension', 'Healthcare', 'IdiomarkH', 'Standards Track'],
    url: '/research/pep-0002',
    pages: 28,
    status: 'draft'
  },
  {
    id: 'pep-0003',
    title: 'PEP-3: IdiomarkA (Analytics Extension)',
    authors: ['Idiomark Contributors'],
    abstract: 'The IdiomarkA extension for personality analytics. Defines temporal tracking, comparative metrics, drift detection, and longitudinal analysis.',
    published: 'February 2026',
    category: 'standards',
    tags: ['PEP', 'Extension', 'Analytics', 'IdiomarkA', 'Standards Track'],
    url: '/research/pep-0003',
    pages: 22,
    status: 'draft'
  },

  // === TECHNICAL SPECIFICATIONS ===
  {
    id: 'specification-1.0',
    title: 'Idiomark File Format Specification v1.0',
    authors: ['Idiomark Team'],
    abstract: 'The complete specification for Idiomark file format, defining the schema for personality representation including voice characteristics, communication patterns, domain expertise, values, and knowledge bases.',
    published: 'February 2026',
    category: 'technical',
    tags: ['Specification', 'Schema', 'JSON Format', 'Personality Model'],
    url: '/research/specification',
    pages: 28,
    status: 'final'
  },
  {
    id: 'binary-format-spec',
    title: 'Idiomark Binary Format Specification',
    authors: ['Idiomark Team'],
    abstract: 'Binary format specification for optimized Idiomark file storage and transfer. Covers file structure, section definitions, privacy model, compression, and encryption.',
    published: 'February 2026',
    category: 'technical',
    tags: ['Binary', 'Specification', 'Compression', 'Encryption'],
    url: '/research/binary-format-spec',
    pages: 35,
    status: 'final'
  },
  {
    id: 'adapter-framework-1.0',
    title: 'Idiomark Adapter Framework: Scalable Plugin Architecture',
    authors: ['Idiomark Team'],
    abstract: 'A comprehensive system for creating and managing platform adapters that extract personality data from any source.',
    published: 'February 2026',
    category: 'technical',
    tags: ['Adapters', 'Architecture', 'Framework', 'Plugin System'],
    url: '/research/adapter-framework',
    pages: 85,
    status: 'final'
  },
  {
    id: 'api-reference',
    title: 'Idiomark API Reference Documentation',
    authors: ['Idiomark Team'],
    abstract: 'Complete API reference for Idiomark including Storage API, Sync API, WebSocket endpoints, OAuth flows, and authentication methods.',
    published: 'February 2026',
    category: 'technical',
    tags: ['API', 'Reference', 'REST', 'WebSocket', 'OAuth'],
    url: '/research/api-reference',
    pages: 65,
    status: 'final'
  },

  // === PRODUCT ===
  {
    id: 'prd-1.0',
    title: 'Idiomark: Product Requirements Document',
    authors: ['Idiomark Team'],
    abstract: 'Idiomark (Personality Characterization Protocol) is an open protocol for extracting, structuring, and standardizing human personality and communication style for AI applications.',
    published: 'February 2026',
    category: 'product',
    tags: ['Protocol', 'Product Requirements', 'Strategy', 'Go-to-Market'],
    url: '/research/prd',
    pages: 42,
    status: 'final'
  }
]

export const categories = [
  { id: 'all', name: 'All Research', count: researchPapers.length },
  { id: 'standards', name: 'Gold Papers & Standards', count: researchPapers.filter(p => p.category === 'standards').length },
  { id: 'methodology', name: 'Methodology & IRB', count: researchPapers.filter(p => p.category === 'methodology').length },
  { id: 'research', name: 'Competitive Analysis', count: researchPapers.filter(p => p.category === 'research').length },
  { id: 'technical', name: 'Technical', count: researchPapers.filter(p => p.category === 'technical').length },
  { id: 'product', name: 'Product & Strategy', count: researchPapers.filter(p => p.category === 'product').length }
]

// Academic citations used across Idiomark research
export const academicCitations = [
  {
    id: 'pennebaker-2011',
    citation: 'Pennebaker, J.W. (2011). The Secret Life of Pronouns: What Our Words Say About Us. Bloomsbury Press.',
    usage: 'Linguistic style matching and authenticity detection'
  },
  {
    id: 'newman-2020',
    citation: 'Newman, M.L., Pennebaker, J.W., Berry, D.S., & Richards, J.M. (2020). Lying Words: Predicting Deception from Linguistic Styles. Personality and Social Psychology Bulletin.',
    usage: 'Deception detection in digital communication'
  },
  {
    id: 'costa-mccrae-1992',
    citation: 'Costa, P.T. & McCrae, R.R. (1992). Revised NEO Personality Inventory (NEO-PI-R) and NEO Five-Factor Inventory (NEO-FFI) manual. Psychological Assessment Resources.',
    usage: 'Big Five Inventory (α = 0.85)'
  },
  {
    id: 'frederick-2005',
    citation: 'Frederick, S. (2005). Cognitive Reflection and Decision Making. Journal of Economic Perspectives, 19(4), 25-42.',
    usage: 'Cognitive Reflection Test (α = 0.78)'
  },
  {
    id: 'cacioppo-petty-1982',
    citation: 'Cacioppo, J.T. & Petty, R.E. (1982). The Need for Cognition. Journal of Personality and Social Psychology, 42(1), 116-131.',
    usage: 'Need for Cognition Scale (α = 0.90)'
  }
]

// Standards body references
export const standardsReferences = [
  {
    id: 'w3c-did',
    name: 'W3C Decentralized Identifiers',
    url: 'https://www.w3.org/TR/did-core/',
    relevance: 'DID as user identity URI'
  },
  {
    id: 'w3c-vc',
    name: 'W3C Verifiable Credentials Data Model v2.0',
    url: 'https://www.w3.org/TR/vc-data-model-2.0/',
    relevance: 'Standard identity claim format'
  },
  {
    id: 'eidas-2',
    name: 'eIDAS 2.0 EU Digital Identity Wallet',
    url: 'https://digital-identity.ec.europa.eu/',
    relevance: 'EU compliance for identity verification'
  },
  {
    id: 'openid-vc',
    name: 'OpenID for Verifiable Credentials',
    url: 'https://openid.net/sg/openid4vc/',
    relevance: 'Interoperable digital identity credentials'
  },
  {
    id: 'activitypub',
    name: 'W3C ActivityPub',
    url: 'https://www.w3.org/TR/activitypub/',
    relevance: 'Fediverse and decentralized social graph'
  }
]
