import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { Shield, Eye, Database, Github, Code2 } from "lucide-react"

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="max-w-4xl mx-auto px-4 py-16 md:py-24">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <Shield className="w-8 h-8 text-primary" />
            <h1 className="font-display text-4xl md:text-5xl font-light">
              Privacy Policy
            </h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Last Updated: February 2026
          </p>
        </div>

        {/* Key Principle Banner */}
        <div className="archive-border-thick bg-card/50 p-6 md:p-8 mb-12 aged-paper">
          <h2 className="font-display text-2xl text-primary mb-4">
            Our Core Principle: You Own Your Data
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            Idiomark is an <strong>open source standard</strong> for digital personality portability.
            Unlike typical services, our goal is to help you <strong>extract and control your own data</strong> —
            not to collect, store, or monetize it.
          </p>
        </div>

        {/* Content Sections */}
        <div className="space-y-12">
          {/* Section 1: Two-Layer Architecture */}
          <section>
            <div className="flex items-start gap-4 mb-4">
              <Code2 className="w-6 h-6 text-primary mt-1" />
              <div>
                <h2 className="font-display text-2xl font-light mb-4">
                  Two Things, Clarified
                </h2>
                <p className="text-muted-foreground mb-4">
                  It's important to understand the difference between:
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="archive-border bg-card/30 p-6">
                <h3 className="font-mono-display text-sm text-primary mb-3">
                  01. THE PROTOCOL (Open Source)
                </h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• MIT-licensed code on GitHub</li>
                  <li>• Can be self-hosted entirely</li>
                  <li>• No data collection when self-hosted</li>
                  <li>• You control everything</li>
                </ul>
              </div>

              <div className="archive-border bg-card/30 p-6">
                <h3 className="font-mono-display text-sm text-primary mb-3">
                  02. THE WEB SERVICE (This Site)
                </h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Hosted demo/extraction tool</li>
                  <li>• Minimal data for functionality</li>
                  <li>• No accounts, no tracking</li>
                  <li>• Temporary processing only</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Section 2: What We Collect */}
          <section>
            <div className="flex items-start gap-4 mb-4">
              <Database className="w-6 h-6 text-primary mt-1" />
              <div>
                <h2 className="font-display text-2xl font-light mb-4">
                  What This Web Service Collects
                </h2>
              </div>
            </div>

            <div className="space-y-4">
              <div className="border-l-2 border-primary/30 pl-4 py-2">
                <h3 className="font-semibold mb-2">Temporary Processing Data</h3>
                <p className="text-muted-foreground text-sm">
                  When you use our extraction tool, we temporarily receive your OAuth tokens and platform data.
                  This data is <strong>processed in-memory</strong> and deleted immediately after your .idiomark file is generated.
                  We do not store your personality profile.
                </p>
              </div>

              <div className="border-l-2 border-primary/30 pl-4 py-2">
                <h3 className="font-semibold mb-2">OAuth Tokens</h3>
                <p className="text-muted-foreground text-sm">
                  OAuth tokens are passed directly to platform APIs and never stored persistently.
                  Tokens expire according to platform policies (typically 1-8 hours).
                </p>
              </div>

              <div className="border-l-2 border-primary/30 pl-4 py-2">
                <h3 className="font-semibold mb-2">Job Queue Data</h3>
                <p className="text-muted-foreground text-sm">
                  Extraction jobs are queued with minimal metadata (job ID, status). This data is
                  purged after 24 hours. No personality content is stored.
                </p>
              </div>

              <div className="border-l-2 border-primary/30 pl-4 py-2">
                <h3 className="font-semibold mb-2">Server Logs</h3>
                <p className="text-muted-foreground text-sm">
                  Our hosting provider (Vercel) may collect standard server logs for operational purposes.
                  This includes IP addresses, request timestamps, and user-agent strings — retained for
                  security and debugging only.
                </p>
              </div>
            </div>
          </section>

          {/* Section 3: What We DON'T Do */}
          <section>
            <div className="flex items-start gap-4 mb-4">
              <Eye className="w-6 h-6 text-accent mt-1" />
              <div>
                <h2 className="font-display text-2xl font-light mb-4">
                  What We Don't Do
                </h2>
              </div>
            </div>

            <div className="archive-border-thick bg-accent/5 p-6">
              <ul className="space-y-3">
                {[
                  "No account creation or user profiles",
                  "No email collection or newsletters",
                  "No third-party analytics (Google Analytics, etc.)",
                  "No data sales or sharing with marketers",
                  "No personality profile storage on our servers",
                  "No cross-site tracking cookies",
                  "No fingerprinting or persistent identifiers"
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="text-accent mt-1">✓</span>
                    <span className="text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Section 4: Your .idiomark File */}
          <section>
            <h2 className="font-display text-2xl font-light mb-4">
              Your .idiomark File = Your Property
            </h2>
            <p className="text-muted-foreground mb-4">
              The output of our extraction process is a <strong>.idiomark file</strong> — a JSON document
              containing your digital personality profile. This file:
            </p>
            <ul className="space-y-2 text-muted-foreground">
              <li>• Is downloaded to your device</li>
              <li>• Belongs to you exclusively</li>
              <li>• Can be deleted, modified, or shared at your discretion</li>
              <li>• Works with any Idiomark-compatible tool (not just ours)</li>
              <li>• Is never uploaded to our servers after generation</li>
            </ul>
          </section>

          {/* Section 5: Self-Hosting */}
          <section>
            <div className="flex items-start gap-4 mb-4">
              <Github className="w-6 h-6 text-primary mt-1" />
              <div>
                <h2 className="font-display text-2xl font-light mb-4">
                  Zero Trust? Self-Host Instead
                </h2>
              </div>
            </div>

            <p className="text-muted-foreground mb-6">
              If you don't want to trust our web service at all, you don't have to.
              The Idiomark is open source. You can:
            </p>

            <div className="archive-border bg-card/30 p-6 space-y-4">
              <div>
                <h3 className="font-mono-display text-sm text-primary mb-2">
                  git clone https://github.com/idiomark/idiomarkengine
                </h3>
                <p className="text-muted-foreground text-sm">
                  Run the extraction pipeline locally on your own machine.
                </p>
              </div>
              <p className="text-sm text-muted-foreground">
                When you self-host, <strong>zero data leaves your device</strong>. That's the power of open source.
              </p>
            </div>
          </section>

          {/* Section 6: Platform Data */}
          <section>
            <h2 className="font-display text-2xl font-light mb-4">
              Platform Data Policies
            </h2>
            <p className="text-muted-foreground mb-4">
              When you connect platforms (Twitter, GitHub, etc.), you're authorizing access to <strong>your own data</strong> via OAuth.
              Each platform has its own privacy policy:
            </p>
            <p className="text-muted-foreground mb-4">
              We only extract what you explicitly authorize. We do not access:
            </p>
            <ul className="space-y-2 text-muted-foreground">
              <li>• Other users' data (impossible by design)</li>
              <li>• Private messages/direct messages</li>
              <li>• Data outside OAuth scope</li>
              <li>• Friend/connection lists (unless public)</li>
            </ul>
          </section>

          {/* Section 7: Children & Privacy */}
          <section>
            <h2 className="font-display text-2xl font-light mb-4">
              Children's Privacy
            </h2>
            <p className="text-muted-foreground">
              This service is not intended for children under 13. We do not knowingly collect
              personal information from children under 13. If you are a parent or guardian and
              believe your child has provided us with personal information, please contact us.
            </p>
          </section>

          {/* Section 8: Changes */}
          <section>
            <h2 className="font-display text-2xl font-light mb-4">
              Changes to This Policy
            </h2>
            <p className="text-muted-foreground">
              If we change our privacy practices, we will post the updated policy on this page
              and note the revision date. Material changes will be prominent on our homepage.
            </p>
          </section>

          {/* Section 9: Contact */}
          <section className="pt-8 border-t border-border">
            <h2 className="font-display text-2xl font-light mb-4">
              Questions? Concerns?
            </h2>
            <p className="text-muted-foreground mb-4">
              This project is open source. The best way to reach us is via GitHub:
            </p>
            <a
              href="https://github.com/idiomark/idiomarkengine/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-display text-sm text-primary hover:text-accent transition-colors"
            >
              github.com/idiomark/idiomarkengine/issues
            </a>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  )
}
