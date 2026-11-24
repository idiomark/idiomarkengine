'use client'

import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import Link from 'next/link'
import {
  Shield,
  AlertCircle,
  CheckCircle2,
  FileText,
  ArrowLeft,
  ArrowRight,
  Download,
  Mail,
  Building2,
  Lock,
  Database
} from 'lucide-react'

const complianceRequirements = [
  { requirement: "NIST SP 800-171 Rev 2", burden: "110 security controls" },
  { requirement: "DFARS 252.204-7012", burden: "CUI safeguarding mandatory" },
  { requirement: "CMMC 2.0 Level 2", burden: "Third-party certification" },
  { requirement: "High-risk patching", burden: "CVSS≥9.0 within 72 hours" },
  { requirement: "Endpoint logging", burden: "EDR on all endpoints" },
  { requirement: "Log retention", burden: "1-year minimum" }
]

const recentBreaches = [
  {
    company: "AMTEC Corporation",
    breach: "Interlock ransomware",
    exposed: "Contracts with Raytheon, Thales, SpaceX",
    year: "2025"
  },
  {
    company: "MAG Aerospace",
    breach: "Personnel data accessed",
    exposed: "$1.4B revenue contractor, 1,400+ employees",
    year: "2025"
  },
  {
    company: "UK Inflite (MoD contractor)",
    breach: "System breach",
    exposed: "3,700 Afghan refugees",
    year: "2025"
  }
]

const comparisonData = [
  { metric: "CUI held", traditional: "Yes (all personnel)", idiomark: "No" },
  { metric: "Database breach risk", traditional: "Total exposure", idiomark: "Nothing to steal" },
  { metric: "NIST 800-171 scope", traditional: "110 controls", idiomark: "Reduced" },
  { metric: "CMMC certification level", traditional: "Level 2+", idiomark: "Level 1" },
  { metric: "Query logging", traditional: "Required (audit)", idiomark: "None needed" },
  { metric: "72-hour patch window", traditional: "Applies to CUI", idiomark: "Doesn't apply" }
]

const pilotDetails = [
  { label: "Duration", value: "6 months" },
  { label: "Scale", value: "100-500 personnel" },
  { label: "Deployment", value: "One facility" },
  { label: "Integration", value: "Existing access control" }
]

