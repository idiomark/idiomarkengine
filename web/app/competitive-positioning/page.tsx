import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'PCP Competitive Positioning',
  description: 'How PCP compares to other identity and reputation systems',
};

const slides = [
  {
    id: 1,
    title: 'The Problem',
    subtitle: 'AI Has an Identity Crisis',
    bullets: [
      'ChatGPT writes the same way for everyone',
      "AI doesn't know who you are",
      'Digital identity is fragmented across platforms',
      "You can't take your 'digital self' with you",
    ],
    conclusion: 'Generic AI experiences that don\'t reflect your unique personality',
  },
  {
    id: 2,
    title: 'The Identity Landscape',
    subtitle: 'A $100B+ Market with a Missing Component',
    sections: [
      {
        title: 'IDENTITY: "Who are you?"',
        items: ['Aadhaar (1.3B)', 'EU Wallet (450M)', 'Sovrin'],
      },
      {
        title: 'PROOF-OF-PERSONHOOD: "Are you human?"',
        items: ['Worldcoin (5M)', 'BrightID (200K)', 'Proof-of-Humanity'],
      },
      {
        title: 'REPUTATION: "Are you trustworthy?"',
        items: ['Sesame Credit (700M)', 'Gitcoin Passport (500K)', 'FICO'],
      },
    ],
    missing: 'PERSONALITY: "What are you like?"',
    opportunity: 'The personality layer that makes AI personal',
  },
  {
    id: 3,
    title: 'The PCP Solution',
    subtitle: 'Personality Portability Protocol',
    steps: [
      { title: 'EXTRACT', desc: 'Analyze your digital footprint (GitHub, Twitter, etc.)' },
      { title: 'PROFILE', desc: 'Generate .pcp file with your personality: Voice, Patterns, Expertise, Values' },
      { title: 'CONSUME', desc: 'AI systems use your .pcp file to respond in YOUR voice' },
    ],
    result: 'AI that sounds like you, writes like you, thinks like you',
  },
  {
    id: 4,
    title: 'Competitive Positioning',
    subtitle: 'The Unoccupied Space',
    points: [
      'State-controlled identity systems (China SCS, Aadhaar)',
      'User-controlled identity systems (Sovrin, EU Wallet, BrightID)',
      'Everyone else focuses on: Identity, Personhood, Reputation',
      'PCP focuses on: PERSONALITY (the unoccupied space)',
      'First-mover in personality for AI',
      'No direct competitors',
      'Complementary to existing identity systems',
    ],
  },
  {
    id: 5,
    title: "Why We're Different",
    subtitle: 'Not "Social Credit" — Personality Portability',
    table: [
      ['Purpose', 'Social control, punishment', 'Better AI experiences'],
      ['What it tracks', 'Compliance, behavior', 'How you write/think'],
      ['Control', 'State or corporation', 'You (user-owned)'],
      ['Transparency', 'Opaque algorithm', 'Open source'],
      ['Mandatory?', 'Often mandatory', 'Fully voluntary'],
      ['Consequences', 'Penalties for low scores', 'No scores, just personality'],
      ['Data type', 'Biometric, behavioral', 'Personality patterns'],
      ['Privacy', 'Surveillance', 'ZK proofs, selective disclosure'],
    ],
    tableHeaders: ['Dimension', 'Traditional "Social Credit"', 'PCP'],
    tagline: "We're not building social credit. We're building personality portability for AI.",
  },
  {
    id: 6,
    title: 'The Competitive Matrix',
    subtitle: 'How We Compare to Leading Systems',
    table: [
      ['Aadhaar', 'Identity', '1.3B', 'Low', 'Biometric scanners', 'Who you are'],
      ['Worldcoin', 'Personhood', '5M+', 'Medium', 'Orb ($$$)', 'You\'re human'],
      ['Sovrin', 'Credentials', 'Global', 'High', 'None', 'Verified claims'],
      ['Gitcoin Passport', 'Activity', '500K+', 'Medium', 'None', 'Platform activity'],
      ['BrightID', 'Personhood', '200K+', 'Medium', 'None', 'You\'re human'],
      ['PCP', 'Personality', 'TBD', 'High', 'None', 'What you\'re like'],
    ],
    tableHeaders: ['System', 'Focus', 'Users', 'Privacy', 'Hardware', 'What It Proves'],
    highlights: ['No hardware required', 'Privacy-first architecture', 'AI-native from day one', 'Works with all identity systems (complementary)'],
  },
  {
    id: 7,
    title: 'Market Opportunity',
    subtitle: 'The AI Personalization Market',
    stat: '$200B+',
    statLabel: 'AI Market (2024)',
    growth: 'Growing 40% YoY',
    useCases: [
      'Enterprises want AI that "sounds like us"',
      'Creators want AI tools that match their style',
      'Gamers want NPCs with personality',
      'Developers want coding assistants that understand their patterns',
    ],
    addressable: ['Enterprise AI customization', 'Creator tools & services', 'Gaming & entertainment', 'Developer productivity'],
    capture: 'The personality layer across ALL AI verticals',
  },
  {
    id: 8,
    title: 'Privacy Architecture',
    subtitle: 'Why We Avoid the Mistakes of Others',
    lessons: [
      {
        name: '❌ AADHAAR (1.3B users)',
        issues: ['Centralized database = massive breach risk', 'Biometric data = permanent privacy risk', 'Mandatory = exclusion errors'],
        solution: 'PCP: Decentralized, changeable, voluntary',
      },
      {
        name: '❌ WORLDCOIN (5M+ users)',
        issues: ['Biometrics = regulatory nightmare', 'Orb hardware = deployment bottleneck', 'Exploiting developing regions'],
        solution: 'PCP: No biometrics, no hardware, global equality',
      },
      {
        name: '❌ SESAME CREDIT (700M users)',
        issues: ['Black box algorithm = user distrust', 'Friendship penalty = social coercion', 'Walled garden = lock-in'],
        solution: 'PCP: Open source, no social scoring, portable',
      },
      {
        name: '✅ EU WALLET (450M target)',
        issues: ['Selective disclosure = user control', 'GDPR compliance = regulatory safe', 'Granular consent = user agency'],
        solution: 'PCP: Adopts all these principles',
      },
    ],
    advantages: [
      'Zero-knowledge proofs (prove without revealing)',
      'Selective disclosure (share only what\'s needed)',
      'Tor support (anonymous routing)',
      'User-controlled .pcp files (you own your data)',
    ],
  },
  {
    id: 9,
    title: 'Integration Strategy',
    subtitle: 'The Personality Layer Architecture',
    stack: [
      { level: 'IDENTITY LAYER', items: ['Gov ID', 'Sovrin', 'WorldID', 'BrightID'] },
      { level: 'PCP LAYER', desc: '"Who you are + what you\'re like"' },
      { level: 'APPLICATIONS', items: ['AI chatbots', 'Writing assistants', 'Games', 'Creative tools'] },
    ],
    partnerships: [
      { name: 'Sovrin', desc: 'DID compatibility for PCP profiles' },
      { name: 'Gitcoin', desc: 'Personality as a verification stamp' },
      { name: 'BrightID', desc: 'Social verification for personality extraction' },
      { name: 'Worldcoin', desc: 'Verified human + verified personality' },
    ],
  },
  {
    id: 10,
    title: 'Business Model',
    subtitle: 'Multiple Revenue Streams',
    streams: [
      { name: 'ENTERPRISE LICENSES', desc: 'Companies use PCP to customize AI for their brand' },
      { name: 'CREATOR ECONOMY', desc: 'Creators monetize their personality via PCP' },
      { name: 'DEVELOPER TOOLS', desc: 'APIs for integrating PCP into applications' },
      { name: 'PERSONALITY MARKETPLACE', desc: 'Buy/sell personality profiles (with consent)' },
      { name: 'VERIFICATION SERVICES', desc: 'Verify authenticity of personality claims' },
    ],
  },
  {
    id: 11,
    title: 'Technical Advantages',
    subtitle: 'Why Our Technology Wins',
    features: [
      { feature: 'No hardware', pcp: '✅', competitors: 'Worldcoin (Orb), Aadhaar (scanners)' },
      { feature: 'No blockchain dependency', pcp: '✅', competitors: 'Sovrin, Gitcoin, BrightID' },
      { feature: 'Changeable data', pcp: '✅', competitors: 'Biometrics (permanent)' },
      { feature: 'Transparent', pcp: '✅', competitors: 'Sesame (black box)' },
      { feature: 'Privacy-first', pcp: '✅', competitors: 'Most systems' },
      { feature: 'AI-native', pcp: '✅', competitors: 'None' },
      { feature: 'Cross-platform', pcp: '✅', competitors: 'Most limited' },
      { feature: 'User-controlled', pcp: '✅', competitors: 'Government/corporate' },
    ],
  },
  {
    id: 12,
    title: 'Go-to-Market Strategy',
    subtitle: 'Phased Rollout',
    phases: [
      { name: 'PHASE 1: DEVELOPERS', time: 'Q1-Q2 2026', points: ['CLI tools', 'GitHub integration', 'Developer community'] },
      { name: 'PHASE 2: CREATORS', time: 'Q2-Q3 2026', points: ['Creator platform', 'Content tools', 'Platform partnerships'] },
      { name: 'PHASE 3: ENTERPRISE', time: 'Q3-Q4 2026', points: ['B2B licenses', 'Enterprise integrations', 'Marketplace launch'] },
      { name: 'PHASE 4: CONSUMER', time: '2027', points: ['Consumer apps', 'AI partnerships', 'Global expansion'] },
    ],
  },
  {
    id: 13,
    title: 'Regulatory Positioning',
    subtitle: 'Built for Compliance',
    avoiding: [
      'No biometric data (Worldcoin, Aadhaar issues)',
      'No centralized database (Aadhaar risks)',
      'No mandatory participation (China SCS challenges)',
      'No opaque algorithms (Sesame distrust)',
    ],
    compliant: [
      'GDPR-compliant by design',
      'Data minimization',
      'Right to be forgotten',
      'Explicit consent',
      'User control',
    ],
    safety: [
      'Behavioral data ≠ biometric (less regulated)',
      'Changeable (not permanent like iris)',
      'No surveillance capability',
    ],
  },
  {
    id: 14,
    title: 'Traction Roadmap',
    subtitle: 'Key Milestones',
    milestones: [
      { milestone: 'CLI Launch', time: 'Q1 2026', metric: '1K+ GitHub stars' },
      { milestone: 'First 1K Profiles', time: 'Q2 2026', metric: 'Community adoption' },
      { milestone: 'Creator Partners', time: 'Q2 2026', metric: '5+ platforms' },
      { milestone: 'Enterprise Pilot', time: 'Q3 2026', metric: '1+ B2B customer' },
      { milestone: 'Marketplace', time: 'Q4 2026', metric: '100+ transactions' },
      { milestone: '10K+ Users', time: 'Q1 2027', metric: 'Network effects' },
      { milestone: 'AI Partnerships', time: '2027', metric: 'Major AI tools' },
    ],
  },
  {
    id: 15,
    title: 'The Ask',
    subtitle: 'Join Us in Building the Personality Layer',
    points: [
      "We're not competing with identity systems. We're completing them.",
      'IDENTITY + PERSONALITY = COMPLETE DIGITAL SELF',
      'The missing layer in the AI stack',
      'A privacy-first approach that avoids regulatory traps',
      'A complementary technology that enhances existing systems',
      'The market is ready. The technology is proven. The space is unoccupied.',
    ],
    tagline: 'HELP US BUILD THE PERSONALITY LAYER FOR AI',
  },
  {
    id: 16,
    title: 'Contact',
    subtitle: "Let's Talk",
    description: 'Get involved with PCP development',
    links: [
      { name: 'GitHub', url: 'https://github.com/anthropics/pcp-protocol', desc: 'Source code' },
      { name: 'Documentation', url: '/docs', desc: 'Full documentation' },
      { name: 'Research', url: '/docs-internal/research', desc: '8+ competitive system deep dives' },
    ],
  },
];

