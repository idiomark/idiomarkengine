'use client'

import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import Link from 'next/link'
import {
  Shield,
  Lock,
  Database,
  AlertTriangle,
  CheckCircle,
  ArrowRight,
  FileText,
  Users,
  Building2,
  ChevronRight
} from 'lucide-react'

const features = [
  {
    icon: Shield,
    title: "Verification Without Storage",
    description: "Prove clearance level without holding personnel data. No central database to breach."
  },
  {
    icon: Lock,
    title: "Ephemeral Credentials",
    description: "Self-destructing data that expires after use. Nothing persists, nothing to leak."
  },
  {
    icon: Database,
    title: "Zero-Knowledge Proofs",
    description: "Cryptographic verification using W3C standards. Production-hardened at scale."
  }
]

const problemStats = [
  { value: "300,000+", label: "Afghan personnel records exposed" },
  { value: "47+", label: "Confirmed targeted killings" },
  { value: "$1.86B", label: "Thunderdome Zero Trust contract" },
  { value: "110", label: "NIST 800-171 security controls" }
]

const precedents = [
  { name: "Privacy Pass", scale: "Millions of websites", org: "Cloudflare" },
  { name: "Meta ACS", scale: "100,000+ req/sec", org: "Meta" },
  { name: "Apple PAT", scale: "iOS 16+ native", org: "Apple" },
  { name: "QuarkID", scale: "National ID system", org: "Argentina" }
]

const useCases = [
  {
    title: "Contractor Access Control",
    description: "Verify clearances without CUI custody. Eliminate NIST 800-171 burden.",
    icon: Building2
  },
  {
    title: "Squad Coordination",
    description: "Peer-to-peer location sharing. No central database. Data expires after mission.",
    icon: Users
  },
  {
    title: "After-Action Verification",
    description: "Verify participation without permanent surveillance records.",
    icon: FileText
  }
]

export default function DefensePage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Hero Section */}
      <section className="relative px-6 pt-24 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent" />
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Shield className="w-4 h-4" />
              For Defense Contractors & Government
            </div>
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6">
              Verify Without Holding
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-4">
              Ephemeral, zero-knowledge personnel verification for the modern battlefield.
            </p>
            <p className="text-lg text-primary font-medium mb-8">
              Data that doesn't exist can't be leaked.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/defense/contractors"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
              >
                For Contractors
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/defense/technical"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-card border border-border rounded-lg font-medium hover:bg-secondary transition-colors"
              >
                Technical Brief
                <FileText className="w-4 h-4" />
              </Link>
              <Link
                href="/docs/privacy-preserving-contribution-proofs"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-card border border-border rounded-lg font-medium hover:bg-secondary transition-colors"
              >
                Academic Paper
                <FileText className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Statement */}
      <section className="px-6 py-20 bg-card/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <AlertTriangle className="w-12 h-12 text-destructive mx-auto mb-4" />
            <h2 className="text-3xl font-bold mb-4">The Data Liability Crisis</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              When we withdrew from Afghanistan in 2021, we left behind HIIDE scanners, ABIS databases,
              and the APPS personnel system containing 300,000+ records. The Taliban captured them intact.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-6 mb-12">
            {problemStats.map((stat, i) => (
              <div key={i} className="text-center p-6 bg-card rounded-lg border border-border">
                <div className="text-3xl font-bold text-primary mb-2">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>

          <div className="bg-destructive/5 border border-destructive/20 rounded-lg p-8">
            <p className="text-center text-lg">
              <span className="font-semibold text-destructive">47+ confirmed targeted killings</span> of
              former Afghan allies based on data from these systems. This is not an anomaly—
              it is a structural failure of how we handle personnel data.
            </p>
          </div>
        </div>
      </section>

      {/* Solution */}
      <section className="px-6 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Ephemeral Identity Verification</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Idiomark (Personal Context Protocol) enables zero-knowledge personnel verification.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-16">
            {features.map((feature, i) => (
              <div key={i} className="p-8 bg-card rounded-lg border border-border hover:border-primary/50 transition-colors">
                <feature.icon className="w-10 h-10 text-primary mb-4" />
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>

          {/* Comparison */}
          <div className="bg-card rounded-lg border border-border overflow-hidden">
            <div className="grid md:grid-cols-2">
              <div className="p-8 border-b md:border-b-0 md:border-r border-border">
                <h3 className="text-lg font-semibold text-destructive mb-6">Traditional Approach</h3>
                <ul className="space-y-3">
                  {["Centralized personnel database", "Query logs reveal intent", "If breached: total exposure", "CUI compliance burden"].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
                      <span className="text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="p-8">
                <h3 className="text-lg font-semibold text-primary mb-6">Idiomark Approach</h3>
                <ul className="space-y-3">
                  {["User-held credentials", "No correlation possible", "Nothing to steal", "No CUI held = no burden"].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                      <span className="text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Production Precedents */}
      <section className="px-6 py-20 bg-card/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Production-Proven Technology</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              This is not research. These cryptographic primitives are deployed at scale today.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {precedents.map((prec, i) => (
              <div key={i} className="p-6 bg-card rounded-lg border border-border">
                <div className="text-sm font-medium text-muted-foreground mb-1">{prec.org}</div>
                <div className="text-lg font-semibold mb-2">{prec.name}</div>
                <div className="text-sm text-primary">{prec.scale}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="px-6 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Where Idiomark Changes Everything</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {useCases.map((useCase, i) => (
              <div key={i} className="group p-8 bg-card rounded-lg border border-border hover:border-primary/50 transition-all">
                <useCase.icon className="w-10 h-10 text-primary mb-4" />
                <h3 className="text-xl font-semibold mb-3">{useCase.title}</h3>
                <p className="text-muted-foreground mb-4">{useCase.description}</p>
                <Link
                  href="/defense/contractors"
                  className="inline-flex items-center text-primary font-medium group-hover:gap-2 transition-all"
                >
                  Learn more <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-20 bg-card/50">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Eliminate CUI Liability?</h2>
          <p className="text-xl text-muted-foreground mb-8">
            Verify clearances without holding the data that makes you a target.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/defense/contractors"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
            >
              View Contractor Solutions
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="/docs/privacy-preserving-contribution-proofs"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-card border border-border rounded-lg font-medium hover:bg-secondary transition-colors"
            >
              Read Academic Paper
              <FileText className="w-4 h-4" />
            </a>
            <a
              href="/docs/contractor-one-pager"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-card border border-border rounded-lg font-medium hover:bg-secondary transition-colors"
            >
              Download One-Pager
              <FileText className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
