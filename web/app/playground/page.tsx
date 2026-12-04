/**
 * Playground — the app's interactive surface: load a .idiomark file (upload or
 * GitHub generate) and see the characterization. Guest sessions, no account.
 * (Previously deprecated in favor of a multi-page split; the split pages fun/
 * and idiomarkd/ were retired 2026-12-03 — this page is the playground again.)
 */
'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { IdiomarkUploader, SavePrompt } from '@/components/playground'
import { getGuestSession, createGuestSession } from '@/lib/guest-session'
import { Upload } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

// Code split heavy components for better initial load performance
const ResultsDisplay = dynamic(() => import('@/components/playground/results-display').then(mod => ({ default: mod.ResultsDisplay })), {
  loading: () => (
    <div className="animate-pulse bg-card p-8 rounded-sm space-y-4 border border-border">
      <div className="h-6 bg-muted rounded-sm w-1/3" />
      <div className="h-32 bg-muted rounded-sm" />
      <div className="h-32 bg-muted rounded-sm" />
    </div>
  ),
  ssr: false,
})

const GithubGenerator = dynamic(() => import('@/components/playground/github-generator').then(mod => ({ default: mod.GithubGenerator })), {
  loading: () => (
    <div className="animate-pulse bg-card p-8 rounded-sm space-y-4 border border-border">
      <div className="h-6 bg-muted rounded-sm w-1/2" />
      <div className="h-12 bg-muted rounded-sm" />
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

      <main className="mx-auto max-w-[1152px] px-6 pt-32 pb-24">
        {/* Header */}
        <div className="mb-14">
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia">
            Playground
          </p>
          <h1 className="mt-3 font-display font-medium text-4xl md:text-5xl leading-[1.05] tracking-tight">
            Load a profile. See the voice<span className="text-sepia">.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-[15px] leading-[1.62] text-foreground/80">
            Upload your .idiomark file or generate one from GitHub to explore
            the characterization — voice, patterns, values. No account required.
          </p>

          {/* Breadcrumb */}
          <div className="mt-4 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            <button
              onClick={() => router.push('/')}
              className="hover:text-primary transition-colors"
            >
              Home
            </button>
            <span aria-hidden>/</span>
            <span className="text-foreground">Playground</span>
          </div>
        </div>

        {/* Main Content Grid */}
        {mounted && (
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Left Column - Upload / Generate */}
            <div>
              <Tabs value={inputMode} onValueChange={(v) => setInputMode(v as 'upload' | 'generate')} className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-8">
                  <TabsTrigger value="upload" className="gap-2 font-mono text-[11px] uppercase tracking-[0.14em]">
                    <Upload className="w-3.5 h-3.5" />
                    Upload file
                  </TabsTrigger>
                  <TabsTrigger value="generate" className="gap-2 font-mono text-[11px] uppercase tracking-[0.14em]">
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
                    <div className="animate-pulse bg-card p-8 rounded-sm border border-border">
                      <div className="h-6 bg-muted rounded-sm w-1/2 mb-4" />
                      <div className="h-12 bg-muted rounded-sm" />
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
                <div className="mt-8">
                  <SavePrompt />
                </div>
              )}
            </div>

            {/* Right Column - Results */}
            <div>
              <Suspense fallback={
                <div className="animate-pulse bg-card p-8 rounded-sm space-y-4 border border-border">
                  <div className="h-6 bg-muted rounded-sm w-1/3" />
                  <div className="h-32 bg-muted rounded-sm" />
                  <div className="h-32 bg-muted rounded-sm" />
                </div>
              }>
                <ResultsDisplay idiomarkData={idiomarkData} />
              </Suspense>
            </div>
          </div>
        )}

        {/* Empty State */}
        {mounted && !idiomarkData && (
          <div className="mt-16 border-t border-border pt-12 text-center">
            <h2 className="font-display font-medium text-2xl tracking-tight">
              Your file awaits<span className="text-sepia">.</span>
            </h2>

            <p className="mt-4 text-[14.5px] leading-[1.62] text-muted-foreground max-w-md mx-auto">
              Upload your .idiomark file or generate from GitHub to see your
              characterization — communication patterns, voice, core values.
            </p>

            <div className="mt-8 flex flex-wrap justify-center items-center gap-7">
              <button
                type="button"
                onClick={() => setInputMode('upload')}
                className="font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-foreground border-b border-sepia pb-[5px] hover:text-sepia-deep transition-colors"
              >
                Upload .idiomark file
              </button>

              <button
                type="button"
                onClick={() => setInputMode('generate')}
                className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-sepia-deep transition-colors"
              >
                Generate from GitHub
              </button>
            </div>

            <p className="mt-8 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
              Free · No account required · Uses public data only
            </p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
