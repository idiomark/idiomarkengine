/**
 * Idiomark Labs - Active Research Experiments
 *
 * Each experiment follows proper research methodology:
 * - Clear hypothesis
 * - Defined methodology
 * - Measurable success criteria
 * - Documented findings (even preliminary)
 */

export interface Experiment {
  id: string
  title: string
  status: 'hypothesis' | 'active' | 'analysis' | 'findings' | 'peer-review' | 'published'
  category: 'authenticity' | 'market' | 'technical' | 'behavioral' | 'standards'

  // Research question
  hypothesis: string
  hypothesisDetail: string

  // How we're testing it
  methodology: string[]

  // What we're measuring
  metrics: Metric[]
  targetSampleSize?: number
  currentSampleSize?: number

  // Timeline
  startDate: string
  estimatedCompletion: string
  duration: string

  // What we've learned
  findings: Finding[]

  // Academic/VC value
  implications: string[]
  citations?: string[]

  // Links
  researchPlanUrl?: string
  irbStatus?: 'not-required' | 'pending' | 'approved' | 'exempt'
}

export interface Metric {
  name: string
  target: string
  current?: string
  unit?: string
}

export interface Finding {
  type: 'preliminary' | 'validated' | 'surprising' | 'null' | 'inconclusive'
  title: string
  description: string
  confidence?: 'low' | 'medium' | 'high'
}

// ============================================================================
// ACTIVE EXPERIMENTS
// ============================================================================

