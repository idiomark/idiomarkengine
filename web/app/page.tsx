'use client'

import { useState } from 'react'
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { ArrowRight, Shield, Lock, Globe, Copy, Check, CheckCircle2, Building2, Users, Zap } from 'lucide-react'
import Link from 'next/link'

// Problem-Solution tabs for B2B audience
const problemSolutionExamples = [
  {
    label: 'AI Personalities',
    category: 'Problem',
    language: 'Current State',
    code: `// Your ChatGPT persona
// doesn't work in Claude.
// Your personality is
// locked into one platform.
// You start over with
// every new AI.

❌ No portability
❌ Fragmented experience
❌ Wasted time`
  },
  {
    label: 'Banking KYC',
    category: 'Problem',
    language: 'Current State',
    code: `// KYC verification costs
// billions annually.
// Customers wait 3-5 days.
// 20-30% drop off during
// onboarding. Re-verify
// for every new product.

❌ Slow (3-5 days)
❌ Expensive (billions)
❌ High drop-off`
  },
  {
    label: 'Defense Clearance',
    category: 'Problem',
    language: 'Current State',
    code: `// Clearance verification
// takes 2-5 days.
// Phone calls, faxes,
// manual paperwork.
// Cross-contractor
// redundancy.

❌ Delayed (2-5 days)
❌ Manual processes
❌ Classified info`
  },
  {
    label: 'Idiomark Solution',
    category: 'Solution',
    language: 'Portable Claim Protocol',
    code: `// Verify once. Use everywhere.
// Portable, verifiable
// identity claims with
// zero-knowledge proofs.

const idiomark = {
  protocol: "Idiomark v1.0",
  claim: "Over 18",
  proof: "ZK-SNARK",
  verified: true
}

✓ Instant verification
✓ Privacy-preserving
✓ Works everywhere`
  }
]

// Copy button component
function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="flex items-center gap-1.5 px-2 py-1 text-xs font-mono text-muted-foreground hover:text-primary transition-colors"
    >
      {copied ? (
        <>
          <Check className="w-3 h-3" strokeWidth={1.5} />
          Copied
        </>
      ) : (
        <>
          <Copy className="w-3 h-3" strokeWidth={1.5} />
          Copy
        </>
      )}
    </button>
  )
}

