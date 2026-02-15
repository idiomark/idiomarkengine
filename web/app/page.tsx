'use client'

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { Github, Twitter, Code2, Sparkles, Download, Shield, Zap, Loader2, Scroll, FileText, Database, Lock, Cpu, Globe, ArrowRight, Check, Star } from "lucide-react"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"

export default function HomePage() {
  const router = useRouter()
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [filename, setFilename] = useState("personality.pcp")
  const [sampleSize, setSampleSize] = useState("1000")

  const togglePlatform = (platform: string) => {
    setSelectedPlatforms(prev =>
      prev.includes(platform)
        ? prev.filter(p => p !== platform)
        : [...prev, platform]
    )
  }

  const handleGenerate = async () => {
    if (selectedPlatforms.length === 0) {
      alert("Please select at least one platform")
      return
    }

    setIsGenerating(true)

    try {
      const response = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platforms: selectedPlatforms,
          sampleSize: parseInt(sampleSize),
          filename: filename || 'personality.pcp'
        })
      })

      const data = await response.json()

      if (data.jobId) {
        router.push(`/results/${data.jobId}`)
      } else {
        throw new Error(data.error || 'Failed to start extraction')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Failed to start extraction. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  const tryDemo = async () => {
    setIsGenerating(true)
    try {
      const response = await fetch('/api/demo', { method: 'POST' })
      const data = await response.json()
      router.push(`/results/${data.jobId}`)
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />

      {/* Hero Section */}
      <main className="flex-1 pt-28 md:pt-36">
        <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8">

          {/* Hero Header */}
          <div className="text-center mb-20 animate-entry">
            {/* Status Badge */}
            <div className="inline-flex items-center gap-3 px-4 py-2 mb-8 border border-primary/30 bg-primary/5">
              <div className="relative">
                <span className="w-2 h-2 bg-primary rounded-full block"></span>
                <span className="absolute inset-0 w-2 h-2 bg-primary rounded-full animate-ping opacity-50"></span>
              </div>
              <span className="text-xs font-mono text-primary uppercase tracking-[0.2em]">Protocol v1.0 Stable</span>
              <Badge variant="outline" className="border-primary/30 text-primary text-[10px]">MIT</Badge>
            </div>

            {/* Main Headline */}
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-display font-medium text-foreground mb-6 tracking-tight leading-[0.9]">
              Your Digital Soul,
              <br />
              <span className="gold-shimmer italic">Preserved Forever</span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-10 leading-relaxed">
              Extract your personality patterns from across the digital stratum.
              Generate a portable <span className="text-primary font-mono bg-primary/5 px-2 py-0.5">.pcp</span> artifact
              that immortalizes your voice for AI—forever.
            </p>

            {/* Trust Indicators */}
            <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-mono text-muted-foreground mb-10">
              {[
                { icon: Shield, label: "Private Access" },
                { icon: Lock, label: "Zero Retention" },
                { icon: FileText, label: "Open Standard" },
                { icon: Globe, label: "Portable Forever" },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2">
                  <item.icon className="w-3.5 h-3.5 text-primary" />
                  <span className="uppercase tracking-wider">{item.label}</span>
                </div>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                onClick={tryDemo}
                className="bg-primary hover:bg-primary/90 text-primary-foreground font-display text-lg px-8 h-14 archive-border-thick group"
              >
                <Sparkles className="w-5 h-5 mr-2" />
                Initialize Demo
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button
                variant="outline"
                className="border-primary text-primary hover:bg-primary/10 font-mono uppercase tracking-wider text-xs h-14 px-6"
                onClick={() => document.getElementById('extract')?.scrollIntoView({ behavior: 'smooth' })}
              >
                <Scroll className="w-4 h-4 mr-2" />
                Custom Extraction
              </Button>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-border mb-20">
            {[
              { value: "512+", label: "Platform Adapters", icon: Database },
              { value: "100%", label: "Data Sovereignty", icon: Lock },
              { value: "<1ms", label: "Processing Time", icon: Cpu },
              { value: "MIT", label: "Open License", icon: FileText },
            ].map((stat, i) => (
              <div key={i} className="bg-card p-6 text-center group hover:bg-primary/5 transition-colors">
                <stat.icon className="w-5 h-5 text-primary mx-auto mb-3 opacity-60 group-hover:opacity-100 transition-opacity" />
                <div className="font-display text-2xl md:text-3xl text-foreground mb-1">{stat.value}</div>
                <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-widest">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Extract Section */}
          <section id="extract" className="mb-20 scroll-mt-32">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-px bg-primary"></div>
              <span className="font-mono text-xs text-primary uppercase tracking-[0.2em]">Extract Your Pattern</span>
            </div>

            <div className="relative">
              {/* Decorative corners */}
              <div className="absolute -top-2 -left-2 w-6 h-6 border-t-2 border-l-2 border-primary/40"></div>
              <div className="absolute -top-2 -right-2 w-6 h-6 border-t-2 border-r-2 border-primary/40"></div>
              <div className="absolute -bottom-2 -left-2 w-6 h-6 border-b-2 border-l-2 border-primary/40"></div>
              <div className="absolute -bottom-2 -right-2 w-6 h-6 border-b-2 border-r-2 border-primary/40"></div>

              <Card className="bg-card/50 border-primary backdrop-blur-sm shadow-2xl">
                <CardHeader className="border-b border-border">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-2xl font-display text-foreground">Begin Extraction</CardTitle>
                      <CardDescription className="font-mono text-xs uppercase tracking-widest text-muted-foreground mt-1">
                        Select data sources for personality analysis
                      </CardDescription>
                    </div>
                    <Badge variant="outline" className="border-primary/30 text-primary">
                      <Star className="w-3 h-3 mr-1" />
                      Featured
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-8 pt-8">
                  {/* Platform Selection */}
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-6 h-px bg-primary"></div>
                      <span className="font-catalog text-xs text-primary tracking-[0.2em]">SOURCE MATRIX</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {[
                        { id: 'twitter', label: 'Twitter/X', icon: Twitter, desc: 'Micro-blogging patterns', status: 'Stable' },
                        { id: 'github', label: 'GitHub', icon: Github, desc: 'Code & contributions', status: 'Stable' },
                        { id: 'reddit', label: 'Reddit', icon: Code2, desc: 'Discussion synthesis', status: 'Beta' }
                      ].map((platform) => (
                        <label
                          key={platform.id}
                          className="relative cursor-pointer group"
                          onClick={() => togglePlatform(platform.id)}
                        >
                          <input type="checkbox" className="peer sr-only" checked={selectedPlatforms.includes(platform.id)} readOnly />
                          <div className={cn(
                            "p-6 h-full border transition-all duration-300 relative overflow-hidden",
                            selectedPlatforms.includes(platform.id)
                              ? 'border-primary bg-primary/10 shadow-[0_0_20px_rgba(201,168,108,0.1)]'
                              : 'border-border bg-secondary/30 hover:border-primary/50'
                          )}>
                            {/* Selection indicator */}
                            <div className={cn(
                              "absolute top-3 right-3 w-5 h-5 border transition-all",
                              selectedPlatforms.includes(platform.id)
                                ? 'border-primary bg-primary flex items-center justify-center'
                                : 'border-border'
                            )}>
                              {selectedPlatforms.includes(platform.id) && (
                                <Check className="w-3 h-3 text-background" />
                              )}
                            </div>

                            <platform.icon className={cn(
                              "w-6 h-6 mb-4 transition-colors",
                              selectedPlatforms.includes(platform.id) ? 'text-primary' : 'text-muted-foreground'
                            )} />

                            <div className={cn(
                              "font-display text-lg mb-1",
                              selectedPlatforms.includes(platform.id) ? 'text-primary' : 'text-foreground'
                            )}>
                              {platform.label}
                            </div>

                            <div className="text-xs font-mono text-muted-foreground uppercase tracking-wider opacity-70 mb-3">
                              {platform.desc}
                            </div>

                            <Badge
                              variant="outline"
                              className={cn(
                                "text-[10px]",
                                platform.status === 'Stable'
                                  ? 'border-primary/30 text-primary'
                                  : 'border-accent/30 text-accent'
                              )}
                            >
                              {platform.status}
                            </Badge>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Configuration Options */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 border border-border bg-background/50">
                    <div>
                      <label className="text-xs font-mono text-primary uppercase tracking-widest mb-3 block">
                        Sample Density
                      </label>
                      <select
                        value={sampleSize}
                        onChange={(e) => setSampleSize(e.target.value)}
                        className="w-full px-4 py-4 bg-background border border-border text-foreground focus:outline-none focus:border-primary font-mono text-sm"
                      >
                        <option value="100">100 Records (Preview)</option>
                        <option value="500">500 Records (Standard)</option>
                        <option value="1000">1000 Records (Deep)</option>
                        <option value="2500">2500 Records (Full Archive)</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-mono text-primary uppercase tracking-widest mb-3 block">
                        Artifact ID
                      </label>
                      <Input
                        value={filename}
                        onChange={(e) => setFilename(e.target.value)}
                        placeholder="personality.pcp"
                        className="bg-background border-border text-foreground placeholder:text-muted-foreground/50 font-mono text-sm h-[52px]"
                      />
                    </div>
                  </div>

                  {/* Progress indicator when generating */}
                  {isGenerating && (
                    <div className="space-y-3 p-4 border border-primary/30 bg-primary/5">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-primary uppercase tracking-wider">Processing Extraction...</span>
                        <span className="text-muted-foreground">Please wait</span>
                      </div>
                      <Progress value={66} className="h-1" />
                    </div>
                  )}

                  {/* Generate Button */}
                  <Button
                    onClick={handleGenerate}
                    disabled={isGenerating || selectedPlatforms.length === 0}
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-display text-xl py-8 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-500 group"
                  >
                    {isGenerating ? (
                      <div className="flex items-center gap-3">
                        <Loader2 className="w-6 h-6 animate-spin" />
                        <span className="tracking-widest uppercase text-sm font-mono">Processing Extraction...</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <Sparkles className="w-6 h-6" />
                        <span>Commence Extraction</span>
                        <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                      </div>
                    )}
                  </Button>

                  {selectedPlatforms.length === 0 && !isGenerating && (
                    <p className="text-xs font-mono text-center text-primary/70 uppercase tracking-widest animate-pulse">
                      ⚠ Select Source Matrix to Continue
                    </p>
                  )}
                </CardContent>

                <CardFooter className="border-t border-border py-4 px-6 bg-secondary/20">
                  <div className="flex items-center justify-between w-full text-xs font-mono text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Lock className="w-3 h-3" />
                      <span>All processing happens locally</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Shield className="w-3 h-3" />
                      <span>Zero data retention</span>
                    </div>
                  </div>
                </CardFooter>
              </Card>
            </div>
          </section>

          {/* Features Grid */}
          <section className="mb-20">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-px bg-primary"></div>
              <span className="font-mono text-xs text-primary uppercase tracking-[0.2em]">Capabilities</span>
            </div>

            <div className="grid md:grid-cols-3 gap-px bg-border">
              {[
                {
                  icon: Zap,
                  title: "Rapid Analysis",
                  desc: "High-velocity linguistic processing engine with sub-millisecond pattern recognition",
                  features: ["Real-time streaming", "Batch processing", "Incremental updates"]
                },
                {
                  icon: Shield,
                  title: "Sovereign Data",
                  desc: "Local-first architecture with zero retention and complete data ownership",
                  features: ["End-to-end encryption", "Zero-knowledge proofs", "Self-hosted option"]
                },
                {
                  icon: Download,
                  title: "Universal Format",
                  desc: "Open standard protocol for AI interoperability across all major platforms",
                  features: ["Version control", "Cross-platform sync", "Future-proof design"]
                }
              ].map((feature, i) => (
                <div key={i} className="group p-8 bg-card hover:bg-primary/5 transition-all duration-300 relative overflow-hidden">
                  {/* Hover effect */}
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                  <div className="relative">
                    <feature.icon className="w-8 h-8 text-primary mb-6 opacity-80 group-hover:opacity-100 transition-opacity" />
                    <h3 className="font-display text-xl text-foreground mb-3">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-6">{feature.desc}</p>

                    <ul className="space-y-2">
                      {feature.features.map((f, j) => (
                        <li key={j} className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
                          <Check className="w-3 h-3 text-primary" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Artifact Preview */}
          <section className="mb-20">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-px bg-primary"></div>
              <span className="font-mono text-xs text-primary uppercase tracking-[0.2em]">Artifact Preview</span>
            </div>

            <div className="border border-border bg-card shadow-2xl relative overflow-hidden">
              {/* Header bar */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-secondary/30">
                <div className="flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-destructive/60"></div>
                    <div className="w-3 h-3 rounded-full bg-primary/60"></div>
                    <div className="w-3 h-3 rounded-full bg-accent/60"></div>
                  </div>
                  <span className="font-mono text-xs text-muted-foreground">personality.pcp</span>
                </div>
                <div className="flex items-center gap-4 text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
                  <span>Archive Class: SOUL_PATTERN</span>
                  <span>•</span>
                  <span>v1.0.0</span>
                </div>
              </div>

              {/* Code preview */}
              <div className="p-6 bg-background/50">
                <pre className="font-mono text-sm text-muted-foreground overflow-x-auto leading-relaxed">
                  <code>{`{
  "pcp": "1.0.0",
  "id": "pcp_demo_example",
  "meta": {
    "generated": "2026-02-14",
    "version": "stable",
    "adapter_count": 3
  },
  "personality": {
    "voice": {
      "tone": { "primary": "analytical", "confidence": 0.92 },
      "formality": 0.85,
      "vocabulary_complexity": 0.76
    },
    "patterns": {
      "syntax": {
        "sentence_length": "variable",
        "structure": "compound-complex"
      },
      "topics": ["technology", "creativity", "philosophy"]
    },
    "values": {
      "primary": ["authenticity", "curiosity", "growth"],
      "confidence": 0.88
    }
  }
}`}</code>
                </pre>
              </div>
            </div>
          </section>

          {/* CTA Section */}
          <section className="mb-20 text-center py-16 border border-primary/20 bg-primary/5 relative overflow-hidden">
            {/* Background effect */}
            <div className="absolute inset-0 archive-grid" />

            <div className="relative">
              <h2 className="font-display text-3xl md:text-4xl text-foreground mb-4">
                Ready to Preserve Your Digital Soul?
              </h2>
              <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
                Join the growing community of digital archivists preserving their personality for the AI age.
              </p>
              <Button
                onClick={tryDemo}
                variant="outline"
                className="border-primary text-primary hover:bg-primary hover:text-primary-foreground font-display text-lg px-8 h-14 group"
              >
                Start Free Demo
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  )
}
