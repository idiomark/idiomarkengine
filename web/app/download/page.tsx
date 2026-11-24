'use client'

import { useState } from 'react'
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { Copy, Check, Download, Terminal, Github, FileText, Book, Code2 } from 'lucide-react'
import Link from 'next/link'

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
      className="group flex items-center gap-2 px-3 py-1.5 hover:bg-primary/10 transition-all rounded"
    >
      {copied ? (
        <Check className="w-3.5 h-3.5 text-primary" strokeWidth={1.5} />
      ) : (
        <Copy className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors" strokeWidth={1.5} />
      )}
    </button>
  )
}

// Install option row
function InstallRow({ label, command, note }: { label: string; command: string; note?: string }) {
  return (
    <div className="flex items-center justify-between py-3 px-4 border-b border-border/30 last:border-0 hover:bg-muted/20 transition-colors">
      <div className="flex items-center gap-4">
        <span className="font-mono text-xs text-primary w-14">{label}</span>
        <code className="font-mono text-sm text-foreground">{command}</code>
      </div>
      <div className="flex items-center gap-3">
        {note && <span className="text-[10px] text-muted-foreground/40 font-mono">{note}</span>}
        <CopyButton text={command} />
      </div>
    </div>
  )
}

// Download card
function DownloadCard({ platform, icon, files }: { platform: string; icon: string; files: string[] }) {
  return (
    <div className="border border-primary/20 bg-card/50 hover:border-primary/40 transition-colors overflow-hidden">
      <div className="px-4 py-3 border-b border-border/30 bg-muted/20">
        <div className="flex items-center gap-2">
          <span className="text-lg">{icon}</span>
          <span className="font-mono text-sm text-foreground">{platform}</span>
        </div>
      </div>
      <div className="p-3 space-y-2">
        {files.map((file) => (
          <Link
            key={file}
            href="#"
            className="block text-xs font-mono text-muted-foreground hover:text-primary transition-colors py-1"
          >
            {file}
          </Link>
        ))}
      </div>
    </div>
  )
}

export default function DownloadPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background relative">
      {/* Grain texture overlay */}
      <div className="grain-overlay" />

      <Navigation />

      <main className="flex-1 pt-16 md:pt-20 relative z-10">
        <div className="h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

        <div className="relative max-w-4xl mx-auto px-6 py-12 md:py-16">
          {/* Header */}
          <div className="mb-12">
            <div className="flex items-center gap-3 mb-4">
              <span className="font-mono text-xs text-primary/60 uppercase tracking-wider">v1.0.0</span>
              <span className="text-muted-foreground/30">·</span>
              <span className="font-mono text-xs text-muted-foreground/50">MIT License</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-light text-foreground mb-3">
              Download Idiomark
            </h1>
            <p className="text-muted-foreground text-sm max-w-lg">
              Install the CLI to create, validate, and manage portable personality profiles.
            </p>
          </div>

          {/* Package Managers */}
          <section id="packages" className="mb-12">
            <div className="flex items-center gap-2 mb-4">
              <Terminal className="w-4 h-4 text-primary" strokeWidth={1.5} />
              <h2 className="font-mono text-xs uppercase tracking-wider text-foreground">
                Package Managers
              </h2>
            </div>
            <div className="border border-primary/20 bg-card/30 overflow-hidden">
              <InstallRow label="npm" command="npm install -g @idiomark/cli" note="Node 18+" />
              <InstallRow label="yarn" command="yarn global add @idiomark/cli" />
              <InstallRow label="pnpm" command="pnpm add -g @idiomark/cli" />
              <InstallRow label="bun" command="bun install -g @idiomark/cli" />
            </div>
          </section>

          {/* Binary Downloads */}
          <section id="binaries" className="mb-12">
            <div className="flex items-center gap-2 mb-4">
              <Download className="w-4 h-4 text-primary" strokeWidth={1.5} />
              <h2 className="font-mono text-xs uppercase tracking-wider text-foreground">
                Binary Downloads
              </h2>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              <DownloadCard
                platform="Windows"
                icon="⊞"
                files={['idiomark-cli-windows-x64.exe', 'idiomark-cli-windows-arm64.exe']}
              />
              <DownloadCard
                platform="macOS"
                icon=""
                files={['idiomark-cli-darwin-x64', 'idiomark-cli-darwin-arm64']}
              />
              <DownloadCard
                platform="Linux"
                icon="🐧"
                files={['idiomark-cli-linux-x64', 'idiomark-cli-linux-arm64']}
              />
            </div>
          </section>

          {/* Source */}
          <section id="source" className="mb-12">
            <div className="flex items-center gap-2 mb-4">
              <Code2 className="w-4 h-4 text-primary" strokeWidth={1.5} />
              <h2 className="font-mono text-xs uppercase tracking-wider text-foreground">
                Build from Source
              </h2>
            </div>
            <div className="border border-primary/20 bg-card/30 overflow-hidden">
              <div className="p-4 space-y-1 font-mono text-sm">
                <div className="flex items-center justify-between">
                  <code className="text-muted-foreground">git clone https://github.com/idiomark/idiomarkengine.git</code>
                  <CopyButton text="git clone https://github.com/idiomark/idiomarkengine.git" />
                </div>
                <code className="text-muted-foreground/60">cd idiomark/packages/cli</code>
                <code className="text-muted-foreground/60">npm install && npm run build</code>
              </div>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  )
}