// Syntax highlighted code
function CodeBlock({ code, language }: { code: string; language: string }) {
  return (
    <pre className="font-mono text-[13px] leading-relaxed text-muted-foreground whitespace-pre overflow-x-auto">
      {code}
    </pre>
  )
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState(0)

  return (
    <div className="min-h-screen flex flex-col bg-background relative">
      {/* Grain texture overlay */}
      <div className="grain-overlay" />

      <Navigation />

      <main className="flex-1 pt-16 md:pt-20 relative z-10">
        {/* Accent line */}
        <div className="h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

        {/* Hero Section */}
        <section className="relative max-w-6xl mx-auto px-6 py-20 md:py-28">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="text-xs font-mono text-primary/80">Portable Claim Protocol</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-7xl font-display font-light text-foreground mb-6 leading-[1.1] tracking-tight">
              Your digital identity,<br />
              <span className="text-primary font-bold">owned by you.</span><br />
              <span className="text-foreground/90">Verifiable everywhere.</span>
            </h1>
            <p className="text-lg md:text-xl text-foreground/70 max-w-2xl mx-auto leading-relaxed mb-10">
              One verification. Use everywhere. Portable, verifiable identity claims for the AI age.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="#partnership"
                className="group flex items-center gap-2 px-8 py-4 rounded-full bg-primary text-black font-mono text-sm font-medium tracking-wide hover:shadow-[0_0_20px_rgba(201,168,108,0.4)] hover:scale-[1.02] transition-all duration-300"
              >
                <span>Partner With Us</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" strokeWidth={2} />
              </Link>
              <Link
                href="/docs"
                className="flex items-center gap-2 px-8 py-4 rounded-full border border-primary/30 text-foreground font-mono text-sm font-medium tracking-wide hover:bg-primary/5 transition-all duration-300"
              >
                <span>Read the Docs</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Problem Section */}
        <section className="border-t border-border/30 bg-muted/20 py-20">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-display font-light text-foreground mb-4">
                Verification is <span className="text-primary">broken</span>
              </h2>
              <p className="text-foreground/70 max-w-2xl mx-auto">
                Slow, expensive, and frustrating. The same problem across AI, banking, and defense.
              </p>
            </div>

            {/* Problem tabs */}
            <div className="max-w-4xl mx-auto relative">
              <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 w-[100%] h-[100%] bg-red-500/5 blur-3xl rounded-full z-0" />
              <div className="relative border border-border/30 bg-card/70 overflow-hidden backdrop-blur-sm z-10">
                {/* Tab bar */}
                <div className="flex items-center justify-between border-b border-border/30 bg-muted/20 px-4">
                  <div className="flex items-center gap-1 overflow-x-auto">
                    {problemSolutionExamples.map((example, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setActiveTab(i)}
                        className={`px-4 py-3 text-xs font-mono whitespace-nowrap transition-colors ${
                          activeTab === i
                            ? 'text-primary border-b-2 border-primary'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {example.label}
                      </button>
                    ))}
                  </div>
                  <span className="text-xs font-mono text-muted-foreground/50 whitespace-nowrap ml-2">
                    {problemSolutionExamples[activeTab].language}
                  </span>
                </div>

                {/* Code content */}
                <div className="flex items-start justify-between p-6">
                  <div className="flex-1 overflow-x-auto">
                    <CodeBlock
                      code={problemSolutionExamples[activeTab].code}
                      language={problemSolutionExamples[activeTab].language}
                    />
                  </div>
                  <div className="ml-4 flex-shrink-0">
                    <CopyButton text={problemSolutionExamples[activeTab].code} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Three Pillars Section */}
        <section className="py-20">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-display font-light text-foreground mb-4">
                One protocol. <span className="text-primary">Three markets.</span>
              </h2>
              <p className="text-foreground/70 max-w-2xl mx-auto">
                Build the protocol once. Serve AI personality, banking KYC, and defense verification.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {/* AI Personalities */}
              <div className="group p-8 rounded-2xl border border-border/30 bg-card/50 hover:border-primary/30 transition-all duration-300">
                <div className="w-14 h-14 mb-6 flex items-center justify-center rounded-xl bg-primary/10 border border-primary/20">
                  <Users className="w-7 h-7 text-primary/70" strokeWidth={1.5} />
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground mb-3">
                  AI Personalities
                </h3>
                <p className="text-sm text-muted-foreground/80 leading-relaxed mb-6">
                  Your personality works in ChatGPT, Claude, Gemini — everywhere. No more starting over with each new AI platform.
                </p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground/70">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary/60" strokeWidth={2} />
                    <span>Portable AI personas</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground/70">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary/60" strokeWidth={2} />
                    <span>Cross-platform consistency</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground/70">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary/60" strokeWidth={2} />
                    <span>You own your personality data</span>
                  </div>
                </div>
              </div>

              {/* Banking */}
              <div className="group p-8 rounded-2xl border border-border/30 bg-card/50 hover:border-primary/30 transition-all duration-300">
                <div className="w-14 h-14 mb-6 flex items-center justify-center rounded-xl bg-primary/10 border border-primary/20">
                  <Building2 className="w-7 h-7 text-primary/70" strokeWidth={1.5} />
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground mb-3">
                  Banking KYC
                </h3>
                <p className="text-sm text-muted-foreground/80 leading-relaxed mb-6">
                  Prove &quot;I&apos;m over 18&quot; without revealing your birthdate. KYC verification that&apos;s 80% faster, 50% cheaper.
                </p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground/70">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary/60" strokeWidth={2} />
                    <span>Instant verification</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground/70">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary/60" strokeWidth={2} />
                    <span>Privacy-preserving</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground/70">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary/60" strokeWidth={2} />
                    <span>Verify once, use everywhere</span>
                  </div>
                </div>
              </div>

              {/* Defense */}
              <div className="group p-8 rounded-2xl border border-border/30 bg-card/50 hover:border-primary/30 transition-all duration-300">
                <div className="w-14 h-14 mb-6 flex items-center justify-center rounded-xl bg-primary/10 border border-primary/20">
                  <Shield className="w-7 h-7 text-primary/70" strokeWidth={1.5} />
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground mb-3">
                  Defense Clearance
                </h3>
                <p className="text-sm text-muted-foreground/80 leading-relaxed mb-6">
                  Prove &quot;I have Secret clearance&quot; without revealing classified info. Instant verification, no paperwork.
                </p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground/70">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary/60" strokeWidth={2} />
                    <span>Instant clearance verification</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground/70">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary/60" strokeWidth={2} />
                    <span>No classified data revealed</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground/70">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary/60" strokeWidth={2} />
                    <span>Cross-contractor mobility</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="border-t border-border/30 bg-muted/20 py-20">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-display font-light text-foreground mb-4">
                Zero-Knowledge <span className="text-primary">Proofs</span>
              </h2>
              <p className="text-foreground/70 max-w-2xl mx-auto">
                Prove claims are true WITHOUT revealing the underlying data. The magic trick that makes it all possible.
              </p>
            </div>

            <div className="max-w-4xl mx-auto">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="p-6 rounded-xl border border-border/30 bg-card/50">
                  <h4 className="font-mono text-xs uppercase tracking-wider text-foreground mb-4">
                    What you can prove
                  </h4>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3 text-sm text-muted-foreground/80">
                      <Zap className="w-4 h-4 text-primary/60 flex-shrink-0 mt-0.5" strokeWidth={2} />
                      <span>&quot;I am over 18&quot; → WITHOUT revealing your age</span>
                    </li>
                    <li className="flex items-start gap-3 text-sm text-muted-foreground/80">
                      <Zap className="w-4 h-4 text-primary/60 flex-shrink-0 mt-0.5" strokeWidth={2} />
                      <span>&quot;I am a US citizen&quot; → WITHOUT revealing your passport</span>
                    </li>
                    <li className="flex items-start gap-3 text-sm text-muted-foreground/80">
                      <Zap className="w-4 h-4 text-primary/60 flex-shrink-0 mt-0.5" strokeWidth={2} />
                      <span>&quot;I have Secret clearance&quot; → WITHOUT revealing classified info</span>
                    </li>
                  </ul>
                </div>

                <div className="p-6 rounded-xl border border-border/30 bg-card/50">
                  <h4 className="font-mono text-xs uppercase tracking-wider text-foreground mb-4">
                    How it works
                  </h4>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3 text-sm text-muted-foreground/80">
                      <CheckCircle2 className="w-4 h-4 text-primary/60 flex-shrink-0 mt-0.5" strokeWidth={2} />
                      <span>Cryptographic proof verifies the claim is true</span>
                    </li>
                    <li className="flex items-start gap-3 text-sm text-muted-foreground/80">
                      <CheckCircle2 className="w-4 h-4 text-primary/60 flex-shrink-0 mt-0.5" strokeWidth={2} />
                      <span>Zero knowledge about underlying data is revealed</span>
                    </li>
                    <li className="flex items-start gap-3 text-sm text-muted-foreground/80">
                      <CheckCircle2 className="w-4 h-4 text-primary/60 flex-shrink-0 mt-0.5" strokeWidth={2} />
                      <span>Mathematically impossible to forge</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="mt-8 text-center">
                <p className="text-sm text-muted-foreground/60">
                  This isn&apos;t science fiction. It&apos;s proven technology used in production today. <br className="hidden md:inline" />
                  <span className="text-primary/80">ING Bank, Zcash, DARPA, EU Digital Identity Wallet.</span>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Tech Stack Section */}
        <section className="py-20">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-display font-light text-foreground mb-4">
                Production-Ready <span className="text-primary">Technology</span>
              </h2>
              <p className="text-foreground/70 max-w-2xl mx-auto">
                We&apos;re not starting from scratch. We have working technology today.
              </p>
            </div>

            <div className="max-w-3xl mx-auto space-y-4">
              {[
                { name: 'Core Protocol', status: 'Complete', icon: Shield },
                { name: 'Developer SDK', status: '@idiomark/sdk — Integrate in minutes', icon: Zap },
                { name: 'CLI Tools', status: '@idiomark/cli — Terminal interface', icon: Lock },
                { name: 'Browser Extension', status: 'Works on ChatGPT, Claude, Perplexity', icon: Globe },
                { name: 'ZK Proof Engine', status: 'Privacy-preserving verification', icon: Shield },
                { name: 'Platform Adapters', status: '50+ platforms (GitHub, Discord, Twitter)', icon: Users },
              ].map((item, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 p-5 rounded-xl border border-border/30 bg-card/30 hover:bg-card/50 transition-colors"
                >
                  <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary/10">
                    <item.icon className="w-5 h-5 text-primary/70" strokeWidth={1.5} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h4 className="font-medium text-foreground">{item.name}</h4>
                      <span className="text-xs text-muted-foreground/60">{item.status}</span>
                    </div>
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-primary/60" strokeWidth={2} />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Partnership CTA Section */}
        <section id="partnership" className="border-t border-border/30 bg-muted/20 py-20">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8">
              <Building2 className="w-4 h-4 text-primary/70" strokeWidth={1.5} />
              <span className="text-xs font-mono text-primary/80">Partnership Inquiries</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-display font-light text-foreground mb-6">
              Let&apos;s build this <span className="text-primary">together</span>
            </h2>
            <p className="text-foreground/70 max-w-2xl mx-auto mb-10 leading-relaxed">
              We&apos;re looking for ONE bank and ONE defense contractor for pilot programs. <br className="hidden md:inline" />
              Let&apos;s prove portable identity works at scale.
            </p>

            <div className="grid md:grid-cols-2 gap-6 mb-10 text-left max-w-3xl mx-auto">
              {/* Banking Pilot */}
              <div className="p-6 rounded-xl border border-border/30 bg-card/50">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary/10">
                    <Building2 className="w-5 h-5 text-primary/70" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">Banking Pilot</h4>
                    <p className="text-xs text-muted-foreground/60">3 months</p>
                  </div>
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground/80">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary/60" strokeWidth={2} />
                    <span>KYC verification use case</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary/60" strokeWidth={2} />
                    <span>80% faster, 50% cost reduction</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary/60" strokeWidth={2} />
                    <span>100 existing customers</span>
                  </li>
                </ul>
              </div>

              {/* Defense Pilot */}
              <div className="p-6 rounded-xl border border-border/30 bg-card/50">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary/10">
                    <Shield className="w-5 h-5 text-primary/70" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">Defense Pilot</h4>
                    <p className="text-xs text-muted-foreground/60">6 months</p>
                  </div>
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground/80">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary/60" strokeWidth={2} />
                    <span>Clearance verification use case</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary/60" strokeWidth={2} />
                    <span>Instant verification, no delays</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary/60" strokeWidth={2} />
                    <span>50 personnel</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href="mailto:founder@idiomarkprotocol.com?subject=Partnership Inquiry&body=Hi, I'm interested in learning more about Idiomark partnership opportunities."
                className="group flex items-center gap-2 px-8 py-4 rounded-full bg-primary text-black font-mono text-sm font-medium tracking-wide hover:shadow-[0_0_20px_rgba(201,168,108,0.4)] hover:scale-[1.02] transition-all duration-300"
              >
                <span>Get in Touch</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" strokeWidth={2} />
              </a>
              <Link
                href="/docs"
                className="flex items-center gap-2 px-8 py-4 rounded-full border border-primary/30 text-foreground font-mono text-sm font-medium tracking-wide hover:bg-primary/5 transition-all duration-300"
              >
                <span>Read Documentation</span>
              </Link>
            </div>

            <p className="mt-8 text-xs text-muted-foreground/60">
              Email: founder@idiomarkprotocol.com · Web: idiomarkprotocol.com · GitHub: github.com/idiomark/idiomarkengine
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
