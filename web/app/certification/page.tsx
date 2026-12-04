import { Metadata } from 'next'
import Link from 'next/link'
import { readFile } from 'fs/promises'
import { join } from 'path'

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

// Levels — sepia accents on paper, no gradient medals
const LEVEL_CONFIG = {
  bronze: { name: 'Bronze', vectors: '6 test vectors' },
  silver: { name: 'Silver', vectors: '9 test vectors' },
  gold: { name: 'Gold', vectors: '20+ test vectors' },
  official: { name: 'Official', vectors: '100% compliance' },
}

const LEVEL_DESC: Record<string, string> = {
  bronze: 'Basic V1 validation',
  silver: 'V1 + edge cases',
  gold: 'V1 + V2 complete',
  official: 'Reference implementation',
}

function SectionKicker({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia">
      {children}
    </p>
  )
}

export default async function CertificationPage() {
  const { implementations, pending } = await getRegistry()

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-[1152px] px-6 py-24">
          <SectionKicker>Official certification program</SectionKicker>
          <h1 className="mt-3 font-display font-medium text-4xl md:text-5xl leading-[1.05] tracking-tight">
            Conformance, proven<span className="text-sepia">.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-[15px] leading-[1.62] text-foreground/80">
            Verify your implementation meets idiomark standards. Display certification
            badges. Build trust with users — borrowed trust, in writing.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-7">
            <Link
              href="#get-certified"
              className="font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-foreground border-b border-sepia pb-[5px] hover:text-sepia-deep transition-colors"
            >
              Get certified ↗
            </Link>
            <Link
              href="#certified"
              className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-sepia-deep transition-colors"
            >
              View registry
            </Link>
            <Link
              href="/certification/badge-embed"
              className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-sepia-deep transition-colors"
            >
              Get badge code
            </Link>
          </div>
        </div>
      </section>

      {/* Why */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-[1152px] px-6 py-16">
          <SectionKicker>Why get certified</SectionKicker>
          <div className="mt-8 grid md:grid-cols-3 gap-x-12 gap-y-6">
            {[
              { t: 'Build trust', d: 'Users trust certified implementations. Your badge proves protocol compliance and quality standards.' },
              { t: 'Join the ecosystem', d: 'Get listed in the official registry. Discoverable by potential users and partners.' },
              { t: 'Automated testing', d: 'Run conformance tests. Get instant feedback. Fix issues before users encounter them.' },
            ].map((item) => (
              <div key={item.t} className="border-t border-border pt-4">
                <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.14em]">{item.t}</h3>
                <p className="mt-2 text-[13.5px] leading-[1.6] text-muted-foreground">{item.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Levels */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-[1152px] px-6 py-16">
          <SectionKicker>Certification levels</SectionKicker>
          <p className="mt-3 max-w-2xl text-[15px] leading-[1.62] text-foreground/80">
            Progress through levels by passing conformance tests. Each level validates more protocol features.
          </p>
          <div className="mt-10 divide-y divide-border border-y border-border">
            {Object.entries(LEVEL_CONFIG).map(([key, config]) => (
              <div key={key} className="grid grid-cols-[2rem_8rem_1fr_auto] items-baseline gap-4 py-4">
                <span className="font-mono text-[10px] text-sepia-deep dark:text-sepia">{String(Object.keys(LEVEL_CONFIG).indexOf(key) + 1).padStart(2, '0')}</span>
                <span className="font-display text-lg font-medium">{config.name}</span>
                <span className="text-[13.5px] text-muted-foreground">{LEVEL_DESC[key]}</span>
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{config.vectors}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Certified Implementations */}
      <section id="certified" className="border-b border-border">
        <div className="mx-auto max-w-[1152px] px-6 py-16">
          <SectionKicker>Certified implementations</SectionKicker>
          <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            {implementations.length} certified
          </p>

          {implementations.length > 0 ? (
            <div className="mt-8 divide-y divide-border border-y border-border">
              {implementations.map((impl) => (
                <div key={impl.id} className="grid md:grid-cols-[1fr_auto] gap-4 items-center py-5">
                  <div>
                    <h3 className="font-display text-lg font-medium">{impl.name}</h3>
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground mt-1">
                      {impl.language} · {impl.certification.level} · {impl.certification.vectorsPassed}/{impl.certification.vectorsTotal} tests
                    </p>
                    <code className="mt-2 inline-block font-mono text-[11px] bg-card px-2 py-0.5 text-foreground/70">{impl.package}</code>
                  </div>
                  <img
                    src={`/api/badges/${impl.id}`}
                    alt={`Idiomark Certified ${impl.certification.level}`}
                    className="h-10"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-8 border-y border-border py-10 text-center">
              <p className="text-muted-foreground text-[15px]">No certified implementations yet.</p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Be the first</p>
            </div>
          )}
        </div>
      </section>

      {/* How to Get Certified */}
      <section id="get-certified" className="border-b border-border">
        <div className="mx-auto max-w-[1152px] px-6 py-16">
          <SectionKicker>Get certified in four steps</SectionKicker>

          <div className="mt-8 space-y-6 max-w-3xl">
            {[
              { step: '1', title: 'Implement the protocol', desc: 'Build an idiomark client that parses, validates, and serializes idiomark files.' },
              { step: '2', title: 'Run conformance tests', desc: 'Clone the repo and run the test suite against your implementation.' },
              { step: '3', title: 'Submit your results', desc: 'Open a PR with your test results and implementation details.' },
              { step: '4', title: 'Display your badge', desc: 'Once approved, add your certification badge to your README.' },
            ].map((item) => (
              <div key={item.step} className="border-t border-border pt-4">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-[10px] text-sepia-deep dark:text-sepia">{String(item.step).padStart(2, '0')}</span>
                  <h3 className="font-display text-lg font-medium">{item.title}</h3>
                </div>
                <p className="mt-1.5 text-[13.5px] text-muted-foreground leading-[1.6] md:ml-[26px]">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 border border-border max-w-3xl">
            <div className="px-4 py-2.5 border-b border-border font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted-foreground flex justify-between">
              <span>terminal</span>
              <span>quick start</span>
            </div>
            <pre className="px-4 py-4 font-mono text-[11.5px] leading-[1.8] text-foreground/80 overflow-x-auto">
              <code>{`git clone https://github.com/idiomark/idiomarkengine.git
cd idiomark/conformance/runners/typescript
pnpm install
pnpm test`}</code>
            </pre>
          </div>

          <div className="mt-10">
            <Link
              href="https://github.com/idiomark/idiomarkengine/blob/main/certification/README.md"
              target="_blank"
              rel="noopener"
              className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-sepia-deep transition-colors"
            >
              Full documentation ↗
            </Link>
          </div>
        </div>
      </section>

      {/* Pending Submissions */}
      {pending.length > 0 && (
        <section className="py-16">
          <div className="mx-auto max-w-[1152px] px-6">
            <SectionKicker>Pending submissions ({pending.length})</SectionKicker>
            <div className="mt-8 divide-y divide-border border-y border-border">
              {pending.map((impl) => (
                <div key={impl.id} className="py-4">
                  <h4 className="font-display text-[15px] font-medium">{impl.name}</h4>
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground mt-1">
                    {impl.language} · target: {impl.certification.level}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
