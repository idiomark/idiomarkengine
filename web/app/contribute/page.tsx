'use client'

import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { Footer } from '@/components/footer'
import { Navigation } from "@/components/navigation"
import Link from 'next/link'
import {
  Github,
  Bug,
  Lightbulb,
  Code2,
  Heart,
  GitBranch,
  Terminal,
  CheckCircle2,
  Shield,
  BookOpen,
  ExternalLink,
  Copy,
  Check
} from 'lucide-react'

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
      onClick={handleCopy}
      className="absolute top-3 right-3 p-2 bg-muted/50 hover:bg-muted border border-border/50 transition-colors"
    >
      {copied ? (
        <Check className="w-4 h-4 text-primary" strokeWidth={1.5} />
      ) : (
        <Copy className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
      )}
    </button>
  )
}

// Code block component
function CodeBlock({ children, language = 'bash' }: { children: string; language?: string }) {
  return (
    <div className="relative group border border-border/50 bg-muted/30 overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      <div className="px-4 py-2 border-b border-border/30 bg-muted/20 flex items-center justify-between">
        <span className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider">{language}</span>
      </div>
      <CopyButton text={children} />
      <pre className="font-mono text-sm p-4 overflow-x-auto text-muted-foreground">
        <code>{children}</code>
      </pre>
    </div>
  )
}

// Section component
function Section({
  id,
  title,
  icon: Icon,
  children
}: {
  id: string
  title: string
  icon: React.ElementType
  children: React.ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-24">
      <div className="flex items-center gap-3 mb-4">
        <Icon className="w-5 h-5 text-primary" strokeWidth={1.5} />
        <h2 className="text-2xl font-display font-light text-foreground">{title}</h2>
      </div>
      <div className="prose prose-sm max-w-none text-muted-foreground leading-relaxed">
        {children}
      </div>
    </section>
  )
}

// Ways to contribute card
function ContributeCard({
  icon: Icon,
  title,
  description,
  href,
  cta
}: {
  icon: React.ElementType
  title: string
  description: string
  href: string
  cta: string
}) {
  return (
    <div className="group border border-border/50 bg-card/50 hover:bg-card hover:border-primary/30 transition-all duration-300 p-6">
      <Icon className="w-6 h-6 text-primary mb-4" strokeWidth={1.5} />
      <h3 className="text-lg font-display font-light text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{description}</p>
      <a
        href={href}
        target={href.startsWith('http') ? '_blank' : undefined}
        rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
        className="inline-flex items-center gap-2 font-mono text-xs text-primary hover:text-primary/80 transition-colors"
      >
        {cta}
        {href.startsWith('http') && <ExternalLink className="w-3 h-3" />}
      </a>
    </div>
  )
}

// Checklist item
function ChecklistItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3 text-sm text-muted-foreground">
      <CheckCircle2 className="w-4 h-4 text-primary/60 mt-0.5 flex-shrink-0" strokeWidth={1.5} />
      <span>{children}</span>
    </li>
  )
}

