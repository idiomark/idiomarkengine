import { Metadata } from 'next'
import Link from 'next/link'
import { readFile } from 'fs/promises'
import { join } from 'path'
import { CheckCircle2, Shield, Award, Users, FileCheck, Zap } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Idiomark Certification Program | Protocol Compliance',
  description: 'Official Idiomark certification for client implementations. Verify compliance, display badges, and join the ecosystem.',
}

interface RegistryEntry {
  id: string
  name: string
  language: string
  repository: string
  package: string
  certification: {
    level: 'bronze' | 'silver' | 'gold' | 'official'
    version: string
    date: string
    vectorsPassed: number
    vectorsTotal: number
  }
  maintainer: {
    name: string
    contact: string
  }
}

interface Registry {
  implementations: RegistryEntry[]
  pending: RegistryEntry[]
  revoked: RegistryEntry[]
}

async function getRegistry(): Promise<Registry> {
  try {
    const content = await readFile(join(process.cwd(), '..', 'certification', 'registry.json'), 'utf-8')
    const data = JSON.parse(content)
    return {
      implementations: data.implementations || [],
      pending: data.pending || [],
      revoked: data.revoked || []
    }
  } catch {
    return { implementations: [], pending: [], revoked: [] }
  }
}

const LEVEL_CONFIG = {
  bronze: { color: 'from-amber-700 to-amber-900', badge: '🥉', name: 'Bronze' },
  silver: { color: 'from-gray-300 to-gray-500', badge: '🥈', name: 'Silver' },
  gold: { color: 'from-yellow-400 to-yellow-600', badge: '🥇', name: 'Gold' },
  official: { color: 'from-violet-500 to-purple-700', badge: '⭐', name: 'Official' }
}

