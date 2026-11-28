'use client'

import { useState } from 'react'
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { ArrowRight, FileJson, Globe, Copy, Check, CheckCircle2, Terminal, Smartphone, Users, Zap, Database } from 'lucide-react'
import Link from 'next/link'

// Problem-Solution tabs: persona portability, grounded in what the engine does today
const problemSolutionExamples = [
  {
    label: 'Locked In',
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
    label: 'The Format',
    category: 'Solution',
    language: '.idiomark v1 — JSON',
    code: `// A .idiomark file is plain JSON.
// One file, one characterization:
// how you think and how you write.

{
  "idiomark": "1.0.0",
  "id": "idiomark_b7e6c2f0",
  "created": "2026-11-28T00:00:00Z",
  "metadata": { "entity": { ... } },
  "personality": {
    "voice": { ... },
    "patterns": { ... }
  }
}

✓ Human-readable
✓ You own the file
✓ Works with any LLM`
  },
  {
    label: 'Validated',
    category: 'Solution',
    language: '@idiomark/core',
    code: `// The engine validates every file
// against the v1 JSON Schema.

import { validate } from "@idiomark/core";

const result = await validate(idiomarkJson);
// → { valid: true, errors: [] }

✓ Schema-valid or rejected
✓ ajv under the hood
✓ No silent corruption`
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
              <span className="text-xs font-mono text-primary/80">Personality Characterization Protocol</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-7xl font-display font-light text-foreground mb-6 leading-[1.1] tracking-tight">
              Your persona,<br />
              <span className="text-primary font-bold">portable.</span><br />
              <span className="text-foreground/90">Verifiable everywhere.</span>
            </h1>
            <p className="text-lg md:text-xl text-foreground/70 max-w-2xl mx-auto leading-relaxed mb-10">
              The .idiomark format: an open, schema-validated JSON characterization of how you think and write. Validate it, extract it, inject it into any LLM.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/docs"
                className="group flex items-center gap-2 px-8 py-4 rounded-full bg-primary text-primary-foreground font-mono text-sm font-medium tracking-wide hover:shadow-[0_0_20px_rgba(184,64,42,0.4)] hover:scale-[1.02] transition-all duration-300"
              >
                <span>Read the Docs</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" strokeWidth={2} />
              </Link>
              <a
                href="https://www.npmjs.com/package/@idiomark/core"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-8 py-4 rounded-full border border-primary/30 text-foreground font-mono text-sm font-medium tracking-wide hover:bg-primary/5 transition-all duration-300"
              >
                <span>npm install @idiomark/core</span>
              </a>
            </div>
          </div>
        </section>

        {/* Problem/Format Section */}
        <section className="border-t border-border/30 bg-muted/20 py-20">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-display font-light text-foreground mb-4">
                Your persona is <span className="text-primary">locked in</span>
              </h2>
              <p className="text-foreground/70 max-w-2xl mx-auto">
                The .idiomark format turns it into a file you own — plain JSON, validated against a versioned schema.
              </p>
            </div>

            {/* Format tabs */}
            <div className="max-w-4xl mx-auto relative">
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

        {/* What Works Today Section */}
        <section className="py-20">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-display font-light text-foreground mb-4">
                What works <span className="text-primary">today</span>
              </h2>
              <p className="text-foreground/70 max-w-2xl mx-auto">
                No roadmap hand-waving. These pieces are live and you can use them right now.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {/* Engine */}
              <div className="group p-8 rounded-2xl border border-border/30 bg-card/50 hover:border-primary/30 transition-all duration-300">
                <div className="w-14 h-14 mb-6 flex items-center justify-center rounded-xl bg-primary/10 border border-primary/20">
                  <Terminal className="w-7 h-7 text-primary/70" strokeWidth={1.5} />
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground mb-3">
                  @idiomark/core
                </h3>
                <p className="text-sm text-muted-foreground/80 leading-relaxed mb-6">
                  The engine on npm. Validate a .idiomark file against the v1 schema, extract a characterization from writing samples, inject a persona into a system prompt.
                </p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground/70">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary/60" strokeWidth={2} />
                    <span>validate / extract / inject</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground/70">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary/60" strokeWidth={2} />
                    <span>ajv-validatable JSON Schema v1</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground/70">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary/60" strokeWidth={2} />
                    <span>Published on npm</span>
                  </div>
                </div>
              </div>

              {/* Extraction API */}
              <div className="group p-8 rounded-2xl border border-border/30 bg-card/50 hover:border-primary/30 transition-all duration-300">
                <div className="w-14 h-14 mb-6 flex items-center justify-center rounded-xl bg-primary/10 border border-primary/20">
                  <Database className="w-7 h-7 text-primary/70" strokeWidth={1.5} />
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground mb-3">
                  Extraction API
                </h3>
                <p className="text-sm text-muted-foreground/80 leading-relaxed mb-6">
                  api.idiomark.org builds a characterization from your public trace. GitHub and Reddit sources are live — pull a persona from real writing, not a questionnaire.
                </p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground/70">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary/60" strokeWidth={2} />
                    <span>GitHub extraction live</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground/70">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary/60" strokeWidth={2} />
                    <span>Reddit extraction live</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground/70">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary/60" strokeWidth={2} />
                    <span>Try it at /extract</span>
                  </div>
                </div>
              </div>

              {/* Injector */}
              <div className="group p-8 rounded-2xl border border-border/30 bg-card/50 hover:border-primary/30 transition-all duration-300">
                <div className="w-14 h-14 mb-6 flex items-center justify-center rounded-xl bg-primary/10 border border-primary/20">
                  <Globe className="w-7 h-7 text-primary/70" strokeWidth={1.5} />
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground mb-3">
                  Injector
                </h3>
                <p className="text-sm text-muted-foreground/80 leading-relaxed mb-6">
                  Carry your persona into the AI you already use. The injector ships as a browser extension and a CLI, powered by the same engine.
                </p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground/70">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary/60" strokeWidth={2} />
                    <span>Browser extension (injector)</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground/70">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary/60" strokeWidth={2} />
                    <span>CLI for scripted injection</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground/70">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary/60" strokeWidth={2} />
                    <span>Works with ChatGPT, Claude, and more</span>
                  </div>
                </div>
              </div>
            </div>

            <p className="mt-10 text-center text-sm text-muted-foreground/60">
              Plus a mobile app built on Expo — the same files, in your pocket.
            </p>
          </div>
        </section>

        {/* Format Anatomy Section */}
        <section className="border-t border-border/30 bg-muted/20 py-20">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-display font-light text-foreground mb-4">
                Inside a <span className="text-primary">.idiomark file</span>
              </h2>
              <p className="text-foreground/70 max-w-2xl mx-auto">
                The v1 schema is stable, versioned, and machine-checkable. If it doesn&apos;t validate, it isn&apos;t a .idiomark file.
              </p>
            </div>

            <div className="max-w-4xl mx-auto">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="p-6 rounded-xl border border-border/30 bg-card/50">
                  <h4 className="font-mono text-xs uppercase tracking-wider text-foreground mb-4">
                    Required fields
                  </h4>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3 text-sm text-muted-foreground/80">
                      <FileJson className="w-4 h-4 text-primary/60 flex-shrink-0 mt-0.5" strokeWidth={2} />
                      <span><code className="font-mono">idiomark</code> — protocol version, semver 1.x.x</span>
                    </li>
                    <li className="flex items-start gap-3 text-sm text-muted-foreground/80">
                      <FileJson className="w-4 h-4 text-primary/60 flex-shrink-0 mt-0.5" strokeWidth={2} />
                      <span><code className="font-mono">id</code> — stable identity (<code className="font-mono">idiomark_*</code>)</span>
                    </li>
                    <li className="flex items-start gap-3 text-sm text-muted-foreground/80">
                      <FileJson className="w-4 h-4 text-primary/60 flex-shrink-0 mt-0.5" strokeWidth={2} />
                      <span><code className="font-mono">created</code> / <code className="font-mono">updated</code> — timestamps</span>
                    </li>
                    <li className="flex items-start gap-3 text-sm text-muted-foreground/80">
                      <FileJson className="w-4 h-4 text-primary/60 flex-shrink-0 mt-0.5" strokeWidth={2} />
                      <span><code className="font-mono">metadata</code> + <code className="font-mono">personality</code> — the characterization itself</span>
                    </li>
                  </ul>
                </div>

                <div className="p-6 rounded-xl border border-border/30 bg-card/50">
                  <h4 className="font-mono text-xs uppercase tracking-wider text-foreground mb-4">
                    What it captures
                  </h4>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3 text-sm text-muted-foreground/80">
                      <CheckCircle2 className="w-4 h-4 text-primary/60 flex-shrink-0 mt-0.5" strokeWidth={2} />
                      <span><code className="font-mono">voice</code> — how you actually write</span>
                    </li>
                    <li className="flex items-start gap-3 text-sm text-muted-foreground/80">
                      <CheckCircle2 className="w-4 h-4 text-primary/60 flex-shrink-0 mt-0.5" strokeWidth={2} />
                      <span><code className="font-mono">patterns</code>, <code className="font-mono">domains</code>, <code className="font-mono">values</code>, <code className="font-mono">knowledge</code></span>
                    </li>
                    <li className="flex items-start gap-3 text-sm text-muted-foreground/80">
                      <CheckCircle2 className="w-4 h-4 text-primary/60 flex-shrink-0 mt-0.5" strokeWidth={2} />
                      <span>Plain JSON — readable, diffable, yours to keep</span>
                    </li>
                  </ul>
                  <div className="mt-6 pt-4 border-t border-border/30">
                    <p className="text-xs text-muted-foreground/60 font-mono">
                      Canonical schema: spec/v1/idiomark.schema.json
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 text-center">
                <p className="text-sm text-muted-foreground/60">
                  The format spec, the engine, and every adapter are open source. <br className="hidden md:inline" />
                  <span className="text-primary/80">Read the schema, run the validator, inspect every byte.</span>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Stack Section */}
        <section className="py-20">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-display font-light text-foreground mb-4">
                The <span className="text-primary">stack</span>
              </h2>
              <p className="text-foreground/70 max-w-2xl mx-auto">
                Everything is built and shipped. Here&apos;s the map.
              </p>
            </div>

            <div className="max-w-3xl mx-auto space-y-4">
              {[
                { name: 'Format — .idiomark v1', status: 'JSON Schema, stable', icon: FileJson, href: '/docs' },
                { name: 'Engine — @idiomark/core', status: 'validate · extract · inject', icon: Terminal, href: 'https://www.npmjs.com/package/@idiomark/core' },
                { name: 'Extraction API', status: 'api.idiomark.org — GitHub + Reddit live', icon: Database, href: '/extract' },
                { name: 'Browser Extension', status: 'Persona injection for the web', icon: Globe, href: '/extension' },
                { name: 'Web App', status: 'Validate + extract playgrounds', icon: Zap, href: '/validate' },
                { name: 'Mobile App', status: 'Expo — same files, on device', icon: Smartphone, href: '/docs' },
              ].map((item, i) => {
                const inner = (
                  <>
                    <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary/10">
                      <item.icon className="w-5 h-5 text-primary/70" strokeWidth={1.5} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h4 className="font-medium text-foreground">{item.name}</h4>
                        <span className="text-xs text-muted-foreground/60">{item.status}</span>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground/40 group-hover:text-primary/60 transition-colors" strokeWidth={2} />
                  </>
                )
                const cls = "group flex items-center gap-4 p-5 rounded-xl border border-border/30 bg-card/30 hover:bg-card/50 transition-colors"
                return item.href.startsWith('http') ? (
                  <a key={i} href={item.href} target="_blank" rel="noopener noreferrer" className={cls}>{inner}</a>
                ) : (
                  <Link key={i} href={item.href} className={cls}>{inner}</Link>
                )
              })}
            </div>
          </div>
        </section>

        {/* Closing CTA Section */}
        <section className="border-t border-border/30 bg-muted/20 py-20">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8">
              <Users className="w-4 h-4 text-primary/70" strokeWidth={1.5} />
              <span className="text-xs font-mono text-primary/80">Open Source</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-display font-light text-foreground mb-6">
              Own your <span className="text-primary">persona</span>
            </h2>
            <p className="text-foreground/70 max-w-2xl mx-auto mb-10 leading-relaxed">
              Start with the engine: validate a file, extract a characterization, inject it into the AI you already use. <br className="hidden md:inline" />
              Everything lives in the open — fork it, read it, break it.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href="https://www.npmjs.com/package/@idiomark/core"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-2 px-8 py-4 rounded-full bg-primary text-primary-foreground font-mono text-sm font-medium tracking-wide hover:shadow-[0_0_20px_rgba(184,64,42,0.4)] hover:scale-[1.02] transition-all duration-300"
              >
                <span>Get @idiomark/core</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" strokeWidth={2} />
              </a>
              <a
                href="https://github.com/idiomark/idiomarkengine"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-8 py-4 rounded-full border border-primary/30 text-foreground font-mono text-sm font-medium tracking-wide hover:bg-primary/5 transition-all duration-300"
              >
                <span>Read the Source</span>
              </a>
            </div>

            <p className="mt-8 text-xs text-muted-foreground/60">
              Docs: idiomark.org/docs · API: api.idiomark.org · GitHub: github.com/idiomark/idiomarkengine
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
