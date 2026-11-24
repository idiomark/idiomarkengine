/**
 * DEPRECATED: This page is deprecated and no longer linked from navigation.
 *
 * The playground functionality has been split into:
 * - /fun - Idiomark-Fun (personality extraction and play)
 * - /idiomarkd - IdiomarkD (code personality analysis)
 * - /train - Chat-based Idiomark creation
 * - /extract - Data extraction for Idiomark
 * - /validate - Idiomark validation
 *
 * This file remains for backwards compatibility but should not be used.
 * See ARCHITECTURE.md for details on the PEP structure.
 */
'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { IdiomarkUploader, SavePrompt } from '@/components/playground'
import { getGuestSession, createGuestSession } from '@/lib/guest-session'
import { Archive, Sparkles, Github, Upload } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

// Code split heavy components for better initial load performance
const ResultsDisplay = dynamic(() => import('@/components/playground/results-display').then(mod => ({ default: mod.ResultsDisplay })), {
  loading: () => (
    <div className="animate-pulse bg-card/50 p-8 rounded-lg space-y-4">
      <div className="h-6 bg-muted rounded w-1/3" />
      <div className="h-32 bg-muted rounded" />
      <div className="h-32 bg-muted rounded" />
    </div>
  ),
  ssr: false,
})

const GithubGenerator = dynamic(() => import('@/components/playground/github-generator').then(mod => ({ default: mod.GithubGenerator })), {
  loading: () => (
    <div className="animate-pulse bg-card/50 p-8 rounded-lg space-y-4">
      <div className="h-6 bg-muted rounded w-1/2" />
      <div className="h-12 bg-muted rounded" />
    </div>
  ),
  ssr: false,
})

export default function PlaygroundPage() {
  const router = useRouter()
  const [idiomarkData, setIdiomarkData] = useState<any>(null)
  const [mounted, setMounted] = useState(false)
  const [inputMode, setInputMode] = useState<'upload' | 'generate'>('upload')

  useEffect(() => {
    // Initialize guest session on mount
    const init = async () => {
      setMounted(true)
      const session = getGuestSession()
      if (!session) {
        await createGuestSession()
      } else if (session.idiomarkData) {
        // Restore session data
        setIdiomarkData(session.idiomarkData)
      }
    }
    init()
  }, [])

  const handleFileLoaded = (data: any, fileName: string) => {
    setIdiomarkData(data)
  }

  const handleGeneratedData = (data: any) => {
    setIdiomarkData(data)
  }

  const handleError = (error: string) => {
    console.error('Idiomark load error:', error)
    // Could add toast notification here
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-32 pb-24">
        {/* Header */}
        <div className="text-center mb-16 animate-entry">
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="inline-flex items-center gap-3 px-4 py-2 bg-primary/10 rounded-full">
                <Archive className="w-4 h-4 text-primary" />
                <span className="font-mono-display text-xs text-primary uppercase tracking-wider">
                  Guest Playground
                </span>
              </div>
          </div>

          <h1 className="font-display text-5xl md:text-7xl font-light mb-4">
            Explore Your <span className="text-primary italic">Digital Self</span>
          </h1>

          <p className="font-display text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Upload your Idiomark file to explore your AI-generated personality profile.
            No account required.
          </p>

          {/* Breadcrumb */}
          <div className="flex items-center justify-center gap-2 mt-4 text-sm text-muted-foreground">
            <button
              onClick={() => router.push('/')}
              className="hover:text-primary transition-colors"
            >
              Home
            </button>
            <span>/</span>
            <span className="text-foreground">Playground</span>
          </div>
        </div>

        {/* Main Content Grid */}
        {mounted && (
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Left Column - Upload / Generate */}
            <div className="space-y-6 animate-entry animate-entry-2">
              <Tabs value={inputMode} onValueChange={(v) => setInputMode(v as 'upload' | 'generate')} className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="upload" className="gap-2">
                    <Upload className="w-4 h-4" />
                    Upload File
                  </TabsTrigger>
                  <TabsTrigger value="generate" className="gap-2">
                    <Github className="w-4 h-4" />
                    Generate from GitHub
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="upload">
                  <IdiomarkUploader
                    onFileLoaded={handleFileLoaded}
                    onError={handleError}
                  />
                </TabsContent>

                <TabsContent value="generate">
                  <Suspense fallback={
                    <div className="animate-pulse bg-card/50 p-8 rounded-lg">
                      <div className="h-6 bg-muted rounded w-1/2 mb-4" />
                      <div className="h-12 bg-muted rounded" />
                    </div>
                  }>
                    <GithubGenerator
                      onDataGenerated={handleGeneratedData}
                      onError={handleError}
                    />
                  </Suspense>
                </TabsContent>
              </Tabs>

              {/* Save Prompt */}
              {idiomarkData && (
                <div className="animate-entry animate-entry-3">
                  <SavePrompt />
                </div>
              )}
            </div>

            {/* Right Column - Results */}
            <div className="space-y-6 animate-entry animate-entry-2">
              <Suspense fallback={
                <div className="animate-pulse bg-card/50 p-8 rounded-lg space-y-4">
                  <div className="h-6 bg-muted rounded w-1/3" />
                  <div className="h-32 bg-muted rounded" />
                  <div className="h-32 bg-muted rounded" />
                </div>
              }>
                <ResultsDisplay idiomarkData={idiomarkData} />
              </Suspense>
            </div>
          </div>
        )}

        {/* Empty State */}
        {mounted && !idiomarkData && (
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
                  Upload your .idiomark file or generate from GitHub to visualize your AI-generated
                  personality profile, communication patterns, and core values.
                </p>

                <div className="flex flex-wrap justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => setInputMode('upload')}
                    className="bg-primary text-background hover:bg-accent font-mono-display text-sm px-8 py-4 rounded-lg archive-border-thick emboss-raised hover-lift transition-all"
                  >
                    Upload .Idiomark File
                  </button>

                  <button
                    type="button"
                    onClick={() => setInputMode('generate')}
                    className="bg-transparent archive-border-thick font-mono-display text-sm px-8 py-4 rounded-lg hover:bg-card/50 hover-lift transition-all"
                  >
                    Generate from GitHub
                  </button>
                </div>

                <p className="font-mono-display text-xs text-muted-foreground mt-6">
                  Free • No account required • Uses public data only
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
