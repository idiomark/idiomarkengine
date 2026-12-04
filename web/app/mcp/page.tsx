'use client'

import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import {
  Bot,
  Code2,
  ExternalLink,
  Terminal
} from 'lucide-react'
import Link from 'next/link'

// Client row — hairline index
function ClientRow({
  name,
  icon,
  description,
  features
}: {
  name: string
  icon: React.ReactNode
  description: string
  features: string[]
}) {
  return (
    <div className="border-t border-border py-6">
      <div className="flex items-baseline gap-3 flex-wrap">
        <span className="text-muted-foreground">{icon}</span>
        <h3 className="font-display text-lg font-medium text-foreground">{name}</h3>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{description}</span>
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

export default function MCPPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />

      <main className="flex-1 pt-32">
        {/* Hero */}
        <section className="mx-auto max-w-[1152px] px-6 pb-16">
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia">
            MCP server
          </p>
          <h1 className="mt-3 font-display font-medium text-4xl md:text-5xl leading-[1.05] tracking-tight">
            Your personality,<br />
            <span className="text-sepia-deep dark:text-sepia">in every MCP client.</span>
          </h1>

          <p className="mt-6 max-w-xl text-[15px] leading-[1.62] text-foreground/80">
            The idiomark MCP server provides your personality profile to any Model Context Protocol
            compatible client. Claude Desktop, Cursor, Windsurf, and more can now understand
            how you communicate.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-7">
            <Link
              href="#install"
              className="font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-foreground border-b border-sepia pb-[5px] hover:text-sepia-deep transition-colors"
            >
              Install server ↗
            </Link>
            <Link
              href="https://github.com/idiomark/idiomarkengine/tree/main/packages/mcp-server"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-sepia-deep transition-colors inline-flex items-center gap-1.5"
            >
              View source
              <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
            </Link>
          </div>
        </section>

        {/* Supported Clients */}
        <section className="border-t border-border">
          <div className="mx-auto max-w-[1152px] px-6 py-16">
            <SectionKicker>Supported clients</SectionKicker>
            <div className="mt-8">
              <ClientRow
                name="Claude Desktop"
                icon={<Bot className="w-4 h-4" strokeWidth={1.5} />}
                description="Anthropic's desktop app"
                features={[
                  "Native MCP support",
                  "Project-level profiles",
                  "Automatic sync"
                ]}
              />
              <ClientRow
                name="Cursor"
                icon={<Code2 className="w-4 h-4" strokeWidth={1.5} />}
                description="AI-first code editor"
                features={[
                  "Code context aware",
                  "Project personalities",
                  "Multi-profile support"
                ]}
              />
              <ClientRow
                name="Windsurf"
                icon={<Terminal className="w-4 h-4" strokeWidth={1.5} />}
                description="Codeium's AI IDE"
                features={[
                  "IDE integration",
                  "Session persistence",
                  "Team profiles"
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
                  title="Configure MCP client"
                  description="Add the idiomark MCP server to your Claude Desktop, Cursor, or other MCP client configuration."
                />
                <Step
                  number={2}
                  title="Load your profile"
                  description="Point the server to your profile.idiomark.json file or idiomark Cloud account."
                />
                <Step
                  number={3}
                  title="AI requests context"
                  description="When you start a conversation, the MCP client requests your personality profile."
                />
                <Step
                  number={4}
                  title="Personalized responses"
                  description="The AI adapts its responses to match your communication style and expertise."
                />
              </div>

              {/* Config plate */}
              <div className="border border-border self-start">
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-border">
                  <span className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted-foreground">claude_desktop_config.json</span>
                  <span className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-sepia-deep dark:text-sepia">mcp</span>
                </div>
                <pre className="px-4 py-4 font-mono text-[11px] leading-[1.72] text-foreground/80 overflow-x-auto">
{`{
  "mcpServers": {
    "idiomark": {
      "command": "npx",
      "args": [
        "-y",
        "@idiomark/mcp-server",
        "--profile",
        "~/.idiomark/profile.json"
      ]
    }
  }
}`}
                </pre>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="border-t border-border">
          <div className="mx-auto max-w-[1152px] px-6 py-16">
            <SectionKicker>Features</SectionKicker>

            <div className="mt-8 grid md:grid-cols-2 gap-x-12 gap-y-6">
              <FeatureHighlight
                title="Local-first"
                description="Your profile stays on your machine. No external API calls required."
              />
              <FeatureHighlight
                title="Stdio transport"
                description="Uses standard MCP stdio transport for maximum compatibility."
              />
              <FeatureHighlight
                title="Hot reload"
                description="Changes to your profile are reflected immediately without restart."
              />
              <FeatureHighlight
                title="Profile validation"
                description="Validates your idiomark profile against the schema before serving."
              />
            </div>
          </div>
        </section>

        {/* Installation */}
        <section id="install" className="border-t border-border">
          <div className="mx-auto max-w-[1152px] px-6 py-16 pb-24">
            <SectionKicker>Installation</SectionKicker>

            <div className="mt-8 grid md:grid-cols-2 gap-x-12 gap-y-10">
              {/* Claude Desktop */}
              <div>
                <h3 className="flex items-center gap-3 font-display text-lg font-medium">
                  <Bot className="w-5 h-5 text-muted-foreground" strokeWidth={1.5} />
                  Claude Desktop
                </h3>
                <ol className="mt-5 divide-y divide-border border-y border-border">
                  {[
                    'Open Claude Desktop settings',
                    'Go to Developer → Edit Config',
                    'Add the MCP server config (see example)',
                    'Restart Claude Desktop',
                  ].map((step, i) => (
                    <li key={i} className="flex gap-3 py-3 text-[13.5px] text-foreground/80">
                      <span className="font-mono text-[10px] text-sepia-deep dark:text-sepia pt-1">{String(i + 1).padStart(2, '0')}</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* npx */}
              <div>
                <h3 className="flex items-center gap-3 font-display text-lg font-medium">
                  <Terminal className="w-5 h-5 text-muted-foreground" strokeWidth={1.5} />
                  Direct usage
                </h3>
                <div className="mt-5 border border-border">
                  <div className="px-4 py-2.5 border-b border-border font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted-foreground">
                    terminal
                  </div>
                  <div className="p-4 font-mono text-[11.5px] leading-[1.8]">
                    <div className="text-muted-foreground"># Run directly with npx</div>
                    <code className="block text-foreground">npx -y @idiomark/mcp-server</code>
                    <code className="block text-foreground mt-2">npx -y @idiomark/mcp-server \\</code>
                    <code className="block text-foreground">  --profile ./profile.idiomark.json</code>
                  </div>
                </div>
                <p className="mt-3 font-mono text-[10px] text-muted-foreground">
                  No installation required. Uses npx to run the latest version.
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
