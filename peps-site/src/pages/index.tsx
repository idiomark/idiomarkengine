import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import styles from './index.module.css';

// Element configuration - matches the ecosystem brand kit
// See: brand/ECOSYSTEM.md
const ELEMENTS = {
  P: {
    symbol: 'P',
    name: 'Protocol',
    number: 1,
    color: '#C9A86C', // Preservation Gold
    bg: '#0A0C0F',    // Archival Black
    description: 'Core PCP Protocol specification',
    href: 'https://pcp.sh/docs/intro',
    special: 'default' as const,
  },
  Fu: {
    symbol: 'Fu',
    name: 'Fun',
    number: 12,
    color: '#FF00FF', // Neon Magenta
    bg: '#12121C',    // Chaos Void
    description: 'Viral personality minting playground',
    href: '/overview',
    special: 'fun' as const,
    font: 'Syne, sans-serif',
  },
  H: {
    symbol: 'H',
    name: 'Human',
    number: 2,
    color: '#3B82F6', // Verification Blue
    bg: '#0A0E14',    // Passport Black
    description: 'Human verification & identity',
    href: '#',
    special: 'default' as const,
  },
  Fn: {
    symbol: 'Fn',
    name: 'Fund',
    number: 3,
    color: '#4A9B7F', // Vault Green
    bg: '#0D1210',    // Ledger Black
    description: 'Treasury & funding mechanisms',
    href: '#',
    special: 'default' as const,
  },
  Lx: {
    symbol: 'Lx',
    name: 'Labs',
    number: 4,
    color: '#8B6BB5', // Catalyst Purple
    bg: '#110C14',    // Void Black
    description: 'Experimental R&D extensions',
    href: '#',
    special: 'labs' as const,
  },
  D: {
    symbol: 'D',
    name: 'PCPD',
    number: 5,
    color: '#00FF41', // Terminal Green
    bg: '#0D1117',    // Terminal Black
    description: 'Developer data layer',
    href: '/overview',
    special: 'terminal' as const,
  },
  Ep: {
    symbol: 'Ep',
    name: 'PEPs',
    number: 6,
    color: '#B8BFC6', // Silver
    bg: '#12151A',    // Slate Black
    description: 'Enhancement Proposals (this site)',
    href: '/overview',
    special: 'terminal' as const,
  },
  M: {
    symbol: 'M',
    name: 'MCL',
    number: 7,
    color: '#B8BFC6', // Silicon Silver
    bg: '#1A1D21',    // Chip Black
    description: 'AI model integration layer',
    href: '#',
    special: 'mcl' as const,
  },
};

function HomepageHero() {
  const pepExample = `---
id: PEP-0000
title: PCP-Fun
element: Fu
status: Active
created: 2026-02-01
---

## Abstract

A viral personality minting tool that
captures online persona and generates
shareable .pcp files through gamified
interactions.

## Motivation

Lower barrier to PCP adoption via
playful, social-first experiences.

## Specification

GitHub/Twitter OAuth -> Extract ->
Gamify -> Share -> Verify`;

  const cliExample = `# Browse all PEPs by element
peps list --element=Fu

# Create a new PEP
peps new --title "Add GitHub Stars Adapter"

# View PEP details
peps show PEP-0000

# Or browse online
open https://peps.pcp.sh`;

  return (
    <header className={styles.hero}>
      <div className={styles.heroContainer}>
        {/* Left: Clear Value Prop */}
        <div className={styles.heroContent}>
          <div className={styles.heroTagline}>
            <span className={styles.heroTag}>Element Ep</span>
            <span className={styles.heroDivider}>·</span>
            <span className={styles.heroTag}>Developer Proposals</span>
          </div>

          <h1 className={styles.heroTitle}>
            PCP Enhancement
            <br />
            <span className={styles.heroAccent}>Proposals</span>
          </h1>

          <p className={styles.heroDescription}>
            Extend the protocol. Shape the ecosystem. PEPs define standards,
            adapters, and experiments that evolve PCP. Each element serves a
            distinct purpose in the <code>.pcp</code> universe.
          </p>

          <div className={styles.heroCTA}>
            <Link
              className={clsx('button', styles.heroButton)}
              to="/overview">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="16" y1="13" x2="8" y2="13"/>
                <line x1="16" y1="17" x2="8" y2="17"/>
              </svg>
              Browse PEPs
            </Link>
          </div>
        </div>

        {/* Right: The Artifact - PEP Document */}
        <div className={styles.heroArtifact}>
          <div className={styles.artifactHeader}>
            <div className={styles.artifactDots}>
              <span className={clsx(styles.artifactDot, styles.dotRed)}></span>
              <span className={clsx(styles.artifactDot, styles.dotYellow)}></span>
              <span className={clsx(styles.artifactDot, styles.dotGreen)}></span>
            </div>
            <div className={styles.artifactMeta}>
              <span className={styles.artifactLabel}>PEP-0000</span>
              <span className={styles.artifactFile}>pcp-fun.md</span>
            </div>
          </div>
          <div className={styles.artifactBody}>
            <pre className={styles.artifactCode}>
              <code>{pepExample}</code>
            </pre>
          </div>
          <div className={styles.artifactFooter}>
            <span className={styles.artifactStamp}>ELEMENT: Fu (PCP-Fun)</span>
          </div>
        </div>
      </div>

      {/* CLI Strip */}
      <div className={styles.cliStrip}>
        <div className={styles.cliContainer}>
          <div className={styles.cliHeader}>
            <span className={styles.cliPrompt}>$</span>
            <span className={styles.cliTitle}>terminal</span>
          </div>
          <pre className={styles.cliCode}>
            <code>{cliExample}</code>
          </pre>
        </div>
      </div>
    </header>
  );
}

