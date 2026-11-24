'use client'

import { useState, useEffect } from 'react'
import {
  Sparkles,
  MessageSquare,
  TrendingUp,
  Heart,
  Brain,
  FileText,
  ChevronDown,
  ChevronUp,
  Hash
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { getGuestSession, updateGuestSession } from '@/lib/guest-session'

export interface ResultsDisplayProps {
  idiomarkData?: any
  className?: string
}

type ResultSection = 'voice' | 'values' | 'patterns' | 'style'

export function ResultsDisplay({ idiomarkData, className }: ResultsDisplayProps) {
  const [expandedSections, setExpandedSections] = useState<Set<ResultSection>>(
    new Set(['voice'])
  )
  const [analysisResults, setAnalysisResults] = useState<any>(null)

  useEffect(() => {
    // Load results from guest session if idiomarkData is provided
    if (idiomarkData) {
      const session = getGuestSession()
      if (session?.results) {
        setAnalysisResults(session.results)
      } else {
        // If no cached results, extract them from the Idiomark data
        const results = extractResultsFromIdiomark(idiomarkData)
        setAnalysisResults(results)
        void updateGuestSession({ results })
      }
    }
  }, [idiomarkData])

  const toggleSection = (section: ResultSection) => {
    const newExpanded = new Set(expandedSections)
    if (newExpanded.has(section)) {
      newExpanded.delete(section)
    } else {
      newExpanded.add(section)
    }
    setExpandedSections(newExpanded)
  }

  // Helper function to extract results from Idiomark data
  const extractResultsFromIdiomark = (data: any) => {
    // Extract from personality section if available
    const personality = data?.personality || {}

    return {
      voice: personality.voice || {
        tone: { primary: 'neutral', secondary: [] },
        formality: 0.5,
        humor: 0.5,
        emojiUsage: 0.5
      },
      values: personality.values || [],
      patterns: personality.patterns || {
        communicationStyle: 'balanced',
        topics: [],
        sentiment: 'neutral'
      },
      style: personality.writingStyle || {
        sentenceLength: 'medium',
        vocabulary: 'moderate',
        punctuation: 'standard'
      }
    }
  }

  const getToneColor = (tone: string) => {
    const colors: Record<string, string> = {
      casual: 'text-green-500',
      formal: 'text-blue-500',
      humorous: 'text-yellow-500',
      professional: 'text-purple-500',
      friendly: 'text-pink-500',
      neutral: 'text-gray-500'
    }
    return colors[tone] || 'text-primary'
  }

  const getFormalityLabel = (level: number) => {
    if (level < 0.3) return 'Casual'
    if (level < 0.7) return 'Balanced'
    return 'Formal'
  }

  if (!idiomarkData) {
    return (
      <div className={cn('space-y-4', className)}>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <Brain className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-light">Personality Analysis</h2>
            <p className="font-mono-display text-xs text-muted-foreground">
              Upload a Idiomark file to view analysis
            </p>
          </div>
        </div>

        <div className="archive-border-thick bg-card/50 p-8 aged-paper text-center">
          <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="font-mono-display text-sm text-muted-foreground">
            No personality data loaded
          </p>
          <p className="font-mono-display text-xs text-muted-foreground mt-2">
            Upload your .idiomark file to see analysis results
          </p>
        </div>
      </div>
    )
  }

  const results = analysisResults || extractResultsFromIdiomark(idiomarkData)

  return (
    <div className={cn('space-y-4', className)}>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="font-display text-2xl font-light">Personality Analysis</h2>
          <p className="font-mono-display text-xs text-muted-foreground">
            AI-generated insights from your digital footprint
          </p>
        </div>
      </div>

      {/* Voice Profile */}
      <div className="archive-border-thick bg-card/50 aged-paper overflow-hidden">
        <button
          type="button"
          onClick={() => toggleSection('voice')}
          className="w-full flex items-center justify-between p-6 hover:bg-card/30 transition-colors"
        >
          <div className="flex items-center gap-3">
            <MessageSquare className="w-5 h-5 text-primary" />
            <h3 className="font-display text-lg font-light">Voice Profile</h3>
          </div>
          {expandedSections.has('voice') ? (
            <ChevronUp className="w-5 h-5 text-muted-foreground" />
          ) : (
            <ChevronDown className="w-5 h-5 text-muted-foreground" />
          )}
        </button>

        {expandedSections.has('voice') && (
          <div className="px-6 pb-6 space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-background p-4 archive-border">
                <p className="font-mono-display text-xs text-muted-foreground mb-2">
                  PRIMARY TONE
                </p>
                <p className={cn(
                  'font-display text-lg capitalize',
                  getToneColor(results.voice?.tone?.primary || 'neutral')
                )}>
                  {results.voice?.tone?.primary || 'neutral'}
                </p>
              </div>

              <div className="bg-background p-4 archive-border">
                <p className="font-mono-display text-xs text-muted-foreground mb-2">
                  FORMALITY
                </p>
                <div className="flex items-center gap-2">
                  <p className="font-display text-lg">
                    {getFormalityLabel(results.voice?.formality || 0.5)}
                  </p>
                  <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary"
                      style={{ width: `${(results.voice?.formality || 0.5) * 100}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="bg-background p-4 archive-border">
                <p className="font-mono-display text-xs text-muted-foreground mb-2">
                  HUMOR
                </p>
                <div className="flex items-center gap-2">
                  <p className="font-display text-lg">
                    {Math.round((results.voice?.humor || 0.5) * 100)}%
                  </p>
                  <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-accent"
                      style={{ width: `${(results.voice?.humor || 0.5) * 100}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="bg-background p-4 archive-border">
                <p className="font-mono-display text-xs text-muted-foreground mb-2">
                  EMOJI USAGE
                </p>
                <div className="flex items-center gap-2">
                  <p className="font-display text-lg">
                    {Math.round((results.voice?.emojiUsage || 0.5) * 100)}%
                  </p>
                  <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-yellow-500"
                      style={{ width: `${(results.voice?.emojiUsage || 0.5) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {results.voice?.tone?.secondary && results.voice.tone.secondary.length > 0 && (
              <div className="bg-background p-4 archive-border">
                <p className="font-mono-display text-xs text-muted-foreground mb-2">
                  SECONDARY TONES
                </p>
                <div className="flex flex-wrap gap-2">
                  {results.voice.tone.secondary.map((tone: string, i: number) => (
                    <span
                      key={i}
                      className={cn(
                        'px-3 py-1 bg-primary/10 rounded-full font-mono-display text-xs capitalize',
                        getToneColor(tone)
                      )}
                    >
                      {tone}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Core Values */}
      <div className="archive-border-thick bg-card/50 aged-paper overflow-hidden">
        <button
          type="button"
          onClick={() => toggleSection('values')}
          className="w-full flex items-center justify-between p-6 hover:bg-card/30 transition-colors"
        >
          <div className="flex items-center gap-3">
            <Heart className="w-5 h-5 text-primary" />
            <h3 className="font-display text-lg font-light">Core Values</h3>
          </div>
          {expandedSections.has('values') ? (
            <ChevronUp className="w-5 h-5 text-muted-foreground" />
          ) : (
            <ChevronDown className="w-5 h-5 text-muted-foreground" />
          )}
        </button>

        {expandedSections.has('values') && (
          <div className="px-6 pb-6">
            {results.values && results.values.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-3">
                {results.values.map((value: any, i: number) => (
                  <div
                    key={i}
                    className={cn(
                      'bg-background p-4 archive-border',
                      value.sentiment === 'positive' && 'border-l-4 border-l-green-500',
                      value.sentiment === 'negative' && 'border-l-4 border-l-red-500',
                      value.sentiment === 'neutral' && 'border-l-4 border-l-gray-500'
                    )}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-display capitalize mb-1">
                          {value.name || value.topic || 'Value'}
                        </p>
                        <p className="font-mono-display text-xs text-muted-foreground">
                          {value.frequency ? `Frequency: ${value.frequency}` : ''}
                        </p>
                      </div>
                      {value.sentiment && (
                        <span className={cn(
                          'text-xs px-2 py-1 rounded',
                          value.sentiment === 'positive' && 'bg-green-500/10 text-green-500',
                          value.sentiment === 'negative' && 'bg-red-500/10 text-red-500',
                          value.sentiment === 'neutral' && 'bg-gray-500/10 text-gray-500'
                        )}>
                          {value.sentiment}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-background p-6 text-center">
                <p className="font-mono-display text-sm text-muted-foreground">
                  No values data available
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Communication Patterns */}
      <div className="archive-border-thick bg-card/50 aged-paper overflow-hidden">
        <button
          type="button"
          onClick={() => toggleSection('patterns')}
          className="w-full flex items-center justify-between p-6 hover:bg-card/30 transition-colors"
        >
          <div className="flex items-center gap-3">
            <TrendingUp className="w-5 h-5 text-primary" />
            <h3 className="font-display text-lg font-light">Communication Patterns</h3>
          </div>
          {expandedSections.has('patterns') ? (
            <ChevronUp className="w-5 h-5 text-muted-foreground" />
          ) : (
            <ChevronDown className="w-5 h-5 text-muted-foreground" />
          )}
        </button>

        {expandedSections.has('patterns') && (
          <div className="px-6 pb-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-background p-4 archive-border">
                <p className="font-mono-display text-xs text-muted-foreground mb-2">
                  COMMUNICATION STYLE
                </p>
                <p className="font-display text-lg capitalize">
                  {results.patterns?.communicationStyle || 'Balanced'}
                </p>
              </div>

              <div className="bg-background p-4 archive-border">
                <p className="font-mono-display text-xs text-muted-foreground mb-2">
                  OVERALL SENTIMENT
                </p>
                <p className="font-display text-lg capitalize">
                  {results.patterns?.sentiment || 'Neutral'}
                </p>
              </div>
            </div>

            {results.patterns?.topics && results.patterns.topics.length > 0 && (
              <div className="bg-background p-4 archive-border">
                <p className="font-mono-display text-xs text-muted-foreground mb-3">
                  FREQUENT TOPICS
                </p>
                <div className="flex flex-wrap gap-2">
                  {results.patterns.topics.slice(0, 10).map((topic: any, i: number) => (
                    <span
                      key={i}
                      className="px-3 py-1.5 bg-primary/10 rounded-full font-mono-display text-xs flex items-center gap-1"
                    >
                      <Hash className="w-3 h-3" />
                      {typeof topic === 'string' ? topic : topic.name || topic.topic || `Topic ${i + 1}`}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Metadata Info */}
      <div className="archive-border-thick bg-card/50 p-6 aged-paper">
        <p className="font-mono-display text-xs text-muted-foreground mb-4">
          [ METADATA ]
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 font-mono-display text-sm">
          <div>
            <p className="text-muted-foreground mb-1">Idiomark Version</p>
            <p className="text-primary">{idiomarkData?.idiomark || 'N/A'}</p>
          </div>
          <div>
            <p className="text-muted-foreground mb-1">ID</p>
            <p className="text-primary">{idiomarkData?.id?.substring(0, 8)}...</p>
          </div>
          <div>
            <p className="text-muted-foreground mb-1">Sources</p>
            <p className="text-primary">
              {idiomarkData?.metadata?.sources?.length || 0} platform{idiomarkData?.metadata?.sources?.length !== 1 ? 's' : ''}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground mb-1">Extracted</p>
            <p className="text-primary">
              {idiomarkData?.metadata?.extraction?.extractedAt
                ? new Date(idiomarkData.metadata.extraction.extractedAt).toLocaleDateString()
                : 'N/A'}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
