'use client'

import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import Link from 'next/link'
import {
  FileText,
  ArrowLeft,
  Shield,
  Code,
  Globe,
  BookOpen,
  Download,
  ExternalLink,
  CheckCircle2,
  ChevronRight
} from 'lucide-react'

const specs = [
  {
    category: "Verifiable Credentials",
    standard: "W3C VC 1.1",
    description: "Cryptographically signed, offline-verifiable credentials",
    status: "W3C Recommendation"
  },
  {
    category: "Decentralized Identifiers",
    standard: "W3C DID Core 1.0",
    description: "Globally unique identifiers without central registry",
    status: "W3C Recommendation"
  },
  {
    category: "Privacy Pass / VOPRF",
    standard: "IETF RFC 9474/9497",
    description: "Oblivious pseudorandom functions for anonymous tokens",
    status: "IETF Standard"
  }
]

const architectureComponents = [
  {
    name: "VC Issuer",
    description: "DoD Certificate Authority issues signed Verifiable Credentials to personnel",
    tech: ["JSON-LD", "JWT/JWS", "X.509 certificates"]
  },
  {
    name: "Personnel Wallet",
    description: "Secure enclave for credential storage and ZK proof generation",
    tech: ["Encrypted local storage", "BBS+ signatures", "zk-SNARKs"]
  },
  {
    name: "Verifier System",
    description: "Local proof verification without database queries",
    tech: ["Signature verification", "Revocation accumulator", "Policy engine"]
  },
  {
    name: "Consent Engine",
    description: "Per-claim, per-requester, per-mission policies",
    tech: ["Attribute-based policies", "Time-based expiration", "Revocation triggers"]
  }
]

const roadmap = [
  {
    phase: "Prototype",
    duration: "3-6 months",
    funding: "$250K (AFWERX Phase I or OTA)",
    deliverables: [
      "VC Issuance System",
      "Personnel Wallet",
      "Verifier System",
      "Consent Engine",
      "End-to-end demo"
    ]
  },
  {
    phase: "Pilot",
    duration: "6-12 months",
    funding: "$1.5M (AFWERX Phase II)",
    deliverables: [
      "DISS/DEERS integration",
      "Hardware acceleration",
      "100-500 personnel deployment",
      "User feedback iteration"
    ]
  },
  {
    phase: "Production",
    duration: "12-24 months",
    funding: "Up to $60M (STRATFI)",
    deliverables: [
      "Multi-site deployment",
      "10,000+ personnel",
      "Contractor integrations",
      "Cross-agency trust framework"
    ]
  }
]

const documents = [
  {
    title: "Technical White Paper",
    description: "10,000 words, 33 citations, full technical brief",
    pages: "10 sections",
    link: "/docs/zero-knowledge-personnel-verification-defense"
  },
  {
    title: "DIU CSO Summary",
    description: "5-page prototype funding submission",
    pages: "5 pages",
    link: "/docs/diu-cso-ephemeral-personnel-verification"
  },
  {
    title: "15-Slide Deck",
    description: "Complete presentation with speaker notes",
    pages: "15 slides",
    link: "/docs/15-slide-deck"
  },
  {
    title: "Contractor One-Pager",
    description: "Single-page sales document",
    pages: "1 page",
    link: "/docs/contractor-one-pager"
  }
]

const acquisitionPathways = [
  {
    name: "DIU CSO",
    timeline: "2-3 months",
    authority: "OTA, 5-page summary",
    suitability: "✅ Recommended for prototype"
  },
  {
    name: "AFWERX Phase I",
    timeline: "6 months",
    authority: "SBIR, $250K",
    suitability: "✅ Good for proof of concept"
  },
  {
    name: "AFWERX STRATFI",
    timeline: "12-18 months",
    authority: "STRATFI, up to $60M",
    suitability: "✅ Good for production scale"
  }
]

