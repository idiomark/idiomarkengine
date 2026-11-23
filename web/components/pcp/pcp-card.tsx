'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress as PCPProgress } from '@/components/ui/progress'
import { IdiomarkFile, getConfidenceLevel, getConfidenceColorClass, getSentimentColorClass } from '@/lib/pcp'
import { MessageCircle, Sparkles, BarChart3, Brain, TrendingUp } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PCPCardProps {
  pcp: IdiomarkFile
  compact?: boolean
  className?: string
}

export function PCPCard({ pcp, compact = false, className }: PCPCardProps) {
  return (
    <Card className={cn('bg-slate-900/50 border-slate-800 backdrop-blur-sm', className)}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-white flex items-center gap-2">
              {pcp.metadata.entity.name || 'Personality Profile'}
            </CardTitle>
            <CardDescription className="mt-1">
              {pcp.metadata.extraction.sample_size.toLocaleString()} posts from{' '}
              {pcp.metadata.entity.sources.map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(', ')}
            </CardDescription>
          </div>
          <Badge className="bg-cyan-500/20 text-cyan-400 border-cyan-500/30">
            v{pcp.idiomark}
          </Badge>
        </div>
      </CardHeader>

      {!compact && (
        <CardContent className="space-y-6">
          {/* Voice */}
          <div>
            <h4 className="text-sm font-medium text-slate-300 flex items-center gap-2 mb-3">
              <MessageCircle className="w-4 h-4 text-cyan-400" />
              Voice Profile
            </h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-slate-800/50 rounded-lg">
                <div>
                  <p className="text-xs text-slate-500">Primary Tone</p>
                  <p className="text-lg font-semibold text-white capitalize">
                    {pcp.personality.voice.tone.primary}
                  </p>
                </div>
                <Badge className={getConfidenceColorClass(pcp.personality.voice.tone.confidence)}>
                  {getConfidenceLevel(pcp.personality.voice.tone.confidence)}
                </Badge>
              </div>

              <div className="space-y-2">
                {[
                  { label: 'Formality', value: pcp.personality.voice.formality },
                  { label: 'Humor', value: pcp.personality.voice.humor },
                  { label: 'Enthusiasm', value: pcp.personality.voice.enthusiasm }
                ].map((metric) => (
                  <div key={metric.label}>
                    <div className="flex justify-between mb-1">
                      <span className="text-xs text-slate-400">{metric.label}</span>
                      <span className="text-xs text-cyan-400">{Math.round(metric.value * 100)}%</span>
                    </div>
                    <PCPProgress value={metric.value * 100} className="h-1.5" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Emoji Usage */}
          <div>
            <h4 className="text-sm font-medium text-slate-300 flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              Emoji Patterns
            </h4>
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="border-slate-700 text-slate-300">
                {pcp.personality.patterns.emoji_usage.frequency} frequency
              </Badge>
              <div className="flex gap-1">
                {pcp.personality.patterns.emoji_usage.top_emojis.slice(0, 5).map((emoji, i) => (
                  <span key={i} className="text-xl hover:scale-125 transition-transform cursor-default">
                    {emoji}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Top Domains */}
          <div>
            <h4 className="text-sm font-medium text-slate-300 flex items-center gap-2 mb-3">
              <BarChart3 className="w-4 h-4 text-cyan-400" />
              Top Expertise
            </h4>
            <div className="flex flex-wrap gap-2">
              {pcp.personality.domains.slice(0, 4).map((domain) => (
                <Badge key={domain.name} variant="outline" className="border-slate-700">
                  <span className="capitalize text-slate-300">{domain.name}</span>
                  <span className={cn('ml-1.5', getConfidenceColorClass(domain.confidence))}>
                    {Math.round(domain.confidence * 100)}%
                  </span>
                </Badge>
              ))}
            </div>
          </div>

          {/* Values */}
          <div>
            <h4 className="text-sm font-medium text-slate-300 flex items-center gap-2 mb-3">
              <Brain className="w-4 h-4 text-cyan-400" />
              Values & Beliefs
            </h4>
            <div className="flex flex-wrap gap-2">
              {pcp.personality.values.slice(0, 4).map((value) => (
                <Badge key={value.name} className={getSentimentColorClass(value.sentiment)}>
                  <span className="capitalize">{value.name}</span>
                </Badge>
              ))}
            </div>
          </div>

          {/* Writing Patterns */}
          <div>
            <h4 className="text-sm font-medium text-slate-300 flex items-center gap-2 mb-3">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              Writing Patterns
            </h4>
            <div className="grid grid-cols-3 gap-2">
              <div className="p-2 bg-slate-800/30 rounded text-center">
                <p className="text-xs text-slate-500">Avg Sentence</p>
                <p className="text-sm font-semibold text-white">
                  {pcp.personality.patterns.sentence_length.mean.toFixed(1)}w
                </p>
              </div>
              <div className="p-2 bg-slate-800/30 rounded text-center">
                <p className="text-xs text-slate-500">Exclamations</p>
                <p className="text-sm font-semibold text-white">
                  {Math.round(pcp.personality.patterns.punctuation.exclamation_frequency * 100)}%
                </p>
              </div>
              <div className="p-2 bg-slate-800/30 rounded text-center">
                <p className="text-xs text-slate-500">Ellipsis</p>
                <p className="text-sm font-semibold text-white capitalize">
                  {pcp.personality.patterns.punctuation.ellipsis_usage}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  )
}
