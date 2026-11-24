'use client'

import { useState } from 'react'
import { Shield, Copy, Check, Download } from 'lucide-react'

const LEVELS = [
  { value: 'bronze', label: '🥉 Bronze', color: 'border-amber-700' },
  { value: 'silver', label: '🥈 Silver', color: 'border-gray-400' },
  { value: 'gold', label: '🥇 Gold', color: 'border-yellow-500' },
  { value: 'official', label: '⭐ Official', color: 'border-violet-500' }
]

export default function BadgeEmbedPage() {
  const [level, setLevel] = useState('silver')
  const [implementationId, setImplementationId] = useState('my-idiomark-client')
  const [copied, setCopied] = useState<'markdown' | 'html' | null>(null)

  const selectedLevel = LEVELS.find(l => l.value === level)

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
    <div className="min-h-screen bg-background py-16">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
            <Shield className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">Badge Generator</span>
          </div>
          <h1 className="text-4xl font-bold mb-4">Get Your Certification Badge</h1>
          <p className="text-xl text-muted-foreground">
            Generate embed code for your Idiomark certification badge
          </p>
        </div>

        {/* Configuration */}
        <div className="bg-card rounded-xl border border-border/40 p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4">Badge Configuration</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Implementation ID</label>
              <input
                type="text"
                value={implementationId}
                onChange={(e) => setImplementationId(e.target.value)}
                className="w-full px-4 py-2 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                placeholder="my-idiomark-client"
              />
              <p className="text-xs text-muted-foreground mt-1">
                This is your unique identifier in the certification registry
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Certification Level</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {LEVELS.map((lvl) => (
                  <button
                    key={lvl.value}
                    onClick={() => setLevel(lvl.value)}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      level === lvl.value
                        ? `${lvl.color} bg-primary/10`
                        : 'border-border/40 hover:border-border/80'
                    }`}
                  >
                    <span className="text-sm font-medium">{lvl.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="bg-card rounded-xl border border-border/40 p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4">Badge Preview</h2>
          <div className="flex items-center justify-center p-8 bg-background rounded-lg border border-border/40">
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

        {/* Embed Codes */}
        <div className="space-y-6">
          {/* Markdown */}
          <div className="bg-card rounded-xl border border-border/40 p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold flex items-center gap-2">
                <span className="text-lg">📝</span>
                Markdown (GitHub, README.md)
              </h3>
              <button
                onClick={() => copyToClipboard(markdown, 'markdown')}
                className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2"
              >
                {copied === 'markdown' ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy
                  </>
                )}
              </button>
            </div>
            <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm">
              <code>{markdown}</code>
            </pre>
          </div>

          {/* HTML */}
          <div className="bg-card rounded-xl border border-border/40 p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold flex items-center gap-2">
                <span className="text-lg">🌐</span>
                HTML (Websites)
              </h3>
              <button
                onClick={() => copyToClipboard(html, 'html')}
                className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2"
              >
                {copied === 'html' ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy
                  </>
                )}
              </button>
            </div>
            <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm">
              <code>{html}</code>
            </pre>
          </div>
        </div>

        {/* Download Badge */}
        <div className="bg-card rounded-xl border border-border/40 p-6 mt-8">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Download className="w-5 h-5" />
            Download Badge Asset
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            Download a static SVG badge for use in printed materials or offline documents.
          </p>
          <div className="flex flex-wrap gap-3">
            {LEVELS.map((lvl) => (
              <a
                key={lvl.value}
                href={`/badges/certified-${lvl.value}.svg`}
                download={`idiomark-certified-${lvl.value}.svg`}
                className="px-4 py-2 bg-muted hover:bg-muted/80 rounded-lg text-sm font-medium transition-colors"
              >
                {lvl.label} SVG
              </a>
            ))}
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-8 p-6 bg-primary/5 rounded-xl border border-primary/20">
          <h3 className="font-semibold mb-3">Before You Can Use Your Badge</h3>
          <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
            <li>Implement the Idiomark in your language/framework</li>
            <li>Run the official conformance test suite</li>
            <li>Submit your implementation for certification</li>
            <li>Once approved, your implementation will be added to the registry</li>
            <li>Use your official implementation ID from the registry</li>
          </ol>
          <div className="mt-4">
            <a
              href="https://github.com/idiomark/idiomarkengine/blob/main/certification/README.md"
              target="_blank"
              rel="noopener"
              className="text-sm text-primary hover:underline"
            >
              View Certification Documentation →
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
