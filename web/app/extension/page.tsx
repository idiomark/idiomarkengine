'use client'

import { cn } from '@/lib/utils'
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import {
  Puzzle,
  Check,
  Chrome,
  Sparkles,
  Shield,
  Zap,
  ArrowRight,
  Download,
  ExternalLink,
  MessageSquare,
  Bot,
  Search
} from 'lucide-react'
import Link from 'next/link'

// Platform card component
function PlatformCard({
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
    <div className="border border-border/50 bg-card/30 hover:bg-card/50 hover:border-primary/30 transition-all duration-300 p-5">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 flex items-center justify-center bg-primary/10">
          {icon}
        </div>
        <div>
          <h3 className="font-mono text-sm text-foreground">{name}</h3>
          <span className="text-[10px] text-muted-foreground/50 font-mono">{url}</span>
        </div>
      </div>
      <ul className="space-y-2">
        {features.map((feature) => (
          <li key={feature} className="flex items-center gap-2 text-xs text-muted-foreground">
            <Check className="w-3 h-3 text-primary/60" strokeWidth={2} />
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
    <div className="flex gap-4">
      <div className="w-8 h-8 flex items-center justify-center bg-primary text-primary-foreground font-mono text-sm flex-shrink-0">
        {number}
      </div>
      <div>
        <h4 className="font-mono text-sm text-foreground mb-1">{title}</h4>
        <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
      </div>
    </div>
  )
}

// Feature highlight
function FeatureHighlight({
  icon,
  title,
  description
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div className="flex gap-3">
      <div className="w-8 h-8 flex items-center justify-center text-primary">
        {icon}
      </div>
      <div>
        <h4 className="font-mono text-xs text-foreground mb-1">{title}</h4>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
    </div>
  )
}

export default function ExtensionPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background relative">
      {/* Grain texture overlay */}
      <div className="grain-overlay" />

      <Navigation />

      <main className="flex-1 pt-16 md:pt-20 relative z-10">
        <div className="h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

        {/* Hero */}
        <section className="relative max-w-4xl mx-auto px-6 py-16 md:py-24">
          <div className="flex items-center gap-3 mb-6">
            <span className="font-mono text-xs text-primary/60 uppercase tracking-wider">Browser Extension</span>
            <span className="text-muted-foreground/30">·</span>
            <span className="font-mono text-xs text-muted-foreground/50">v0.1.0</span>
          </div>

          <h1 className="text-3xl md:text-4xl lg:text-5xl font-display font-light text-foreground mb-6 leading-tight">
            Your personality,<br />
            <span className="text-primary">everywhere you chat.</span>
          </h1>

          <p className="text-muted-foreground max-w-xl mb-8 leading-relaxed">
            The Idiomark browser extension injects your personality profile into ChatGPT,
            Claude, and Perplexity. Every AI you talk to instantly understands how
            you communicate.
          </p>

          <div className="flex flex-wrap gap-4">
            <Link
              href="#install"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground font-mono text-sm hover:bg-primary/90 transition-colors"
            >
              <Download className="w-4 h-4" strokeWidth={1.5} />
              Install Extension
            </Link>
            <Link
              href="https://github.com/idiomark/idiomarkengine/tree/main/packages/browser-extension"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 border border-border hover:border-primary/50 font-mono text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              View Source
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>
          </div>
        </section>

        {/* Supported Platforms */}
        <section className="border-t border-border/30 bg-muted/10">
          <div className="max-w-4xl mx-auto px-6 py-16">
            <div className="flex items-center gap-2 mb-8">
              <Sparkles className="w-4 h-4 text-primary" strokeWidth={1.5} />
              <h2 className="font-mono text-xs uppercase tracking-wider text-foreground">
                Supported Platforms
              </h2>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <PlatformCard
                name="ChatGPT"
                icon={<MessageSquare className="w-5 h-5 text-primary" strokeWidth={1.5} />}
                url="chatgpt.com"
                features={[
                  "System prompt injection",
                  "Custom instructions sync",
                  "Conversation context"
                ]}
              />
              <PlatformCard
                name="Claude"
                icon={<Bot className="w-5 h-5 text-primary" strokeWidth={1.5} />}
                url="claude.ai"
                features={[
                  "Project knowledge sync",
                  "Custom instructions",
                  "Style adaptation"
                ]}
              />
              <PlatformCard
                name="Perplexity"
                icon={<Search className="w-5 h-5 text-primary" strokeWidth={1.5} />}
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
        <section id="how-it-works" className="border-t border-border/30">
          <div className="max-w-4xl mx-auto px-6 py-16">
            <div className="flex items-center gap-2 mb-8">
              <Zap className="w-4 h-4 text-primary" strokeWidth={1.5} />
              <h2 className="font-mono text-xs uppercase tracking-wider text-foreground">
                How It Works
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-12">
              <div className="space-y-8">
                <Step
                  number={1}
                  title="Load Your Profile"
                  description="The extension reads your Idiomark profile from your Idiomark Cloud account or local file."
                />
                <Step
                  number={2}
                  title="Generate System Prompt"
                  description="Your personality is transformed into a tailored system prompt that captures your voice, tone, and expertise."
                />
                <Step
                  number={3}
                  title="Inject Into Chat"
                  description="When you start a new conversation, the prompt is automatically injected as context."
                />
                <Step
                  number={4}
                  title="AI Adapts to You"
                  description="The AI now responds in a way that matches your communication style and preferences."
                />
              </div>

              <div className="border border-border/50 bg-card/30 p-5">
                <div className="flex items-center gap-2 mb-4 pb-3 border-b border-border/30">
                  <div className="w-2 h-2 rounded-full bg-red-500/60" />
                  <div className="w-2 h-2 rounded-full bg-yellow-500/60" />
                  <div className="w-2 h-2 rounded-full bg-green-500/60" />
                  <span className="ml-2 font-mono text-[10px] text-muted-foreground">System Prompt</span>
                </div>
                <pre className="font-mono text-xs text-muted-foreground overflow-x-auto leading-relaxed">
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
        <section className="border-t border-border/30 bg-muted/10">
          <div className="max-w-4xl mx-auto px-6 py-16">
            <div className="flex items-center gap-2 mb-8">
              <Shield className="w-4 h-4 text-primary" strokeWidth={1.5} />
              <h2 className="font-mono text-xs uppercase tracking-wider text-foreground">
                Privacy & Control
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <FeatureHighlight
                icon={<Puzzle className="w-4 h-4" strokeWidth={1.5} />}
                title="One-Click Toggle"
                description="Enable or disable injection per site. You're always in control."
              />
              <FeatureHighlight
                icon={<Shield className="w-4 h-4" strokeWidth={1.5} />}
                title="Local Processing"
                description="Your profile stays on your device. Nothing is sent to external servers."
              />
              <FeatureHighlight
                icon={<Chrome className="w-4 h-4" strokeWidth={1.5} />}
                title="Chrome & Firefox"
                description="Works on Chromium-based browsers and Firefox. Safari coming soon."
              />
              <FeatureHighlight
                icon={<Zap className="w-4 h-4" strokeWidth={1.5} />}
                title="Instant Updates"
                description="Change your profile in Idiomark Cloud and the extension syncs automatically."
              />
            </div>
          </div>
        </section>

        {/* Installation */}
        <section id="install" className="border-t border-border/30">
          <div className="max-w-4xl mx-auto px-6 py-16">
            <div className="flex items-center gap-2 mb-8">
              <Download className="w-4 h-4 text-primary" strokeWidth={1.5} />
              <h2 className="font-mono text-xs uppercase tracking-wider text-foreground">
                Installation
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {/* Chrome */}
              <div className="border border-primary/20 bg-card/30 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <Chrome className="w-6 h-6 text-primary" strokeWidth={1.5} />
                  <h3 className="font-mono text-sm text-foreground">Chrome / Edge / Brave</h3>
                </div>
                <ol className="space-y-4 text-sm text-muted-foreground">
                  <li className="flex gap-3">
                    <span className="font-mono text-primary">1.</span>
                    <span>Download the extension from GitHub</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-mono text-primary">2.</span>
                    <span>Open <code className="text-xs bg-muted/50 px-1.5 py-0.5">chrome://extensions</code></span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-mono text-primary">3.</span>
                    <span>Enable "Developer mode" (top right)</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-mono text-primary">4.</span>
                    <span>Click "Load unpacked"</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-mono text-primary">5.</span>
                    <span>Select the <code className="text-xs bg-muted/50 px-1.5 py-0.5">dist/</code> folder</span>
                  </li>
                </ol>
              </div>

              {/* Build from Source */}
              <div className="border border-border/50 bg-card/30 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <Puzzle className="w-6 h-6 text-muted-foreground" strokeWidth={1.5} />
                  <h3 className="font-mono text-sm text-foreground">Build from Source</h3>
                </div>
                <div className="space-y-3 font-mono text-xs text-muted-foreground">
                  <div className="p-3 bg-muted/20 border border-border/30">
                    <div className="text-muted-foreground/60 mb-2"># Clone and build</div>
                    <code className="block">git clone https://github.com</code>
                    <code className="block">  /idiomark/idiomark.git</code>
                    <code className="block mt-2">cd idiomark</code>
                    <code className="block">pnpm install</code>
                    <code className="block">pnpm -F @idiomark/browser-extension build</code>
                  </div>
                  <p className="text-xs text-muted-foreground/60 pt-2">
                    The built extension will be in <code className="text-xs bg-muted/50 px-1 py-0.5">packages/browser-extension/dist/</code>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