export default function TechnicalPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Breadcrumb */}
      <div className="px-6 pt-6">
        <div className="max-w-6xl mx-auto">
          <Link
            href="/defense"
            className="inline-flex items-center text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Defense
          </Link>
        </div>
      </div>

      {/* Hero */}
      <section className="px-6 pt-12 pb-16">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-primary/10 rounded-lg">
              <Code className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Technical Brief</h1>
              <p className="text-muted-foreground">Zero-Knowledge Personnel Verification Architecture</p>
            </div>
          </div>
          <p className="text-xl text-muted-foreground max-w-3xl">
            Idiomark uses W3C Verifiable Credentials, IETF RFC standards, and production-hardened
            cryptographic primitives to enable verification without data custody.
          </p>
        </div>
      </section>

      {/* Standards */}
      <section className="px-6 py-16 bg-card/50">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <Globe className="w-8 h-8 text-primary" />
            <h2 className="text-2xl font-bold">Open Standards</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {specs.map((spec, i) => (
              <div key={i} className="p-6 bg-card rounded-lg border border-border">
                <div className="text-sm font-medium text-primary mb-2">{spec.status}</div>
                <h3 className="text-xl font-semibold mb-2">{spec.category}</h3>
                <div className="text-sm text-muted-foreground mb-3">{spec.standard}</div>
                <p className="text-sm text-muted-foreground">{spec.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Architecture */}
      <section className="px-6 py-16">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <Shield className="w-8 h-8 text-primary" />
            <h2 className="text-2xl font-bold">System Architecture</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {architectureComponents.map((component, i) => (
              <div key={i} className="p-6 bg-card rounded-lg border border-border">
                <h3 className="text-xl font-semibold mb-2">{component.name}</h3>
                <p className="text-muted-foreground mb-4">{component.description}</p>
                <div className="flex flex-wrap gap-2">
                  {component.tech.map((tech, j) => (
                    <span key={j} className="px-3 py-1 bg-muted text-xs font-medium rounded-full">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Production Precedents */}
      <section className="px-6 py-16 bg-card/50">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <CheckCircle2 className="w-8 h-8 text-primary" />
            <h2 className="text-2xl font-bold">Production Precedents</h2>
          </div>

          <div className="bg-card rounded-lg border border-border p-8">
            <p className="text-lg text-muted-foreground mb-6">
              This is not research code. These cryptographic primitives are deployed at scale today.
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { name: "Privacy Pass", org: "Cloudflare", scale: "Millions of websites" },
                { name: "Meta ACS", org: "Meta", scale: "100,000+ req/sec" },
                { name: "Apple PAT", org: "Apple", scale: "iOS 16+ native" },
                { name: "QuarkID", org: "Argentina", scale: "National ID system" },
                { name: "IDunion", org: "Germany", scale: "National ecosystem" },
                { name: "Bhutan ID", org: "Bhutan", scale: "Country-wide" },
                { name: "eIDAS 2024", org: "European Union", scale: "27 countries" }
              ].map((prec, i) => (
                <div key={i} className="text-center">
                  <div className="text-sm text-muted-foreground mb-1">{prec.org}</div>
                  <div className="font-semibold mb-1">{prec.name}</div>
                  <div className="text-xs text-primary">{prec.scale}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Implementation Roadmap */}
      <section className="px-6 py-16">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <BookOpen className="w-8 h-8 text-primary" />
            <h2 className="text-2xl font-bold">Implementation Roadmap</h2>
          </div>

          <div className="space-y-6">
            {roadmap.map((phase, i) => (
              <div key={i} className="p-8 bg-card rounded-lg border border-border">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                  <div>
                    <div className="text-sm text-primary mb-1">Phase {i + 1}</div>
                    <h3 className="text-2xl font-bold">{phase.phase}</h3>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-muted-foreground">{phase.duration}</div>
                    <div className="font-semibold">{phase.funding}</div>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {phase.deliverables.map((deliverable, j) => (
                    <div key={j} className="flex items-start gap-2">
                      <ChevronRight className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-muted-foreground">{deliverable}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Acquisition Pathways */}
      <section className="px-6 py-16 bg-card/50">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <BookOpen className="w-8 h-8 text-primary" />
            <h2 className="text-2xl font-bold">Acquisition Pathways</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {acquisitionPathways.map((pathway, i) => (
              <div key={i} className="p-6 bg-card rounded-lg border border-border">
                <h3 className="text-xl font-semibold mb-3">{pathway.name}</h3>
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Timeline:</span>
                    <span className="font-medium">{pathway.timeline}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Authority:</span>
                    <span className="font-medium">{pathway.authority}</span>
                  </div>
                </div>
                <div className="text-sm text-primary">{pathway.suitability}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Documents */}
      <section className="px-6 py-16">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <FileText className="w-8 h-8 text-primary" />
            <h2 className="text-2xl font-bold">Documentation</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {documents.map((doc, i) => (
              <a
                key={i}
                href={doc.link}
                className="group p-6 bg-card rounded-lg border border-border hover:border-primary/50 transition-colors"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
                      {doc.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">{doc.description}</p>
                  </div>
                  <Download className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                <div className="text-sm text-muted-foreground">{doc.pages}</div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-20 bg-card/50">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Ready for Technical Review?</h2>
          <p className="text-xl text-muted-foreground mb-8">
            Download the complete technical white paper with 33 citations and full architecture.
          </p>
          <a
              href="/docs/zero-knowledge-personnel-verification-defense"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
          >
            <Download className="w-4 h-4" />
            Download White Paper
          </a>
        </div>
      </section>

      <Footer />
    </div>
  )
}