function Stat({ number, label }) {
  return (
    <div className={styles.stat}>
      <div className={styles.statNumber}>{number}</div>
      <div className={styles.statLabel}>{label}</div>
    </div>
  );
}

function StatSection() {
  return (
    <section className={styles.statsSection}>
      <div className="container">
        <div style={{display: 'flex', justifyContent: 'center', gap: '4rem', flexWrap: 'wrap'}}>
          <Stat number="8" label="Elements" />
          <Stat number="∞" label="Extensions" />
          <Stat number="Open" label="Process" />
          <Stat number="MIT" label="Licensed" />
        </div>
      </div>
    </section>
  );
}

function WhyPEPs() {
  return (
    <section className={styles.whySection}>
      <div className="container">
        <div className={styles.sectionHeader}>
          <span>Why PEPs?</span>
        </div>

        <div className="row">
          <div className="col col--6">
            <div className={styles.whyCard}>
              <h3>The Problem</h3>
              <p>
                Protocol evolution needs structure. Without a formal process,
                proposals scatter across issues, chats, and docs. Ideas get lost.
                Implementation details vary. Compatibility breaks.
              </p>
            </div>
          </div>
          <div className="col col--6">
            <div className={styles.whyCard}>
              <h3>The Solution</h3>
              <p>
                PEPs provide a standardized format for proposing, discussing, and
                documenting protocol changes. Each PEP is versioned, categorized
                by element, and preserved for future reference. Like PEPs for Python,
                but for personality.
              </p>
            </div>
          </div>
        </div>

        <div className={styles.barcode}></div>
      </div>
    </section>
  );
}

