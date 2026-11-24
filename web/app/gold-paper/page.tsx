'use client'

import { useEffect, useRef } from 'react'
import './gold-paper.css'
import Link from 'next/link'
import { ArrowLeft, Shield, Cloud, Gamepad2, Users, Building2, Zap } from 'lucide-react'

export default function GoldPaperPage() {
  const progressRef = useRef<HTMLDivElement>(null)
  const gradientRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Scroll progress indicator
    const handleScroll = () => {
      if (progressRef.current) {
        const scrollTop = window.scrollY
        const docHeight = document.documentElement.scrollHeight - window.innerHeight
        const progress = scrollTop / docHeight
        progressRef.current.style.transform = `scaleX(${progress})`
      }
    }

    // Parallax effect on gradient
    const handleMouseMove = (e: MouseEvent) => {
      if (gradientRef.current) {
        const x = (e.clientX / window.innerWidth - 0.5) * 20
        const y = (e.clientY / window.innerHeight - 0.5) * 20
        gradientRef.current.style.transform = `translate(${x}px, ${y}px)`
      }
    }

    // Intersection Observer for scroll-triggered animations
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
          }
        })
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    )

    document.querySelectorAll('.gold-section').forEach((section) => {
      observer.observe(section)
    })

    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('mousemove', handleMouseMove, { passive: true })

    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('mousemove', handleMouseMove)
      observer.disconnect()
    }
  }, [])

  return (
    <div className="gold-paper">
      {/* Background layers */}
      <div className="gold-gradient" ref={gradientRef} />
      <div className="gold-gradient-parallax" />
      <div className="gold-shimmer" />
      <div className="gold-shimmer-2" />
      <div className="gold-lines" />

      {/* Floating gold particles */}
      <div className="gold-particles">
        {[...Array(15)].map((_, i) => (
          <div key={i} className="gold-particle" />
        ))}
      </div>

      {/* Scroll progress indicator */}
      <div className="gold-progress" ref={progressRef} />

      {/* Decorative corners */}
      <div className="gold-corner gold-corner--tl">
        <svg viewBox="0 0 80 80">
          <path d="M0 80 L0 0 L80 0" />
          <path d="M0 60 L0 20 L20 0" style={{ opacity: 0.5 }} />
        </svg>
      </div>
      <div className="gold-corner gold-corner--tr">
        <svg viewBox="0 0 80 80">
          <path d="M0 80 L0 0 L80 0" />
          <path d="M0 60 L0 20 L20 0" style={{ opacity: 0.5 }} />
        </svg>
      </div>
      <div className="gold-corner gold-corner--bl">
        <svg viewBox="0 0 80 80">
          <path d="M0 80 L0 0 L80 0" />
          <path d="M0 60 L0 20 L20 0" style={{ opacity: 0.5 }} />
        </svg>
      </div>
      <div className="gold-corner gold-corner--br">
        <svg viewBox="0 0 80 80">
          <path d="M0 80 L0 0 L80 0" />
          <path d="M0 60 L0 20 L20 0" style={{ opacity: 0.5 }} />
        </svg>
      </div>

      {/* Navigation */}
      <nav className="gold-nav">
        <Link href="/" className="gold-nav-link">
          <ArrowLeft />
          Back to Idiomark
        </Link>
      </nav>

      {/* Main content */}
      <main className="gold-content">
        {/* Header */}
        <header className="gold-header gold-animate">
          <h1 className="gold-title">
            Idiomark
            <span className="gold-title-accent">Gold Paper</span>
          </h1>
          <div className="gold-meta">
            <span className="gold-meta-item">Ecosystem Structure</span>
            <span className="gold-meta-divider" />
            <span className="gold-meta-item">February 2026</span>
            <span className="gold-meta-divider" />
            <span className="gold-meta-item">Version 1.0</span>
          </div>
        </header>

        {/* The Problem */}
        <section className="gold-section">
          <div className="gold-section-header">
            <div className="gold-section-number" data-number="01">01</div>
            <h2 className="gold-section-title">The Problem</h2>
          </div>
          <div className="gold-body">
            <p className="gold-drop-cap">
              Every platform has <span className="gold-highlight">a version of you</span>.
              Twitter knows your voice. GitHub knows your code. LinkedIn knows your career.
              They own it. You don't.
            </p>
            <p>
              Your digital identity is <strong>fragmented</strong> across walled gardens,
              <strong> owned</strong> by platforms you don't control, and
              <strong> locked</strong> behind APIs that can change or disappear.
            </p>
            <p>
              When you apply for a job, you fill out the same forms. When you use AI, it doesn't
              know how you communicate. When platforms shut down, your data dies with them.
            </p>
          </div>
        </section>

        {/* Why Idiomark */}
        <section className="gold-section">
          <div className="gold-section-header">
            <div className="gold-section-number" data-number="02">02</div>
            <h2 className="gold-section-title">Why Idiomark</h2>
          </div>
          <div className="gold-body">
            <p>
              <span className="gold-highlight">Idiomark doesn't create a new identity. It captures the one that already exists.</span>
            </p>
            <p>
              The Personality Characterization Protocol extracts your communication patterns
              from the platforms you already use, unifies them into a single portable file,
              and gives you <strong>ownership</strong> over your digital personality.
            </p>
            <blockquote className="gold-quote">
              Idiomark is the <strong>gold standard</strong> for digital personality —
              the definitive format for capturing, representing, and porting human communication
              across platforms and AI systems.
            </blockquote>
            <p>
              This is the middle ground between <strong>Web2 convenience</strong> (no crypto wallet required)
              and <strong>Web3 sovereignty</strong> (you own your data). The bridge for normal people
              to enter the decentralized future.
            </p>
          </div>
        </section>

        {/* The Bigger Vision: Authenticity in the Synthetic Era */}
        <section className="gold-section">
          <div className="gold-section-header">
            <div className="gold-section-number" data-number="03">03</div>
            <h2 className="gold-section-title">The Bigger Vision: Authenticity in the Synthetic Era</h2>
          </div>
          <div className="gold-body">
            <p className="gold-drop-cap">
              We're entering an age where AI can generate <span className="gold-highlight">anything</span>:
              text, images, video, audio, even entire personalities.
            </p>
            <p>
              But with this power comes a new problem: <strong>How do you prove something is genuinely <em>you</em>?</strong>
            </p>
            <p>
              Today, authenticity is broken:
            </p>
            <ul>
              <li>Anyone can clone your voice</li>
              <li>Anyone can fake your writing style</li>
              <li>Anyone can generate content in your name</li>
              <li>Platforms own your identity, not you</li>
            </ul>
          </div>

          <div className="gold-body">
            <p style={{ marginTop: 'var(--space-lg)' }}>
              Idiomark introduces <span className="gold-highlight">cryptographic personality signatures</span> —
              a way to attest that content came from your unique personality profile.
            </p>
            <p>
              This is the foundation for:
            </p>
            <ul>
              <li>Proving human vs. AI-generated content</li>
              <li>Verifiable authenticity in a synthetic world</li>
              <li>User-owned identity that can't be faked</li>
            </ul>
          </div>

          <div className="gold-body">
            <blockquote className="gold-quote" style={{ marginTop: 'var(--space-lg)' }}>
              The practical entry point? Universal forms — job applications, loan applications,
              anywhere you need to prove who you are. But the <strong>vision</strong> is infrastructure
              for the synthetic era.
            </blockquote>
            <p style={{ marginTop: 'var(--space-lg)' }}>
              Idiomark is the <strong>authenticity layer</strong> for the age of AI.
            </p>
          </div>
        </section>

        {/* Executive Summary */}
        <section className="gold-section">
          <div className="gold-section-header">
            <div className="gold-section-number" data-number="04">04</div>
            <h2 className="gold-section-title">Executive Summary</h2>
          </div>
          <div className="gold-body">
            <p className="gold-drop-cap">
              <strong>Idiomark-Fun</strong> becomes a <strong>community project</strong> (MIT license, stateless, fun-focused)
              while <strong>Idiomark Cloud</strong> remains <strong>commercial</strong> (stateful, accounts, sync).
              Both live in the same monorepo and share the core extraction infrastructure.
            </p>
            <p>
              This is the <span className="gold-highlight">Red Hat model</span> applied to personality extraction:
              give away the open source, sell the hosted service. Build trust through transparency,
              capture value through convenience.
            </p>
          </div>
        </section>

        {/* Three Pillars */}
        <section className="gold-section">
          <div className="gold-section-header">
            <div className="gold-section-number" data-number="05">05</div>
            <h2 className="gold-section-title">The Three Pillars</h2>
          </div>
          <div className="gold-body">
            <p>
              The Idiomark ecosystem is built on three distinct pillars, each serving a different audience
              with different needs. Together they form a complete picture of portable identity.
            </p>
          </div>

          <div className="gold-pillars">
            {/* Protocol */}
            <div className="gold-pillar">
              <div className="gold-pillar-icon">
                <Shield className="w-8 h-8" />
              </div>
              <h3 className="gold-pillar-title">Idiomark</h3>
              <p className="gold-pillar-subtitle">Core v1 — The Foundation</p>
              <ul className="gold-pillar-list">
                <li>Serious & Stable</li>
                <li>Specification First</li>
                <li>MIT Licensed</li>
                <li>You Steward</li>
              </ul>
            </div>

            {/* Fun */}
            <div className="gold-pillar">
              <div className="gold-pillar-icon">
                <Gamepad2 className="w-8 h-8" />
              </div>
              <h3 className="gold-pillar-title">Idiomark Fun</h3>
              <p className="gold-pillar-subtitle">Community — The Hook</p>
              <ul className="gold-pillar-list">
                <li>Playful & Viral</li>
                <li>Stateless by Design</li>
                <li>Community Owned</li>
                <li>You Lead</li>
              </ul>
            </div>

            {/* Cloud */}
            <div className="gold-pillar">
              <div className="gold-pillar-icon">
                <Cloud className="w-8 h-8" />
              </div>
              <h3 className="gold-pillar-title">Idiomark Cloud</h3>
              <p className="gold-pillar-subtitle">Commercial — The Product</p>
              <ul className="gold-pillar-list">
                <li>Practical & Reliable</li>
                <li>Account Storage</li>
                <li>Subscription Model</li>
                <li>You Own</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Void Section - Architecture */}
        <section className="gold-void-section gold-section">
          <div className="gold-section-header">
            <div className="gold-section-number" data-number="06" style={{ color: 'rgba(201, 168, 108, 0.15)', WebkitTextStroke: '1px rgba(201, 168, 108, 0.25)' }}>06</div>
            <h2 className="gold-section-title">Package Architecture</h2>
          </div>
          <div className="gold-body">
            <p>
              <strong>Core Layer (MIT, Shared)</strong> — The extraction engine, protocol validation,
              and platform adapters. This is the intellectual property that powers everything.
            </p>
          </div>

          <div className="gold-diagram">{`┌─────────────────────────────────────────────────────────────┐
│                    CORE LAYER (MIT)                          │
│  @idiomark/core │ @idiomark/extraction-service │ @idiomark/adapters/*      │
└─────────────────────┬───────────────────────────────────────┘
                      │
          ┌───────────┴───────────┐
          ▼                       ▼
┌─────────────────────┐   ┌─────────────────────┐
│   FUN LAYER (MIT)   │   │  CLOUD (COMMERCIAL) │
│  @idiomark/fun-api       │   │  @idiomark/api           │
│  @idiomark/fun-web       │   │  @idiomark/extension     │
│                     │   │                     │
│  + Roasts           │   │  + Accounts         │
│  + Facts            │   │  + Storage          │
│  + Spiciness        │   │  + Identity         │
│  + Stateless        │   │  + Sync             │
└─────────────────────┘   └─────────────────────┘`}</div>

          <div className="gold-body">
            <p>
              <strong>Both Fun and Cloud</strong> use the same extraction engine.
              Different wrappers for different audiences:
              Fun adds personality (roasts, facts, spiciness),
              Cloud adds persistence (storage, identity, sync).
            </p>
          </div>
        </section>

        {/* The Bridge */}
        <section className="gold-section">
          <div className="gold-section-header">
            <div className="gold-section-number" data-number="07">07</div>
            <h2 className="gold-section-title">The Fun-Cloud Bridge</h2>
          </div>
          <div className="gold-body">
            <p>
              The self-sovereign identity flow creates a natural bridge from Fun to Cloud.
              No email. No password. The profile IS the identity.
            </p>
          </div>

          <blockquote className="gold-quote">
            User visits Fun, extracts personality, generates Idiomark file with cryptographic identity,
            clicks Save to Cloud, and Cloud recognizes them instantly. The key is the account.
          </blockquote>

          <div className="gold-body">
            <p>
              This is not a funnel. It's an <span className="gold-highlight">escalator</span> — users can step off at any floor.
              Fun is a complete product. Cloud is a premium upgrade for those who want it.
            </p>
          </div>
        </section>

        {/* Governance */}
        <section className="gold-section">
          <div className="gold-section-header">
            <div className="gold-section-number" data-number="08">08</div>
            <h2 className="gold-section-title">Governance Model</h2>
          </div>
          <div className="gold-body">
            <p>
              <strong>Current: BDFL</strong> (Benevolent Dictator For Life) — the pragmatic choice
              for a project with no community yet. No community means no governance problem.
            </p>
          </div>

          <table className="gold-table">
            <thead>
              <tr>
                <th>Layer</th>
                <th>Decisions By</th>
                <th>Community Input</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Protocol</strong></td>
                <td>Project Lead</td>
                <td>RFC Process</td>
              </tr>
              <tr>
                <td><strong>Fun</strong></td>
                <td>Project Lead</td>
                <td>PRs Welcome</td>
              </tr>
              <tr>
                <td><strong>Cloud</strong></td>
                <td>Project Lead</td>
                <td>N/A (Commercial)</td>
              </tr>
            </tbody>
          </table>

          <div className="gold-body">
            <p>
              <strong>Future: Idiomark Foundation</strong> — when community matures (50+ active contributors),
              form a non-profit. Transfer protocol + fun governance. Cloud remains commercial.
              Earn trust first, formalize later.
            </p>
          </div>
        </section>

        {/* Revenue Model */}
        <section className="gold-section">
          <div className="gold-section-header">
            <div className="gold-section-number" data-number="09">09</div>
            <h2 className="gold-section-title">Revenue Model</h2>
          </div>

          <div className="gold-pillars" style={{ marginTop: 'var(--space-2xl)' }}>
            <div className="gold-pillar">
              <div className="gold-pillar-icon">
                <Users className="w-8 h-8" />
              </div>
              <h3 className="gold-pillar-title">Fun = Marketing</h3>
              <p className="gold-pillar-subtitle">Costs money, builds ecosystem</p>
              <ul className="gold-pillar-list">
                <li>Free marketing</li>
                <li>Developer onboarding</li>
                <li>Viral "roast me" shares</li>
              </ul>
            </div>

            <div className="gold-pillar">
              <div className="gold-pillar-icon">
                <Building2 className="w-8 h-8" />
              </div>
              <h3 className="gold-pillar-title">Cloud = Revenue</h3>
              <p className="gold-pillar-subtitle">$9/mo subscriptions</p>
              <ul className="gold-pillar-list">
                <li>Self-sovereign identity</li>
                <li>Cross-device sync</li>
                <li>Priority extraction</li>
              </ul>
            </div>

            <div className="gold-pillar">
              <div className="gold-pillar-icon">
                <Zap className="w-8 h-8" />
              </div>
              <h3 className="gold-pillar-title">Speed = Moat</h3>
              <p className="gold-pillar-subtitle">First-mover advantage</p>
              <ul className="gold-pillar-list">
                <li>Brand recognition</li>
                <li>Reference implementation</li>
                <li>Community trust</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Decision Log */}
        <section className="gold-section">
          <div className="gold-section-header">
            <div className="gold-section-number" data-number="10">10</div>
            <h2 className="gold-section-title">Decision Log</h2>
          </div>

          <table className="gold-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Decision</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>2026-02-17</td>
                <td>Idiomark-Fun becomes community project, MIT license</td>
              </tr>
              <tr>
                <td>2026-02-17</td>
                <td>Fun stays in monorepo (shared extraction)</td>
              </tr>
              <tr>
                <td>2026-02-17</td>
                <td>Project lead continues leading Fun until community matures</td>
              </tr>
              <tr>
                <td>2026-02-17</td>
                <td>Cloud is separate commercial layer</td>
              </tr>
              <tr>
                <td>2026-02-17</td>
                <td>Foundation formation deferred until community exists</td>
              </tr>
              <tr>
                <td>2026-02-17</td>
                <td><strong>MIT the whole chain</strong>: fun-api, fun-web, extraction-service, adapters, core</td>
              </tr>
              <tr>
                <td>2026-02-17</td>
                <td>Accept competition risk; focus on speed and first-mover advantage</td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* Rationale */}
        <section className="gold-section">
          <div className="gold-section-header">
            <div className="gold-section-number" data-number="11">11</div>
            <h2 className="gold-section-title">Rationale for Full MIT</h2>
          </div>
          <div className="gold-body">
            <p>
              <strong>Big tech already knows.</strong> If Google or Meta wanted this, they'd build it.
              They don't need our code — they need our vision.
            </p>
            <p>
              <strong>Speed is the moat.</strong> Being open + fast beats being closed + paranoid.
              The community can fork, but they can't fork your momentum.
            </p>
            <p>
              <strong>Brand advantage.</strong> Original implementation = reference implementation.
              When people think Idiomark, they think this project.
            </p>
            <p>
              <strong>Cloud is the business.</strong> Fun is marketing. Cloud is revenue.
              Give away the razor, sell the blades.
            </p>
          </div>
        </section>

        {/* Technical Specifications */}
        <section className="gold-section">
          <div className="gold-section-header">
            <div className="gold-section-number" data-number="12">12</div>
            <h2 className="gold-section-title">Technical Specifications</h2>
          </div>
          <div className="gold-body">
            <p>
              The Idiomark is formally specified through <span className="gold-highlight">PCIPs</span> —
              Idiomark Implementation Proposals. These documents define everything from the core protocol
              to file formats, security model, and extensions.
            </p>
          </div>

          <table className="gold-table">
            <thead>
              <tr>
                <th>PCIP</th>
                <th>Title</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>PCIP-0</strong></td>
                <td>Process & Guidelines</td>
                <td>How PCIPs work, acceptance criteria, governance</td>
              </tr>
              <tr>
                <td><strong>PCIP-1</strong></td>
                <td>Core Protocol</td>
                <td>Five-dimension personality model, extraction process</td>
              </tr>
              <tr>
                <td><strong>PCIP-2</strong></td>
                <td>File Format</td>
                <td>.idiomark JSON structure, validation, versioning</td>
              </tr>
              <tr>
                <td><strong>PCIP-3</strong></td>
                <td>Security Model</td>
                <td>Threat model, guarantees, privacy properties, cryptography</td>
              </tr>
            </tbody>
          </table>

          <div className="gold-body" style={{ marginTop: 'var(--space-lg)' }}>
            <p>
              <strong>Personality Model (PCIP-1)</strong> defines five dimensions:
              Voice (how you communicate), Patterns (statistical habits),
              Domains (expertise), Values (beliefs), and Knowledge (entities).
            </p>
            <p>
              <strong>File Format (PCIP-2)</strong> specifies the portable .idiomark container —
              a JSON file you own, can audit, and control access to.
            </p>
            <p>
              <strong>Security (PCIP-3)</strong> ensures cryptographic integrity,
              user ownership, consent requirements, and revocability.
            </p>
          </div>

          <div className="gold-body" style={{ marginTop: 'var(--space-lg)' }}>
            <p className="gold-highlight" style={{ textAlign: 'center' }}>
              View all specifications at: <code>github.com/idiomark/idiomarkengine/specs</code>
            </p>
          </div>
        </section>

        {/* Footer */}
        <footer className="gold-footer gold-section">
          <p className="gold-footer-text">Idiomark Team</p>
          <p className="gold-footer-text" style={{ marginTop: 'var(--space-xs)' }}>February 2026</p>
          <div className="gold-barcode">5901234123457</div>
        </footer>
      </main>
    </div>
  )
}
