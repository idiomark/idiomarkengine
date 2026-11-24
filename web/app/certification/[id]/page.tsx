import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { readFile } from 'fs/promises'
import { join } from 'path'
import { Shield, CheckCircle2, XCircle, AlertTriangle, ExternalLink, GitBranch, Calendar, TestTube } from 'lucide-react'
import Link from 'next/link'
import { CertificationBadge } from '@/components/certification'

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
      <section className="border-b border-border/40 bg-gradient-to-b from-primary/5 to-transparent">
        <div className="container mx-auto px-4 py-12">
          <Link href="/certification" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6">
            ← Back to Certification
          </Link>

          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-4xl font-bold">{entry.name}</h1>
                {isRevoked && (
                  <span className="px-3 py-1 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm font-medium flex items-center gap-1">
                    <XCircle className="w-4 h-4" />
                    Revoked
                  </span>
                )}
                {isPending && (
                  <span className="px-3 py-1 rounded-full bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 text-sm font-medium flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4" />
                    Under Review
                  </span>
                )}
              </div>
              <p className="text-xl text-muted-foreground">
                {entry.language} implementation of the Idiomark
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
      <section className="border-b border-border/40">
        <div className="container mx-auto px-4 py-6">
          {isRevoked ? (
            <div className="flex items-center gap-3 p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg">
              <XCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-red-900 dark:text-red-100">Certification Revoked</h3>
                <p className="text-sm text-red-700 dark:text-red-300">This implementation's certification has been revoked. Please contact the maintainer for more information.</p>
              </div>
            </div>
          ) : isPending ? (
            <div className="flex items-center gap-3 p-4 bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-800 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-yellow-600 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-yellow-900 dark:text-yellow-100">Certification Pending</h3>
                <p className="text-sm text-yellow-700 dark:text-yellow-300">This implementation is currently under review. Certification will be awarded after passing conformance tests.</p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-lg">
              <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-green-900 dark:text-green-100">Officially Certified</h3>
                <p className="text-sm text-green-700 dark:text-green-300">This implementation has passed all required conformance tests and is officially certified.</p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Certification Details */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            {/* Main Info */}
            <div className="md:col-span-2 space-y-8">
              {/* Certification Level */}
              <div className="p-6 bg-card rounded-xl border border-border/40">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <Shield className="w-6 h-6 text-primary" />
                  Certification Level: {levelInfo.name}
                </h2>
                <p className="text-muted-foreground mb-6">{levelInfo.description}</p>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-muted rounded-lg">
                    <div className="text-sm text-muted-foreground mb-1">Package</div>
                    <code className="text-sm font-mono">{entry.package}</code>
                  </div>
                  <div className="p-4 bg-muted rounded-lg">
                    <div className="text-sm text-muted-foreground mb-1">Language</div>
                    <div className="text-sm font-medium">{entry.language}</div>
                  </div>
                  <div className="p-4 bg-muted rounded-lg">
                    <div className="text-sm text-muted-foreground mb-1">Version</div>
                    <div className="text-sm font-medium">v{entry.certification.version}</div>
                  </div>
                  <div className="p-4 bg-muted rounded-lg">
                    <div className="text-sm text-muted-foreground mb-1">Test Coverage</div>
                    <div className="text-sm font-mono">{entry.certification.vectorsPassed}/{entry.certification.vectorsTotal}</div>
                  </div>
                </div>
              </div>

              {/* Test Results */}
              <div className="p-6 bg-card rounded-xl border border-border/40">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <TestTube className="w-5 h-5 text-primary" />
                  Conformance Test Results
                </h2>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <span>V1 Valid Vectors</span>
                    <span className="text-green-600 font-medium">✓ Passed</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <span>V1 Invalid Vectors</span>
                    <span className="text-green-600 font-medium">✓ Passed</span>
                  </div>
                  {entry.certification.level !== 'bronze' && (
                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <span>V1 Edge Cases</span>
                      <span className="text-green-600 font-medium">✓ Passed</span>
                    </div>
                  )}
                  {entry.certification.level === 'gold' || entry.certification.level === 'official' ? (
                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <span>V2 All Vectors</span>
                      <span className="text-green-600 font-medium">✓ Passed</span>
                    </div>
                  ) : null}
                </div>
              </div>

              {/* Repository */}
              <div className="p-6 bg-card rounded-xl border border-border/40">
                <h2 className="text-xl font-bold mb-4">Repository</h2>
                <a
                  href={entry.repository}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-2 text-primary hover:underline"
                >
                  <GitBranch className="w-4 h-4" />
                  {entry.repository}
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Maintainer */}
              <div className="p-6 bg-card rounded-xl border border-border/40">
                <h3 className="font-semibold mb-4">Maintainer</h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">Name:</span>{' '}
                    <span className="font-medium">{entry.maintainer.name}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Contact:</span>{' '}
                    <a href={`mailto:${entry.maintainer.contact}`} className="text-primary hover:underline">
                      {entry.maintainer.contact}
                    </a>
                  </div>
                </div>
              </div>

              {/* Certification Date */}
              <div className="p-6 bg-card rounded-xl border border-border/40">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Certification Date
                </h3>
                <p className="text-sm">{new Date(entry.certification.date).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}</p>
              </div>

              {/* Badge for README */}
              <div className="p-6 bg-card rounded-xl border border-border/40">
                <h3 className="font-semibold mb-4">Badge for README</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Add this to your README to display your certification:
                </p>
                <pre className="text-xs bg-muted p-3 rounded-lg overflow-x-auto">
                  <code>{`[![Idiomark Certified](https://idiomark.protocol/api/badges/${entry.id})](https://idiomark.protocol/certification/${entry.id})`}</code>
                </pre>
              </div>

              {/* Verify */}
              <div className="p-6 bg-card rounded-xl border border-border/40">
                <h3 className="font-semibold mb-4">Verification</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Verify this certification by checking the official registry or running conformance tests.
                </p>
                <Link
                  href="/certification"
                  className="text-sm text-primary hover:underline flex items-center gap-1"
                >
                  View Full Registry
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
