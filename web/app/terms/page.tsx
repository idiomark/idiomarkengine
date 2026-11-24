import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { FileText, Scale, Github, AlertTriangle } from "lucide-react"

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="max-w-4xl mx-auto px-4 py-16 md:py-24">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <Scale className="w-8 h-8 text-primary" />
            <h1 className="font-display text-4xl md:text-5xl font-light">
              Terms of Service
            </h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Last Updated: February 2026
          </p>
        </div>

        {/* Key Principle Banner */}
        <div className="archive-border-thick bg-card/50 p-6 md:p-8 mb-12 aged-paper">
          <h2 className="font-display text-2xl text-primary mb-4">
            Open Source, Open Standards
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            Idiomark is an <strong>open source project</strong> released under the MIT License.
            These terms govern your use of our <strong>web service</strong> (this website).
            The protocol itself is free to use, modify, and distribute.
          </p>
        </div>

        {/* Content Sections */}
        <div className="space-y-12">
          {/* Section 1: Agreement to Terms */}
          <section>
            <h2 className="font-display text-2xl font-light mb-4">
              1. Your Agreement
            </h2>
            <p className="text-muted-foreground mb-4">
              By accessing or using this website, you agree to these terms. If you disagree,
              please do not use this service.
            </p>
          </section>

          {/* Section 2: Two-Layer Model */}
          <section>
            <div className="flex items-start gap-4 mb-4">
              <FileText className="w-6 h-6 text-primary mt-1" />
              <div>
                <h2 className="font-display text-2xl font-light mb-4">
                  2. Two Things, Two Legal Models
                </h2>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="archive-border bg-card/30 p-6">
                <h3 className="font-mono-display text-sm text-primary mb-3">
                  THE PROTOCOL
                </h3>
                <p className="text-muted-foreground text-sm mb-3">
                  The Idiomark specification and code are licensed under the MIT License:
                </p>
                <ul className="space-y-2 text-xs text-muted-foreground font-mono-display">
                  <li>✓ Free to use</li>
                  <li>✓ Free to modify</li>
                  <li>✓ Free to distribute</li>
                  <li>✓ Free to sell products built on it</li>
                  <li>✓ No warranty included</li>
                </ul>
              </div>

              <div className="archive-border bg-card/30 p-6">
                <h3 className="font-mono-display text-sm text-primary mb-3">
                  THE WEB SERVICE
                </h3>
                <p className="text-muted-foreground text-sm mb-3">
                  This website and its hosted tools are governed by these terms:
                </p>
                <ul className="space-y-2 text-xs text-muted-foreground font-mono-display">
                  <li>• Provided "as is"</li>
                  <li>• No commercial use guarantee</li>
                  <li>• Rate limits may apply</li>
                  <li>• Service may be discontinued</li>
                  <li>• Use at your own risk</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Section 3: Permitted Use */}
          <section>
            <h2 className="font-display text-2xl font-light mb-4">
              3. Permitted Use
            </h2>
            <p className="text-muted-foreground mb-4">
              You may use this web service to:
            </p>
            <ul className="space-y-2 text-muted-foreground">
              <li>• Extract your own digital personality data</li>
              <li>• Connect your own social accounts via OAuth</li>
              <li>• Generate .idiomark files for personal use</li>
              <li>• View and download your .idiomark files</li>
              <li>• Self-host the protocol code (MIT License)</li>
            </ul>
          </section>

          {/* Section 4: Prohibited Use */}
          <section>
            <div className="flex items-start gap-4 mb-4">
              <AlertTriangle className="w-6 h-6 text-accent mt-1" />
              <div>
                <h2 className="font-display text-2xl font-light mb-4">
                  4. Prohibited Use
                </h2>
              </div>
            </div>

            <p className="text-muted-foreground mb-4">
              You may NOT use this service to:
            </p>

            <div className="space-y-3">
              {[
                "Attempt to extract other users' data (the design prevents this)",
                "Reverse engineer our OAuth implementation for malicious purposes",
                "Overwhelm our servers with automated requests (DDoS attacks)",
                "Use extracted .idiomark files to impersonate or harass others",
                "Violate any applicable laws or platform terms of service",
                "Bypass rate limits or security measures"
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3 border-l-2 border-accent/50 pl-4 py-1">
                  <span className="text-accent text-sm mt-0.5">✗</span>
                  <span className="text-muted-foreground text-sm">{item}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Section 5: Data & Content */}
          <section>
            <h2 className="font-display text-2xl font-light mb-4">
              5. Data Ownership & Content Responsibility
            </h2>

            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Your Data</h3>
                <p className="text-muted-foreground text-sm">
                  You retain full ownership of all data extracted from your connected accounts.
                  Your .idiomark file is your property. We claim no ownership over your personality profile.
                </p>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Your Responsibility</h3>
                <p className="text-muted-foreground text-sm">
                  You are responsible for how you use your .idiomark file. Sharing it with AI services,
                  posting it publicly, or using it for authentication are your choices. We are not
                  responsible for how third parties handle your .idiomark data.
                </p>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Platform Terms</h3>
                <p className="text-muted-foreground text-sm">
                  When you connect social platforms, you're subject to their terms. If a platform
                  prohibits data extraction or personality analysis, using our service with that
                  platform may violate their terms. Use at your own discretion.
                </p>
              </div>
            </div>
          </section>

          {/* Section 6: No Warranty */}
          <section>
            <h2 className="font-display text-2xl font-light mb-4">
              6. No Warranty (AS-IS)
            </h2>
            <div className="archive-border-thick bg-card/30 p-6">
              <p className="text-muted-foreground mb-4">
                This service is provided <strong>"AS IS" and "AS AVAILABLE"</strong> without warranties
                of any kind, either express or implied, including but not limited to:
              </p>
              <ul className="space-y-2 text-muted-foreground text-sm">
                <li>• No warranty of uninterrupted or error-free operation</li>
                <li>• No warranty that .idiomark files will work with all AI services</li>
                <li>• No warranty regarding data accuracy or completeness</li>
                <li>• No warranty regarding security or privacy</li>
                <li>• No warranty that the service will meet your requirements</li>
              </ul>
              <p className="text-muted-foreground mt-4 text-sm">
                This is standard MIT License language. The protocol is open source with no guarantees.
              </p>
            </div>
          </section>

          {/* Section 7: Liability Limitation */}
          <section>
            <h2 className="font-display text-2xl font-light mb-4">
              7. Liability Limitation
            </h2>
            <p className="text-muted-foreground mb-4">
              To the maximum extent permitted by law, Idiomark and its contributors shall not be
              liable for:
            </p>
            <ul className="space-y-2 text-muted-foreground text-sm">
              <li>• Any indirect, incidental, special, or consequential damages</li>
              <li>• Loss of data, profits, or business opportunities</li>
              <li>• Data breaches from connected third-party platforms</li>
              <li>• Misuse of your .idiomark files by third parties</li>
              <li>• Platform account suspensions due to OAuth usage</li>
            </ul>
            <p className="text-muted-foreground mt-4 text-sm">
              Total liability shall not exceed $100 USD (the cost of a nice dinner).
            </p>
          </section>

          {/* Section 8: Service Availability */}
          <section>
            <h2 className="font-display text-2xl font-light mb-4">
              8. Service Availability & Modifications
            </h2>
            <p className="text-muted-foreground mb-4">
              We reserve the right to:
            </p>
            <ul className="space-y-2 text-muted-foreground text-sm">
              <li>• Modify, suspend, or discontinue the service at any time</li>
              <li>• Introduce rate limits or authentication requirements</li>
              <li>• Change supported platforms without notice</li>
              <li>• Terminate access for abuse or violations</li>
            </ul>
            <p className="text-muted-foreground mt-4 text-sm">
              <strong>Remember:</strong> The protocol is open source. If we shut down this web service,
              you can still self-host and generate .idiomark files independently.
            </p>
          </section>

          {/* Section 9: DMCA & Copyright */}
          <section>
            <h2 className="font-display text-2xl font-light mb-4">
              9. Copyright & DMCA
            </h2>
            <p className="text-muted-foreground mb-4">
              The Idiomark code and documentation are copyright © 2025-2026 Idiomark
              contributors, licensed under MIT.
            </p>
            <p className="text-muted-foreground mb-4">
              If you believe your copyrighted work has been infringed through this service,
              please contact us via GitHub Issues with:
            </p>
            <ul className="space-y-2 text-muted-foreground text-sm">
              <li>• Your contact information</li>
              <li>• Description of the copyrighted work</li>
              <li>• Location of the alleged infringement</li>
              <li>• Statement of good faith belief</li>
            </ul>
          </section>

          {/* Section 10: Governing Law */}
          <section>
            <h2 className="font-display text-2xl font-light mb-4">
              10. Governing Law & Disputes
            </h2>
            <p className="text-muted-foreground">
              These terms are governed by applicable law. Disputes will be resolved through
              informal discussion or, if necessary, in appropriate courts.
            </p>
          </section>

          {/* Section 11: Modifications */}
          <section>
            <h2 className="font-display text-2xl font-light mb-4">
              11. Changes to These Terms
            </h2>
            <p className="text-muted-foreground">
              We may modify these terms at any time. Changes will be posted on this page with
              an updated revision date. Continued use after changes constitutes acceptance.
            </p>
          </section>

          {/* Section 12: Open Source License Reference */}
          <section>
            <div className="flex items-start gap-4 mb-4">
              <Github className="w-6 h-6 text-primary mt-1" />
              <div>
                <h2 className="font-display text-2xl font-light mb-4">
                  12. MIT License Summary
                </h2>
              </div>
            </div>

            <div className="archive-border bg-card/30 p-6">
              <p className="text-muted-foreground text-sm mb-4">
                The Idiomark codebase is licensed under the MIT License, which means:
              </p>
              <div className="bg-background p-4 rounded font-mono-display text-xs text-muted-foreground overflow-x-auto">
                <pre>{`Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software...

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND...`}</pre>
              </div>
              <p className="text-muted-foreground text-sm mt-4">
                Full license:{" "}
                <a
                  href="https://github.com/idiomark/idiomarkengine/blob/main/LICENSE"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  github.com/idiomark/idiomarkengine/LICENSE
                </a>
              </p>
            </div>
          </section>

          {/* Section 13: Contact */}
          <section className="pt-8 border-t border-border">
            <h2 className="font-display text-2xl font-light mb-4">
              Questions? Legal Inquiries?
            </h2>
            <p className="text-muted-foreground mb-4">
              For non-urgent questions, please open an issue on GitHub:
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