// Element card component for the grid - matches main site PEPIcon styling
function ElementCard({ element, size = 'md' }: { element: keyof typeof ELEMENTS; size?: 'md' | 'lg' }) {
  const config = ELEMENTS[element];
  const cardClass = size === 'lg'
    ? clsx(styles.elementCard, styles.elementCardLarge)
    : styles.elementCard;

  // Pattern overlay based on element type
  const getPatternStyle = () => {
    const special = config.special;
    if (special === 'mcl') {
      // Grid pattern for MCL
      return {
        backgroundImage: `linear-gradient(${config.color}20 1px, transparent 1px), linear-gradient(90deg, ${config.color}20 1px, transparent 1px)`,
        backgroundSize: '8px 8px',
      };
    } else if (special === 'terminal') {
      // Scanline pattern for terminal elements (D, Ep)
      return {
        background: `repeating-linear-gradient(0deg, transparent, transparent 2px, ${config.color}08 2px, ${config.color}08 4px)`,
      };
    } else if (special === 'labs') {
      // Labs pattern
      return {
        background: `repeating-linear-gradient(0deg, transparent, transparent 2px, ${config.color}10 2px, ${config.color}10 3px)`,
      };
    } else {
      // Default dot pattern
      return {
        backgroundImage: `radial-gradient(circle at 50% 50%, ${config.color} 1px, transparent 1px)`,
        backgroundSize: '12px 12px',
      };
    }
  };

  // Render corner accents based on element type
  const renderCorners = () => {
    const special = config.special;
    const cornerColor = { borderColor: config.color };

    if (special === 'fun') {
      // Fun: diagonal corners (top-left, bottom-right)
      return (
        <>
          <div className={styles.cornerTL} style={cornerColor} />
          <div className={clsx(styles.cornerTR, styles.cornerBR)} style={{ ...cornerColor, top: 'auto', bottom: '4px', right: '4px', borderLeft: 'none', borderTop: 'none', borderRight: '2px solid', borderBottom: '2px solid' }} />
        </>
      );
    } else if (special === 'terminal') {
      // Terminal: top corners with glow
      return (
        <>
          <div className={styles.cornerTL} style={{ ...cornerColor, filter: `drop-shadow(0 0 4px ${config.color})` }} />
          <div className={styles.cornerTR} style={{ ...cornerColor, filter: `drop-shadow(0 0 4px ${config.color})` }} />
        </>
      );
    } else if (special === 'mcl') {
      // MCL: chip pins on sides
      return (
        <>
          <div className={styles.chipPin} style={{ left: '0', top: '15%' }} />
          <div className={styles.chipPin} style={{ left: '0', top: '50%' }} />
          <div className={styles.chipPin} style={{ left: '0', top: '85%' }} />
          <div className={styles.chipPin} style={{ right: '0', top: '15%' }} />
          <div className={styles.chipPin} style={{ right: '0', top: '50%' }} />
          <div className={styles.chipPin} style={{ right: '0', top: '85%' }} />
        </>
      );
    } else if (special === 'labs') {
      // Labs: all four corners dimmed
      return (
        <>
          <div className={styles.cornerTL} style={{ ...cornerColor, opacity: 0.5 }} />
          <div className={styles.cornerTR} style={{ ...cornerColor, opacity: 0.5 }} />
          <div className={clsx(styles.cornerTL, styles.cornerBL)} style={{ ...cornerColor, opacity: 0.5, top: 'auto', bottom: '4px' }} />
          <div className={clsx(styles.cornerTR, styles.cornerBR)} style={{ ...cornerColor, opacity: 0.5, top: 'auto', bottom: '4px' }} />
        </>
      );
    } else {
      // Default: top corners only
      return (
        <>
          <div className={styles.cornerTL} style={cornerColor} />
          <div className={styles.cornerTR} style={cornerColor} />
        </>
      );
    }
  };

  return (
    <Link
      to={config.href}
      className={styles.elementLink}
    >
      <div
        className={cardClass}
        style={{
          borderColor: config.color,
          backgroundColor: config.bg,
        }}
      >
        {/* Pattern overlay */}
        <div
          className="absolute inset-0 opacity-15"
          style={getPatternStyle()}
        />

        {/* Corner accents */}
        {renderCorners()}

        {/* Atomic number */}
        <span className={styles.atomicNumber} style={{ color: config.color, opacity: 0.7 }}>
          {config.number}
        </span>

        {/* Symbol */}
        <div
          className={styles.elementSymbol}
          style={{
            color: config.color,
            fontFamily: ('font' in config ? config.font : undefined) || "'Crimson Pro', Georgia, serif",
            textShadow: (config.special === 'fun') ? `0 0 10px ${config.color}` : 'none',
            fontSize: size === 'lg' ? '2.5rem' : '1.8rem',
          }}
        >
          {config.symbol}
        </div>

        {/* Name */}
        <span className={styles.elementName} style={{ color: config.color, opacity: 0.8 }}>
          {config.name}
        </span>
      </div>
      <div className={styles.elementDesc}>
        {config.description}
      </div>
    </Link>
  );
}

function ElementGrid() {
  return (
    <section className={styles.elementsSection}>
      <div className="container">
        <div className={styles.sectionHeader}>
          <span>The Element Grid</span>
        </div>

        <p className={styles.elementsIntro}>
          The PCP ecosystem is organized as a periodic table of elements.
          Each element serves a distinct purpose, with its own color identity
          and domain of responsibility.
        </p>

        {/* Diamond Pattern Grid - P in center */}
        <div className={styles.elementGrid}>
          {/* Row 1: Fu and H */}
          <div className={styles.elementRow}>
            <ElementCard element="Fu" />
            <ElementCard element="H" />
          </div>

          {/* Row 2: D, P (center larger), Fn */}
          <div className={styles.elementRow}>
            <ElementCard element="D" />
            <ElementCard element="P" size="lg" />
            <ElementCard element="Fn" />
          </div>

          {/* Row 3: Lx and Ep */}
          <div className={styles.elementRow}>
            <ElementCard element="Lx" />
            <ElementCard element="Ep" />
          </div>

          {/* Row 4: M centered */}
          <div className={styles.elementRow}>
            <ElementCard element="M" />
          </div>
        </div>
      </div>
    </section>
  );
}

