'use client'

import { useState } from 'react'
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { Copy, Check } from 'lucide-react'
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
      aria-label="Copy command"
      className="group flex items-center gap-2 px-2 py-1 hover:bg-sepia-tint transition-colors"
    >
      {copied ? (
        <Check className="w-3.5 h-3.5 text-sepia-deep dark:text-sepia" strokeWidth={1.5} />
      ) : (
        <Copy className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground transition-colors" strokeWidth={1.5} />
      )}
    </button>
  )
}

// Install option row — dotted-leader index style
function InstallRow({ label, command, note }: { label: string; command: string; note?: string }) {
  return (
    <div className="flex items-center justify-between py-3 px-4 border-b border-border last:border-0 hover:bg-card transition-colors">
      <div className="flex items-baseline gap-4 min-w-0">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-sepia-deep dark:text-sepia w-12 flex-none">{label}</span>
        <code className="font-mono text-[12.5px] text-foreground truncate">{command}</code>
      </div>
      <div className="flex items-center gap-3 flex-none">
        {note && <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">{note}</span>}
        <CopyButton text={command} />
      </div>
    </div>
  )
}

// Download row
function DownloadRow({ platform, files }: { platform: string; files: string[] }) {
  return (
    <div className="border-b border-border last:border-0">
      <div className="px-4 pt-4 pb-2">
        <span className="font-display text-[15px] font-medium">{platform}</span>
      </div>
      <div className="px-4 pb-3 space-y-1">
        {files.map((file) => (
          <Link
            key={file}
            href="#"
            className="block font-mono text-[12px] text-muted-foreground hover:text-sepia-deep dark:hover:text-sepia transition-colors py-1"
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
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />

      <main className="flex-1 pt-32 pb-24">
        <div className="mx-auto max-w-[1152px] px-6">
          {/* Header */}
          <div className="mb-14">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia">
              Download
            </p>
            <h1 className="mt-3 font-display font-medium text-4xl md:text-5xl leading-[1.05] tracking-tight">
              Get the CLI<span className="text-sepia">.</span>
            </h1>
            <div className="mt-4 flex items-center gap-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-sepia-deep dark:text-sepia">v1.0.0</span>
              <span className="text-muted-foreground" aria-hidden>·</span>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">MIT license</span>
            </div>
            <p className="mt-5 max-w-xl text-[15px] leading-[1.62] text-foreground/80">
              Install the CLI to create, validate, and manage portable personality profiles.
            </p>
          </div>

          {/* Package Managers */}
          <section id="packages" className="mb-14">
            <h2 className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia mb-5">
              Package managers
            </h2>
            <div className="border border-border bg-card">
              <InstallRow label="npm" command="npm install -g @idiomark/cli" note="Node 18+" />
              <InstallRow label="yarn" command="yarn global add @idiomark/cli" />
              <InstallRow label="pnpm" command="pnpm add -g @idiomark/cli" />
              <InstallRow label="bun" command="bun install -g @idiomark/cli" />
            </div>
          </section>

          {/* Binary Downloads */}
          <section id="binaries" className="mb-14">
            <h2 className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia mb-5">
              Binary downloads
            </h2>
            <div className="grid md:grid-cols-3 gap-px bg-border border border-border">
              <div className="bg-background">
                <DownloadRow platform="Windows" files={['idiomark-cli-windows-x64.exe', 'idiomark-cli-windows-arm64.exe']} />
              </div>
              <div className="bg-background">
                <DownloadRow platform="macOS" files={['idiomark-cli-darwin-x64', 'idiomark-cli-darwin-arm64']} />
              </div>
              <div className="bg-background">
                <DownloadRow platform="Linux" files={['idiomark-cli-linux-x64', 'idiomark-cli-linux-arm64']} />
              </div>
            </div>
          </section>

          {/* Source */}
          <section id="source" className="mb-14">
            <h2 className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia mb-5">
              Build from source
            </h2>
            <div className="border border-border">
              <div className="px-4 py-3 border-b border-border font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted-foreground flex justify-between">
                <span>terminal</span>
                <span>idiomarkengine</span>
              </div>
              <div className="p-4 space-y-1.5 font-mono text-[12.5px] leading-[1.7]">
                <div className="flex items-center justify-between gap-4">
                  <code className="text-foreground">git clone https://github.com/idiomark/idiomarkengine.git</code>
                  <CopyButton text="git clone https://github.com/idiomark/idiomarkengine.git" />
                </div>
                <code className="text-muted-foreground">cd idiomark/packages/cli</code>
                <code className="text-muted-foreground">npm install && npm run build</code>
              </div>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  )
}