export default async function CertificationPage() {
  const { implementations, pending } = await getRegistry()

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border/40 bg-gradient-to-b from-primary/5 to-transparent">
        <div className="absolute inset-0 bg-primary/5 blur-3xl" />
        <div className="relative container mx-auto px-4 py-24 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
            <Shield className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">Official Certification Program</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            Idiomark Certification
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            Verify your implementation meets Idiomark standards. Display certification badges. Build trust with users.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="#get-certified"
              className="px-8 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-colors"
            >
              Get Certified
            </Link>
            <Link
              href="#certified"
              className="px-8 py-3 bg-card border border-border rounded-lg font-semibold hover:bg-card/80 transition-colors"
            >
              View Registry
            </Link>
            <Link
              href="/certification/badge-embed"
              className="px-8 py-3 bg-card border border-border rounded-lg font-semibold hover:bg-card/80 transition-colors"
            >
              Get Badge Code
            </Link>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 border-b border-border/40">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Why Get Certified?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-6 bg-card rounded-xl border border-border/40">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Build Trust</h3>
              <p className="text-muted-foreground">
                Users trust certified implementations. Your badge proves protocol compliance and quality standards.
              </p>
            </div>
            <div className="p-6 bg-card rounded-xl border border-border/40">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Join the Ecosystem</h3>
              <p className="text-muted-foreground">
                Get listed in the official registry. Discoverable by millions of potential users and partners.
              </p>
            </div>
            <div className="p-6 bg-card rounded-xl border border-border/40">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <FileCheck className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Automated Testing</h3>
              <p className="text-muted-foreground">
                Run conformance tests. Get instant feedback. Fix issues before users encounter them.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Certification Levels */}
      <section className="py-20 border-b border-border/40">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">Certification Levels</h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Progress through levels by passing conformance tests. Each level validates more protocol features.
          </p>
          <div className="grid md:grid-cols-4 gap-6">
            {Object.entries(LEVEL_CONFIG).map(([key, config]) => (
              <div key={key} className={`p-6 rounded-xl border bg-gradient-to-b ${config.color} bg-opacity-10`}>
                <div className="text-4xl mb-3">{config.badge}</div>
                <h3 className="text-xl font-bold mb-2 capitalize">{config.name}</h3>
                <p className="text-sm opacity-80 mb-4">
                  {key === 'bronze' && 'Basic V1 validation'}
                  {key === 'silver' && 'V1 + edge cases'}
                  {key === 'gold' && 'V1 + V2 complete'}
                  {key === 'official' && 'Reference implementation'}
                </p>
                <div className="text-xs font-mono opacity-60">
                  {key === 'bronze' && '6 test vectors'}
                  {key === 'silver' && '9 test vectors'}
                  {key === 'gold' && '20+ test vectors'}
                  {key === 'official' && '100% compliance'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Certified Implementations */}
      <section id="certified" className="py-20 border-b border-border/40">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Certified Implementations</h2>
            <p className="text-muted-foreground">
              {implementations.length} implementations certified
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {implementations.map((impl) => {
              const config = LEVEL_CONFIG[impl.certification.level]
              return (
                <div key={impl.id} className="p-6 bg-card rounded-xl border border-border/40">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-lg">{impl.name}</h3>
                      <p className="text-sm text-muted-foreground">{impl.language}</p>
                    </div>
                    <span className="text-2xl">{config.badge}</span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Package</span>
                      <code className="text-xs bg-muted px-2 py-0.5 rounded">{impl.package}</code>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Level</span>
                      <span className="font-medium capitalize">{impl.certification.level}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Tests</span>
                      <span className="font-mono">{impl.certification.vectorsPassed}/{impl.certification.vectorsTotal}</span>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-border/40">
                    <img
                      src={`/api/badges/${impl.id}`}
                      alt={`Idiomark Certified ${impl.certification.level}`}
                      className="h-10"
                    />
                  </div>
                </div>
              )
            })}
          </div>

          {implementations.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">No certified implementations yet.</p>
              <p className="text-sm text-muted-foreground">Be the first to get certified!</p>
            </div>
          )}
        </div>
      </section>

      {/* How to Get Certified */}
      <section id="get-certified" className="py-20">
        <div className="container mx-auto px-4 max-w-4xl">
          <h2 className="text-3xl font-bold text-center mb-12">Get Certified in 4 Steps</h2>

          <div className="space-y-6">
            {[
              { step: '1', title: 'Implement the Protocol', desc: 'Build a Idiomark client that parses, validates, and serializes Idiomark files.' },
              { step: '2', title: 'Run Conformance Tests', desc: 'Clone the repo and run the test suite against your implementation.' },
              { step: '3', title: 'Submit Your Results', desc: 'Open a PR with your test results and implementation details.' },
              { step: '4', title: 'Display Your Badge', desc: 'Once approved, add your certification badge to your README.' }
            ].map((item) => (
              <div key={item.step} className="flex gap-6 p-6 bg-card rounded-xl border border-border/40">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg">
                  {item.step}
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                  <p className="text-muted-foreground">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 p-6 bg-primary/5 rounded-xl border border-primary/20">
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <Zap className="w-5 h-5 text-primary" />
              Quick Start
            </h3>
            <pre className="text-sm bg-background p-4 rounded-lg overflow-x-auto">
              <code>{`git clone https://github.com/idiomark/idiomarkengine.git
cd idiomark/conformance/runners/typescript
pnpm install
pnpm test`}</code>
            </pre>
          </div>

          <div className="mt-8 text-center">
            <Link
              href="https://github.com/idiomark/idiomarkengine/blob/main/certification/README.md"
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-colors"
            >
              <FileCheck className="w-5 h-5" />
              Full Documentation
            </Link>
          </div>
        </div>
      </section>

      {/* Pending Submissions */}
      {pending.length > 0 && (
        <section className="py-12 border-t border-border/40 bg-muted/30">
          <div className="container mx-auto px-4">
            <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <Award className="w-5 h-5 text-primary" />
              Pending Submissions ({pending.length})
            </h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {pending.map((impl) => (
                <div key={impl.id} className="p-4 bg-card rounded-lg border border-border/40">
                  <h4 className="font-medium">{impl.name}</h4>
                  <p className="text-sm text-muted-foreground">{impl.language} • Target: {impl.certification.level}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