function Feature({title, description, icon}: {title: string; description: string; icon: string}) {
  return (
    <div className={clsx('col col--4')}>
      <div className={styles.feature}>
        <div className={styles.featureIcon}>{icon}</div>
        <div className="text--center padding-horiz--md">
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
      </div>
    </div>
  );
}

function HomepageFeatures() {
  return (
    <section className={styles.features}>
      <div className="container">
        <div className={styles.sectionHeader}>
          <span>Proposal Types</span>
        </div>

        <div className="row">
          <Feature
            icon="📋"
            title="Standards"
            description="Core protocol changes, new fields, breaking changes that affect all PCP implementations."
          />
          <Feature
            icon="🔌"
            title="Adapters"
            description="Platform extraction adapters for Twitter, GitHub, Discord, and new data sources."
          />
          <Feature
            icon="🧪"
            title="Experiments"
            description="Labs (Lx) proposals for experimental features before they graduate to stable."
          />
        </div>

        <div className="row" style={{marginTop: '1.5rem'}}>
          <Feature
            icon="💰"
            title="Funding"
            description="Fn proposals for treasury operations, grants, and ecosystem incentives."
          />
          <Feature
            icon="🤖"
            title="ML/AI"
            description="MCL proposals for machine learning models and consumer loops."
          />
          <Feature
            icon="🎮"
            title="Fun Stuff"
            description="Fu proposals for viral, social-first experiences that spread PCP adoption."
          />
        </div>
      </div>
    </section>
  );
}

function CodeExample() {
  const pepFrontmatter = `---
id: PEP-XXXX
title: Your Proposal Title
element: [P|Fu|H|Fn|Lx|D|Ep|M]
status: Draft|Active|Final|Rejected
created: YYYY-MM-DD
---

## Abstract
Brief summary of the proposal.

## Motivation
Why this change is needed.

## Specification
Technical details and implementation.

## Backwards Compatibility
Impact on existing .pcp files.

## Security Considerations
Any security implications.`;

  return (
    <section className={styles.codeSection}>
      <div className="container">
        <div className={styles.sectionHeader}>
          <span>Create a PEP</span>
        </div>

        <div className="row">
          <div className="col col--12">
            <div className={styles.codeCard}>
              <div className={styles.codeCardHeader}>
                <div className={styles.codeCardDots}>
                  <div className={clsx(styles.codeCardDot, styles.codeCardDotRed)}></div>
                  <div className={clsx(styles.codeCardDot, styles.codeCardDotYellow)}></div>
                  <div className={clsx(styles.codeCardDot, styles.codeCardDotGreen)}></div>
                </div>
                <div className={styles.codeCardMeta}>
                  <span>Template</span>
                  <span>pep-template.md</span>
                </div>
              </div>
              <div className={styles.codeCardContent}>
                <pre><code>{pepFrontmatter}</code></pre>
              </div>
            </div>
          </div>
        </div>

        <div style={{textAlign: 'center', marginTop: '2rem'}}>
          <Link
            className="button button--secondary button--lg"
            to="/overview">
            View All PEPs
          </Link>
        </div>
      </div>
    </section>
  );
}

function CTASection() {
  return (
    <section className={styles.ctaSection}>
      <div className="container" style={{ position: 'relative' }}>
        <h2>Ready to Extend the Protocol?</h2>
        <p>
          Browse existing proposals, submit your own, or join the discussion
          shaping the future of portable personality.
        </p>
        <div className={styles.ctaButtons}>
          <Link
            className={clsx('button', styles.ctaButton)}
            to="/overview">
            Browse PEPs
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginLeft: '0.5rem' }}>
              <line x1="5" y1="12" x2="19" y2="12"/>
              <polyline points="12 5 19 12 12 19"/>
            </svg>
          </Link>
          <Link
            className={clsx('button', styles.ctaButtonOutline)}
            to="https://pcp.sh/docs/intro">
            Core Documentation
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function PEPsHomepage(): JSX.Element {
  return (
    <Layout
      title="PEPs - PCP Enhancement Proposals"
      description="Extensions and variants of the core PCP Protocol"
    >
      <HomepageHero />
      <main style={{width: '100%'}}>
        <StatSection />
        <WhyPEPs />
        <ElementGrid />
        <HomepageFeatures />
        <CodeExample />
        <CTASection />
      </main>
    </Layout>
  );
}
