import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import styles from './index.module.css';

function HomepageHeader() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <header className={clsx('hero hero--primary', styles.heroBanner)}>
      <div className="container">
        {/* PCP Logo */}
        <div style={{
          width: '180px',
          height: '180px',
          margin: '0 auto 2rem',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%', opacity: '0.9' }}>
            <defs>
              <pattern id="dnaPatternHeader" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                <circle cx="10" cy="10" r="2" fill="#C9A86C"/>
                <line x1="10" y1="0" x2="10" y2="20" stroke="#C9A86C" strokeWidth="0.5"/>
              </pattern>
            </defs>
            <rect width="100" height="100" fill="url(#dnaPatternHeader)"/>
            <text x="50" y="62" textAnchor="middle" style={{
              fontSize: '38px',
              fontWeight: '800',
              fill: '#C9A86C',
              fontFamily: 'serif',
              letterSpacing: '0.05em',
              textShadow: '0 2px 10px rgba(201, 168, 108, 0.3)'
            }}>PCP</text>
          </svg>
        </div>

        <Heading as="h1" className="hero__title">
          Personality Characterization Protocol
        </Heading>
        <p className="hero__subtitle">{siteConfig.tagline}</p>

        <div className={styles.buttons}>
          <Link
            className="button button--secondary button--lg"
            to="/docs/quickstart">
            Quick Start
          </Link>
          <Link
            className="button button--outline button--lg"
            to="https://github.com/pcp-protocol/pcp-protocol"
            style={{marginLeft: '1rem'}}>
            View on GitHub
          </Link>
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
          <Stat number="20+" label="Platform Adapters" />
          <Stat number="100%" label="TypeScript" />
          <Stat number="V1+V2" label="Stable + Beta" />
          <Stat number="&infin;" label="Portable" />
        </div>
      </div>
    </section>
  );
}

function WhyPCP() {
  return (
    <section className={styles.whySection}>
      <div className="container">
        <Heading as="h2" style={{textAlign: 'center', marginBottom: '2rem'}}>
          Why PCP?
        </Heading>
        <div className="row">
          <div className="col col--6">
            <div style={{padding: '1.5rem', background: 'var(--ifm-background-surface-color)', borderRadius: '8px', marginBottom: '1rem'}}>
              <Heading as="h3">The Problem</Heading>
              <p>
                AI models generate generic responses by default. Every interaction feels the same.
                There's no standard way to capture, share, or reuse personality across systems.
              </p>
            </div>
          </div>
          <div className="col col--6">
            <div style={{padding: '1.5rem', background: 'var(--ifm-background-surface-color)', borderRadius: '8px', marginBottom: '1rem'}}>
              <Heading as="h3">The Solution</Heading>
              <p>
                PCP provides a standardized JSON format for personality profiles that works
                across any AI system. Extract once, use everywhere-with consistent, recognizable results.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Feature({title, description, icon}) {
  return (
    <div className={clsx('col col--4')}>
      <div className={styles.feature}>
        <div className="text--center padding-horiz--md">
          <div className={styles.featureIcon}>{icon}</div>
          <Heading as="h3">{title}</Heading>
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
        <div className="row">
          <Feature
            icon=""
            title="Extract Personality"
            description="Capture voice, tone, patterns, and domain knowledge from 20+ platforms with a single CLI command."
          />
          <Feature
            icon=""
            title="Portable Profiles"
            description="PCP files work across any AI system. Consistent responses, every time, everywhere."
          />
          <Feature
            icon=""
            title="Nuanced Control"
            description="Fine-grained personality dimensions from voice and tone to Big Five traits."
          />
        </div>

        <div className="row" style={{marginTop: '2rem'}}>
          <Feature
            icon=""
            title="Adapter Framework"
            description="TypeScript templates and extensible architecture for building custom platform adapters."
          />
          <Feature
            icon=""
            title="V2 Experimental"
            description="Big Five traits, linguistic markers, cognitive patterns-features graduate to stable when proven."
          />
          <Feature
            icon=""
            title="CLI & SDK"
            description="Command-line tools for rapid iteration, plus a fully-typed TypeScript SDK."
          />
        </div>
      </div>
    </section>
  );
}

function CodeExample() {
  const bashCode = `# Install CLI
npm install -g @pcp/cli

# Extract personality from your platforms
pcp extract --twitter --github -o me.pcp.json

# Chat with your personality
pcp chat me.pcp.json`;

  const tsCode = `import { PCPReader } from '@pcp/core'

const reader = await PCPReader.fromFile('./profile.pcp.json')

const response = await reader.respond(
  "What's your take on TypeScript?"
)

console.log(response.content)`;

  return (
    <section style={{background: 'var(--ifm-background-surface-color)', padding: '4rem 0'}}>
      <div className="container">
        <Heading as="h2" style={{textAlign: 'center', marginBottom: '2rem'}}>
          Get Started in Minutes
        </Heading>
        <div className="row">
          <div className="col col--6">
            <Heading as="h3">CLI</Heading>
            <pre style={{background: '#1a1a2e', padding: '1rem', borderRadius: '8px'}}><code className="language-bash">{bashCode}</code></pre>
          </div>
          <div className="col col--6">
            <Heading as="h3">SDK</Heading>
            <pre style={{background: '#1a1a2e', padding: '1rem', borderRadius: '8px'}}><code className="language-typescript">{tsCode}</code></pre>
          </div>
        </div>
        <div style={{textAlign: 'center', marginTop: '2rem'}}>
          <Link
            className="button button--secondary button--lg"
            to="/docs/quickstart">
            Full Documentation
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout
      title={siteConfig.title}
      description="A standardized format for capturing, storing, and consuming human personality traits for AI generation.">
      <HomepageHeader />
      <main style={{width: '100%'}}>
        <StatSection />
        <WhyPCP />
        <HomepageFeatures />
        <CodeExample />
      </main>
    </Layout>
  );
}
