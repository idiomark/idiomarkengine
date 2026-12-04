import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { readFile } from 'fs/promises'
import { join } from 'path'
import { CheckCircle2, XCircle, AlertTriangle, ExternalLink } from 'lucide-react'
import Link from 'next/link'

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

async function getImplementation(id: string): Promise<{ entry: RegistryEntry | null; status: 'certified' | 'pending' | 'revoked' | 'not-found' }> {
  try {
    const content = await readFile(join(process.cwd(), '..', 'certification', 'registry.json'), 'utf-8')
    const data = JSON.parse(content)

    const implementations: RegistryEntry[] = data.implementations || []
    const pending: RegistryEntry[] = data.pending || []
    const revoked: RegistryEntry[] = data.revoked || []

    const certified = implementations.find(e => e.id === id)
    if (certified) return { entry: certified, status: 'certified' }

    const pendingEntry = pending.find(e => e.id === id)
    if (pendingEntry) return { entry: pendingEntry, status: 'pending' }

    const revokedEntry = revoked.find(e => e.id === id)
    if (revokedEntry) return { entry: revokedEntry, status: 'revoked' }

    return { entry: null, status: 'not-found' }
  } catch {
    return { entry: null, status: 'not-found' }
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { entry, status } = await getImplementation((await params).id)

  if (!entry) {
    return {
      title: 'Certification Not Found | Idiomark',
      description: 'This implementation is not certified or does not exist.'
    }
  }

  return {
    title: `${entry.name} - Idiomark ${status === 'certified' ? 'Certified' : status} | Idiomark`,
    description: `View certification details for ${entry.name}, a ${entry.certification.level}-level Idiomark implementation in ${entry.language}.`
  }
}

const LEVEL_INFO = {
  bronze: {
    name: 'Bronze',
    description: 'Validates basic V1 schema compliance, required fields, type checking, and enum validation.',
    tests: '6 test vectors'
  },
  silver: {
    name: 'Silver',
    description: 'Bronze requirements plus edge case handling, boundary values, and Unicode support.',
    tests: '9 test vectors'
  },
  gold: {
    name: 'Gold',
    description: 'Silver requirements plus full V2 feature support including Big Five traits, linguistic markers, and communication styles.',
    tests: '20+ test vectors'
  },
  official: {
    name: 'Official',
    description: 'Reference implementation maintained by the Idiomark core team with security review and breaking change guarantees.',
    tests: '100% compliance'
  }
}

function SectionKicker({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia">
      {children}
    </p>
  )
}

export default async function CertificationVerificationPage({ params }: { params: Promise<{ id: string }> }) {
  const { entry, status } = await getImplementation((await params).id)

  if (!entry) {
    notFound()
  }

  const levelInfo = LEVEL_INFO[entry.certification.level]
  const isRevoked = status === 'revoked'
  const isPending = status === 'pending'

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-[1152px] px-6 pt-32 pb-12">
          <Link href="/certification" className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground transition-colors">
            ← Back to certification
          </Link>

          <div className="mt-6 flex flex-col md:flex-row md:items-start md:justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="font-display font-medium text-4xl tracking-tight">{entry.name}</h1>
                {isRevoked && (
                  <span className="px-2.5 py-1 border border-danger text-danger font-mono text-[9px] uppercase tracking-[0.14em] inline-flex items-center gap-1">
                    <XCircle className="w-3 h-3" />
                    Revoked
                  </span>
                )}
                {isPending && (
                  <span className="px-2.5 py-1 border border-warning text-warning font-mono text-[9px] uppercase tracking-[0.14em] inline-flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    Under review
                  </span>
                )}
              </div>
              <p className="mt-2 text-[15px] text-muted-foreground">
                {entry.language} implementation of the idiomark
              </p>
            </div>

            <div className="flex-shrink-0">
              <img
                src={`/api/badges/${entry.id}`}
                alt={`Idiomark Certified ${entry.certification.level}`}
                className="h-14"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Status Banner */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-[1152px] px-6 py-6">
          {isRevoked ? (
            <div className="flex items-center gap-3 border-y border-danger py-4">
              <XCircle className="w-5 h-5 text-danger flex-shrink-0" />
              <div>
                <h3 className="font-display text-[15px] font-medium text-danger">Certification revoked</h3>
                <p className="text-[13px] text-muted-foreground">This implementation&apos;s certification has been revoked. Contact the maintainer for more information.</p>
              </div>
            </div>
          ) : isPending ? (
            <div className="flex items-center gap-3 border-y border-warning py-4">
              <AlertTriangle className="w-5 h-5 text-warning flex-shrink-0" />
              <div>
                <h3 className="font-display text-[15px] font-medium text-warning">Certification pending</h3>
                <p className="text-[13px] text-muted-foreground">Under review. Certification is awarded after passing conformance tests.</p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 border-y border-success py-4">
              <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0" />
              <div>
                <h3 className="font-display text-[15px] font-medium text-success">Officially certified</h3>
                <p className="text-[13px] text-muted-foreground">This implementation has passed all required conformance tests.</p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Details */}
      <section className="py-14">
        <div className="mx-auto max-w-[1152px] px-6">
          <div className="grid md:grid-cols-3 gap-x-12 gap-y-12">
            {/* Main */}
            <div className="md:col-span-2 space-y-12">
              {/* Level */}
              <div>
                <SectionKicker>Certification level: {levelInfo.name}</SectionKicker>
                <p className="mt-4 text-[14px] leading-[1.62] text-foreground/80 max-w-2xl">{levelInfo.description}</p>

                <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-px bg-border border border-border font-mono text-[12px]">
                  {[
                    ['Package', entry.package],
                    ['Language', entry.language],
                    ['Version', `v${entry.certification.version}`],
                    ['Test coverage', `${entry.certification.vectorsPassed}/${entry.certification.vectorsTotal}`],
                  ].map(([label, value]) => (
                    <div key={label} className="bg-background p-4">
                      <span className="block text-[9px] uppercase tracking-[0.14em] text-muted-foreground">{label}</span>
                      <code className="mt-1 block text-foreground truncate">{value}</code>
                    </div>
                  ))}
                </div>
                <p className="mt-3 font-mono text-[10px] text-muted-foreground">{levelInfo.tests}</p>
              </div>

              {/* Test Results */}
              <div>
                <SectionKicker>Conformance test results</SectionKicker>
                <div className="mt-4 divide-y divide-border border-y border-border">
                  {[
                    'V1 valid vectors',
                    'V1 invalid vectors',
                    ...(entry.certification.level !== 'bronze' ? ['V1 edge cases'] : []),
                    ...(entry.certification.level === 'gold' || entry.certification.level === 'official' ? ['V2 all vectors'] : []),
                  ].map((test) => (
                    <div key={test} className="flex items-center justify-between py-3 font-mono text-[12px]">
                      <span className="text-foreground">{test}</span>
                      <span className="text-success">✓ Passed</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Repository */}
              <div>
                <SectionKicker>Repository</SectionKicker>
                <a
                  href={entry.repository}
                  target="_blank"
                  rel="noopener"
                  className="mt-4 inline-flex items-center gap-2 font-mono text-[11px] text-sepia-deep dark:text-sepia hover:underline"
                >
                  {entry.repository}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-12">
              <div>
                <SectionKicker>Maintainer</SectionKicker>
                <div className="mt-4 font-mono text-[12px]">
                  <div className="flex justify-between border-b border-border py-2.5">
                    <span className="text-muted-foreground">Name</span>
                    <span className="text-foreground">{entry.maintainer.name}</span>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <span className="text-muted-foreground">Contact</span>
                    <a href={`mailto:${entry.maintainer.contact}`} className="text-sepia-deep dark:text-sepia hover:underline">
                      {entry.maintainer.contact}
                    </a>
                  </div>
                </div>
              </div>

              <div>
                <SectionKicker>Certification date</SectionKicker>
                <p className="mt-4 font-mono text-[12px] text-foreground">
                  {new Date(entry.certification.date).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>

              <div>
                <SectionKicker>Badge for README</SectionKicker>
                <p className="mt-4 font-mono text-[10px] text-muted-foreground mb-3">
                  Add this to your README to display your certification:
                </p>
                <div className="border border-border">
                  <pre className="px-3 py-3 overflow-x-auto font-mono text-[10.5px] leading-[1.7] text-foreground/80">
                    <code>{`[![Idiomark Certified](https://idiomark.protocol/api/badges/${entry.id})](https://idiomark.protocol/certification/${entry.id})`}</code>
                  </pre>
                </div>
              </div>

              <div>
                <SectionKicker>Verification</SectionKicker>
                <p className="mt-4 text-[13px] text-muted-foreground leading-[1.6]">
                  Verify this certification by checking the official registry or running conformance tests.
                </p>
                <Link
                  href="/certification"
                  className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
                >
                  View full registry
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