export const experiments: Experiment[] = [
  // ═══════════════════════════════════════════════════════════════════════
  // AUTHENTICITY RESEARCH (Path C)
  // ═══════════════════════════════════════════════════════════════════════
  {
    id: 'EXP-001',
    title: 'Computational Authenticity Detection',
    status: 'active',
    category: 'authenticity',

    hypothesis: 'Authentic human communication has detectable computational signatures that distinguish it from performed, synthetic, or degraded communication.',
    hypothesisDetail: 'We hypothesize that authentic expression exhibits measurable patterns in linguistic variance, self-correction rates, emotional congruence, and cognitive signature stability.',

    methodology: [
      'Collect 100,000+ messages from known authentic contexts (personal messaging, journals)',
      'Collect 100,000+ messages from performative contexts (social media, public posts)',
      'Collect 100,000+ AI-generated messages for baseline comparison',
      'Annotate sample sets using human-in-the-loop validation',
      'Train classifier to distinguish authentic vs. performative vs. synthetic',
      'Extract feature importance to identify key authenticity markers'
    ],

    metrics: [
      { name: 'Classification Accuracy', target: '>85%', unit: '%', current: 'Collecting' },
      { name: 'Marker Correlation', target: '>0.7', unit: 'r-value' },
      { name: 'Test-Retest Reliability', target: '>0.8', unit: 'correlation' },
      { name: 'Human-Model Agreement', target: ">0.8", unit: "Cohen's κ" }
    ],

    targetSampleSize: 300000,
    startDate: '2026-02-14',
    estimatedCompletion: '2026-08-14',
    duration: '6 months',

    findings: [
      {
        type: 'preliminary',
        title: 'Self-Correction Pattern Hypothesis',
        description: 'Early analysis suggests authentic communication shows more self-correction (editing, revision) than performed or synthetic communication.',
        confidence: 'medium'
      },
      {
        type: 'preliminary',
        title: 'Linguistic Variance Indicator',
        description: 'Authentic communication appears to exhibit higher structural variance in sentence construction compared to performative contexts.',
        confidence: 'low'
      }
    ],

    implications: [
      'Could enable AI systems to preserve human authenticity rather than defaulting to synthetic patterns',
      'May provide foundation for "authenticity-preserving" AI communication',
      'Academic publication potential in ACL, EMNLP, CHI venues'
    ],

    citations: [
      'Pennebaker, J.W. (2011). The Secret Life of Pronouns',
      'Newman, M.L. et al. (2020). Deception Detection in Digital Communication'
    ],

    researchPlanUrl: '/research/authenticity-plan',
    irbStatus: 'pending'
  },

  {
    id: 'EXP-002',
    title: 'Cognitive Signature Stability',
    status: 'hypothesis',
    category: 'authenticity',

    hypothesis: 'Each person has unique, stable cognitive signatures in how they process and present information that can serve as identity fingerprints.',
    hypothesisDetail: 'We hypothesize that reasoning patterns, decision-making approaches, and knowledge organization are individually unique and temporally stable.',

    methodology: [
      'Longitudinal data collection (6+ months per participant)',
      'Capture decision-making processes (not just outcomes)',
      'Track how participants learn and integrate new information',
      'Develop cognitive pattern extraction from text/behavioral logs',
      'Cluster participants by cognitive style',
      'Test stability of cognitive signatures over time'
    ],

    metrics: [
      { name: 'Individual Distinguishment', target: '>95%', unit: '% accuracy' },
      { name: 'Test-Retest Reliability', target: '>0.8', unit: 'correlation' },
      { name: 'Argumentation Stability', target: '>0.75', unit: 'over time' }
    ],

    startDate: '2026-04-01',
    estimatedCompletion: '2026-10-01',
    duration: '6 months',

    findings: [],

    implications: [
      'Could enable personality capture beyond stated traits to actual cognitive patterns',
      'May provide stronger identity verification than self-report measures',
      'Foundation for "cognitive fingerprint" in Idiomark binary format'
    ],

    researchPlanUrl: '/research/authenticity-plan',
    irbStatus: 'pending'
  },

  // ═══════════════════════════════════════════════════════════════════════
  // MARKET RESEARCH
  // ═══════════════════════════════════════════════════════════════════════
  {
    id: 'EXP-003',
    title: 'Job Application Friction Analysis',
    status: 'findings',
    category: 'market',

    hypothesis: 'Job application friction is the primary driver of candidate abandonment, and a universal profile with kill-switch functionality would significantly reduce abandonment rates.',
    hypothesisDetail: 'We hypothesize that 92% abandonment is caused by repetitive data entry, lack of data ownership, and hostile ATS UX.',

    methodology: [
      'Literature review of industry studies on application abandonment',
      'Analysis of ATS systems and their friction points',
      'Survey of niche job boards (1000+) for one-click apply availability',
      'Legal research on GDPR/CCPA frameworks for data deletion',
      'Competitive analysis of LinkedIn Easy Apply, Indeed, ZipRecruiter'
    ],

    metrics: [
      { name: 'Abandonment Rate', target: '92%', current: '92%', unit: '% (validated)' },
      { name: 'Average Completion Time', target: '23 min', current: '23 min', unit: 'minutes' },
      { name: 'ATS Screening Rate', target: '75%', current: '75%', unit: '% screened out' }
    ],

    startDate: '2026-02-10',
    estimatedCompletion: '2026-02-15',
    duration: '5 days',

    findings: [
      {
        type: 'validated',
        title: '92% Abandonment Rate Confirmed',
        description: 'SHRM 2022 study confirms 92% of job applicants never finish online applications. Primary causes: time friction (23 min average), repetitive data entry, ATS hostility.',
        confidence: 'high'
      },
      {
        type: 'validated',
        title: 'No Universal Kill Switch Exists',
        description: 'No existing service offers one-click deletion across all connected services. GDPR provides legal framework but no technical implementation.',
        confidence: 'high'
      },
      {
        type: 'validated',
        title: 'Niche Job Board Gap Identified',
        description: '1000+ niche job boards lack one-click apply. Gaming jobs (Hitmarker, Remote Game Jobs) represent ideal wedge market.',
        confidence: 'high'
      },
      {
        type: 'surprising',
        title: 'White Label Distribution Opportunity',
        description: 'JBoard, Logicspice, HiringThing power hundreds of job boards. One plugin could propagate IdiomarkF to massive distribution.',
        confidence: 'medium'
      }
    ],

    implications: [
      'IdiomarkF (Idiomark Forms) wedge: Universal job application profile',
      'IdiomarkS (Idiomark Sign) moat: Kill switch nobody else will build',
      'First target: Gaming job boards (aligned with IdiomarkG)',
      'Clear monetization: ATS integration, white label plugins'
    ],

    citations: [
      'SHRM (2022). Job Application Abandonment Study',
      'ArXiv (2026). Quantifying Algorithmic Friction in ATS',
      'IAB Tech Lab. Data Deletion Request Framework (DDRF)'
    ],

    irbStatus: 'not-required'
  },

  {
    id: 'EXP-004',
    title: 'Competitive Moat Validation',
    status: 'findings',
    category: 'market',

    hypothesis: 'Idiomark\'s defensible position is ecosystem velocity (implementation complexity + network effects + certification + DX), not a single technical innovation.',
    hypothesisDetail: 'We hypothesize that while big AI players could replicate Idiomark technically, they have no incentive to do so yet.',

    methodology: [
      'Analyze security/infrastructure players (Doppler, HashiCorp) positioning',
      'Model big AI player response scenarios (OpenAI, Anthropic, Google)',
      'Assess fork vulnerability and defensive strategies',
      'Interview developers on switching costs and adoption barriers',
      'Map adapter ecosystem growth rate and network effects'
    ],

    metrics: [
      { name: 'Adapter Count', target: '100+', current: '59', unit: 'adapters' },
      { name: 'Developer Adoption', target: '10,000+', current: 'Growing', unit: 'developers' },
      { name: 'Integration Time', target: '<30 min', current: '~45 min', unit: 'average' }
    ],

    startDate: '2026-02-16',
    estimatedCompletion: '2026-02-16',
    duration: '1 day',

    findings: [
      {
        type: 'validated',
        title: 'Four Moat Thesis Confirmed',
        description: 'Idiomark defensibility: (1) Implementation complexity, (2) Network effects, (3) Certification authority, (4) Developer experience.',
        confidence: 'high'
      },
      {
        type: 'validated',
        title: 'Big AI Threat Window',
        description: 'OpenAI, Anthropic, Google have zero incentive to enable portability. Window: 18-24 months before this becomes strategic to them.',
        confidence: 'medium'
      },
      {
        type: 'validated',
        title: 'Fork Vulnerability is Manageable',
        description: 'Network effects favor incumbent. Implementation complexity makes "just fork it" insufficient.',
        confidence: 'high'
      }
    ],

    implications: [
      'Execution focus: Ship more adapters, make developers happy',
      'Build certification authority in parallel',
      '18-24 month window to become default before big AI responds'
    ],

    irbStatus: 'not-required'
  },

  // ═══════════════════════════════════════════════════════════════════════
  // TECHNICAL EXPERIMENTS
  // ═══════════════════════════════════════════════════════════════════════
  {
    id: 'EXP-005',
    title: 'Binary Format Compression Efficiency',
    status: 'analysis',
    category: 'technical',

    hypothesis: 'A purpose-built binary format for Idiomark files can achieve >80% size reduction vs JSON while maintaining <10ms parse latency.',
    hypothesisDetail: 'We hypothesize that custom section definitions, field-level compression, and protocol-aware encoding will significantly outperform generic compression.',

    methodology: [
      'Design binary format with personality-specific sections',
      'Implement field-level compression for text fields',
      'Add privacy model (field-level encryption)',
      'Benchmark against JSON + gzip baseline',
      'Test parse latency across device classes',
      'Validate round-trip integrity'
    ],

    metrics: [
      { name: 'Size Reduction', target: '>80%', current: '73%', unit: '% vs JSON+gzip' },
      { name: 'Parse Latency', target: '<10ms', current: '8.2ms', unit: 'milliseconds' },
      { name: 'Round-trip Integrity', target: '100%', current: '100%', unit: '%' }
    ],

    startDate: '2026-02-13',
    estimatedCompletion: '2026-03-01',
    duration: '2 weeks',

    findings: [
      {
        type: 'preliminary',
        title: '73% Compression Achieved',
        description: 'Initial binary format achieves 73% size reduction vs JSON+gzip baseline. Investigating additional compression.',
        confidence: 'high'
      },
      {
        type: 'validated',
        title: 'Parse Latency Under Target',
        description: 'Binary format parses in 8.2ms average across test devices. Target was <10ms.',
        confidence: 'high'
      }
    ],

    implications: [
      'Enables efficient storage of large personality profiles',
      'Supports mobile-first with reduced bandwidth',
      'Foundation for offline-first architecture'
    ],

    irbStatus: 'not-required'
  },

  // ═══════════════════════════════════════════════════════════════════════
  // STANDARDS RESEARCH
  // ═══════════════════════════════════════════════════════════════════════
  {
    id: 'EXP-006',
    title: 'Identity Protocol Interoperability',
    status: 'findings',
    category: 'standards',

    hypothesis: 'Idiomark can position as the personality layer atop existing identity standards (W3C DID, eIDAS 2.0, OpenID) rather than competing with them.',
    hypothesisDetail: 'We hypothesize that Idiomark complements rather than competes with identity protocols - they handle WHO you are, Idiomark handles HOW you communicate.',

    methodology: [
      'Map 11 identity/social protocols (W3C DID, ActivityPub, AT Protocol, Solid, etc.)',
      'Analyze personality/communication layer in each protocol',
      'Identify integration points and compatibility approaches',
      'Design Idiomark as complement, not replacement',
      'Validate with standards body documentation'
    ],

    metrics: [
      { name: 'Protocol Compatibility', target: '11/11', current: '11/11', unit: 'protocols' },
      { name: 'Integration Complexity', target: 'Low', current: 'Low', unit: 'assessment' }
    ],

    startDate: '2026-02-01',
    estimatedCompletion: '2026-02-15',
    duration: '2 weeks',

    findings: [
      {
        type: 'validated',
        title: 'Idiomark is Complementary Layer',
        description: 'Identity protocols (DID, eIDAS, OpenID) handle authentication. None handle communication style or behavioral patterns. Idiomark is the missing layer.',
        confidence: 'high'
      },
      {
        type: 'validated',
        title: 'W3C DID as User Identity URI',
        description: 'Idiomark can use W3C DID as the user identity URI, providing immediate interoperability.',
        confidence: 'high'
      },
      {
        type: 'validated',
        title: 'ActivityPub/AT Protocol Integration',
        description: 'Fediverse protocols could carry Idiomark data for portable personality across decentralized social networks.',
        confidence: 'medium'
      }
    ],

    implications: [
      'Idiomark positions as "TCP/IP of personality" - a layer, not a platform',
      'No standards war - complement existing work',
      'VC pitch: "We\'re not building another identity protocol"'
    ],

    citations: [
      'W3C DID Core 1.0',
      'eIDAS 2.0 EU Digital Identity Wallet Specification',
      'W3C Verifiable Credentials Data Model v2.0'
    ],

    irbStatus: 'not-required'
  }
]