const researchDocs = [
  { title: 'Sesame Credit', href: '/docs-internal/research/sesame-credit-deep-dive.md', desc: 'Private social credit (Alibaba, 700M+ users)' },
  { title: 'China Social Credit', href: '/docs-internal/research/china-social-credit-system-deep-dive.md', desc: 'State surveillance model (1.4B users)' },
  { title: 'EU Digital Identity Wallet', href: '/docs-internal/research/eu-digital-identity-wallet-deep-dive.md', desc: 'Privacy-first government ID (450M target)' },
  { title: 'BrightID', href: '/docs-internal/research/brightid-deep-dive.md', desc: 'Social verification (200K+ users)' },
  { title: 'Gitcoin Passport', href: '/docs-internal/research/gitcoin-passport-deep-dive.md', desc: 'Web3 reputation (500K+ users)' },
  { title: 'Worldcoin', href: '/docs-internal/research/worldcoin-deep-dive.md', desc: 'Biometric proof-of-personhood (5M+ users)' },
  { title: 'India Aadhaar', href: '/docs-internal/research/aadhaar-deep-dive.md', desc: 'World\'s largest biometric ID (1.3B users)' },
  { title: 'Sovrin', href: '/docs-internal/research/sovrin-deep-dive.md', desc: 'Self-sovereign identity infrastructure' },
  { title: 'Complete Synthesis', href: '/docs-internal/research/identity-systems-research-synthesis.md', desc: 'Strategic summary of all research' },
];

