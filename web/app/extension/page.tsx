'use client'

import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import {
  Puzzle,
  Chrome,
  Download,
  ExternalLink,
  MessageSquare,
  Bot,
  Search
} from 'lucide-react'
import Link from 'next/link'

// Platform row component — hairline index, not cards
function PlatformRow({
  name,
  icon,
  url,
  features
}: {
  name: string
  icon: React.ReactNode
  url: string
  features: string[]
}) {
  return (
    <div className="border-t border-border py-6">
      <div className="flex items-center gap-3">
        <span className="text-muted-foreground">{icon}</span>
        <h3 className="font-display text-lg font-medium text-foreground">{name}</h3>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{url}</span>
      </div>
      <ul className="mt-3 space-y-1.5 md:ml-7">
        {features.map((feature) => (
          <li key={feature} className="flex items-baseline gap-2.5 text-[13.5px] text-foreground/70">
            <span className="text-sepia-deep dark:text-sepia text-[9px]" aria-hidden>—</span>
            <span>{feature}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

// Step component
function Step({
  number,
  title,
  description
}: {
  number: number
  title: string
  description: string
}) {
  return (
    <div className="border-t border-border pt-4">
      <div className="flex items-baseline gap-2.5">
        <span className="font-mono text-[10px] text-sepia-deep dark:text-sepia">{String(number).padStart(2, '0')}</span>
        <h4 className="font-display text-[15px] font-medium text-foreground">{title}</h4>
      </div>
      <p className="mt-1.5 text-[13.5px] text-muted-foreground leading-[1.6] md:ml-[26px]">{description}</p>
    </div>
  )
}

// Feature highlight
function FeatureHighlight({
  title,
  description
}: {
  title: string
  description: string
}) {
  return (
    <div className="border-t border-border pt-4">
      <h4 className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-foreground">{title}</h4>
      <p className="mt-1.5 text-[13.5px] text-muted-foreground leading-[1.6]">{description}</p>
    </div>
  )
}

function SectionKicker({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia">
      {children}
    </p>
  )
}

export default function ExtensionPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />

      <main className="flex-1 pt-32">
        {/* Hero */}
        <section className="mx-auto max-w-[1152px] px-6 pb-16">
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia">
            Browser extension
          </p>
          <h1 className="mt-3 font-display font-medium text-4xl md:text-5xl leading-[1.05] tracking-tight">
            Your personality,<br />
            <span className="text-sepia-deep dark:text-sepia">everywhere you chat.</span>
          </h1>

          <p className="mt-6 max-w-xl text-[15px] leading-[1.62] text-foreground/80">
            The idiomark browser extension injects your personality profile into ChatGPT,
            Claude, and Perplexity. Every AI you talk to instantly understands how
            you communicate.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-7">
            <Link
              href="#install"
              className="font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-foreground border-b border-sepia pb-[5px] hover:text-sepia-deep transition-colors"
            >
              Install extension ↗
            </Link>
            <Link
              href="https://github.com/idiomark/idiomarkengine/tree/main/packages/browser-extension"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-sepia-deep transition-colors inline-flex items-center gap-1.5"
            >
              View source
              <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
            </Link>
          </div>
        </section>

        {/* Supported Platforms */}
        <section className="border-t border-border">
          <div className="mx-auto max-w-[1152px] px-6 py-16">
            <SectionKicker>Supported platforms</SectionKicker>
            <div className="mt-8">
              <PlatformRow
                name="ChatGPT"
                icon={<MessageSquare className="w-4 h-4" strokeWidth={1.5} />}
                url="chatgpt.com"
                features={[
                  "System prompt injection",
                  "Custom instructions sync",
                  "Conversation context"
                ]}
              />
              <PlatformRow
                name="Claude"
                icon={<Bot className="w-4 h-4" strokeWidth={1.5} />}
                url="claude.ai"
                features={[
                  "Project knowledge sync",
                  "Custom instructions",
                  "Style adaptation"
                ]}
              />
              <PlatformRow
                name="Perplexity"
                icon={<Search className="w-4 h-4" strokeWidth={1.5} />}
                url="perplexity.ai"
                features={[
                  "Search personalization",
                  "Answer style matching",
                  "Follow-up suggestions"
                ]}
              />
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="border-t border-border">
          <div className="mx-auto max-w-[1152px] px-6 py-16">
            <SectionKicker>How it works</SectionKicker>

            <div className="mt-8 grid md:grid-cols-2 gap-12">
              <div className="space-y-6">
                <Step
                  number={1}
                  title="Load your profile"
                  description="The extension reads your idiomark profile from your idiomark Cloud account or local file."
                />
                <Step
                  number={2}
                  title="Generate system prompt"
                  description="Your personality is transformed into a tailored system prompt that captures your voice, tone, and expertise."
                />
                <Step
                  number={3}
                  title="Inject into chat"
                  description="When you start a new conversation, the prompt is automatically injected as context."
                />
                <Step
                  number={4}
                  title="AI adapts to you"
                  description="The AI now responds in a way that matches your communication style and preferences."
                />
              </div>

              {/* Prompt plate */}
              <div className="border border-border self-start">
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-border">
                  <span className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted-foreground">System prompt</span>
                  <span className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-sepia-deep dark:text-sepia">injected</span>
                </div>
                <pre className="px-4 py-4 font-mono text-[11px] leading-[1.72] text-foreground/80 overflow-x-auto">
{`You are speaking with a user whose
personality profile is defined below.

VOICE & TONE:
- Primary tone: casual-technical
- Formality: 0.35/1.0
- Humor: 0.6/1.0
- Directness: 0.8/1.0

DOMAINS:
- TypeScript (92% confidence)
- System Design (87%)
- DevOps (76%)

Respond naturally, matching their
communication style.`}
                </pre>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="border-t border-border">
          <div className="mx-auto max-w-[1152px] px-6 py-16">
            <SectionKicker>Privacy &amp; control</SectionKicker>

            <div className="mt-8 grid md:grid-cols-2 gap-x-12 gap-y-6">
              <FeatureHighlight
                title="One-click toggle"
                description="Enable or disable injection per site. You're always in control."
              />
              <FeatureHighlight
                title="Local processing"
                description="Your profile stays on your device. Nothing is sent to external servers."
              />
              <FeatureHighlight
                title="Chrome & Firefox"
                description="Works on Chromium-based browsers and Firefox. Safari coming soon."
              />
              <FeatureHighlight
                title="Instant updates"
                description="Change your profile in idiomark Cloud and the extension syncs automatically."
              />
            </div>
          </div>
        </section>

        {/* Installation */}
        <section id="install" className="border-t border-border">
          <div className="mx-auto max-w-[1152px] px-6 py-16 pb-24">
            <SectionKicker>Installation</SectionKicker>

            <div className="mt-8 grid md:grid-cols-2 gap-x-12 gap-y-10">
              {/* Chrome */}
              <div>
                <h3 className="flex items-center gap-3 font-display text-lg font-medium">
                  <Chrome className="w-5 h-5 text-muted-foreground" strokeWidth={1.5} />
                  Chrome / Edge / Brave
                </h3>
                <ol className="mt-5 divide-y divide-border border-y border-border">
                  {[
                    <>Download the extension from <a href="https://github.com/idiomark/idiomarkengine/tree/main/packages/browser-extension" target="_blank" rel="noopener noreferrer" className="text-sepia-deep dark:text-sepia hover:underline">GitHub</a></>,
                    <>Open <code className="font-mono text-[12px] bg-card px-1.5 py-0.5">chrome://extensions</code></>,
                    <>Enable &quot;Developer mode&quot; (top right)</>,
                    <>Click &quot;Load unpacked&quot;</>,
                    <>Select the <code className="font-mono text-[12px] bg-card px-1.5 py-0.5">dist/</code> folder</>,
                  ].map((step, i) => (
                    <li key={i} className="flex gap-3 py-3 text-[13.5px] text-foreground/80">
                      <span className="font-mono text-[10px] text-sepia-deep dark:text-sepia pt-1">{String(i + 1).padStart(2, '0')}</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Build from Source */}
              <div>
                <h3 className="flex items-center gap-3 font-display text-lg font-medium">
                  <Puzzle className="w-5 h-5 text-muted-foreground" strokeWidth={1.5} />
                  Build from source
                </h3>
                <div className="mt-5 border border-border">
                  <div className="px-4 py-2.5 border-b border-border font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted-foreground">
                    terminal
                  </div>
                  <div className="p-4 font-mono text-[11.5px] leading-[1.8]">
                    <div className="text-muted-foreground"># Clone and build</div>
                    <code className="block text-foreground">git clone https://github.com\</code>
                    <code className="block text-foreground">  /idiomark/idiomark.git</code>
                    <code className="block text-foreground mt-2">cd idiomark</code>
                    <code className="block text-foreground">pnpm install</code>
                    <code className="block text-foreground">pnpm -F @idiomark/browser-extension build</code>
                  </div>
                </div>
                <p className="mt-3 font-mono text-[10px] text-muted-foreground">
                  Built extension lands in <code className="bg-card px-1.5 py-0.5">packages/browser-extension/dist/</code>
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
