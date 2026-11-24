'use client'

import { useEffect, useRef } from 'react'
import './whitepaper.css'
import Link from 'next/link'
import { ArrowLeft, FileText, Shield, Zap, Lock, Globe, Code, Download } from 'lucide-react'

export default function WhitepaperPage() {
  const tocRef = useRef<HTMLDivElement>(null)
  const activeSectionRef = useRef<string>('')

  const handleDownloadPDF = () => {
    window.print()
  }

  useEffect(() => {
    // Table of contents highlighting
    const sections = document.querySelectorAll('.wp-section')
    const tocLinks = document.querySelectorAll('.wp-toc-link')

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id')
            if (id && id !== activeSectionRef.current) {
              activeSectionRef.current = id
              tocLinks.forEach((link) => {
                link.classList.remove('wp-toc-link--active')
                if (link.getAttribute('href') === `#${id}`) {
                  link.classList.add('wp-toc-link--active')
                }
              })
            }
          }
        })
      },
      { threshold: 0.3, rootMargin: '-100px 0px -70% 0px' }
    )

    sections.forEach((section) => observer.observe(section))

    // Smooth scroll for TOC links
    tocLinks.forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault()
        const href = link.getAttribute('href')
        if (href) {
          const target = document.querySelector(href)
          if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }
        }
      })
    })

    return () => observer.disconnect()
  }, [])

  return (
    <div className="wp-container">
      {/* Navigation */}
      <nav className="wp-nav">
        <Link href="/" className="wp-nav-link">
          <ArrowLeft className="w-4 h-4" />
          Back to Idiomark
        </Link>
        <button onClick={handleDownloadPDF} className="wp-download-btn">
          <Download className="w-4 h-4" />
          Download PDF
        </button>
      </nav>

      {/* Table of Contents - Sidebar */}
      <aside className="wp-toc" ref={tocRef}>
        <div className="wp-toc-header">
          <FileText className="w-5 h-5" />
          <span>Contents</span>
        </div>
        <nav className="wp-toc-nav">
          <a href="#abstract" className="wp-toc-link wp-toc-link--active">Abstract</a>
          <a href="#introduction" className="wp-toc-link">1. Introduction</a>
          <a href="#protocol" className="wp-toc-link">2. The Idiomark</a>
          <a href="#architecture" className="wp-toc-link">3. Architecture</a>
          <a href="#bitcoin-parallel" className="wp-toc-link">4. The Bitcoin Parallel</a>
          <a href="#use-cases" className="wp-toc-link">5. Use Cases</a>
          <a href="#security" className="wp-toc-link">6. Security Model</a>
          <a href="#implementation" className="wp-toc-link">7. Implementation</a>
          <a href="#conclusion" className="wp-toc-link">8. Conclusion</a>
          <a href="#references" className="wp-toc-link">References</a>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="wp-content">
        {/* Header */}
        <header className="wp-header">
          <div className="wp-badge">INTERNAL DRAFT</div>
          <h1 className="wp-title">
            Idiomark: The Universal Claim Registry
          </h1>
          <p className="wp-subtitle">The Bitcoin for Identity</p>
          <div className="wp-meta">
            <span>February 2025</span>
            <span>•</span>
            <span>Version 1.0</span>
            <span>•</span>
            <span>Internal Review</span>
          </div>
        </header>

        {/* Abstract */}
        <section id="abstract" className="wp-section">
          <h2 className="wp-section-title">Abstract</h2>
          <div className="wp-body">
            <p>
              We present a protocol for trustless entity claim portability across digital systems. Idiomark (Portable Claims Protocol) enables any entity — human, organization, or artificial intelligence — to create, sign, and transport claims about themselves without platform dependency. The protocol combines cryptographic verification, federated storage, and per-claim consent to create a universal registry where entities control their own identity. We demonstrate that Idiomark solves the identity lock-in problem using the same trust-minimizing principles that made Bitcoin successful for value transfer, and show practical applications in AI personalization, cross-platform identity, and verifiable credentials.
            </p>
          </div>
        </section>

        {/* 1. Introduction */}
        <section id="introduction" className="wp-section">
          <h2 className="wp-section-title">1. Introduction</h2>

          <h3 className="wp-subsection-title">1.1 The Identity Lock-In Problem</h3>
          <div className="wp-body">
            <p>
              Digital identity is fragmented. An individual's identity exists as partial copies across dozens of platforms: social media profiles, professional networks, gaming accounts, health records, financial services, and more. Each copy is permanent. Each platform maintains its own silo. Leaving a platform means leaving your identity behind.
            </p>
            <p>
              The problem intensifies with artificial intelligence. AI systems have no persistent memory of "who you are" across interactions. Each conversation starts fresh. Personalization requires providing context repeatedly, with no standard format and no portability between systems.
            </p>
            <p>
              Current solutions are inadequate:
            </p>
            <ul>
              <li><strong>Platform exports</strong> are one-way, non-verifiable, and unusable by other systems</li>
              <li><strong>OAuth/OpenID</strong> provide authentication but not portable identity data</li>
              <li><strong>Self-sovereign identity (SSI)</strong> systems are complex, fragmented, and lack adoption</li>
              <li><strong>Identity providers</strong> solve corporate authentication, not individual portability</li>
            </ul>
          </div>

          <h3 className="wp-subsection-title">1.2 The Core Insight</h3>
          <div className="wp-body">
            <p>
              Identity is not a single credential — it is a collection of <strong>claims</strong> about an entity. A claim is any statement that can be made and verified:
            </p>
            <div className="wp-code-block">
              <code>{`{"formality": 0.72}`}</code> — this person writes formally
            </div>
            <div className="wp-code-block">
              <code>{`{"languages": ["TypeScript", "Rust"]}`}</code> — this person codes in these languages
            </div>
            <div className="wp-code-block">
              <code>{`{"clearance": "secret"}`}</code> — this person has this security clearance
            </div>
            <p>
              The problem is not that claims don't exist — they exist everywhere. The problem is that claims are:
            </p>
            <ol>
              <li><strong>Trapped</strong> in platform silos</li>
              <li><strong>Non-portable</strong> across systems</li>
              <li><strong>Non-verifiable</strong> without platform involvement</li>
              <li><strong>Non-consensual</strong> — users control neither access nor usage</li>
            </ol>
          </div>

          <h3 className="wp-subsection-title">1.3 The Idiomark Approach</h3>
          <div className="wp-body">
            <p>
              Idiomark introduces a simple primitive: a <strong>portable claim bundle</strong> that any entity can create, sign, and transport across any digital system. The protocol provides:
            </p>
            <ul>
              <li><strong>A standard format</strong> for representing claims about any entity</li>
              <li><strong>Cryptographic verification</strong> that proves claims originated from the entity</li>
              <li><strong>Federated storage</strong> so claims live where they make sense (personal, corporate, provider)</li>
              <li><strong>Per-claim consent</strong> so entities control who sees what</li>
              <li><strong>A URI scheme</strong> (<code>idiomark://</code>) for resolving any entity's claims</li>
            </ul>
            <blockquote className="wp-blockquote">
              The result: a <strong>universal claim registry</strong> where identity is not stored in any one place but flows between systems as needed, controlled by the entity it describes.
            </blockquote>
          </div>
        </section>

        {/* 2. The Idiomark */}
        <section id="protocol" className="wp-section">
          <h2 className="wp-section-title">2. The Idiomark</h2>

          <h3 className="wp-subsection-title">2.1 Core Primitive: The Portable Claim</h3>
          <div className="wp-body">
            <p>A portable claim has four components:</p>
          </div>
          <div className="wp-code-block wp-code-block--large">
            <pre>{`{
  "claim": "voice.formality",
  "value": 0.72,
  "source": "twitter",
  "evidence_count": 2847,
  "timestamp": "2025-02-22T12:00:00Z",
  "signature": "ed25519_signature_here"
}`}</pre>
          </div>
          <div className="wp-body">
            <ul>
              <li><strong>Claim path</strong> — what the claim is about (using dot notation)</li>
              <li><strong>Value</strong> — the claim's value (scalar, string, array, object)</li>
              <li><strong>Provenance</strong> — where the claim came from, how much evidence supports it</li>
              <li><strong>Signature</strong> — cryptographic proof the claim is from the entity</li>
            </ul>
            <p>
              Claims are organized into <strong>PEP</strong> (Portable Entity Profile) sections:
            </p>
            <ul>
              <li><strong>PEP-P</strong> — Personality traits (voice, patterns, domains)</li>
              <li><strong>PEP-D</strong> — Developer profile (languages, frameworks, contributions)</li>
              <li><strong>PEP-G</strong> — Gaming identity (playstyle, achievements, preferences)</li>
              <li><strong>PEP-H</strong> — Health data (biometrics, wellness, medical records)</li>
              <li><strong>PEP-*</strong> — Any domain can define its own extension</li>
            </ul>
          </div>

          <h3 className="wp-subsection-title">2.2 The .idiomark File</h3>
          <div className="wp-body">
            <p>Claims are bundled into a <code>.idiomark</code> file — a signed, versioned, portable container:</p>
          </div>
          <div className="wp-diagram">
            <pre>{`.idiomark FILE STRUCTURE
├── HEADER
│   ├── version: "2.0"
│   ├── entity_id: "idiomark://entity/usr_abc123"
│   ├── created_at: "2025-02-22T12:00:00Z"
│   └── signature: Ed25519
├── PEP-P SECTION
│   ├── voice: {formality, humor, verbosity, ...}
│   ├── patterns: {peak_hours, response_style, ...}
│   └── domains: {expertise_areas, interests, ...}
├── PEP-D SECTION
│   ├── languages: [{name, years, proficiency}, ...]
│   ├── frameworks: [...]
│   └── contributions: [{repo, role, impact}, ...]
├── PEP-G SECTION (optional)
├── PEP-H SECTION (optional)
└── CRYPTOGRAPHIC FOOTER
    ├── file_hash: SHA-256
    ├── signature: Ed25519
    └── public_key: ed25519_pubkey`}</pre>
          </div>
          <div className="wp-body">
            <p>The <code>.idiomark</code> file is:</p>
            <ul>
              <li><strong>Self-verifying</strong> — signatures prove integrity</li>
              <li><strong>Incremental</strong> — new versions don't invalidate old ones</li>
              <li><strong>Partial</strong> — sections can be shared independently</li>
              <li><strong>Extensible</strong> — new PEP types can be added without breaking compatibility</li>
            </ul>
          </div>

          <h3 className="wp-subsection-title">2.3 URI Scheme and Resolution</h3>
          <div className="wp-body">
            <p>Every entity has a globally unique address:</p>
            <div className="wp-code-block">
              <code>idiomark://entity/&lt;id&gt;</code> → Humans<br />
              <code>idiomark://org/&lt;id&gt;</code> → Organizations<br />
              <code>idiomark://agent/&lt;id&gt;</code> → AI agents
            </div>
            <p>
              The <strong>Idiomark Orchestrator</strong> resolves these addresses:
            </p>
          </div>
          <div className="wp-diagram">
            <pre>{`GET idiomark://entity/usr_abc123
→ Returns: Storage endpoint(s), DID document, consent policy
→ Fetch: Signed .idiomark file from storage
→ Verify: Cryptographic signature
→ Filter: Apply consent policy (per-claim, per-requester)
→ Return: Only allowed claims to requester`}</pre>
          </div>
        </section>

        {/* 3. Architecture */}
        <section id="architecture" className="wp-section">
          <h2 className="wp-section-title">3. Architecture</h2>

          <h3 className="wp-subsection-title">3.1 Four-Layer Model</h3>
          <div className="wp-diagram">
            <pre>{`┌─────────────────────────────────────────────┐
│        CONSUMPTION LAYER                  │
│   AI systems, apps, services query claims│
├─────────────────────────────────────────────┤
│       ORCHESTRATION LAYER                   │
│  idiomark:// resolver, consent, federation       │
├─────────────────────────────────────────────┤
│          RUNTIME LAYER                      │
│   Storage, sync, encryption, identity       │
├─────────────────────────────────────────────┤
│         CREATION LAYER                      │
│   59+ adapters, extractor, analyzer         │
├─────────────────────────────────────────────┤
│          WEB2 SOURCES                       │
│   Twitter, GitHub, LinkedIn, Reddit, etc.  │
└─────────────────────────────────────────────┘`}</pre>
          </div>

          <h3 className="wp-subsection-title">3.2 Federated Storage</h3>
          <div className="wp-body">
            <p>A <code>.idiomark</code> file can live anywhere:</p>
            <ul>
              <li><strong>PERSONAL NODE:</strong> <code>idiomark.cloud/usr_abc123</code> (user-controlled)</li>
              <li><strong>CORPORATE NODE:</strong> <code>node.acme-corp.com/identity</code> (employer-controlled)</li>
              <li><strong>HEALTHCARE NODE:</strong> <code>node.provider.health/abc123</code> (provider-controlled)</li>
              <li><strong>DECENTRALIZED:</strong> IPFS content-addressed storage</li>
              <li><strong>BACKUP:</strong> S3, R2, local filesystem (redundancy)</li>
            </ul>
            <p>
              The <strong>Federation Manager</strong> merges claims across all authorized nodes into a unified view, respecting each node's sharing policies.
            </p>
          </div>

          <h3 className="wp-subsection-title">3.3 Consent Engine</h3>
          <div className="wp-body">
            <p>Privacy is per-claim, per-requester, and policy-driven:</p>
          </div>
          <div className="wp-code-block wp-code-block--large">
            <pre>{`CONSENT POLICY EXAMPLE:
PEP-P (Personality):
  global: ALLOW with rate_limit=1000/day
  category: creative_writing_ai → ALLOW
  category: hr_and_hiring → DENY
  requester: claude.ai → ALLOW
  requester: "*": ALLOW (public fields only)

PEP-H (Health):
  global: DENY
  emergency_override: ALLOW if emergency=true
  requester: wellness.app → ALLOW (user-approved)`}</pre>
          </div>
        </section>

        {/* 4. The Bitcoin Parallel */}
        <section id="bitcoin-parallel" className="wp-section">
          <h2 className="wp-section-title">4. The Bitcoin Parallel</h2>

          <h3 className="wp-subsection-title">4.1 Problem Equivalence</h3>
          <div className="wp-table-wrapper">
            <table className="wp-table">
              <thead>
                <tr>
                  <th>Bitcoin Problem</th>
                  <th>Idiomark Problem</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Double-spend requires trusted banks</td>
                  <td>Identity portability requires trusted platforms</td>
                </tr>
                <tr>
                  <td>Value is trapped in financial institutions</td>
                  <td>Identity is trapped in walled gardens</td>
                </tr>
                <tr>
                  <td>Users don't control their own money</td>
                  <td>Users don't control their own identity</td>
                </tr>
                <tr>
                  <td>Centralized chokepoints for transactions</td>
                  <td>Centralized chokepoints for identity</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3 className="wp-subsection-title">4.2 Solution Equivalence</h3>
          <div className="wp-table-wrapper">
            <table className="wp-table">
              <thead>
                <tr>
                  <th>Bitcoin Solution</th>
                  <th>Idiomark Solution</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Cryptographic signatures prove ownership</td>
                  <td>Cryptographic signatures prove claims</td>
                </tr>
                <tr>
                  <td>Public ledger prevents double-spend</td>
                  <td>Portable format prevents lock-in</td>
                </tr>
                <tr>
                  <td>Permissionless — anyone can use</td>
                  <td>Permissionless — anyone can use</td>
                </tr>
                <tr>
                  <td>"Be your own bank"</td>
                  <td>"Be your own identity"</td>
                </tr>
                <tr>
                  <td>Trust math, not institutions</td>
                  <td>Trust crypto, not platforms</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3 className="wp-subsection-title">4.3 Where Analogies Break Down</h3>
          <div className="wp-body">
            <p><strong>Bitcoin requires consensus.</strong> The entire network must agree on which transactions are valid. This requires mining, proof-of-work, and coordination.</p>
            <p><strong>Idiomark does not require global consensus.</strong> Each <code>.idiomark</code> file stands alone. Verification is local — anyone can verify a signature without coordinating with others. This makes Idiomark fundamentally simpler and more incremental to adopt.</p>
            <p><strong>Bitcoin is fungible.</strong> 1 BTC = 1 BTC. All tokens are interchangeable.</p>
            <p><strong>Idiomark is non-fungible.</strong> Each entity's claims are unique. Identity cannot be traded like currency.</p>
          </div>
        </section>

        {/* 5. Use Cases */}
        <section id="use-cases" className="wp-section">
          <h2 className="wp-section-title">5. Use Cases</h2>

          <h3 className="wp-subsection-title">5.1 AI Personalization</h3>
          <div className="wp-body">
            <p><strong>Problem:</strong> AI systems have no persistent memory of user identity. Each conversation starts cold.</p>
            <p><strong>Idiomark Solution:</strong></p>
          </div>
          <div className="wp-diagram">
            <pre>{`USER: Here's my Idiomark address: idiomark://entity/usr_abc123

AI SYSTEM:
[Resolves idiomark:// address]
[Fetches signed .idiomark file]
[Applies consent policy]
[Injects allowed claims into context]

AI: "Hello! I see you prefer a conversational tone with 82% humor.
     I also noticed you're a TypeScript developer working on
     a protocol project. How can I help today?"

USER: [Conversation proceeds with full context, no repetition]`}</pre>
          </div>

          <h3 className="wp-subsection-title">5.2 Cross-Platform Identity</h3>
          <div className="wp-body">
            <p><strong>Problem:</strong> Identity is fragmented. LinkedIn knows your work history. GitHub knows your code. Twitter knows your thoughts. No single system has the complete picture.</p>
            <p><strong>Idiomark Solution:</strong> One <code>idiomark://</code> address replaces resumes, portfolios, and profile linking. Share only relevant claims per context.</p>
          </div>

          <h3 className="wp-subsection-title">5.3 Verifiable Credentials</h3>
          <div className="wp-body">
            <p><strong>Problem:</strong> Credentials (diplomas, certifications, clearances) are easily forged and difficult to verify.</p>
            <p><strong>Idiomark Solution:</strong> Institutions issue signed claims. Employers verify instantly without contacting the issuer. Cryptographic proof prevents forgery.</p>
          </div>
        </section>

        {/* 6. Security Model */}
        <section id="security" className="wp-section">
          <h2 className="wp-section-title">6. Security Model</h2>

          <h3 className="wp-subsection-title">6.1 Threat Model</h3>
          <div className="wp-table-wrapper">
            <table className="wp-table">
              <thead>
                <tr>
                  <th>Threat</th>
                  <th>Mitigation</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Claim forgery</td>
                  <td>Ed25519 signatures — mathematically infeasible to forge</td>
                </tr>
                <tr>
                  <td>Claim tampering</td>
                  <td>Hash-based integrity — any modification invalidates signature</td>
                </tr>
                <tr>
                  <td>Unauthorized access</td>
                  <td>Consent engine — per-claim, per-requester policies</td>
                </tr>
                <tr>
                  <td>Key compromise</td>
                  <td>Key rotation + revocation — new keys invalidate old claims</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3 className="wp-subsection-title">6.2 Cryptography Stack</h3>
          <div className="wp-body">
            <ul>
              <li><strong>Signatures</strong> — Ed25519 (fast, small signatures, quantum-resistant enough for near-term)</li>
              <li><strong>Encryption</strong> — AES-256-GCM (confidentiality at rest)</li>
              <li><strong>Hashing</strong> — SHA-256 (integrity verification)</li>
              <li><strong>Post-quantum</strong> — Kyber/Dilithium wrapper (future-proofing, optional)</li>
            </ul>
          </div>
        </section>

        {/* 7. Implementation Status */}
        <section id="implementation" className="wp-section">
          <h2 className="wp-section-title">7. Implementation Status</h2>

          <h3 className="wp-subsection-title">7.1 What Exists Today</h3>
          <div className="wp-table-wrapper">
            <table className="wp-table">
              <thead>
                <tr>
                  <th>Component</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>Idiomark Spec v2</td><td>✅ Complete</td></tr>
                <tr><td>.idiomark file format</td><td>✅ Implemented</td></tr>
                <tr><td>PEP-P (Personality)</td><td>✅ Complete</td></tr>
                <tr><td>PEP-D (Developer)</td><td>✅ Complete</td></tr>
                <tr><td>Adapters (59+)</td><td>✅ Built</td></tr>
                <tr><td>Extractor CLI</td><td>✅ <code>idiomark extract</code></td></tr>
                <tr><td>Analyzer</td><td>✅ NLP, LIWC, Big Five, AST</td></tr>
                <tr><td>SDK</td><td>✅ <code>@idiomark/sdk</code></td></tr>
                <tr><td>Cryptography</td><td>✅ Ed25519, AES-256, PQ wrapper</td></tr>
              </tbody>
            </table>
          </div>

          <h3 className="wp-subsection-title">7.2 Roadmap</h3>
          <div className="wp-table-wrapper">
            <table className="wp-table">
              <thead>
                <tr>
                  <th>Phase</th>
                  <th>Component</th>
                  <th>Timeline</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>Q2 2025</td><td>idiomark:// Resolver MVP</td><td>Resolve address → storage</td></tr>
                <tr><td>Q2 2025</td><td>Consent Engine</td><td>Per-claim policy enforcement</td></tr>
                <tr><td>Q3 2025</td><td>Federation Manager</td><td>Multi-node identity</td></tr>
                <tr><td>Q3 2025</td><td>Freshness Monitor</td><td>Auto-refresh stale claims</td></tr>
                <tr><td>Q4 2025</td><td>Orchestrator Release</td><td>Full Level 4 infrastructure</td></tr>
                <tr><td>2026</td><td>Idiomark Cloud</td><td>Managed orchestration service</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* 8. Conclusion */}
        <section id="conclusion" className="wp-section">
          <h2 className="wp-section-title">8. Conclusion</h2>
          <div className="wp-body">
            <p>
              Identity is trapped in platform silos. AI systems have no persistent memory. Users control neither their data nor how it's used.
            </p>
            <p>
              Idiomark introduces a new primitive: the <strong>portable claim</strong> — a signed, verifiable statement about any entity that can flow between systems without platform dependency.
            </p>
            <p>
              By combining cryptographic verification, federated storage, and granular consent, Idiomark creates a <strong>universal claim registry</strong> where:
            </p>
            <ul>
              <li><strong>Entities control their own identity</strong> — not platforms, not providers</li>
              <li><strong>Claims are trustlessly verifiable</strong> — no intermediaries required</li>
              <li><strong>Privacy is foundational</strong> — per-claim consent, four-layer security</li>
              <li><strong>Adoption is incremental</strong> — useful for one person, scalable to billions</li>
            </ul>
            <blockquote className="wp-blockquote wp-blockquote--large">
              Idiomark applies the same trust-minimizing principles that made Bitcoin successful for value transfer — but to identity. Where Bitcoin proved we can have money without banks, Idiomark proves we can have identity without platforms.
            </blockquote>
            <p className="wp-highlight">
              <strong>The future of identity is not stored in any one place. It flows.</strong>
            </p>
          </div>
        </section>

        {/* References */}
        <section id="references" className="wp-section">
          <h2 className="wp-section-title">References</h2>
          <div className="wp-body">
            <ol className="wp-references">
              <li>Nakamoto, S. (2008). Bitcoin: A Peer-to-Peer Electronic Cash System.</li>
              <li>Crockford, D. (2006). The application/json Media Type for JavaScript Object Notation (JSON). RFC 4627.</li>
              <li>Wahl, M., et al. (2022). Verifiable Credentials Data Model v1.1. W3C Recommendation.</li>
              <li>Sporny, M., et al. (2022). Decentralized Identifiers (DIDs) v1.0. W3C Recommendation.</li>
              <li>Bernstein, D.J., et al. (2011). Ed25519: High-speed high-security signatures.</li>
              <li>Kaztan, C., et al. (2022). draft-irtf-cfrg-voprf-07. CFRG.</li>
              <li>Stefanov, E., et al. (2013). Path ORAM: Optimal bandwidth blowup for secure multi-computation.</li>
              <li>Ramirez et al., ACL 2024 — "No standard exists for representing AI personality across systems"</li>
              <li>AI Industry Analysis, 2024 — "Portability would undermine unit economics"</li>
              <li>OpenAI Safety Framework, 2024 — "Attestation is only path"</li>
            </ol>
          </div>
        </section>

        {/* Footer */}
        <footer className="wp-footer">
          <div className="wp-footer-content">
            <div className="wp-footer-meta">
              <p className="wp-footer-title">Idiomark</p>
              <p>Universal Claim Registry</p>
              <p className="wp-footer-date">February 2025 • Version 1.0 • Internal Draft</p>
            </div>
            <div className="wp-footer-icons">
              <a href="https://github.com/idiomark/idiomarkengine" target="_blank" rel="noopener noreferrer">
                <Code className="w-5 h-5" />
              </a>
            </div>
          </div>
        </footer>
      </main>
    </div>
  )
}