export default function CompetitivePositioningPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-blue-400 bg-clip-text text-transparent">
              PCP Competitive Positioning
            </h1>
            <p className="text-slate-400 text-sm mt-1">How PCP compares to other identity and reputation systems</p>
          </div>
          <div className="flex gap-2">
            <a
              href="/docs"
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors text-sm"
            >
              Documentation
            </a>
            <a
              href="https://github.com/anthropics/pcp-protocol"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 transition-colors text-sm font-medium"
            >
              GitHub
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 py-12">
        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-700 rounded-xl p-6">
            <div className="text-4xl font-bold text-primary mb-2">8+</div>
            <div className="text-slate-300 font-medium">Systems Analyzed</div>
            <p className="text-slate-500 text-sm mt-2">Comprehensive deep dives into identity and reputation systems worldwide</p>
          </div>
          <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-700 rounded-xl p-6">
            <div className="text-4xl font-bold text-green-400 mb-2">✓</div>
            <div className="text-slate-300 font-medium">Unoccupied Space</div>
            <p className="text-slate-500 text-sm mt-2">PCP is the first system focused on personality portability for AI</p>
          </div>
          <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-700 rounded-xl p-6">
            <div className="text-4xl font-bold text-blue-400 mb-2">$200B+</div>
            <div className="text-slate-300 font-medium">AI Market</div>
            <p className="text-slate-500 text-sm mt-2">Addressable market for AI personality customization</p>
          </div>
        </div>

        {/* Slides Navigation */}
        <div className="flex flex-wrap gap-2 mb-8 pb-4 border-b border-slate-800">
          {slides.map((slide) => (
            <button
              key={slide.id}
              onClick={() => document.getElementById(`slide-${slide.id}`)?.scrollIntoView({ behavior: 'smooth' })}
              className="px-4 py-2 rounded-lg bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-primary transition-all text-sm"
            >
              {slide.id}. {slide.title}
            </button>
          ))}
        </div>

        {/* Slides */}
        <div className="space-y-16">
          {slides.map((slide) => (
            <div
              id={`slide-${slide.id}`}
              key={slide.id}
              className="scroll-mt-20"
            >
              {/* Slide Header */}
              <div className="mb-8">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-blue-500 flex items-center justify-center text-white font-bold text-xl">
                    {slide.id}
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold text-white">{slide.title}</h2>
                    <p className="text-slate-400">{slide.subtitle}</p>
                  </div>
                </div>
              </div>

              {/* Slide Content */}
              <div className="bg-gradient-to-br from-slate-800/30 to-slate-900/30 border border-slate-700 rounded-2xl p-8 md:p-12">

                {/* Bullets */}
                {slide.bullets && (
                  <ul className="space-y-2 mb-6">
                    {slide.bullets.map((bullet, i) => (
                      <li key={i} className="text-slate-300 flex items-start gap-2">
                        <span className="text-primary mt-1">•</span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Conclusion */}
                {slide.conclusion && (
                  <p className="text-primary font-semibold mt-4 mb-6">{slide.conclusion}</p>
                )}

                {/* Sections */}
                {slide.sections && (
                  <div className="space-y-4 mb-6">
                    {slide.sections.map((section, i) => (
                      <div key={i} className="border-l-2 border-slate-600 pl-4">
                        <h4 className="text-white font-semibold mb-2">{section.title}</h4>
                        <ul className="space-y-1">
                          {section.items.map((item, j) => (
                            <li key={j} className="text-slate-400 text-sm">{item}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}

                {/* Steps */}
                {slide.steps && (
                  <div className="space-y-4 mb-6">
                    {slide.steps.map((step, i) => (
                      <div key={i} className="flex gap-4 items-start">
                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm flex-shrink-0">
                          {i + 1}
                        </div>
                        <div>
                          <h4 className="text-white font-semibold">{step.title}</h4>
                          <p className="text-slate-400 text-sm">{step.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Points */}
                {slide.points && (
                  <ul className="space-y-2 mb-6">
                    {slide.points.map((point, i) => (
                      <li key={i} className="text-slate-300 flex items-start gap-2">
                        <span className="text-primary mt-1">•</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Tagline */}
                {slide.tagline && (
                  <p className="text-primary font-semibold text-center my-6 italic">{slide.tagline}</p>
                )}

                {/* Table */}
                {slide.table && slide.tableHeaders && (
                  <div className="overflow-x-auto mb-6">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-700">
                          {slide.tableHeaders.map((header, i) => (
                            <th key={i} className="text-left py-2 px-3 text-white font-semibold">{header}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {slide.table.map((row, i) => (
                          <tr key={i} className="border-b border-slate-800">
                            {row.map((cell, j) => (
                              <td key={j} className="py-2 px-3 text-slate-300">{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Highlights */}
                {slide.highlights && (
                  <ul className="space-y-2">
                    {slide.highlights.map((highlight, i) => (
                      <li key={i} className="text-green-400 font-semibold flex items-start gap-2">
                        <span className="text-green-400 mt-1">✓</span>
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Stat */}
                {slide.stat && (
                  <div className="text-center mb-4">
                    <div className="text-5xl font-bold text-primary">{slide.stat}</div>
                    {slide.statLabel && <div className="text-slate-400">{slide.statLabel}</div>}
                    {slide.growth && <div className="text-slate-500 text-sm">{slide.growth}</div>}
                  </div>
                )}

                {/* Use Cases */}
                {slide.useCases && (
                  <ul className="space-y-2 mb-4">
                    {slide.useCases.map((useCase, i) => (
                      <li key={i} className="text-slate-300">• {useCase}</li>
                    ))}
                  </ul>
                )}

                {/* Addressable Market */}
                {slide.addressable && (
                  <div className="mb-4">
                    <h4 className="text-white font-semibold mb-2">ADDRESSABLE MARKET:</h4>
                    <ul className="space-y-1">
                      {slide.addressable.map((item, i) => (
                        <li key={i} className="text-slate-400 text-sm">• {item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Capture */}
                {slide.capture && (
                  <p className="text-primary font-semibold text-center mt-4">{slide.capture}</p>
                )}

                {/* Lessons */}
                {slide.lessons && (
                  <div className="space-y-6">
                    {slide.lessons.map((lesson, i) => (
                      <div key={i} className="border border-slate-700 rounded-lg p-4 bg-slate-900/30">
                        <h4 className="text-white font-semibold mb-2">{lesson.name}</h4>
                        <ul className="space-y-1 mb-2">
                          {lesson.issues.map((issue, j) => (
                            <li key={j} className="text-red-400 text-sm">• {issue}</li>
                          ))}
                        </ul>
                        <p className="text-green-400 text-sm font-medium">{lesson.solution}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Advantages */}
                {slide.advantages && (
                  <div>
                    <h4 className="text-white font-semibold mb-3">PCP'S PRIVACY ADVANTAGES:</h4>
                    <ul className="space-y-2">
                      {slide.advantages.map((adv, i) => (
                        <li key={i} className="text-slate-300 flex items-start gap-2">
                          <span className="text-green-400 mt-1">✓</span>
                          <span>{adv}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Stack */}
                {slide.stack && (
                  <div className="space-y-4">
                    {slide.stack.map((level, i) => (
                      <div key={i} className="border-l-2 border-slate-600 pl-4">
                        <h4 className="text-white font-semibold mb-1">{level.level}</h4>
                        {level.items && (
                          <ul className="space-y-1">
                            {level.items.map((item, j) => (
                              <li key={j} className="text-slate-400 text-sm">→ {item}</li>
                            ))}
                          </ul>
                        )}
                        {level.desc && <p className="text-slate-300 text-sm">{level.desc}</p>}
                      </div>
                    ))}
                  </div>
                )}

                {/* Partnerships */}
                {slide.partnerships && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {slide.partnerships.map((partner, i) => (
                      <div key={i} className="border border-slate-700 rounded-lg p-3 bg-slate-900/30">
                        <h4 className="text-white font-semibold">{partner.name}</h4>
                        <p className="text-slate-400 text-sm">{partner.desc}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Revenue Streams */}
                {slide.streams && (
                  <div className="space-y-4">
                    {slide.streams.map((stream, i) => (
                      <div key={i} className="border border-slate-700 rounded-lg p-4">
                        <h4 className="text-primary font-semibold">{stream.name}</h4>
                        <p className="text-slate-400 text-sm">{stream.desc}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Features */}
                {slide.features && (
                  <div className="space-y-3">
                    {slide.features.map((feature, i) => (
                      <div key={i} className="flex items-start justify-between gap-4 py-2 border-b border-slate-800">
                        <span className="text-slate-300">{feature.feature}</span>
                        <span className="text-green-400 font-medium">{feature.pcp}</span>
                        <span className="text-slate-500 text-sm">{feature.competitors}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Phases */}
                {slide.phases && (
                  <div className="space-y-4">
                    {slide.phases.map((phase, i) => (
                      <div key={i} className="border-l-2 border-slate-600 pl-4">
                        <h4 className="text-white font-semibold">{phase.name}</h4>
                        <p className="text-slate-400 text-sm mb-1">{phase.time}</p>
                        <ul className="space-y-1">
                          {phase.points.map((point, j) => (
                            <li key={j} className="text-slate-400 text-sm">• {point}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}

                {/* Lists */}
                {slide.avoiding && (
                  <div>
                    <h4 className="text-white font-semibold mb-3">AVOIDING THE MISTAKES:</h4>
                    <ul className="space-y-2 mb-4">
                      {slide.avoiding.map((item, i) => (
                        <li key={i} className="text-red-400">• {item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {slide.compliant && (
                  <div>
                    <h4 className="text-white font-semibold mb-3">BUILT FOR COMPLIANCE:</h4>
                    <ul className="space-y-2 mb-4">
                      {slide.compliant.map((item, i) => (
                        <li key={i} className="text-green-400">• {item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {slide.safety && (
                  <div>
                    <h4 className="text-white font-semibold mb-3">REGULATORY SAFETY:</h4>
                    <ul className="space-y-2">
                      {slide.safety.map((item, i) => (
                        <li key={i} className="text-blue-400">• {item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Milestones */}
                {slide.milestones && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-700">
                          <th className="text-left py-2 px-3 text-white">Milestone</th>
                          <th className="text-left py-2 px-3 text-white">Timeline</th>
                          <th className="text-left py-2 px-3 text-white">Metric</th>
                        </tr>
                      </thead>
                      <tbody>
                        {slide.milestones.map((milestone, i) => (
                          <tr key={i} className="border-b border-slate-800">
                            <td className="py-2 px-3 text-slate-300">{milestone.milestone}</td>
                            <td className="py-2 px-3 text-slate-400">{milestone.time}</td>
                            <td className="py-2 px-3 text-slate-300">{milestone.metric}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Description */}
                {slide.description && (
                  <p className="text-slate-400 mb-4">{slide.description}</p>
                )}

                {/* Links */}
                {slide.links && (
                  <div className="flex flex-wrap gap-4">
                    {slide.links.map((link, i) => (
                      <a
                        key={i}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors"
                      >
                        {link.name}
                      </a>
                    ))}
                  </div>
                )}
              </div>

              {/* Slide Navigation */}
              <div className="flex justify-between items-center mt-8 pt-6 border-t border-slate-700">
                {slide.id > 1 && (
                  <a
                    href={`#slide-${slide.id - 1}`}
                    className="text-slate-400 hover:text-white transition-colors flex items-center gap-2"
                  >
                    ← Previous
                  </a>
                )}
                {slide.id < slides.length && (
                  <a
                    href={`#slide-${slide.id + 1}`}
                    className="text-slate-400 hover:text-white transition-colors flex items-center gap-2 ml-auto"
                  >
                    Next →
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Research Links */}
        <div className="mt-20 pt-8 border-t border-slate-800">
          <h3 className="text-xl font-bold text-white mb-6">Deep Dive Research</h3>
          <p className="text-slate-400 mb-4">Comprehensive analysis of 8+ major identity and reputation systems</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {researchDocs.map((doc) => (
              <a
                key={doc.title}
                href={doc.href}
                className="block p-4 rounded-lg bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-primary/50 transition-all group"
              >
                <div className="text-white font-medium group-hover:text-primary transition-colors">{doc.title}</div>
                <div className="text-slate-400 text-sm mt-1">{doc.desc}</div>
              </a>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 mt-20">
        <div className="max-w-5xl mx-auto px-6 py-8 text-center text-slate-500 text-sm">
          <p>PCP Protocol — Competitive Positioning Research</p>
          <p className="mt-2">Based on analysis of 8+ major identity and reputation systems</p>
        </div>
      </footer>
    </div>
  );
}