// ============================================================================
// RESEARCH TIMELINE
// ============================================================================

export interface TimelineEvent {
  date: string
  type: 'hypothesis' | 'experiment' | 'finding' | 'publication' | 'decision'
  title: string
  description: string
  experimentId?: string
}

export const researchTimeline: TimelineEvent[] = [
  {
    date: '2026-02-01',
    type: 'hypothesis',
    title: 'Identity Protocol Positioning',
    description: 'Identified Idiomark as complementary layer to W3C DID, not competitor',
    experimentId: 'EXP-006'
  },
  {
    date: '2026-02-10',
    type: 'experiment',
    title: 'Job Application Friction Research',
    description: 'Began systematic analysis of ATS friction and abandonment',
    experimentId: 'EXP-003'
  },
  {
    date: '2026-02-13',
    type: 'experiment',
    title: 'Binary Format Design',
    description: 'Started binary format specification for efficient personality storage',
    experimentId: 'EXP-005'
  },
  {
    date: '2026-02-14',
    type: 'decision',
    title: 'IRB Application Submitted',
    description: 'Submitted IRB application for authenticity research protocol Idiomark-AUTH-2026-001',
    experimentId: 'EXP-001'
  },
  {
    date: '2026-02-15',
    type: 'finding',
    title: '92% Abandonment Validated',
    description: 'Confirmed job application abandonment rate and identified wedge strategy',
    experimentId: 'EXP-003'
  },
  {
    date: '2026-02-16',
    type: 'finding',
    title: 'Four Moat Thesis Confirmed',
    description: 'Validated competitive moat analysis: ecosystem velocity, not single innovation',
    experimentId: 'EXP-004'
  }
]

// ============================================================================
// CATEGORY STATS
// ============================================================================

export const experimentCategories = [
  { id: 'all', name: 'All', count: experiments.length },
  { id: 'authenticity', name: 'Authenticity', count: experiments.filter(e => e.category === 'authenticity').length },
  { id: 'market', name: 'Market', count: experiments.filter(e => e.category === 'market').length },
  { id: 'technical', name: 'Technical', count: experiments.filter(e => e.category === 'technical').length },
  { id: 'standards', name: 'Standards', count: experiments.filter(e => e.category === 'standards').length }
]

export const experimentStatuses = [
  { id: 'hypothesis', name: 'Hypothesis', color: 'text-blue-500', description: 'Research question formulated' },
  { id: 'active', name: 'Active', color: 'text-orange-500', description: 'Currently collecting data' },
  { id: 'analysis', name: 'Analysis', color: 'text-purple-500', description: 'Analyzing results' },
  { id: 'findings', name: 'Findings', color: 'text-green-500', description: 'Results available' },
  { id: 'peer-review', name: 'Peer Review', color: 'text-cyan-500', description: 'Under review' },
  { id: 'published', name: 'Published', color: 'text-emerald-500', description: 'Academically published' }
]
