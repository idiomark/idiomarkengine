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
  // === WHITEPAPERS ===
  {
    id: 'whitepaper-v1',
    title: 'PCP Protocol White Paper v1.0',
    authors: ['PCP Protocol Contributors'],
    abstract: 'The foundational whitepaper defining the Personality Characterization Protocol - an open standard for portable digital personality representation. Covers the five-layer personality model, technical specification, and design philosophy.',
    published: 'February 2026',
    category: 'standards',
    tags: ['Whitepaper', 'Specification', 'Protocol', 'v1.0'],
    url: 'https://docs.pcp-protocol.org/whitepaper/v1',
    pages: 45,
    status: 'final'
  },
  {
    id: 'whitepaper-v2',
    title: 'PCP Protocol White Paper v2.0 (Aspirational)',
    authors: ['PCP Protocol Contributors'],
    abstract: 'The aspirational vision for PCP Protocol v2.0, including advanced features: real-time personality evolution, multi-modal capture, federated identity, and zero-knowledge proof integration.',
    published: 'February 2026',
    category: 'standards',
    tags: ['Whitepaper', 'Vision', 'v2.0', 'Future'],
    url: 'https://docs.pcp-protocol.org/whitepaper/v2',
    pages: 60,
    status: 'draft'
  },
  {
    id: 'pcp-fun-v0',
    title: 'PCP-Fun: Viral Personality Minting',
    authors: ['PCP Protocol Team'],
    abstract: 'Technical specification for PCP-Fun, the viral personality extraction tool for GitHub and Twitter. Defines the extraction methodology, personality dimensions, and gamification mechanics.',
    published: 'February 2026',
    category: 'product',
    tags: ['PCP-Fun', 'Viral', 'GitHub', 'Twitter', 'Minting'],
    url: 'https://docs.pcp-protocol.org/whitepaper/pcp-fun-v0',
    pages: 35,
    status: 'active'
  },

  // === RESEARCH METHODOLOGY ===
  {
    id: 'authenticity-research-plan',
    title: 'Computational Modeling of Human Authenticity: Research Plan',
    authors: ['PCP Research Team'],
    abstract: 'A comprehensive 6-phase research plan exploring how to computationally distinguish authentic human expression from performance, synthetic generation, or degraded communication. Covers linguistic markers, cognitive signatures, emotional congruence, and social dynamics.',
    published: 'February 2026',
    category: 'methodology',
    tags: ['Research', 'Authenticity', 'Methodology', 'Cognitive Science', 'Linguistics'],
    url: 'https://docs.pcp-protocol.org/research/authenticity-plan',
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
    authors: ['PCP Research Team'],
    abstract: 'Complete IRB application for human subjects research on authenticity detection. Includes study design, participant criteria, risk assessment, privacy protections, informed consent documentation, and ethical considerations. Protocol Number: PCP-AUTH-2026-001.',
    published: 'February 2026',
    category: 'methodology',
    tags: ['IRB', 'Ethics', 'Human Subjects', 'Consent', 'Privacy'],
    url: 'https://docs.pcp-protocol.org/research/irb-application',
    pages: 85,
    status: 'irb-pending'
  },
  {
    id: 'irb-appendix-data-instruments',
    title: 'IRB Appendix B: Data Collection Instruments',
    authors: ['PCP Research Team'],
    abstract: 'Comprehensive documentation of data collection methodology including communication export forms, browser extension for metadata logging, mobile app data collection, cognitive assessment platform, and authenticity rating interfaces.',
    published: 'February 2026',
    category: 'methodology',
    tags: ['Methodology', 'Data Collection', 'Instruments', 'Validation'],
    url: 'https://docs.pcp-protocol.org/research/irb-appendix-b',
    pages: 55,
    status: 'final'
  },
  {
    id: 'irb-appendix-cognitive',
    title: 'IRB Appendix E: Cognitive Assessment Battery',
    authors: ['PCP Research Team'],
    abstract: 'The cognitive assessment battery used in authenticity research. Measures problem-solving style, information preference, decision-making patterns, learning style, and uncertainty handling. WCAG 2.1 AA compliant.',
    published: 'February 2026',
    category: 'methodology',
    tags: ['Cognitive Assessment', 'Validation', 'Testing', 'Methodology'],
    url: 'https://docs.pcp-protocol.org/research/irb-appendix-e',
    pages: 40,
    status: 'final'
  },

  // === COMPETITIVE ANALYSIS ===
  {
    id: 'competitive-landscape',
    title: 'PCP Protocol: Competitive Landscape Research',
    authors: ['PCP Strategy Team'],
    abstract: 'Comprehensive analysis of the digital identity and gaming platform landscape. Covers gaming platform identity systems (Steam, Xbox, PlayStation, Nintendo, Epic), identity verification infrastructure, cross-platform standards (eIDAS 2.0, W3C DID, OpenID), and strategic positioning.',
    published: 'February 2026',
    category: 'research',
    tags: ['Competitive Analysis', 'Market Research', 'Identity', 'Standards', 'Strategy'],
    url: 'https://docs.pcp-protocol.org/research/competitive-landscape',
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
    title: 'PCP vs MCP: Market Positioning Analysis',
    authors: ['PCP Strategy Team'],
    abstract: 'Competitive analysis of personality MCP servers and related platforms including Clueo, Peripheral, Kamato.AI, Masot.bot, Inworld, and Convai. Includes threat matrix, "kill, join, avoid" strategy, and first-mover advantage analysis.',
    published: 'February 2026',
    category: 'research',
    tags: ['Competitive Analysis', 'MCP', 'AI Personality', 'Positioning'],
    url: 'https://docs.pcp-protocol.org/research/mcp-competitive',
    pages: 32,
    status: 'final'
  },
  {
    id: 'identity-ecosystem-design',
    title: 'PCP Identity Ecosystem Design',
    authors: ['PCP Protocol Team'],
    abstract: 'Design document for the universal identity layer, comparing 11 identity/social protocols (W3C DID, ActivityPub, AT Protocol, Solid, etc.) and defining PCP\'s position as "The TCP/IP of digital identity."',
    published: 'February 2026',
    category: 'research',
    tags: ['Identity', 'Architecture', 'Standards', 'W3C', 'Decentralized'],
    url: 'https://docs.pcp-protocol.org/research/identity-ecosystem',
    pages: 38,
    status: 'final'
  },

  // === STANDARDS TRACK (PEPs) ===
  {
    id: 'pep-0000',
    title: 'PEP-0: PCP-Fun Specification',
    authors: ['PCP Protocol Contributors'],
    abstract: 'The PCP-Fun extension for viral personality minting. Defines the GitHub/Twitter extraction adapter, gamification mechanics, and sharing features. Status: Final.',
    published: 'February 2026',
    category: 'standards',
    tags: ['PEP', 'Extension', 'PCP-Fun', 'Standards Track'],
    url: 'https://docs.pcp-protocol.org/whitepaper/peps/pep-0000',
    pages: 25,
    status: 'final'
  },
  {
    id: 'pep-0001',
    title: 'PEP-1: PCPD (Developer Personality Extension)',
    authors: ['PCP Protocol Contributors'],
    abstract: 'The PCPD extension for developer behavioral analysis. Captures coding style, workflow patterns, tool preferences, and technical communication traits. Status: Active.',
    published: 'February 2026',
    category: 'standards',
    tags: ['PEP', 'Extension', 'PCPD', 'Developer', 'Standards Track'],
    url: 'https://docs.pcp-protocol.org/whitepaper/peps/pep-0001',
    pages: 30,
    status: 'active'
  },
  {
    id: 'pep-0002',
    title: 'PEP-2: PCPH (Healthcare Extension)',
    authors: ['PCP Protocol Contributors'],
    abstract: 'The PCPH extension for healthcare applications. Covers patient communication style, health literacy assessment, and medical context adaptation. Status: Draft.',
    published: 'February 2026',
    category: 'standards',
    tags: ['PEP', 'Extension', 'Healthcare', 'PCPH', 'Standards Track'],
    url: 'https://docs.pcp-protocol.org/whitepaper/peps/pep-0002',
    pages: 28,
    status: 'draft'
  },
  {
    id: 'pep-0003',
    title: 'PEP-3: PCPA (Analytics Extension)',
    authors: ['PCP Protocol Contributors'],
    abstract: 'The PCPA extension for personality analytics. Defines temporal tracking, comparative metrics, drift detection, and longitudinal analysis. Status: Draft.',
    published: 'February 2026',
    category: 'standards',
    tags: ['PEP', 'Extension', 'Analytics', 'PCPA', 'Standards Track'],
    url: 'https://docs.pcp-protocol.org/whitepaper/peps/pep-0003',
    pages: 22,
    status: 'draft'
  },

  // === TECHNICAL SPECIFICATIONS ===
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
    id: 'binary-format-spec',
    title: 'PCP Binary Format Specification',
    authors: ['PCP Protocol Team'],
    abstract: 'Binary format specification for optimized PCP file storage and transfer. Covers file structure, section definitions, privacy model, compression, and encryption.',
    published: 'February 2026',
    category: 'technical',
    tags: ['Binary', 'Specification', 'Compression', 'Encryption'],
    url: 'https://docs.pcp-protocol.org/spec/binary-format',
    pages: 35,
    status: 'final'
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
    id: 'api-reference',
    title: 'PCP API Reference Documentation',
    authors: ['PCP Protocol Team'],
    abstract: 'Complete API reference for PCP Protocol including Storage API, Sync API, WebSocket endpoints, OAuth flows, and authentication methods.',
    published: 'February 2026',
    category: 'technical',
    tags: ['API', 'Reference', 'REST', 'WebSocket', 'OAuth'],
    url: '/docs/api-reference',
    pages: 65,
    docFile: 'api-reference'
  },

  // === PRODUCT ===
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
  }
]

export const categories = [
  { id: 'all', name: 'All Research', count: researchPapers.length },
  { id: 'standards', name: 'Standards & Whitepapers', count: researchPapers.filter(p => p.category === 'standards').length },
  { id: 'methodology', name: 'Methodology & IRB', count: researchPapers.filter(p => p.category === 'methodology').length },
  { id: 'research', name: 'Competitive Analysis', count: researchPapers.filter(p => p.category === 'research').length },
  { id: 'technical', name: 'Technical', count: researchPapers.filter(p => p.category === 'technical').length },
  { id: 'product', name: 'Product & Strategy', count: researchPapers.filter(p => p.category === 'product').length }
]

// Academic citations used across PCP research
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
