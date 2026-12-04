'use client'

import { useState } from 'react'
import { Copy, Check, Download } from 'lucide-react'

const LEVELS = [
  { value: 'bronze', label: 'Bronze' },
  { value: 'silver', label: 'Silver' },
  { value: 'gold', label: 'Gold' },
  { value: 'official', label: 'Official' }
]

function SectionKicker({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia">
      {children}
    </p>
  )
}

export default function BadgeEmbedPage() {
  const [level, setLevel] = useState('silver')
  const [implementationId, setImplementationId] = useState('my-idiomark-client')
  const [copied, setCopied] = useState<'markdown' | 'html' | null>(null)

  const badgeUrl = `https://idiomark.protocol/api/badges/${implementationId}`
  const verificationUrl = `https://idiomark.protocol/certification/${implementationId}`

  const markdown = `[![Idiomark Certified](${badgeUrl})](${verificationUrl})`
  const html = `<a href="${verificationUrl}" target="_blank" rel="noopener">
  <img src="${badgeUrl}" alt="Idiomark Certified ${level}" />
</a>`

  const copyToClipboard = (text: string, type: 'markdown' | 'html') => {
    navigator.clipboard.writeText(text)
    setCopied(type)
    setTimeout(() => setCopied(null), 2000)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-[1152px] px-6 pt-32 pb-24">
        {/* Header */}
        <div className="mb-14">
          <SectionKicker>Badge generator</SectionKicker>
          <h1 className="mt-3 font-display font-medium text-4xl tracking-tight">
            Get your certification badge<span className="text-sepia">.</span>
          </h1>
          <p className="mt-5 max-w-xl text-[15px] leading-[1.62] text-foreground/80">
            Generate embed code for your idiomark certification badge.
          </p>
        </div>

        {/* Configuration */}
        <div className="mb-14">
          <SectionKicker>Configuration</SectionKicker>

          <div className="mt-5 space-y-8">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground mb-2">
                Implementation ID
              </label>
              <input
                type="text"
                value={implementationId}
                onChange={(e) => setImplementationId(e.target.value)}
                className="w-full max-w-md px-4 py-3 bg-transparent border border-border font-mono text-sm focus:outline-none focus:border-sepia rounded-none"
                placeholder="my-idiomark-client"
              />
              <p className="mt-2 font-mono text-[10px] text-muted-foreground">
                Your unique identifier in the certification registry
              </p>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground mb-2">
                Certification level
              </label>
              <div className="flex flex-wrap gap-2">
                {LEVELS.map((lvl) => (
                  <button
                    key={lvl.value}
                    onClick={() => setLevel(lvl.value)}
                    className={`px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] border transition-colors ${
                      level === lvl.value
                        ? 'border-sepia text-sepia-deep dark:text-sepia bg-sepia-tint'
                        : 'border-border text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {lvl.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="mb-14">
          <SectionKicker>Badge preview</SectionKicker>
          <div className="mt-5 flex items-center justify-center py-10 border border-border bg-card">
            <img
              src={`/api/badges/${implementationId}`}
              alt={`Idiomark Certified ${level}`}
              className="h-14"
              onError={(e) => {
                const target = e.target as HTMLImageElement
                target.src = '/badges/certified-silver.svg'
              }}
            />
          </div>
        </div>

        {/* Embed codes */}
        <div className="space-y-10 mb-14">
          {[
            { title: 'Markdown (GitHub, README.md)', code: markdown, type: 'markdown' as const },
            { title: 'HTML (websites)', code: html, type: 'html' as const },
          ].map(({ title, code, type }) => (
            <div key={type}>
              <div className="flex items-center justify-between mb-4">
                <SectionKicker>{title}</SectionKicker>
                <button
                  onClick={() => copyToClipboard(code, type)}
                  className="font-mono text-[10px] uppercase tracking-[0.14em] text-foreground border border-sepia px-3 py-1.5 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors inline-flex items-center gap-1.5"
                >
                  {copied === type ? (
                    <>
                      <Check className="w-3 h-3" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <div className="border border-border">
                <div className="px-4 py-2.5 border-b border-border font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted-foreground">
                  embed code
                </div>
                <pre className="px-4 py-4 overflow-x-auto font-mono text-[11.5px] leading-[1.72] text-foreground/80">
                  <code>{code}</code>
                </pre>
              </div>
            </div>
          ))}
        </div>

        {/* Download */}
        <div className="mb-14">
          <SectionKicker>Download badge asset</SectionKicker>
          <p className="mt-3 text-[13.5px] text-muted-foreground mb-4 max-w-xl leading-[1.6]">
            Download a static SVG badge for use in printed materials or offline documents.
          </p>
          <div className="flex flex-wrap gap-2">
            {LEVELS.map((lvl) => (
              <a
                key={lvl.value}
                href={`/badges/certified-${lvl.value}.svg`}
                download={`idiomark-certified-${lvl.value}.svg`}
                className="px-4 py-2 border border-border font-mono text-[10px] uppercase tracking-[0.14em] text-foreground hover:border-sepia hover:text-sepia-deep dark:hover:text-sepia transition-colors inline-flex items-center gap-1.5"
              >
                <Download className="w-3 h-3" />
                {lvl.label} SVG
              </a>
            ))}
          </div>
        </div>

        {/* Instructions */}
        <div className="pt-10 border-t border-border">
          <SectionKicker>Before you can use your badge</SectionKicker>
          <ol className="mt-5 divide-y divide-border border-y border-border max-w-2xl">
            {[
              'Implement the idiomark in your language/framework',
              'Run the official conformance test suite',
              'Submit your implementation for certification',
              'Once approved, your implementation will be added to the registry',
              'Use your official implementation ID from the registry',
            ].map((step, i) => (
              <li key={i} className="flex gap-3 py-3 text-[13.5px] text-foreground/80">
                <span className="font-mono text-[10px] text-sepia-deep dark:text-sepia pt-1">{String(i + 1).padStart(2, '0')}</span>
                {step}
              </li>
            ))}
          </ol>
          <a
            href="https://github.com/idiomark/idiomarkengine/blob/main/certification/README.md"
            target="_blank"
            rel="noopener"
            className="mt-6 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-sepia-deep dark:hover:text-sepia transition-colors"
          >
            View certification documentation ↗
          </a>
        </div>
      </div>
    </div>
  )
}
