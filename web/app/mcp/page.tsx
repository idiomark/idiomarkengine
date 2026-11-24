'use client'

import { cn } from '@/lib/utils'
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import {
  Server,
  Check,
  Sparkles,
  Shield,
  Zap,
  ArrowRight,
  Download,
  ExternalLink,
  Bot,
  Code2,
  Plug,
  Terminal
} from 'lucide-react'
import Link from 'next/link'

// Server card component
function ServerCard({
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
    <div className="border border-border/50 bg-card/30 hover:bg-card/50 hover:border-primary/30 transition-all duration-300 p-5">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 flex items-center justify-center bg-primary/10">
          {icon}
        </div>
        <div>
          <h3 className="font-mono text-sm text-foreground">{name}</h3>
          <span className="text-[10px] text-muted-foreground/50">{description}</span>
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

export default function MCPPage() {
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
            <span className="font-mono text-xs text-primary/60 uppercase tracking-wider">MCP Server</span>
            <span className="text-muted-foreground/30">·</span>
            <span className="font-mono text-xs text-muted-foreground/50">v1.0.0</span>
          </div>

          <h1 className="text-3xl md:text-4xl lg:text-5xl font-display font-light text-foreground mb-6 leading-tight">
            Your personality,<br />
            <span className="text-primary">in every MCP client.</span>
          </h1>

          <p className="text-muted-foreground max-w-xl mb-8 leading-relaxed">
            The Idiomark MCP server provides your personality profile to any Model Context Protocol
            compatible client. Claude Desktop, Cursor, Windsurf, and more can now understand
            how you communicate.
          </p>

          <div className="flex flex-wrap gap-4">
            <Link
              href="#install"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground font-mono text-sm hover:bg-primary/90 transition-colors"
            >
              <Download className="w-4 h-4" strokeWidth={1.5} />
              Install Server
            </Link>
            <Link
              href="https://github.com/idiomark/idiomarkengine/tree/main/packages/mcp-server"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 border border-border hover:border-primary/50 font-mono text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              View Source
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>
          </div>
        </section>

        {/* Supported Clients */}
        <section className="border-t border-border/30 bg-muted/10">
          <div className="max-w-4xl mx-auto px-6 py-16">
            <div className="flex items-center gap-2 mb-8">
              <Sparkles className="w-4 h-4 text-primary" strokeWidth={1.5} />
              <h2 className="font-mono text-xs uppercase tracking-wider text-foreground">
                Supported Clients
              </h2>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <ServerCard
                name="Claude Desktop"
                icon={<Bot className="w-5 h-5 text-primary" strokeWidth={1.5} />}
                description="Anthropic's desktop app"
                features={[
                  "Native MCP support",
                  "Project-level profiles",
                  "Automatic sync"
                ]}
              />
              <ServerCard
                name="Cursor"
                icon={<Code2 className="w-5 h-5 text-primary" strokeWidth={1.5} />}
                description="AI-first code editor"
                features={[
                  "Code context aware",
                  "Project personalities",
                  "Multi-profile support"
                ]}
              />
              <ServerCard
                name="Windsurf"
                icon={<Terminal className="w-5 h-5 text-primary" strokeWidth={1.5} />}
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
                  title="Configure MCP Client"
                  description="Add the Idiomark MCP server to your Claude Desktop, Cursor, or other MCP client configuration."
                />
                <Step
                  number={2}
                  title="Load Your Profile"
                  description="Point the server to your profile.idiomark.json file or Idiomark Cloud account."
                />
                <Step
                  number={3}
                  title="AI Requests Context"
                  description="When you start a conversation, the MCP client requests your personality profile."
                />
                <Step
                  number={4}
                  title="Personalized Responses"
                  description="The AI adapts its responses to match your communication style and expertise."
                />
              </div>

              <div className="border border-border/50 bg-card/30 p-5">
                <div className="flex items-center gap-2 mb-4 pb-3 border-b border-border/30">
                  <div className="w-2 h-2 rounded-full bg-red-500/60" />
                  <div className="w-2 h-2 rounded-full bg-yellow-500/60" />
                  <div className="w-2 h-2 rounded-full bg-green-500/60" />
                  <span className="ml-2 font-mono text-[10px] text-muted-foreground">claude_desktop_config.json</span>
                </div>
                <pre className="font-mono text-xs text-muted-foreground overflow-x-auto leading-relaxed">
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
        <section className="border-t border-border/30 bg-muted/10">
          <div className="max-w-4xl mx-auto px-6 py-16">
            <div className="flex items-center gap-2 mb-8">
              <Shield className="w-4 h-4 text-primary" strokeWidth={1.5} />
              <h2 className="font-mono text-xs uppercase tracking-wider text-foreground">
                Features
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <FeatureHighlight
                icon={<Server className="w-4 h-4" strokeWidth={1.5} />}
                title="Local-First"
                description="Your profile stays on your machine. No external API calls required."
              />
              <FeatureHighlight
                icon={<Plug className="w-4 h-4" strokeWidth={1.5} />}
                title="Stdio Transport"
                description="Uses standard MCP stdio transport for maximum compatibility."
              />
              <FeatureHighlight
                icon={<Zap className="w-4 h-4" strokeWidth={1.5} />}
                title="Hot Reload"
                description="Changes to your profile are reflected immediately without restart."
              />
              <FeatureHighlight
                icon={<Shield className="w-4 h-4" strokeWidth={1.5} />}
                title="Profile Validation"
                description="Validates your Idiomark profile against the schema before serving."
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
              {/* Claude Desktop */}
              <div className="border border-primary/20 bg-card/30 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <Bot className="w-6 h-6 text-primary" strokeWidth={1.5} />
                  <h3 className="font-mono text-sm text-foreground">Claude Desktop</h3>
                </div>
                <ol className="space-y-4 text-sm text-muted-foreground">
                  <li className="flex gap-3">
                    <span className="font-mono text-primary">1.</span>
                    <span>Open Claude Desktop settings</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-mono text-primary">2.</span>
                    <span>Go to Developer → Edit Config</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-mono text-primary">3.</span>
                    <span>Add the MCP server config (see example)</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-mono text-primary">4.</span>
                    <span>Restart Claude Desktop</span>
                  </li>
                </ol>
              </div>

              {/* npx */}
              <div className="border border-border/50 bg-card/30 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <Terminal className="w-6 h-6 text-muted-foreground" strokeWidth={1.5} />
                  <h3 className="font-mono text-sm text-foreground">Direct Usage</h3>
                </div>
                <div className="space-y-3 font-mono text-xs text-muted-foreground">
                  <div className="p-3 bg-muted/20 border border-border/30">
                    <div className="text-muted-foreground/60 mb-2"># Run directly with npx</div>
                    <code className="block">npx -y @idiomark/mcp-server</code>
                    <code className="block mt-2">npx -y @idiomark/mcp-server \\</code>
                    <code className="block">  --profile ./profile.idiomark.json</code>
                  </div>
                  <p className="text-xs text-muted-foreground/60 pt-2">
                    No installation required. Uses npx to run the latest version.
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
