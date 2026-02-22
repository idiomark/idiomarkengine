'use client'

import { useState } from 'react'
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { FileJson, ArrowRight, Shield, Lock, Globe, Copy, Check } from 'lucide-react'
import Link from 'next/link'

// Code example tabs
const codeExamples = [
  {
    label: 'Create Profile',
    language: 'JSON',
    code: `{
  "pcp": "1.0.0",
  "id": "user_001",
  "signature": "0x1a2b...",
  "personality": {
    "voice": {
      "tone": "casual-technical",
      "formality": 0.35,
      "humor": 0.6
    },
    "domains": ["typescript", "system-design"]
  }
}`
  },
  {
    label: 'Validate',
    language: 'CLI',
    code: `$ pcp validate profile.pcp.json

✓ Schema valid
✓ Signature verified
✓ 12 domains recognized
✓ Ready to sync`
  },
  {
    label: 'Use in Claude',
    language: 'MCP',
    code: `{
  "mcpServers": {
    "pcp": {
      "command": "npx",
      "args": [
        "-y", "@pcp/mcp-server",
        "--profile", "~/.pcp/profile.json"
      ]
    }
  }
}`
  },
  {
    label: 'Sign Profile',
    language: 'CLI',
    code: `$ pcp sign profile.pcp.json --key ~/.pcp/key.pem

✓ Profile signed
✓ Signature: 0x7f3a...
✓ Verified identity`
  },
  {
    label: 'Browser Extension',
    language: 'Config',
    code: `// Injects your personality into
// ChatGPT, Claude, Perplexity

const config = {
  profile: "~/.pcp/profile.json",
  platforms: ["chatgpt.com", "claude.ai"],
  autoSync: true
}`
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

        <div className="relative max-w-5xl mx-auto px-6 py-10 flex flex-col">
          {/* Hero */}
          <div className="text-center mb-10">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-light text-foreground mb-6 leading-[1.1] tracking-tight">
              The open <span className="text-primary font-bold">GOLD</span> standard<br />
              <span className="text-foreground/90">for digital identity.</span>
            </h1>
            <p className="text-lg md:text-xl text-foreground/70 max-w-2xl mx-auto leading-relaxed">
              One file. Any platform. Any future.
            </p>
          </div>

          {/* Code block */}
          <div className="mb-10 max-w-3xl mx-auto relative">
            <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-primary/50 blur-3xl rounded-full z-0" />
            <div className="relative border border-primary/30 bg-card/70 overflow-hidden backdrop-blur-sm z-10">
              {/* Tab bar */}
              <div className="flex items-center justify-between border-b border-border/30 bg-muted/20 px-4">
                <div className="flex items-center gap-1">
                  {codeExamples.map((example, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActiveTab(i)}
                      className={`px-4 py-3 text-xs font-mono transition-colors ${
                        activeTab === i
                          ? 'text-primary border-b-2 border-primary'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {example.label}
                    </button>
                  ))}
                </div>
                <span className="text-xs font-mono text-muted-foreground/50">
                  {codeExamples[activeTab].language}
                </span>
              </div>

              {/* Code content */}
              <div className="flex items-start justify-between p-5">
                <div className="flex-1 overflow-x-auto">
                  <CodeBlock
                    code={codeExamples[activeTab].code}
                    language={codeExamples[activeTab].language}
                  />
                </div>
                <div className="ml-4 flex-shrink-0">
                  <CopyButton text={codeExamples[activeTab].code} />
                </div>
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="flex items-center justify-center mb-10">
            <Link
              href="/download"
              className="group flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-black font-mono text-sm font-medium tracking-wide hover:shadow-[0_0_20px_rgba(201,168,108,0.4)] hover:scale-[1.02] transition-all duration-300"
            >
              <span>Get PCP</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" strokeWidth={2} />
            </Link>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-8 md:gap-10 mb-8">
            {/* Self-sovereign */}
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-4 flex items-center justify-center border border-primary/20 bg-primary/5">
                <Shield className="w-5 h-5 text-primary/60" strokeWidth={1.5} />
              </div>
              <h3 className="font-mono text-xs uppercase tracking-wider text-foreground mb-2">
                Self-sovereign
              </h3>
              <p className="text-sm text-muted-foreground/60 leading-relaxed">
                Your identity lives in your files, not on someone else&apos;s servers.
              </p>
            </div>

            {/* Tamper-proof */}
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-4 flex items-center justify-center border border-primary/20 bg-primary/5">
                <Lock className="w-5 h-5 text-primary/60" strokeWidth={1.5} />
              </div>
              <h3 className="font-mono text-xs uppercase tracking-wider text-foreground mb-2">
                Tamper-proof
              </h3>
              <p className="text-sm text-muted-foreground/60 leading-relaxed">
                Cryptographically signed. Every profile is verifiable.
              </p>
            </div>

            {/* Platform-agnostic */}
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-4 flex items-center justify-center border border-primary/20 bg-primary/5">
                <Globe className="w-5 h-5 text-primary/60" strokeWidth={1.5} />
              </div>
              <h3 className="font-mono text-xs uppercase tracking-wider text-foreground mb-2">
                Platform-agnostic
              </h3>
              <p className="text-sm text-muted-foreground/60 leading-relaxed">
                One file works across any system, present or future.
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
