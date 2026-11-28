'use client'

import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { FileText, Download, Mail, ArrowRight } from "lucide-react"

const downloads = [
  {
    title: 'Primary Mark (Seal)',
    description: 'The idiomark app icon in the seal colorway, 1024px PNG',
    icon: FileText,
    href: '/brand/logos/idiomark.icon.rust.png'
  },
  {
    title: 'Primary Mark (Ink)',
    description: 'The idiomark mark in ink on transparent, for light backgrounds',
    icon: FileText,
    href: '/brand/logos/idiomark.mark.ink.png'
  },
  {
    title: 'Horizontal Wordmark',
    description: 'Protocol name and versioning metadata for headers',
    icon: FileText,
    href: '/brand/logos/idiomark-wordmark-horizontal.svg'
  },
  {
    title: 'Brand Guidelines',
    description: 'Detailed specifications for colors and typography',
    icon: FileText,
    href: '/brand/BRAND_GUIDELINES.md'
  },
  {
    title: 'Monochrome Logo',
    description: 'Ink Charcoal on Parchment for documentation and print',
    icon: FileText,
    href: '/brand/logos/logo-monochrome-light.svg'
  }
]

export default function PressPage() {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Ambient archival glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl"></div>
      </div>

      <Navigation />

      <main className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-32 pb-24">
        {/* Hero */}
        <div className="text-center mb-16 animate-entry">
          <div className="archive-badge mb-6 inline-flex">
            <span>PRESS</span>
            <span className="w-1.5 h-1.5 bg-background rounded-full animate-pulse"></span>
            <span>KIT</span>
          </div>
          <h1 className="font-display text-5xl md:text-6xl font-light mb-6">
            Download Press<br />
            <span className="text-primary italic">Assets</span>
          </h1>
          <p className="font-display text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Official logos, brand assets, and resources for Idiomark
          </p>
        </div>

        {/* Downloads Grid */}
        <div className="grid md:grid-cols-2 gap-6 mb-16 animate-entry animate-entry-2">
          {downloads.map((item, index) => (
            <div
              key={index}
              className="specimen-card archive-border-thick bg-card/50 p-8 md:p-12 aged-paper hover-lift"
            >
              {/* Icon */}
              <div className="w-16 h-16 bg-primary/10 archive-border flex items-center justify-center mb-6">
                <item.icon className="w-8 h-8 text-primary" />
              </div>

              {/* Content */}
              <h3 className="font-display text-2xl font-light mb-3">
                {item.title}
              </h3>
              <p className="font-mono-display text-sm text-muted-foreground mb-6">
                {item.description}
              </p>

              {/* Download Button */}
              <Button 
                asChild
                className="w-full bg-primary text-background hover:bg-accent archive-border-thick font-mono-display text-sm px-6 py-4 emboss-raised hover-lift"
              >
                <a href={item.href} download>
                  DOWNLOAD
                  <ArrowRight className="w-4 h-4 ml-2" />
                </a>
              </Button>
            </div>
          ))}
        </div>

        {/* Company Boilerplate */}
        <div className="archive-border-thick bg-card/50 p-8 md:p-12 mb-16 aged-paper animate-entry animate-entry-3">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-8">
              <FileText className="w-6 h-6 text-primary" />
              <h2 className="font-display text-3xl font-light">Company Boilerplate</h2>
            </div>

            <div className="font-display text-lg text-foreground leading-relaxed space-y-4">
              <p>
                Idiomark is an open standard for AI personality characterization. The protocol enables users to extract their personality from social platforms, generate a portable .idiomark file, and use it with any AI model to achieve personalized responses.
              </p>
              <p>
                Built on privacy-first principles and open source foundations, Idiomark ensures users maintain ownership of their digital personality. The protocol is designed for transparency, portability, and community-driven development.
              </p>
            </div>
          </div>
        </div>

        {/* Contact Section */}
        <div className="archive-border-thick bg-primary/10 p-8 md:p-12 mb-16 aged-paper animate-entry animate-entry-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="font-display text-3xl font-light mb-4">Press Inquiries</h2>
            <p className="font-display text-lg text-muted-foreground mb-8">
              For media requests, interviews, or additional information
            </p>

            <div className="flex flex-col md:flex-row gap-4 max-w-lg mx-auto">
              <a
                href="mailto:press@idiomark.protocol"
                className="flex-1 flex items-center justify-center gap-3 px-6 py-4 bg-background/50 archive-border font-mono-display text-sm hover:bg-primary/10 hover-lift transition-all"
              >
                <Mail className="w-5 h-5 text-primary" />
                press@idiomark.protocol
              </a>
              <Button className="flex-1 bg-primary text-background hover:bg-accent archive-border-thick font-mono-display text-sm px-6 py-4 emboss-raised hover-lift">
                VIEW PRESS KIT
                <Download className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>

        {/* Additional Resources */}
        <div className="archive-border-thick bg-card/50 p-8 md:p-12 aged-paper animate-entry animate-entry-5">
          <div className="max-w-4xl mx-auto">
            <h2 className="font-display text-2xl font-light mb-6">Additional Resources</h2>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-display text-lg font-light mb-3">Media Contact</h3>
                <p className="font-mono-display text-sm text-muted-foreground leading-relaxed">
                  For press inquiries, interview requests, and media coordination.
                </p>
                <a
                  href="mailto:press@idiomark.protocol"
                  className="inline-flex items-center gap-2 text-primary hover:text-accent transition-colors font-mono-display text-sm mt-3"
                >
                  press@idiomark.protocol
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>

              <div>
                <h3 className="font-display text-lg font-light mb-3">GitHub Repository</h3>
                <p className="font-mono-display text-sm text-muted-foreground leading-relaxed mb-3">
                  Source code, issues, and development discussions.
                </p>
                <a
                  href="https://github.com/idiomark/idiomarkengine"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-primary hover:text-accent transition-colors font-mono-display text-sm"
                >
                  github.com/idiomark/idiomarkengine
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>

              <div>
                <h3 className="font-display text-lg font-light mb-3">Documentation</h3>
                <p className="font-mono-display text-sm text-muted-foreground leading-relaxed mb-3">
                  Technical specs, API reference, and integration guides.
                </p>
                <a
                  href="/research"
                  className="inline-flex items-center gap-2 text-primary hover:text-accent transition-colors font-mono-display text-sm"
                >
                  View Documentation
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>

              <div>
                <h3 className="font-display text-lg font-light mb-3">Community</h3>
                <p className="font-mono-display text-sm text-muted-foreground leading-relaxed mb-3">
                  Join our Discord for real-time discussion and support.
                </p>
                <a
                  href="https://discord.gg/idiomark"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-primary hover:text-accent transition-colors font-mono-display text-sm"
                >
                  Join Discord
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Links */}
        <div className="section-divider my-16"></div>

        <div className="mt-16 pt-8">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-display text-lg font-light mb-3">Press Inquiries</h3>
              <p className="font-mono-display text-xs text-muted-foreground leading-relaxed">
                For media requests, interviews, and journalist inquiries.
              </p>
            </div>
            <div>
              <h3 className="font-display text-lg font-light mb-3">Brand Assets</h3>
              <p className="font-mono-display text-xs text-muted-foreground leading-relaxed">
                Official logos, colors, typography, and usage guidelines.
              </p>
            </div>
            <div>
              <h3 className="font-display text-lg font-light mb-3">Media Coverage</h3>
              <p className="font-mono-display text-xs text-muted-foreground leading-relaxed">
                Articles, features, and mentions of Idiomark in the press.
              </p>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-primary/20 text-center">
            <p className="font-mono-display text-xs text-muted-foreground">
              Idiomark • Press Kit • Last updated February 2026
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