export default function ContributePage() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  return (
    <div className="min-h-screen flex flex-col bg-background relative">
      {/* Grain texture overlay */}
      <div className="grain-overlay" />

      {/* Grid only at bottom - fades in from under the P - scrolls with content */}
      <div
        className="absolute inset-0 archive-grid opacity-15 pointer-events-none"
        style={{
          maskImage: `
            linear-gradient(to bottom,
              transparent 0%,
              transparent 85%,
              black 95%,
              black 100%
            )
          `,
          WebkitMaskImage: `
            linear-gradient(to bottom,
              transparent 0%,
              transparent 85%,
              black 95%,
              black 100%
            )
          `
        }}
      />

      <Navigation />

      <main className="flex-1 pt-16 md:pt-20 relative z-10">
        <div className="h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

        {/* Hero Section */}
        <section className="relative">

          <div className="relative max-w-4xl mx-auto px-6 py-16 md:py-24">
            {/* Badge */}
            <div
              className={cn(
                "flex justify-center mb-6 transition-all duration-700",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              <span className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground/60 uppercase border border-border/50 px-4 py-1.5">
                Open Source
              </span>
            </div>

            {/* Headline */}
            <h1
              className={cn(
                "text-4xl md:text-5xl lg:text-6xl font-display font-light text-foreground mb-6 leading-[1.1] tracking-tight text-center transition-all duration-700 delay-100",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              Contribute to{' '}
              <span className="text-primary">Idiomark-Fun</span>
            </h1>

            {/* Subheadline */}
            <p
              className={cn(
                "text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed text-center mb-12 font-light transition-all duration-700 delay-200",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              Help build the community layer of Idiomark.
              Stateless, free, and fun for everyone.
            </p>

            {/* Quick Links */}
            <div
              className={cn(
                "flex flex-wrap justify-center gap-4 transition-all duration-700 delay-300",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              <a
                href="https://github.com/idiomark/idiomarkengine"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground font-mono text-sm hover:bg-primary/90 transition-colors"
              >
                <Github className="w-4 h-4" strokeWidth={1.5} />
                View on GitHub
              </a>
              <Link
                href="#ways-to-contribute"
                className="inline-flex items-center gap-2 px-5 py-2.5 border border-border hover:border-primary/50 font-mono text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Get Started
              </Link>
            </div>
          </div>
        </section>

        {/* Ways to Contribute */}
        <section id="ways-to-contribute" className="border-t border-border/50">
          <div className="max-w-5xl mx-auto px-6 py-16 md:py-24">
            <h2 className="text-2xl font-display font-light text-foreground mb-8 text-center">
              Ways to Contribute
            </h2>

            <div className="grid md:grid-cols-3 gap-6">
              <ContributeCard
                icon={Bug}
                title="Report Bugs"
                description="Found something broken? Open an issue with steps to reproduce and help us fix it."
                href="https://github.com/idiomark/idiomarkengine/issues/new?labels=bug,fun"
                cta="Open Issue"
              />
              <ContributeCard
                icon={Lightbulb}
                title="Suggest Features"
                description="Have an idea for a new platform adapter or fun improvement? Start a discussion."
                href="https://github.com/idiomark/idiomarkengine/discussions"
                cta="Start Discussion"
              />
              <ContributeCard
                icon={Code2}
                title="Submit Code"
                description="Fork the repo, make your changes, and submit a pull request. We review all PRs."
                href="#development-setup"
                cta="Setup Guide"
              />
            </div>
          </div>
        </section>

        {/* Main Content */}
        <section className="border-t border-border/50 bg-muted/20">
          <div className="max-w-5xl mx-auto px-6 py-16 md:py-24">
            <div className="grid lg:grid-cols-4 gap-12">
              {/* Sidebar Navigation */}
              <aside className="lg:col-span-1">
                <nav className="sticky top-24 space-y-2">
                  {[
                    { id: 'setup', label: 'Development Setup', icon: Terminal },
                    { id: 'structure', label: 'Project Structure', icon: GitBranch },
                    { id: 'adapters', label: 'Platform Adapters', icon: Code2 },
                    { id: 'fun-layer', label: 'Fun Layer', icon: Heart },
                    { id: 'testing', label: 'Testing', icon: CheckCircle2 },
                    { id: 'pr', label: 'Pull Requests', icon: Github },
                    { id: 'coc', label: 'Code of Conduct', icon: Shield },
                  ].map(({ id, label, icon: Icon }) => (
                    <a
                      key={id}
                      href={`#${id}`}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors font-mono"
                    >
                      <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                      {label}
                    </a>
                  ))}
                </nav>
              </aside>

              {/* Content */}
              <div className="lg:col-span-3 space-y-16">
                <Section id="setup" title="Development Setup" icon={Terminal}>
                  <p className="mb-6">
                    Get up and running in minutes. You&apos;ll need Node.js 20+ and pnpm 8+.
                  </p>

                  <CodeBlock>{`# Clone your fork
git clone https://github.com/YOUR_USERNAME/idiomark.git
cd idiomark

# Install dependencies
pnpm install

# Start the fun API
pnpm -F @idiomark/api-fun dev

# Start the web playground
pnpm -F web dev`}</CodeBlock>

                  <p className="mt-4 text-sm">
                    The playground will be available at{' '}
                    <code className="font-mono text-primary/80 bg-primary/5 px-1.5 py-0.5">localhost:3000</code>
                  </p>
                </Section>

                <Section id="structure" title="Project Structure" icon={GitBranch}>
                  <div className="border border-border/50 bg-card/50 overflow-hidden">
                    <pre className="font-mono text-sm p-4 overflow-x-auto text-muted-foreground">
{`packages/
├── api-fun/           # Fun API (extraction + fun layer)
│   ├── src/lib/       # Fun generators (roasts, facts)
│   └── src/routes/    # API endpoints
├── core/              # Protocol engine (shared)
├── extraction-service/# Extraction orchestration
└── adapters/          # Platform adapters
    ├── github/
    ├── twitter/
    └── ...

web/
├── app/playground/    # Fun playground UI
└── lib/               # Client utilities`}
                    </pre>
                  </div>
                </Section>

                <Section id="adapters" title="Adding Platform Adapters" icon={Code2}>
                  <p className="mb-4">
                    Want to add support for a new platform? Here&apos;s the pattern:
                  </p>

                  <div className="border border-border/50 bg-card/50 overflow-hidden mb-6">
                    <div className="px-4 py-2 border-b border-border/30 bg-muted/20 flex items-center gap-2">
                      <span className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider">typescript</span>
                    </div>
                    <pre className="font-mono text-sm p-4 overflow-x-auto text-muted-foreground">
{`// packages/adapters/your-platform/src/index.ts
import { PlatformAdapter, ExtractedData } from '@idiomark/core'

export class YourPlatformAdapter implements PlatformAdapter {
  platform = 'your-platform'

  async extract(username: string): Promise<ExtractedData> {
    // 1. Fetch public data from the platform
    // 2. Parse into standardized format
    // 3. Return ExtractedData
  }

  validateUsername(username: string): boolean {
    // Return true if username is valid
  }
}`}
                    </pre>
                  </div>

                  <ul className="space-y-2">
                    <ChecklistItem>Register in <code className="font-mono text-primary/80 bg-primary/5 px-1 py-0.5">packages/extraction-service/src/adapters.ts</code></ChecklistItem>
                    <ChecklistItem>Add tests in <code className="font-mono text-primary/80 bg-primary/5 px-1 py-0.5">__tests__/</code></ChecklistItem>
                    <ChecklistItem>Update documentation</ChecklistItem>
                  </ul>
                </Section>

                <Section id="fun-layer" title="Adding to the Fun Layer" icon={Heart}>
                  <p className="mb-4">
                    The fun layer adds personality to extracted data. Keep it playful, never mean-spirited.
                  </p>

                  <div className="border border-border/50 bg-card/50 overflow-hidden mb-6">
                    <div className="px-4 py-2 border-b border-border/30 bg-muted/20">
                      <span className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider">fun-layer.ts</span>
                    </div>
                    <pre className="font-mono text-sm p-4 overflow-x-auto text-muted-foreground">
{`const roasts = [
  "Your code reviews are longer than the actual PR...",
  "You commit at 3 AM more than most people wake up",
  // Add your creative roasts here
]

const funFacts = [
  "Commits at 2x the average rate",
  "Uses tabs AND spaces (we won't tell)",
  // Add your fun facts here
]`}
                    </pre>
                  </div>

                  <div className="p-4 border border-primary/20 bg-primary/5">
                    <p className="text-sm text-foreground">
                      <strong>Guidelines:</strong> Avoid sensitive topics (politics, religion). Focus on developer quirks.
                      Make people smile, not uncomfortable.
                    </p>
                  </div>
                </Section>

                <Section id="testing" title="Testing" icon={CheckCircle2}>
                  <CodeBlock>{`# Run all tests
pnpm test

# Run tests for a specific package
pnpm -F @idiomark/api-fun test

# Run tests in watch mode
pnpm -F @idiomark/api-fun test -- --watch

# Generate coverage report
pnpm -F @idiomark/api-fun test -- --coverage`}</CodeBlock>

                  <p className="mt-4 text-sm">
                    We aim for 80%+ coverage on new code.
                  </p>
                </Section>

                <Section id="pr" title="Pull Request Process" icon={Github}>
                  <ul className="space-y-3 mb-6">
                    <ChecklistItem>Create a descriptive title following conventional commits</ChecklistItem>
                    <ChecklistItem>Fill out the PR template completely</ChecklistItem>
                    <ChecklistItem>Link related issues (e.g., &quot;Closes #123&quot;)</ChecklistItem>
                    <ChecklistItem>Ensure all checks pass (lint, type-check, test)</ChecklistItem>
                    <ChecklistItem>Request review from a maintainer</ChecklistItem>
                  </ul>

                  <div className="p-4 border border-border/50 bg-muted/30">
                    <p className="text-sm font-mono text-muted-foreground mb-2">Commit format:</p>
                    <code className="text-sm text-foreground">
                      feat(fun): add support for Mastodon profiles
                    </code>
                  </div>
                </Section>

                <Section id="coc" title="Code of Conduct" icon={Shield}>
                  <p className="mb-4">
                    By contributing, you agree to maintain a respectful and inclusive environment.
                  </p>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="p-4 border border-green-500/20 bg-green-500/5">
                      <p className="text-sm font-medium text-foreground mb-2">Expected Behavior</p>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• Be respectful and inclusive</li>
                        <li>• Welcome newcomers warmly</li>
                        <li>• Accept constructive criticism</li>
                        <li>• Show empathy towards others</li>
                      </ul>
                    </div>
                    <div className="p-4 border border-red-500/20 bg-red-500/5">
                      <p className="text-sm font-medium text-foreground mb-2">Unacceptable Behavior</p>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• Harassment or discrimination</li>
                        <li>• Trolling or insulting comments</li>
                        <li>• Publishing private information</li>
                        <li>• Any unprofessional conduct</li>
                      </ul>
                    </div>
                  </div>

                  <p className="mt-4 text-sm">
                    Report issues to{' '}
                    <a href="mailto:conduct@idiomark.protocol" className="text-primary hover:underline">
                      conduct@idiomark.protocol
                    </a>
                  </p>
                </Section>

                {/* Data Covenant Link */}
                <div className="border-t border-border/50 pt-8">
                  <div className="flex items-center justify-between p-6 border border-primary/20 bg-primary/5">
                    <div>
                      <h3 className="font-display font-light text-foreground mb-1">Data Covenant</h3>
                      <p className="text-sm text-muted-foreground">
                        By contributing, you agree to our privacy commitments.
                      </p>
                    </div>
                    <Link
                      href="/data-covenant"
                      className="inline-flex items-center gap-2 px-4 py-2 border border-primary/30 hover:border-primary font-mono text-sm text-primary transition-colors"
                    >
                      <BookOpen className="w-4 h-4" strokeWidth={1.5} />
                      Read Covenant
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Footer CTA */}
        <section className="border-t border-border/50">
          <div className="max-w-4xl mx-auto px-6 py-16 text-center">
            <h2 className="text-2xl font-display font-light text-foreground mb-4">
              Ready to contribute?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              Join the community building the future of AI personality portability.
            </p>
            <a
              href="https://github.com/idiomark/idiomarkengine"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-mono text-sm hover:bg-primary/90 transition-colors"
            >
              <Github className="w-4 h-4" strokeWidth={1.5} />
              Start on GitHub
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
