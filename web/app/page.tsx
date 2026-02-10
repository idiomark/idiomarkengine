'use client'

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Github, Twitter, Code2, Sparkles, Download, Shield, Zap, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"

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
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">P</span>
            </div>
            <span className="font-semibold text-white">PCP</span>
            <Badge variant="outline" className="ml-2 text-xs">v1.0</Badge>
          </div>
          <nav className="flex items-center gap-6">
            <a href="https://github.com/pcp-protocol/pcp-protocol/blob/main/docs/QUICKSTART.md" target="_blank" rel="noopener noreferrer" className="text-sm text-slate-400 hover:text-white transition-colors">Docs</a>
            <a href="https://github.com/pcp-protocol/pcp-protocol/blob/main/web/API.md" target="_blank" rel="noopener noreferrer" className="text-sm text-slate-400 hover:text-white transition-colors">API</a>
            <a href="https://github.com/pcp-protocol/pcp-protocol" target="_blank" rel="noopener noreferrer" className="text-sm text-slate-400 hover:text-white transition-colors">GitHub</a>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <main className="max-w-4xl mx-auto px-6 pt-20 pb-16">
        <div className="text-center mb-12">
          <Badge className="mb-4 bg-cyan-500/10 text-cyan-400 border-cyan-500/20">
            <Sparkles className="w-3 h-3 mr-1" />
            The missing standard for AI personality
          </Badge>
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 tracking-tight">
            Your Digital Voice,<br />
            <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">
              Captured in Code
            </span>
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-8">
            Extract your personality from Twitter, GitHub, and Reddit.
            Generate a portable .pcp file that any AI can use to sound exactly like you.
          </p>
          <div className="flex items-center justify-center gap-3 text-sm text-slate-500 mb-6">
            <Shield className="w-4 h-4" />
            <span>OAuth • Private • No data stored</span>
          </div>

          {/* Demo Button */}
          <Button
            onClick={tryDemo}
            variant="outline"
            className="border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            Try Demo Profile
          </Button>
        </div>

        {/* Generator Card */}
        <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-sm mb-8">
          <CardHeader>
            <CardTitle className="text-white">Generate Your PCP Profile</CardTitle>
            <CardDescription>Connect your accounts to extract your personality blueprint</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Platform Selection */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label
                className={`relative cursor-pointer group`}
                onClick={() => togglePlatform('twitter')}
              >
                <input type="checkbox" className="peer sr-only" checked={selectedPlatforms.includes('twitter')} readOnly />
                <div className={`p-4 rounded-lg border-2 transition-all ${
                  selectedPlatforms.includes('twitter')
                    ? 'border-cyan-500 bg-cyan-500/10'
                    : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
                }`}>
                  <Twitter className={`w-6 h-6 mb-2 ${selectedPlatforms.includes('twitter') ? 'text-cyan-400' : 'text-slate-400'}`} />
                  <div className="text-white font-medium">Twitter/X</div>
                  <div className="text-xs text-slate-500 mt-1">Tweets, replies</div>
                </div>
              </label>

              <label
                className="relative cursor-pointer group"
                onClick={() => togglePlatform('github')}
              >
                <input type="checkbox" className="peer sr-only" checked={selectedPlatforms.includes('github')} readOnly />
                <div className={`p-4 rounded-lg border-2 transition-all ${
                  selectedPlatforms.includes('github')
                    ? 'border-cyan-500 bg-cyan-500/10'
                    : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
                }`}>
                  <Github className={`w-6 h-6 mb-2 ${selectedPlatforms.includes('github') ? 'text-cyan-400' : 'text-slate-400'}`} />
                  <div className="text-white font-medium">GitHub</div>
                  <div className="text-xs text-slate-500 mt-1">Issues, PRs, comments</div>
                </div>
              </label>

              <label
                className="relative cursor-pointer group"
                onClick={() => togglePlatform('reddit')}
              >
                <input type="checkbox" className="peer sr-only" checked={selectedPlatforms.includes('reddit')} readOnly />
                <div className={`p-4 rounded-lg border-2 transition-all ${
                  selectedPlatforms.includes('reddit')
                    ? 'border-cyan-500 bg-cyan-500/10'
                    : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
                }`}>
                  <Code2 className={`w-6 h-6 mb-2 ${selectedPlatforms.includes('reddit') ? 'text-cyan-400' : 'text-slate-400'}`} />
                  <div className="text-white font-medium">Reddit</div>
                  <div className="text-xs text-slate-500 mt-1">Posts, comments</div>
                </div>
              </label>
            </div>

            {/* Options */}
            <div className="space-y-4">
              <div>
                <label className="text-sm text-slate-400 mb-2 block">Sample Size</label>
                <select
                  value={sampleSize}
                  onChange={(e) => setSampleSize(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                >
                  <option value="100">100 posts (quick preview)</option>
                  <option value="500">500 posts (balanced)</option>
                  <option value="1000">1000 posts (recommended)</option>
                  <option value="2500">2500 posts (most accurate)</option>
                </select>
              </div>

              <div>
                <label className="text-sm text-slate-400 mb-2 block">Filename</label>
                <Input
                  value={filename}
                  onChange={(e) => setFilename(e.target.value)}
                  placeholder="personality.pcp"
                  className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                />
              </div>
            </div>

            {/* Generate Button */}
            <Button
              onClick={handleGenerate}
              disabled={isGenerating || selectedPlatforms.length === 0}
              className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-medium py-6 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  Generate My PCP Profile
                </>
              )}
            </Button>

            {selectedPlatforms.length === 0 && (
              <p className="text-xs text-center text-amber-500">
                ⚠️ Please select at least one platform above
              </p>
            )}

            {selectedPlatforms.length > 0 && (
              <p className="text-xs text-center text-slate-500">
                By clicking generate, you'll authorize PCP to access your public posts. We don't store your data.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          <Card className="bg-slate-900/30 border-slate-800">
            <CardContent className="pt-6">
              <Zap className="w-8 h-8 text-cyan-400 mb-3" />
              <h3 className="text-white font-semibold mb-2">Fast Extraction</h3>
              <p className="text-sm text-slate-400">Analyze thousands of posts in seconds with our optimized engine</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/30 border-slate-800">
            <CardContent className="pt-6">
              <Shield className="w-8 h-8 text-cyan-400 mb-3" />
              <h3 className="text-white font-semibold mb-2">Privacy First</h3>
              <p className="text-sm text-slate-400">Your data never leaves your browser unless you choose to host it</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/30 border-slate-800">
            <CardContent className="pt-6">
              <Download className="w-8 h-8 text-cyan-400 mb-3" />
              <h3 className="text-white font-semibold mb-2">Open Standard</h3>
              <p className="text-sm text-slate-400">Your .pcp file works with any AI model, forever</p>
            </CardContent>
          </Card>
        </div>

        {/* Example Output Preview */}
        <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-white">What You'll Get</CardTitle>
            <CardDescription>A sample PCP personality profile</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-slate-950 rounded-lg p-4 font-mono text-sm overflow-x-auto">
              <pre className="text-slate-300">{`{
  "pcp": "1.0.0",
  "id": "pcp_demo_example",
  "personality": {
    "voice": {
      "tone": { "primary": "casual", "confidence": 0.87 },
      "formality": 0.25,
      "humor": 0.75,
      "enthusiasm": 0.82
    },
    "patterns": {
      "emoji_usage": {
        "frequency": "high",
        "top_emojis": ["🚀", "💻", "🔥"]
      }
    },
    "domains": [
      { "name": "javascript", "confidence": 0.95 },
      { "name": "ai", "confidence": 0.71 }
    ]
  }
}`}</pre>
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8">
        <div className="max-w-6xl mx-auto px-6 text-center text-sm text-slate-500">
          <p>PCP Protocol • Open standard for AI personality</p>
          <p className="mt-2">No, not that one. 🎭</p>
        </div>
      </footer>
    </div>
  )
}