export default function ContractorsPage() {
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
              <Building2 className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">For Defense Contractors</h1>
              <p className="text-muted-foreground">Verify Clearances Without Holding Data</p>
            </div>
          </div>
          <p className="text-xl text-muted-foreground max-w-3xl">
            You hold CUI because you have to. But what if you could verify clearances
            <span className="text-primary font-semibold"> without holding the data</span> that makes you a target?
          </p>
        </div>
      </section>

      {/* The Nightmare */}
      <section className="px-6 py-16 bg-destructive/5">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <AlertCircle className="w-8 h-8 text-destructive" />
            <h2 className="text-2xl font-bold">The CUI Compliance Nightmare</h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {complianceRequirements.map((req, i) => (
              <div key={i} className="p-6 bg-card rounded-lg border border-border">
                <div className="font-semibold mb-2">{req.requirement}</div>
                <div className="text-sm text-muted-foreground">{req.burden}</div>
              </div>
            ))}
          </div>

          <h3 className="text-xl font-semibold mb-6">Recent Reality Check</h3>
          <div className="space-y-4">
            {recentBreaches.map((breach, i) => (
              <div key={i} className="p-6 bg-card rounded-lg border border-destructive/20">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <div className="font-semibold text-lg">{breach.company}</div>
                    <div className="text-sm text-muted-foreground">{breach.breach} — {breach.year}</div>
                  </div>
                  <div className="text-sm text-destructive">{breach.exposed}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The Solution */}
      <section className="px-6 py-16">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <CheckCircle2 className="w-8 h-8 text-primary" />
            <h2 className="text-2xl font-bold">The CUI Compliance Dream</h2>
          </div>

          <div className="bg-primary/5 border border-primary/20 rounded-lg p-8 mb-12">
            <p className="text-xl text-center">
              <span className="font-semibold text-primary">"If you're breached, there's nothing to steal."</span>
            </p>
          </div>

          {/* Comparison Table */}
          <div className="mb-12">
            <h3 className="text-xl font-semibold mb-6">The Bottom Line</h3>
            <div className="bg-card rounded-lg border border-border overflow-hidden">
              <div className="grid grid-cols-3 bg-muted/50 px-6 py-4 font-semibold">
                <div>Metric</div>
                <div>Traditional</div>
                <div className="text-primary">With Idiomark</div>
              </div>
              {comparisonData.map((row, i) => (
                <div key={i} className="grid grid-cols-3 px-6 py-4 border-t border-border">
                  <div className="font-medium">{row.metric}</div>
                  <div className="text-muted-foreground">{row.traditional}</div>
                  <div className="text-primary font-medium">{row.idiomark}</div>
                </div>
              ))}
            </div>
          </div>

          {/* How It Works */}
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                How Idiomark Works
              </h3>
              <div className="space-y-4">
                {[
                  "DoD CA issues Verifiable Credential to personnel (one-time)",
                  "Personnel stores credential in secure wallet (user-held)",
                  "Personnel presents zero-knowledge proof: \"I have a valid Secret clearance\"",
                  "Your system verifies proof locally (no database query)",
                  "Access granted or denied",
                  "Nothing stored, no CUI created, no liability"
                ].map((step, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-medium flex-shrink-0">
                      {i + 1}
                    </div>
                    <span className="text-muted-foreground">{step}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <Lock className="w-5 h-5 text-primary" />
                Production-Proven Technology
              </h3>
              <div className="space-y-4">
                {[
                  { tech: "Privacy Pass", where: "Cloudflare", scale: "Millions of websites" },
                  { tech: "Meta ACS", where: "WhatsApp", scale: "100,000+ req/sec" },
                  { tech: "Verifiable Credentials", where: "QuarkID, IDunion", scale: "National ID systems" },
                  { tech: "Apple Private Access Tokens", where: "iOS 16+", scale: "Every iPhone" }
                ].map((prec, i) => (
                  <div key={i} className="p-4 bg-card rounded-lg border border-border">
                    <div className="font-semibold mb-1">{prec.tech}</div>
                    <div className="text-sm text-muted-foreground">{prec.where} — {prec.scale}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pilot Program */}
      <section className="px-6 py-16 bg-card/50">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">Pilot Partnership Program</h2>
          <p className="text-xl text-muted-foreground text-center mb-12">
            We're looking for pilot partners to implement Idiomark for clearance verification.
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {pilotDetails.map((detail, i) => (
              <div key={i} className="text-center p-6 bg-card rounded-lg border border-border">
                <div className="text-2xl font-bold text-primary mb-1">{detail.value}</div>
                <div className="text-sm text-muted-foreground">{detail.label}</div>
              </div>
            ))}
          </div>

          <div className="bg-card rounded-lg border border-border p-8 mb-8">
            <h3 className="text-xl font-semibold mb-4">What You Get</h3>
            <ul className="space-y-3">
              {[
                "Reduced CUI compliance scope",
                "Eliminated database breach risk",
                "Real-time verification (no stale databases)",
                "Competitive advantage (first-mover in zero-knowledge verification)"
              ].map((benefit, i) => (
                <li key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-muted-foreground">{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-card rounded-lg border border-border p-8">
            <h3 className="text-xl font-semibold mb-4">What We Need</h3>
            <ul className="space-y-3">
              {[
                "6-month pilot commitment",
                "Integration with existing access control systems",
                "Feedback and iteration"
              ].map((need, i) => (
                <li key={i} className="flex items-start gap-3">
                  <ArrowRight className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-muted-foreground">{need}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Eliminate Your CUI Liability?</h2>
          <p className="text-xl text-muted-foreground mb-8">
            Data that exists can be compromised. Data that doesn't exist can't be leaked.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="mailto:defense@example.com?subject=Idiomark%20Pilot%20Program%20Inquiry"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
            >
              <Mail className="w-4 h-4" />
              Contact Us
            </a>
            <Link
              href="/docs/contractor-one-pager"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-card border border-border rounded-lg font-medium hover:bg-secondary transition-colors"
            >
              <Download className="w-4 h-4" />
              View One-Pager
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
