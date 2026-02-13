'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { PCPUploader, ResultsDisplay, SavePrompt } from '@/components/playground'
import { getGuestSession, createGuestSession } from '@/lib/guest-session'
import { Archive, Sparkles } from 'lucide-react'

export default function PlaygroundPage() {
  const router = useRouter()
  const [pcpData, setPcpData] = useState<any>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Initialize guest session on mount
    setMounted(true)
    const session = getGuestSession()
    if (!session) {
      createGuestSession()
    } else if (session.pcpData) {
      // Restore session data
      setPcpData(session.pcpData)
    }
  }, [])

  const handleFileLoaded = (data: any, fileName: string) => {
    setPcpData(data)
  }

  const handleError = (error: string) => {
    console.error('PCP load error:', error)
    // Could add toast notification here
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-32 pb-24">
        {/* Header */}
        <div className="text-center mb-16 animate-entry">
          <div className="inline-flex items-center gap-3 px-4 py-2 bg-primary/10 rounded-full mb-6">
            <Archive className="w-4 h-4 text-primary" />
            <span className="font-mono-display text-xs text-primary uppercase tracking-wider">
              Guest Playground
            </span>
          </div>

          <h1 className="font-display text-5xl md:text-7xl font-light mb-4">
            Explore Your <span className="text-primary italic">Digital Self</span>
          </h1>

          <p className="font-display text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Upload your PCP file to explore your AI-generated personality profile.
            No account required — but we'd love for you to join.
          </p>
        </div>

        {/* Main Content Grid */}
        {mounted && (
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Left Column - Upload */}
            <div className="space-y-6 animate-entry animate-entry-2">
              <PCPUploader
                onFileLoaded={handleFileLoaded}
                onError={handleError}
              />

              {/* Save Prompt */}
              {pcpData && (
                <div className="animate-entry animate-entry-3">
                  <SavePrompt />
                </div>
              )}
            </div>

            {/* Right Column - Results */}
            <div className="animate-entry animate-entry-2">
              <ResultsDisplay pcpData={pcpData} />
            </div>
          </div>
        )}

        {/* Empty State */}
        {mounted && !pcpData && (
          <div className="animate-entry animate-entry-2">
            <div className="archive-border-thick bg-card/50 p-12 aged-paper text-center relative overflow-hidden">
              {/* DNA Pattern Background */}
              <div className="absolute inset-0 opacity-5 pointer-events-none">
                <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
                  <defs>
                    <pattern id="dnaPatternEmpty" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                      <circle cx="10" cy="10" r="2" fill="currentColor" className="text-primary"/>
                      <line x1="10" y1="0" x2="10" y2="20" stroke="currentColor" strokeWidth="0.5" className="text-primary"/>
                    </pattern>
                  </defs>
                  <rect width="100" height="100" fill="url(#dnaPatternEmpty)"/>
                </svg>
              </div>

              <div className="relative z-0">
                <div className="w-20 h-20 mx-auto mb-6 bg-primary/10 rounded-full flex items-center justify-center">
                  <Sparkles className="w-10 h-10 text-primary" />
                </div>

                <h2 className="font-display text-2xl font-light mb-4">
                  Your Digital Awaits
                </h2>

                <p className="font-mono-display text-sm text-muted-foreground max-w-md mx-auto mb-8">
                  Upload your .pcp file to visualize your AI-generated personality profile,
                  communication patterns, and core values.
                </p>

                <div className="flex flex-wrap justify-center gap-4">
                  <button
                    onClick={() => document.getElementById('pcp-upload')?.click()}
                    className="bg-primary text-background hover:bg-accent font-mono-display text-sm px-8 py-4 rounded-lg archive-border-thick emboss-raised hover-lift transition-all"
                  >
                    Upload .PCP File
                  </button>

                  <button
                    onClick={() => router.push('/extract')}
                    className="bg-transparent archive-border-thick font-mono-display text-sm px-8 py-4 rounded-lg hover:bg-card/50 hover-lift transition-all"
                  >
                    Create New Profile
                  </button>
                </div>

                <p className="font-mono-display text-xs text-muted-foreground mt-6">
                  Don't have a PCP file? Generate one from your social accounts.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
