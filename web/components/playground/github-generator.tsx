'use client'

import { useState, useCallback } from 'react'
import { Github, Loader2, Sparkles, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { updateGuestSession } from '@/lib/guest-session'

export interface GithubGeneratorProps {
  onDataGenerated?: (data: any) => void
  onError?: (error: string) => void
  className?: string
}

export function GithubGenerator({ onDataGenerated, onError, className }: GithubGeneratorProps) {
  const [username, setUsername] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedData, setGeneratedData] = useState<any>(null)

  const handleGenerate = useCallback(async () => {
    if (!username.trim()) return

    setIsGenerating(true)
    setGeneratedData(null)

    try {
      const response = await fetch('/api/mint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'github',
          query: username.trim(),
          options: { limit: 100 }
        })
      })

      const data = await response.json()

      if (data.success) {
        setGeneratedData(data.data)
        void updateGuestSession({
          idiomarkData: data.data
        })
        onDataGenerated?.(data.data)
      } else {
        onError?.(data.error?.message || 'Failed to generate profile')
      }
    } catch (error) {
      console.error('Generation error:', error)
      onError?.(error instanceof Error ? error.message : 'Unknown error')
    } finally {
      setIsGenerating(false)
    }
  }, [username, onDataGenerated, onError])

  const handleClear = useCallback(() => {
    setGeneratedData(null)
    setUsername('')
    void updateGuestSession({ idiomarkData: undefined })
  }, [])

  return (
    <div className={cn('space-y-4', className)}>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
          <Github className="w-5 h-5 text-accent" />
        </div>
        <div>
          <h2 className="font-display text-2xl font-light">Generate from GitHub</h2>
          <p className="font-mono-display text-xs text-muted-foreground">
            Create profile from public activity
          </p>
        </div>
      </div>

      {!generatedData ? (
        <div className="archive-border-thick bg-card/50 aged-paper p-6">
          <div className="space-y-4">
            <div>
              <label htmlFor="github-username" className="font-mono-display text-xs text-muted-foreground mb-2 block">
                GITHUB USERNAME
              </label>
              <Input
                id="github-username"
                type="text"
                placeholder="username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                disabled={isGenerating}
                className="font-mono-display"
                onKeyDown={e => e.key === 'Enter' && handleGenerate()}
              />
            </div>

            <Button
              onClick={handleGenerate}
              disabled={isGenerating || !username.trim()}
              className="w-full bg-accent text-background hover:bg-accent/80 font-mono-display"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generate Personality
                </>
              )}
            </Button>

            <div className="font-mono-display text-xs text-muted-foreground space-y-2">
              <p>• Analyzes public commits, repos, and activity</p>
              <p>• Uses AI to extract personality patterns</p>
              <p>• No authentication required</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="archive-border-thick bg-card/50 p-6 aged-paper">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-background archive-border flex items-center justify-center flex-shrink-0">
                <Github className="w-6 h-6 text-accent" />
              </div>
              <div>
                <h3 className="font-display text-lg mb-1">Profile Generated</h3>
                <p className="font-mono-display text-xs text-muted-foreground">
                  Profile generated successfully
                </p>
              </div>
            </div>

            <Button
              variant="ghost"
              size="icon-sm"
              onClick={handleClear}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
