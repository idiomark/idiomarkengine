'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import Link from 'next/link'
import { FunNavigation } from '@/components/fun/fun-navigation'
import { FunLogoSVG } from '@/components/fun/fun-logo'
import { cn } from '@/lib/utils'
import {
  Sparkles, Download, Check, Share2, Terminal, MessageSquare, Target, Lightbulb,
  Zap, Users, Code2, FileText, ArrowRight, Copy, ExternalLink, Star,
  Trophy, Eye, MousePointer, Heart, GitBranch, Cloud
} from 'lucide-react'

// Alias for clarity
const CloudIcon = Cloud

// Chattering Teeth SVG Component - playful, chaotic visual
function ChatteringTeeth({ color = '#FF00FF' }: { color?: string }) {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Top jaw */}
      <path
        d="M5 12 Q5 8 10 8 L30 8 Q35 8 35 12 L35 18 Q35 20 33 20 L7 20 Q5 20 5 18 Z"
        fill={color}
        opacity="0.8"
      />
      {/* Top teeth */}
      <rect x="8" y="14" width="4" height="6" fill="white" rx="1" />
      <rect x="14" y="14" width="4" height="6" fill="white" rx="1" />
      <rect x="20" y="14" width="4" height="6" fill="white" rx="1" />
      <rect x="26" y="14" width="4" height="6" fill="white" rx="1" />
      {/* Bottom jaw */}
      <path
        d="M5 28 Q5 32 10 32 L30 32 Q35 32 35 28 L35 22 Q35 20 33 20 L7 20 Q5 20 5 22 Z"
        fill={color}
        opacity="0.8"
      />
      {/* Bottom teeth */}
      <rect x="8" y="20" width="4" height="6" fill="white" rx="1" />
      <rect x="14" y="20" width="4" height="6" fill="white" rx="1" />
      <rect x="20" y="20" width="4" height="6" fill="white" rx="1" />
      <rect x="26" y="20" width="4" height="6" fill="white" rx="1" />
      {/* Eyes */}
      <circle cx="12" cy="4" r="2" fill={color} />
      <circle cx="28" cy="4" r="2" fill={color} />
    </svg>
  )
}

import './fun-theme.css'

type Platform = 'github' | 'twitter' | 'character'
type ExportFormat = 'tavern' | 'pcp' | 'prompt' | 'markdown'

interface Personality {
  voice: { tone: { primary: string; secondary: string }; patterns: string[]; quirks: string[] }
  expertise: string[]
  communication: { style: string; frequency: string; topics: string[] }
}

interface FunResult {
  username: string
  platform: Platform
  personality: Personality
  fun: { spiciness: number; roast: string; facts: string[] }
  generated_at: string
}

// Public domain characters for extraction - Enhanced with personality
// Organized by category to help users discover
const characterCategories = [
  {
    id: 'icons',
    name: 'Historical Icons',
    description: 'Scientists, thinkers, revolutionaries',
    characters: [
      {
        id: 'einstein',
        name: 'Albert Einstein',
        shortName: 'Einstein',
        era: '1879-1955',
        title: 'The Physicist',
        style: 'Thoughtful. Playful. Revolutionary.',
        color: '#00FFFF',
        whyTry: 'Discover how genius thinks',
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Albert_Einstein_1947.jpg/200px-Albert_Einstein_1947.jpg'
      },
      {
        id: 'tesla',
        name: 'Nikola Tesla',
        shortName: 'Tesla',
        era: '1856-1943',
        title: 'The Futurist',
        style: 'Visionary. Intense. Misunderstood.',
        color: '#00FF88',
        whyTry: 'See into the future, 100 years ago',
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/79/Tesla_circa_1890.jpeg/200px-Tesla_circa_1890.jpeg'
      },
      {
        id: 'curie',
        name: 'Marie Curie',
        shortName: 'Curie',
        era: '1867-1934',
        title: 'The Pioneer',
        style: 'Determined. Brilliant. Fearless.',
        color: '#00FF88',
        whyTry: 'What does relentless curiosity look like?',
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Marie_Curie_c._1920s.jpg/200px-Marie_Curie_c._1920s.jpg'
      },
      {
        id: 'darwin',
        name: 'Charles Darwin',
        shortName: 'Darwin',
        era: '1809-1882',
        title: 'The Naturalist',
        style: 'Methodical. Patient. World-changing.',
        color: '#00FFFF',
        whyTry: 'Observe like a scientist',
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Charles_Darwin_seated_crop.jpg/200px-Charles_Darwin_seated_crop.jpg'
      },
    ]
  },
  {
    id: 'artists',
    name: 'Artists & Writers',
    description: 'Creators who shaped culture',
    characters: [
      {
        id: 'shakespeare',
        name: 'William Shakespeare',
        shortName: 'Shakespeare',
        era: '1564-1616',
        title: 'The Playwright',
        style: 'Witty. Passionate. Timeless.',
        color: '#FF00FF',
        whyTry: 'Write like the bard',
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Shakespeare.jpg/200px-Shakespeare.jpg'
      },
      {
        id: 'davinci',
        name: 'Leonardo da Vinci',
        shortName: 'Da Vinci',
        era: '1452-1519',
        title: 'The Polymath',
        style: 'Curious. Inventive. Boundless.',
        color: '#FFD700',
        whyTry: 'Think across every domain',
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/Leonardo_self.jpg/200px-Leonardo_self.jpg'
      },
      {
        id: 'austen',
        name: 'Jane Austen',
        shortName: 'Austen',
        era: '1775-1817',
        title: 'The Novelist',
        style: 'Sharp. Wry. Perceptive.',
        color: '#FF6B00',
        whyTry: 'Master of social observation',
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/Jane_Austen_painting_by_her_sister_Cassandra.jpg/200px-Jane_Austen_painting_by_her_sister_Cassandra.jpg'
      },
      {
        id: 'twain',
        name: 'Mark Twain',
        shortName: 'Twain',
        era: '1835-1910',
        title: 'The Satirist',
        style: 'Irreverent. Wise. American.',
        color: '#FF0080',
        whyTry: 'Roast with 19th century style',
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/aa/Mark_Twain_by_Abdullah_Fr%C3%A8res%2C_1867.jpg/200px-Mark_Twain_by_Abdullah_Fr%C3%A8res%2C_1867.jpg'
      },
    ]
  },
  {
    id: 'musicians',
    name: 'Composers',
    description: 'Musical geniuses whose work is free to use',
    characters: [
      {
        id: 'mozart',
        name: 'Wolfgang Amadeus Mozart',
        shortName: 'Mozart',
        era: '1756-1791',
        title: 'The Prodigy',
        style: 'Brilliant. Playful. prolific.',
        color: '#FFD700',
        whyTry: 'Compose thoughts like a symphony',
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Wolfgang-amadeus-mozart_1.jpg/200px-Wolfgang-amadeus-mozart_1.jpg'
      },
      {
        id: 'beethoven',
        name: 'Ludwig van Beethoven',
        shortName: 'Beethoven',
        era: '1770-1827',
        title: 'The Titan',
        style: 'Passionate. Defiant. transcendent.',
        color: '#FF00FF',
        whyTry: 'Create despite all obstacles',
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Beethoven.jpg/200px-Beethoven.jpg'
      },
      {
        id: 'bach',
        name: 'Johann Sebastian Bach',
        shortName: 'Bach',
        era: '1685-1750',
        title: 'The Architect',
        style: 'Precise. Mathematical. Divine.',
        color: '#00FFFF',
        whyTry: 'Structure your thoughts perfectly',
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/Johann_Sebastian_Bach.jpg/200px-Johann_Sebastian_Bach.jpg'
      },
      {
        id: 'chopin',
        name: 'Frédéric Chopin',
        shortName: 'Chopin',
        era: '1810-1849',
        title: 'The Poet',
        style: 'Romantic. Emotional. Refined.',
        color: '#FF6B00',
        whyTry: 'Express deep feeling elegantly',
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Frederic_Chopin_photo.jpeg/200px-Frederic_Chopin_photo.jpeg'
      },
    ]
  },
  {
    id: 'toons',
    name: 'Classic Toons',
    description: 'Early animation icons (public domain 1928+)',
    characters: [
      {
        id: 'mickey28',
        name: 'Steamboat Willie',
        shortName: 'Steamboat Mickey',
        era: '1928',
        title: 'The Original',
        style: 'Cheeky. Resourceful. Mischievous.',
        color: '#FF0000',
        whyTry: 'The mouse before the empire',
        image: 'https://upload.wikimedia.org/wikipedia/en/thumb/1/1a/Steamboat_willie.jpg/200px-Steamboat_willie.jpg'
      },
      {
        id: 'felix',
        name: 'Felix the Cat',
        shortName: 'Felix',
        era: '1919-1930s',
        title: 'The Silent Star',
        style: 'Lucky. Clever. Expressive.',
        color: '#333333',
        whyTry: 'Think without words',
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Felix_the_cat.svg/200px-Felix_the_cat.svg.png'
      },
      {
        id: 'popeye',
        name: 'Popeye the Sailor',
        shortName: 'Popeye',
        era: '1929',
        title: 'The Sailor Man',
        style: 'Gruff. Stubborn. Strong.',
        color: '#00FF88',
        whyTry: 'I yam what I yam',
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Popeye_the_Sailor.PNG/200px-Popeye_the_Sailor.PNG'
      },
      {
        id: 'betty',
        name: 'Betty Boop',
        shortName: 'Betty Boop',
        era: '1930',
        title: 'The Flapper',
        style: 'Sassy. Charming. Ahead of her time.',
        color: '#FF00FF',
        whyTry: '1930s attitude, today',
        image: 'https://upload.wikimedia.org/wikipedia/en/thumb/1/17/Betty_Boop_poster.jpg/200px-Betty_Boop_poster.jpg'
      },
    ]
  },
]

// Flatten for backwards compatibility
const publicDomainCharacters = characterCategories.flatMap(cat => cat.characters)

const extractionPhases = [
  { text: 'Scanning public patterns...', emoji: '📡', trait: 'Patterns detected' },
  { text: 'Analyzing communication style...', emoji: '🔬', trait: 'Voice mapped' },
  { text: 'Extracting personality traits...', emoji: '🧬', trait: 'DNA sequenced' },
  { text: 'Calculating spiciness index...', emoji: '🌶️', trait: 'Heat level set' },
  { text: 'Generating insights...', emoji: '✨', trait: 'Insights ready' },
  { text: 'Manifesting profile...', emoji: '🔮', trait: 'Profile complete' },
]

const useCases = [
  {
    icon: MessageSquare,
    title: 'AI Roleplay',
    desc: 'Import to SillyTavern. Your AI twin knows how you think.',
    color: 'var(--neon-magenta)',
    code: `{
  "spec": "chara_card_v2",
  "data": {
    "name": "YourName",
    "personality": "Direct, technical, witty",
    "extensions": { "pcp": {...} }
  }
}`,
  },
  {
    icon: Code2,
    title: 'Cursor Assistant',
    desc: 'Drop the system prompt. Your IDE talks like you.',
    color: 'var(--neon-cyan)',
    code: `You are assisting a developer whose
communication style is direct and technical.
They prefer functional patterns and avoid
classes. Match their naming conventions.`,
  },
  {
    icon: Users,
    title: 'Team Dynamics',
    desc: 'Understand how teammates communicate.',
    color: 'var(--neon-lime)',
    code: `Team Analysis:
• Alice: Async-focused, detail-oriented
• Bob: Big picture, verbal processor
→ Pair on specs. Avoid standups together.`,
  },
  {
    icon: FileText,
    title: 'Content Writing',
    desc: 'AI writing assistant that matches your voice.',
    color: 'var(--gold)',
    code: `Writing Style Detected:
• Tone: Conversational but technical
• Structure: Lists over paragraphs
• Quirks: Uses em-dashes excessively

→ Generate blog posts in your voice`,
  },
]

const recentMints = [
  { username: 'torvalds', platform: 'github', spice: 89 },
  { username: 'gaearon', platform: 'github', spice: 67 },
  { username: 'sophiebits', platform: 'github', spice: 45 },
]

// Confetti particle component
function ConfettiPiece({ delay, color }: { delay: number; color: string }) {
  const style = {
    left: `${Math.random() * 100}%`,
    animationDelay: `${delay}ms`,
    backgroundColor: color,
    transform: `rotate(${Math.random() * 360}deg)`,
  }
  return (
    <div
      className="absolute w-2 h-2 rounded-sm animate-confetti pointer-events-none"
      style={style}
    />
  )
}

// Floating orb background element
function FloatingOrb({ color, size, x, y, delay }: { color: string; size: number; x: number; y: number; delay: number }) {
  return (
    <div
      className="absolute rounded-full blur-3xl animate-float-orb pointer-events-none"
      style={{
        width: size,
        height: size,
        left: `${x}%`,
        top: `${y}%`,
        backgroundColor: color,
        animationDelay: `${delay}s`,
        opacity: 0.15,
      }}
    />
  )
}

export default function PCPFunPage() {
  const [phase, setPhase] = useState<'input' | 'extracting' | 'result'>('input')
  const [activeTab, setActiveTab] = useState<'profile' | 'export'>('profile')
  const [platform, setPlatform] = useState<Platform>('github')
  const [username, setUsername] = useState('')
  const [result, setResult] = useState<FunResult | null>(null)
  const [extractionIndex, setExtractionIndex] = useState(0)
  const [copied, setCopied] = useState<ExportFormat | null>(null)
  const [discoveredTraits, setDiscoveredTraits] = useState<string[]>([])
  const [mounted, setMounted] = useState(false)
  const [showUseCases, setShowUseCases] = useState(false)
  const [expandedUseCase, setExpandedUseCase] = useState<number | null>(null)
  const [showConfetti, setShowConfetti] = useState(false)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [selectedCharacter, setSelectedCharacter] = useState<string | null>(null)
  const [showCloudModal, setShowCloudModal] = useState(false)
  const [showShareCard, setShowShareCard] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  // Track mouse for glow effect
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY })
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(timer)
  }, [])

  useEffect(() => {
    if (phase === 'extracting') {
      setDiscoveredTraits([])
      const interval = setInterval(() => {
        setExtractionIndex(prev => {
          if (prev >= extractionPhases.length - 1) return prev
          const newIndex = prev + 1
          setDiscoveredTraits(traits => [...traits, extractionPhases[newIndex].trait])
          return newIndex
        })
      }, 800)
      return () => clearInterval(interval)
    }
  }, [phase])

  const handleExtract = async () => {
    if (platform !== 'character' && !username.trim()) return
    if (platform === 'character' && !selectedCharacter) return

    setPhase('extracting')
    setExtractionIndex(0)
    setDiscoveredTraits([])

    try {
      // For character mode, use mock data for now (public domain figures)
      if (platform === 'character') {
        // Simulate extraction delay
        await new Promise(resolve => setTimeout(resolve, 3000))

        const character = publicDomainCharacters.find(c => c.id === selectedCharacter)
        const mockResult: FunResult = {
          username: character?.name || 'Unknown',
          platform: 'character',
          personality: {
            voice: {
              tone: {
                primary: character?.title.replace('The ', '') || 'Visionary',
                secondary: character?.style.split('.')[0] || 'Eloquent'
              },
              patterns: [
                character?.style.split('.')[1]?.trim() || 'Deep thinking',
                'Historical depth',
                'Timeless wisdom'
              ],
              quirks: [
                `${character?.title} from ${character?.era.split('-')[0]}`,
                character?.era.includes('18') ? 'Victorian sensibilities' : 'Timeless wisdom'
              ]
            },
            expertise: character?.style.includes('Scientific')
              ? ['Science', 'Research', 'Discovery', 'Innovation']
              : character?.style.includes('Artistic')
              ? ['Art', 'Design', 'Creativity', 'Vision']
              : ['Philosophy', 'Literature', 'Wisdom', 'Human nature'],
            communication: {
              style: character?.style || 'Eloquent and precise',
              frequency: 'Thoughtful',
              topics: ['Knowledge', 'Discovery', character?.title.replace('The ', '') || 'Excellence']
            }
          },
          fun: {
            spiciness: Math.floor(Math.random() * 40) + 60,
            roast: `${character?.shortName}'s ideas were so ahead of their time, they're still blowing minds ${character?.era.split('-')[1] ? Math.floor(2024 - parseInt(character.era.split('-')[1])) : 'centuries'} years later. Talk about evergreen content.`,
            facts: [
              `Ideas still referenced ${Math.floor(Math.random() * 900 + 100)} years later`,
              `${character?.era} — lived through remarkable times`,
              `Quote mined by people who never read the original work`,
              `Would definitely have ${Math.random() > 0.5 ? 'a viral Twitter' : 'millions of TikTok followers'} today`,
              character?.style
            ]
          },
          generated_at: new Date().toISOString()
        }

        setResult(mockResult)
        setShowConfetti(true)
        setTimeout(() => setShowConfetti(false), 3000)
        setTimeout(() => setPhase('result'), 500)
        return
      }

      // For github/twitter, call the real API
      const response = await fetch('http://localhost:3002/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform, username }),
      })

      if (!response.ok) throw new Error('Extraction failed')

      const data = await response.json()
      setResult(data)
      setShowConfetti(true)
      setTimeout(() => setShowConfetti(false), 3000)
      setTimeout(() => setPhase('result'), 500)
    } catch (error) {
      console.error('Error:', error)
      alert('Extraction failed. Check port 3002.')
      setPhase('input')
    }
  }

  const handleExport = async (format: ExportFormat) => {
    if (!result) return

    try {
      const response = await fetch(`http://localhost:3002/api/export/${format}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personality: result.personality,
          fun: result.fun,
          username: result.username,
          platform: result.platform
        }),
      })

      const data = await response.json()

      let content = '', filename = '', mimeType = 'application/json'

      switch (format) {
        case 'tavern':
          content = JSON.stringify(data, null, 2)
          filename = `${result.username}-tavern-card.json`
          break
        case 'pcp':
          content = JSON.stringify(data, null, 2)
          filename = `${result.username}.pcp.json`
          break
        case 'prompt':
          content = data.prompt
          filename = `${result.username}-system-prompt.txt`
          mimeType = 'text/plain'
          break
        case 'markdown':
          content = data.markdown
          filename = data.filename || `${result.username}-pcp-profile.md`
          mimeType = 'text/markdown'
          break
      }

      const blob = new Blob([content], { type: mimeType })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      a.click()
      URL.revokeObjectURL(url)

      setCopied(format)
      setTimeout(() => setCopied(null), 2000)
    } catch (error) {
      console.error('Export error:', error)
      alert('Export failed.')
    }
  }

  const handleShare = async () => {
    if (!result) return
    const text = `🔮 ${result.username}'s personality: ${result.personality.voice.tone.primary}\n\nSpiciness: ${result.fun.spiciness}/100\n\n→ pcp.fun`
    if (navigator.share) {
      await navigator.share({ text })
    } else {
      await navigator.clipboard.writeText(text)
      setCopied('pcp' as ExportFormat)
      setTimeout(() => setCopied(null), 2000)
    }
  }

  const getSpiciness = (level: number) => {
    if (level < 25) return { label: 'Calm', bars: 1, color: '#00E5FF' }
    if (level < 50) return { label: 'Warm', bars: 2, color: '#00E5FF' }
    if (level < 75) return { label: 'Spicy', bars: 3, color: '#FFD700' }
    return { label: 'Volcanic', bars: 4, color: '#FF00FF' }
  }

  const confettiColors = ['var(--neon-magenta)', 'var(--neon-cyan)', 'var(--neon-lime)', 'var(--gold)']

  return (
    <div className="fun-page fun-scanlines">
      {/* Floating Character Names Background - when in character mode */}
      {platform === 'character' && phase === 'input' && (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          {publicDomainCharacters.map((char, i) => (
            <div
              key={char.id}
              className="absolute font-mono text-[10px] whitespace-nowrap animate-float-name"
              style={{
                left: `${10 + (i * 12) % 80}%`,
                top: `${15 + (i * 23) % 70}%`,
                animationDelay: `${i * 0.7}s`,
                animationDuration: `${15 + i * 2}s`,
                color: char.color,
                opacity: 0.08,
              }}
            >
              {char.name.toUpperCase()} · {char.era} · {char.title.toUpperCase()}
            </div>
          ))}
          {/* Chattering teeth SVG scattered - more visible */}
          {[...Array(8)].map((_, i) => (
            <div
              key={`teeth-${i}`}
              className="absolute animate-chatter"
              style={{
                left: `${3 + i * 12}%`,
                top: `${15 + (i * 11) % 70}%`,
                animationDelay: `${i * 0.25}s`,
                transform: `rotate(${i * 20 - 40}deg) scale(${0.7 + (i % 3) * 0.3})`,
                opacity: 0.12,
              }}
            >
              <ChatteringTeeth color={i % 2 === 0 ? 'var(--neon-magenta)' : 'var(--neon-cyan)'} />
            </div>
          ))}
          {/* Ha Ha Ha floating text */}
          {[...Array(4)].map((_, i) => (
            <div
              key={`ha-${i}`}
              className="absolute font-display text-2xl animate-float-ha"
              style={{
                left: `${20 + i * 20}%`,
                top: `${25 + i * 15}%`,
                animationDelay: `${i * 1.5}s`,
                color: i % 2 === 0 ? 'var(--neon-magenta)' : 'var(--neon-cyan)',
                opacity: 0.06,
                transform: `rotate(${-15 + i * 10}deg)`,
              }}
            >
              HA!
            </div>
          ))}
        </div>
      )}

      {/* Mouse glow */}
      <div
        className="fixed w-64 h-64 pointer-events-none z-0 transition-opacity duration-300"
        style={{
          left: mousePos.x - 128,
          top: mousePos.y - 128,
          background: 'radial-gradient(circle, rgba(255,0,255,0.08) 0%, transparent 70%)',
        }}
      />

      {/* Floating orbs */}
      <FloatingOrb color="var(--neon-magenta)" size={400} x={10} y={20} delay={0} />
      <FloatingOrb color="var(--neon-cyan)" size={300} x={80} y={60} delay={2} />
      <FloatingOrb color="var(--neon-lime)" size={250} x={60} y={10} delay={4} />

      {/* The Void Background */}
      <div className="fun-void" />
      <div className="fun-grid" />

      {/* Confetti */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {Array.from({ length: 50 }).map((_, i) => (
            <ConfettiPiece
              key={i}
              delay={i * 30}
              color={confettiColors[i % confettiColors.length]}
            />
          ))}
        </div>
      )}

      <FunNavigation />

      <main className="relative z-10 max-w-4xl mx-auto px-4 pt-24 pb-16 min-h-screen">

        {/* === INPUT PHASE === */}
        {phase === 'input' && (
          <div className={cn(
            "transition-all duration-700",
            mounted ? "opacity-100" : "opacity-0"
          )}>
            {/* Hero Section */}
            <div className="text-center mb-12">
              {/* Logo */}
              <div className="flex justify-center mb-6 fun-animate-manifest">
                <FunLogoSVG size={100} />
              </div>

              {/* Element Badge */}
              <div className="flex items-center justify-center gap-3 mb-6 fun-animate-manifest fun-delay-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-[var(--neon-cyan)]">
                  Element Fu
                </span>
                <span className="text-[var(--neon-magenta)]">◆</span>
                <Link
                  href="/elements"
                  className="font-mono text-[10px] uppercase tracking-[0.3em] text-[var(--neon-cyan)] hover:text-[var(--neon-magenta)] transition-colors"
                >
                  View Ecosystem
                </Link>
              </div>

              {/* Title */}
              <h1 className="fun-title fun-title--gradient text-5xl md:text-7xl text-center mb-6 fun-animate-manifest fun-delay-1">
                Extract Personalities.
                <br />
                <span className="text-[var(--neon-cyan)]">Have Fun With Them.</span>
              </h1>

              <p className="fun-subtitle text-center max-w-lg mx-auto mb-8 fun-animate-manifest fun-delay-2">
                Extract personality from public data. Export to AI tools.
                <br />
                <span className="text-[var(--neon-magenta)]">No accounts. Just vibes.</span>
              </p>

              {/* Main Input Card */}
              <div className="max-w-2xl mx-auto fun-card p-8 fun-animate-manifest fun-delay-3">
                {/* Platform Toggle */}
                <div className="flex gap-2 mb-6">
                  {[
                    { id: 'github' as Platform, label: 'GitHub', icon: '⌘' },
                    { id: 'twitter' as Platform, label: 'Twitter', icon: '✗' },
                    { id: 'character' as Platform, label: 'Legends', icon: '★' },
                  ].map(({ id, label, icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => { setPlatform(id); setSelectedCharacter(null); }}
                      className={cn(
                        "flex-1 py-3 font-mono text-xs uppercase tracking-wider transition-all",
                        platform === id
                          ? "bg-[var(--neon-magenta)] text-[var(--void-black)]"
                          : "border border-[var(--neon-magenta)]/30 text-[var(--text-ghost)] hover:border-[var(--neon-magenta)]"
                      )}
                    >
                      {icon} {label}
                    </button>
                  ))}
                </div>

                {/* Username Input (for github/twitter) or Character Selector */}
                {platform !== 'character' ? (
                  <div className="relative mb-6 group">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--neon-magenta)] font-mono text-lg">
                      @
                    </span>
                    <input
                      ref={inputRef}
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleExtract()}
                      placeholder="username"
                      className="fun-input pl-10 text-lg group-hover:border-[var(--neon-magenta)]/50 transition-colors"
                      aria-label="Enter username"
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                      <MousePointer className="w-4 h-4 text-[var(--text-ghost)] opacity-0 group-focus-within:opacity-100 transition-opacity" />
                    </div>
                  </div>
                ) : (
                  <div className="mb-6">
                    {/* Guidance */}
                    <div className="mb-5 p-4 bg-[var(--void-surface)] border-l-2 border-[var(--neon-cyan)]">
                      <p className="text-xs text-[var(--text-muted)] font-mono leading-relaxed">
                        <span className="text-[var(--neon-cyan)]">→</span> Pick someone interesting.
                        We'll extract their personality style so you can use it in AI tools.
                        <span className="text-[var(--text-ghost)]"> What would Einstein's coding style be?</span>
                      </p>
                    </div>

                    {/* Category selector */}
                    {characterCategories.map((category) => (
                      <div key={category.id} className="mb-6">
                        <div className="flex items-center gap-2 mb-3">
                          <span className="text-sm font-mono font-bold text-[var(--text-normal)]">{category.name}</span>
                          <span className="text-[10px] text-[var(--text-ghost)] font-mono">— {category.description}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          {category.characters.map((char) => (
                            <button
                              key={char.id}
                              type="button"
                              onClick={() => {
                                setSelectedCharacter(char.id)
                                setUsername(char.name)
                              }}
                              className={cn(
                                "relative p-4 text-left transition-all group overflow-hidden",
                                selectedCharacter === char.id
                                  ? "ring-2 bg-[var(--void-surface)]"
                                  : "bg-[var(--void-surface)] border border-white/5 hover:border-white/20"
                              )}
                              style={{
                                ringColor: selectedCharacter === char.id ? char.color : undefined,
                                minHeight: '150px'
                              }}
                            >
                              {/* Background glow when selected */}
                              {selectedCharacter === char.id && (
                                <div
                                  className="absolute inset-0 opacity-[0.15]"
                                  style={{
                                    background: `radial-gradient(ellipse at 50% 0%, ${char.color} 0%, transparent 80%)`
                                  }}
                                />
                              )}

                              {/* Portrait image */}
                              <div className="flex items-start gap-3 mb-2 relative z-10">
                                <div
                                  className="w-12 h-12 flex-shrink-0 rounded-full overflow-hidden border-2 transition-all"
                                  style={{
                                    borderColor: selectedCharacter === char.id ? char.color : 'rgba(255,255,255,0.1)',
                                    boxShadow: selectedCharacter === char.id ? `0 0 15px ${char.color}40` : 'none'
                                  }}
                                >
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={char.image}
                                    alt={char.name}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      // Fallback to initials if image fails
                                      (e.target as HTMLImageElement).style.display = 'none'
                                    }}
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="font-mono text-sm font-bold truncate" style={{ color: selectedCharacter === char.id ? char.color : 'var(--text-normal)' }}>
                                    {char.shortName}
                                  </div>
                                  <div className="text-[9px] text-[var(--text-muted)] font-mono">
                                    {char.title}
                                  </div>
                                  <div className="text-[8px] text-[var(--text-ghost)] font-mono mt-0.5">
                                    {char.era}
                                  </div>
                                </div>
                              </div>

                              {/* Why try */}
                              <div className="text-[9px] text-[var(--text-ghost)] relative z-10 italic leading-relaxed">
                                {char.whyTry}
                              </div>

                              {/* Selected indicator */}
                              {selectedCharacter === char.id && (
                                <div
                                  className="absolute top-2 right-2 w-5 h-5 flex items-center justify-center"
                                  style={{ backgroundColor: char.color }}
                                >
                                  <Check className="w-3 h-3 text-[var(--void-black)]" />
                                </div>
                              )}

                              {/* Bottom accent line */}
                              <div
                                className="absolute bottom-0 left-0 right-0 h-[2px] transition-all"
                                style={{
                                  backgroundColor: selectedCharacter === char.id ? char.color : 'transparent',
                                  opacity: selectedCharacter === char.id ? 1 : 0.15
                                }}
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Extract Button */}
                <button
                  type="button"
                  onClick={handleExtract}
                  disabled={platform !== 'character' ? !username.trim() : !selectedCharacter}
                  className="fun-btn fun-btn--primary w-full text-base py-4 group relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                  {(platform !== 'character' ? username.trim() : selectedCharacter) ? (
                    <>
                      <Zap className="w-5 h-5 group-hover:scale-110 transition-transform" />
                      {platform === 'character' ? 'Extract Legend' : 'Extract Personality'}
                    </>
                  ) : (
                    platform === 'character' ? 'Select a legend' : 'Enter a username'
                  )}
                </button>

                <p className="text-center text-[10px] text-[var(--text-ghost)] mt-4 font-mono flex items-center justify-center gap-3">
                  <span className="flex items-center gap-1">
                    <Eye className="w-3 h-3" /> Public data only
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <GitBranch className="w-3 h-3" /> Build with anyone
                  </span>
                </p>
              </div>
            </div>

            {/* Use Cases Section */}
            <div className="mt-8 fun-animate-manifest fun-delay-5">
              <div className="flex items-center justify-center gap-4 mb-8">
                <div className="h-px flex-1 bg-gradient-to-r from-transparent to-[var(--neon-magenta)]/30" />
                <button
                  type="button"
                  onClick={() => setShowUseCases(!showUseCases)}
                  className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--neon-cyan)] hover:text-[var(--neon-magenta)] transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  What can I build?
                  <ArrowRight className={cn("w-4 h-4 transition-transform", showUseCases && "rotate-90")} />
                </button>
                <div className="h-px flex-1 bg-gradient-to-l from-transparent to-[var(--neon-magenta)]/30" />
              </div>

              {showUseCases && (
                <div className="grid md:grid-cols-2 gap-4 mb-12">
                  {useCases.map((useCase, i) => (
                    <div
                      key={useCase.title}
                      className="fun-card p-6 group cursor-pointer transition-all hover:scale-[1.02]"
                    >
                      <div className="flex items-start gap-4">
                        <div
                          className="p-3 border transition-all group-hover:scale-110"
                          style={{ borderColor: `${useCase.color}40` }}
                        >
                          <useCase.icon className="w-5 h-5" style={{ color: useCase.color }} />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-mono text-sm font-bold mb-1" style={{ color: useCase.color }}>
                            {useCase.title}
                          </h3>
                          <p className="text-sm text-[var(--text-muted)] mb-3">
                            {useCase.desc}
                          </p>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              setExpandedUseCase(expandedUseCase === i ? null : i)
                            }}
                            className="text-xs font-mono flex items-center gap-1 transition-colors"
                            style={{ color: useCase.color }}
                          >
                            <Eye className="w-3 h-3" />
                            {expandedUseCase === i ? 'Hide' : 'Preview'}
                            <ArrowRight className={cn(
                              "w-3 h-3 transition-transform",
                              expandedUseCase === i && "rotate-90"
                            )} />
                          </button>
                          {expandedUseCase === i && (
                            <pre
                              className="mt-3 p-3 text-[10px] font-mono leading-relaxed overflow-x-auto animate-fade-in"
                              style={{
                                backgroundColor: 'rgba(0,0,0,0.3)',
                                borderLeft: `2px solid ${useCase.color}`,
                                color: 'var(--text-muted)'
                              }}
                            >
                              {useCase.code}
                            </pre>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recently Minted */}
            <div className="mt-12 fun-animate-manifest fun-delay-6">
              <div className="flex items-center justify-center gap-4 mb-6">
                <div className="h-px flex-1 bg-gradient-to-r from-transparent to-[var(--neon-cyan)]/20" />
                <div className="flex items-center gap-2">
                  <Heart className="w-4 h-4 text-[var(--neon-pink)]" />
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-ghost)]">
                    Recently Minted
                  </span>
                </div>
                <div className="h-px flex-1 bg-gradient-to-l from-transparent to-[var(--neon-cyan)]/20" />
              </div>

              <div className="flex justify-center gap-3">
                {recentMints.map((mint) => (
                  <button
                    key={mint.username}
                    type="button"
                    onClick={() => {
                      setUsername(mint.username)
                      setPlatform(mint.platform as Platform)
                      inputRef.current?.focus()
                    }}
                    className="group px-4 py-2 border border-white/5 hover:border-[var(--neon-magenta)]/30 transition-all"
                  >
                    <span className="font-mono text-sm text-[var(--text-muted)] group-hover:text-[var(--neon-cyan)] transition-colors">
                      @{mint.username}
                    </span>
                    <div className="flex gap-0.5 mt-1 justify-center">
                      {[1, 2, 3, 4].map(bar => (
                        <div
                          key={bar}
                          className="w-1 h-2 transition-all"
                          style={{
                            backgroundColor: bar <= getSpiciness(mint.spice).bars
                              ? getSpiciness(mint.spice).color
                              : 'var(--void-surface)',
                          }}
                        />
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* === EXTRACTION PHASE === */}
        {phase === 'extracting' && (
          <div className="flex flex-col items-center justify-center min-h-[70vh]">
            {/* Pulsing Logo */}
            <div className="fun-animate-pulse mb-12">
              <FunLogoSVG size={120} />
            </div>

            {/* Phase Text */}
            <div className="text-center mb-8">
              <p className="text-5xl mb-6 fun-animate-float">
                {extractionPhases[extractionIndex].emoji}
              </p>
              <p className="font-mono text-sm text-[var(--text-spirit)] mb-8">
                {extractionPhases[extractionIndex].text}
              </p>

              {/* Discovered Traits */}
              <div className="flex flex-wrap justify-center gap-2 max-w-md">
                {discoveredTraits.map((trait, i) => (
                  <span
                    key={i}
                    className="fun-tag fun-tag--cyan text-xs"
                    style={{ animation: 'reveal 0.3s ease-out forwards' }}
                  >
                    ✓ {trait}
                  </span>
                ))}
              </div>
            </div>

            {/* Progress Bars */}
            <div className="fun-meter">
              {extractionPhases.map((_, i) => (
                <div
                  key={i}
                  className={cn(
                    "fun-meter__bar",
                    i <= extractionIndex && "fun-meter__bar--active"
                  )}
                />
              ))}
            </div>

            {/* Username being analyzed */}
            <p className="mt-8 font-mono text-xs text-[var(--text-ghost)]">
              Analyzing <span className="text-[var(--neon-magenta)]">@{username}</span>
            </p>
          </div>
        )}

        {/* === RESULT PHASE === */}
        {phase === 'result' && result && (
          <div className="py-8">
            {/* Minted Artifact Header */}
            <div className="fun-card p-6 mb-8 fun-animate-manifest">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  {/* Profile Avatar */}
                  <div className="w-16 h-16 border-2 border-[var(--neon-magenta)] flex items-center justify-center bg-[var(--void-surface)] relative overflow-hidden group">
                    <span className="fun-title text-2xl text-[var(--neon-magenta)]">
                      {result.username.charAt(0).toUpperCase()}
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-t from-[var(--neon-magenta)]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Trophy className="w-4 h-4 text-[var(--gold)]" />
                      <p className="font-mono text-[10px] text-[var(--gold)] uppercase tracking-widest">
                        {result.platform === 'character' ? 'Extracted Legend' : 'Minted Profile'}
                      </p>
                    </div>
                    <h2 className="fun-title text-3xl">
                      {result.platform === 'character' ? result.username : `@${result.username}`}
                    </h2>
                    <p className="text-xs text-[var(--text-ghost)] font-mono mt-1">
                      {result.platform === 'character' ? 'Public Domain' : result.platform} • {new Date(result.generated_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  {/* Spiciness Meter */}
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xs font-mono text-[var(--text-ghost)]">Spiciness</span>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4].map((bar) => (
                        <div
                          key={bar}
                          className="w-2 h-5 transition-all"
                          style={{
                            backgroundColor: bar <= getSpiciness(result.fun.spiciness).bars
                              ? getSpiciness(result.fun.spiciness).color
                              : 'var(--void-surface)',
                            boxShadow: bar <= getSpiciness(result.fun.spiciness).bars
                              ? `0 0 10px ${getSpiciness(result.fun.spiciness).color}`
                              : 'none'
                          }}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm font-mono" style={{ color: getSpiciness(result.fun.spiciness).color }}>
                    {result.fun.spiciness}% • {getSpiciness(result.fun.spiciness).label}
                  </p>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="fun-tabs mb-6 fun-animate-manifest fun-delay-1">
              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                className={cn("fun-tab", activeTab === 'profile' && "fun-tab--active")}
              >
                <Sparkles className="w-4 h-4 inline mr-2" />
                Profile
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('export')}
                className={cn("fun-tab", activeTab === 'export' && "fun-tab--active")}
              >
                <Download className="w-4 h-4 inline mr-2" />
                Export
              </button>
            </div>

            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="space-y-4 fun-animate-manifest fun-delay-2">
                {/* Vibe */}
                <div className="border-l-4 border-[var(--neon-magenta)] bg-[var(--neon-magenta)]/5 p-6 hover:bg-[var(--neon-magenta)]/10 transition-colors">
                  <div className="flex items-center gap-2 mb-4">
                    <Lightbulb className="w-5 h-5 text-[var(--neon-magenta)]" />
                    <span className="font-mono text-xs uppercase tracking-wider text-[var(--neon-magenta)]">Vibe</span>
                  </div>
                  <p className="text-xl leading-relaxed" style={{ fontFamily: 'var(--font-display)' }}>
                    &ldquo;{result.fun.roast}&rdquo;
                  </p>
                </div>

                {/* Patterns */}
                <div className="border-l-4 border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/5 p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Target className="w-5 h-5 text-[var(--neon-cyan)]" />
                    <span className="font-mono text-xs uppercase tracking-wider text-[var(--neon-cyan)]">Patterns</span>
                  </div>
                  <div className="space-y-3">
                    {result.fun.facts.map((fact, i) => (
                      <div key={i} className="flex gap-4 group">
                        <span className="font-mono text-[var(--neon-cyan)] text-xs mt-0.5 flex-shrink-0 group-hover:scale-110 transition-transform">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span className="text-[var(--text-normal)]">{fact}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Expertise & Quirks */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="fun-card p-6 hover:border-[var(--gold)]/30 transition-colors">
                    <div className="flex items-center gap-2 mb-4">
                      <Star className="w-5 h-5 text-[var(--gold)]" />
                      <span className="font-mono text-xs uppercase tracking-wider text-[var(--gold)]">Expertise</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {result.personality.expertise.slice(0, 6).map((skill, i) => (
                        <span key={i} className="fun-tag fun-tag--gold hover:scale-105 transition-transform cursor-default">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="fun-card p-6 hover:border-[var(--neon-magenta)]/30 transition-colors">
                    <div className="flex items-center gap-2 mb-4">
                      <Sparkles className="w-5 h-5 text-[var(--neon-magenta)]" />
                      <span className="font-mono text-xs uppercase tracking-wider text-[var(--neon-magenta)]">Quirks</span>
                    </div>
                    <div className="space-y-2">
                      {result.personality.voice.quirks.slice(0, 4).map((quirk, i) => (
                        <div key={i} className="text-sm text-[var(--text-muted)] hover:text-[var(--text-normal)] transition-colors">
                          → {quirk}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Action */}
                <div className="text-center pt-6">
                  <button
                    type="button"
                    onClick={() => setActiveTab('export')}
                    className="fun-btn fun-btn--primary group"
                  >
                    <Download className="w-4 h-4 group-hover:animate-bounce" />
                    Export Profile
                  </button>
                </div>
              </div>
            )}

            {/* Export Tab */}
            {activeTab === 'export' && (
              <div className="space-y-6 fun-animate-manifest fun-delay-2">
                {/* Export Options */}
                <div className="fun-card p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-mono text-xs uppercase tracking-wider">Export Formats</h3>
                    <button
                      type="button"
                      onClick={handleShare}
                      className="flex items-center gap-2 text-xs text-[var(--text-ghost)] hover:text-[var(--neon-magenta)] transition-colors"
                    >
                      <Share2 className="w-4 h-4" />
                      Share
                    </button>
                  </div>

                  <div className="grid md:grid-cols-2 gap-3">
                    {[
                      {
                        format: 'tavern' as ExportFormat,
                        icon: MessageSquare,
                        label: 'SillyTavern',
                        desc: 'AI roleplay character card',
                      },
                      {
                        format: 'pcp' as ExportFormat,
                        icon: Download,
                        label: '.pcp.json',
                        desc: 'Standard protocol format',
                      },
                      {
                        format: 'prompt' as ExportFormat,
                        icon: Terminal,
                        label: 'System Prompt',
                        desc: 'For Cursor, VS Code, any LLM',
                      },
                      {
                        format: 'markdown' as ExportFormat,
                        icon: FileText,
                        label: 'Markdown',
                        desc: 'README-ready profile',
                      },
                    ].map(({ format, icon: Icon, label, desc }) => (
                      <button
                        key={format}
                        type="button"
                        onClick={() => handleExport(format)}
                        className={cn(
                          "p-4 border transition-all group text-left hover:scale-[1.02]",
                          copied === format
                            ? "border-[var(--neon-magenta)] bg-[var(--neon-magenta)]/10"
                            : "border-white/5 hover:border-[var(--neon-magenta)]/30"
                        )}
                      >
                        <div className="flex items-start gap-4">
                          <div className={cn(
                            "p-3 border transition-all",
                            copied === format
                              ? "bg-[var(--neon-magenta)] border-[var(--neon-magenta)]"
                              : "border-white/10 group-hover:border-[var(--neon-magenta)]/30 group-hover:scale-110"
                          )}>
                            {copied === format ? (
                              <Check className="w-5 h-5 text-[var(--void-black)]" />
                            ) : (
                              <Icon className="w-5 h-5 text-[var(--text-muted)]" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-mono text-sm mb-1">{label}</div>
                            <div className="text-xs text-[var(--text-ghost)]">{desc}</div>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Live Preview */}
                <div className="fun-card p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <ExternalLink className="w-4 h-4 text-[var(--neon-lime)]" />
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--neon-lime)]">
                      Live Preview
                    </span>
                    <Copy className="w-3 h-3 text-[var(--text-ghost)] ml-auto cursor-pointer hover:text-[var(--neon-cyan)]" />
                  </div>
                  <pre className="text-xs text-[var(--text-muted)] font-mono overflow-x-auto whitespace-pre-wrap">
{`{
  "pcp": "1.0.0",
  "id": "pcp_${result.username.toLowerCase()}",
  "personality": {
    "voice": {
      "tone": "${result.personality.voice.tone.primary}",
      "patterns": ${JSON.stringify(result.personality.voice.patterns.slice(0, 2))}
    },
    "expertise": ${JSON.stringify(result.personality.expertise.slice(0, 3))}
  },
  "fun": {
    "spiciness": ${result.fun.spiciness}
  }
}`}
                  </pre>
                </div>

                {/* Actions */}
                <div className="space-y-4 pt-4">
                  {/* Save to Cloud - PRIMARY CTA */}
                  <div className="fun-card p-6 border-[var(--gold)]/30 bg-gradient-to-r from-[var(--gold)]/5 to-transparent">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="p-3 bg-[var(--gold)]/10 border border-[var(--gold)]/30">
                        <CloudIcon className="w-6 h-6 text-[var(--gold)]" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-mono text-sm font-bold text-[var(--gold)]">Save to PCP Cloud</h4>
                        <p className="text-xs text-[var(--text-ghost)]">Sync everywhere. One-click setup.</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowCloudModal(true)}
                      className="w-full fun-btn bg-[var(--gold)] text-[var(--void-black)] border-none hover:bg-[var(--gold)]/90 font-bold"
                    >
                      <Zap className="w-4 h-4" />
                      Save to Cloud →
                    </button>
                  </div>

                  {/* Share Card */}
                  <button
                    type="button"
                    onClick={() => setShowShareCard(true)}
                    className="w-full fun-btn group"
                  >
                    <Share2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
                    Generate Share Card
                  </button>

                  {/* Download & Mint Another */}
                  <div className="flex gap-4">
                    <button
                      type="button"
                      onClick={() => handleExport('pcp')}
                      className="flex-1 fun-btn fun-btn--primary group"
                    >
                      <Download className="w-4 h-4 group-hover:animate-bounce" />
                      Download
                    </button>
                    <button
                      type="button"
                      onClick={() => { setPhase('input'); setResult(null); setUsername(''); }}
                      className="flex-1 fun-btn group"
                    >
                      <Sparkles className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                      Mint Another
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Share Card Modal */}
            {showShareCard && result && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80" onClick={() => setShowShareCard(false)}>
                <div className="fun-card p-6 max-w-md w-full" onClick={e => e.stopPropagation()}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-mono text-sm uppercase tracking-wider">Share Card</h3>
                    <button type="button" onClick={() => setShowShareCard(false)} className="text-[var(--text-ghost)] hover:text-white">
                      ✕
                    </button>
                  </div>

                  {/* The Share Card */}
                  <div className="bg-[var(--void)] p-6 border-2 border-[var(--neon-magenta)] mb-4" id="share-card">
                    <div className="text-center">
                      <div className="text-4xl mb-2">🔮</div>
                      <h4 className="fun-title text-2xl text-[var(--neon-cyan)] mb-1">@{result.username}</h4>
                      <p className="text-xs text-[var(--text-ghost)] font-mono mb-4">PCP-Fun Personality Profile</p>

                      {/* Spiciness */}
                      <div className="flex items-center justify-center gap-2 mb-4">
                        <span className="text-xs font-mono">SPICINESS</span>
                        <div className="flex gap-1">
                          {[1,2,3,4].map(bar => (
                            <div
                              key={bar}
                              className="w-2 h-4"
                              style={{
                                backgroundColor: bar <= getSpiciness(result.fun.spiciness).bars
                                  ? getSpiciness(result.fun.spiciness).color
                                  : 'var(--void-surface)'
                              }}
                            />
                          ))}
                        </div>
                        <span className="text-xs font-mono" style={{ color: getSpiciness(result.fun.spiciness).color }}>
                          {result.fun.spiciness}%
                        </span>
                      </div>

                      {/* Roast excerpt */}
                      <p className="text-sm italic text-[var(--text-muted)] mb-4">
                        &ldquo;{result.fun.roast.slice(0, 60)}...&rdquo;
                      </p>

                      {/* Tags */}
                      <div className="flex flex-wrap justify-center gap-1 mb-4">
                        {result.personality.expertise.slice(0, 4).map((skill, i) => (
                          <span key={i} className="text-[10px] px-2 py-1 bg-[var(--void-surface)] text-[var(--neon-cyan)] font-mono">
                            {skill}
                          </span>
                        ))}
                      </div>

                      {/* Footer */}
                      <div className="pt-4 border-t border-white/10">
                        <p className="text-[10px] text-[var(--text-ghost)] font-mono">
                          pcp.fun → Extract your personality
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        handleShare()
                        setShowShareCard(false)
                      }}
                      className="flex-1 fun-btn fun-btn--primary"
                    >
                      <Share2 className="w-4 h-4" />
                      Share
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(
                          `🔮 ${result.username}'s personality: ${result.personality.voice.tone.primary}\n\n` +
                          `"${result.fun.roast}"\n\n` +
                          `Spiciness: ${result.fun.spiciness}/100 🌶️\n\n` +
                          `→ pcp.fun`
                        )
                      }}
                      className="flex-1 fun-btn"
                    >
                      <Copy className="w-4 h-4" />
                      Copy Text
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Cloud Modal */}
            {showCloudModal && result && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80" onClick={() => setShowCloudModal(false)}>
                <div className="fun-card p-8 max-w-md w-full" onClick={e => e.stopPropagation()}>
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 mx-auto mb-4 bg-[var(--gold)]/10 border-2 border-[var(--gold)] flex items-center justify-center">
                      <CloudIcon className="w-8 h-8 text-[var(--gold)]" />
                    </div>
                    <h3 className="fun-title text-2xl mb-2">Save to PCP Cloud</h3>
                    <p className="text-sm text-[var(--text-muted)]">
                      Your personality profile will be stored securely and synced to all your AI tools.
                    </p>
                  </div>

                  {/* Benefits */}
                  <div className="space-y-3 mb-6">
                    {[
                      { icon: '🔄', text: 'Auto-sync to Cursor, VS Code, ChatGPT' },
                      { icon: '🔐', text: 'Self-sovereign identity - you own your data' },
                      { icon: '📱', text: 'Access from any device' },
                      { icon: '💰', text: 'Free tier available' },
                    ].map(({ icon, text }) => (
                      <div key={text} className="flex items-center gap-3 text-sm">
                        <span className="text-lg">{icon}</span>
                        <span className="text-[var(--text-muted)]">{text}</span>
                      </div>
                    ))}
                  </div>

                  {/* CTA */}
                  <div className="space-y-3">
                    <Link
                      href="/cloud?from=fun&username={result.username}"
                      className="block w-full fun-btn bg-[var(--gold)] text-[var(--void-black)] border-none hover:bg-[var(--gold)]/90 font-bold text-center"
                    >
                      <Zap className="w-4 h-4 inline mr-2" />
                      Create Free Account
                    </Link>
                    <button
                      type="button"
                      onClick={() => setShowCloudModal(false)}
                      className="w-full text-xs text-[var(--text-ghost)] hover:text-white transition-colors"
                    >
                      Maybe later
                    </button>
                  </div>

                  <p className="text-[10px] text-[var(--text-ghost)] text-center mt-4 font-mono">
                    No email required. Connect GitHub/Twitter to sign up.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <footer className="mt-20 pt-8 border-t border-white/5">
          <div className="grid md:grid-cols-3 gap-8 text-sm mb-8">
            <div>
              <h3 className="font-mono text-[10px] text-[var(--neon-magenta)] uppercase tracking-widest mb-3">
                What is PCP-Fun?
              </h3>
              <p className="text-[var(--text-ghost)] leading-relaxed">
                A personality minting tool. Extract from GitHub, Twitter, or public domain legends.
                Export to AI tools. No accounts, just vibes.
              </p>
            </div>
            <div>
              <h3 className="font-mono text-[10px] text-[var(--neon-cyan)] uppercase tracking-widest mb-3">
                Export Formats
              </h3>
              <ul className="text-[var(--text-ghost)] space-y-1">
                <li>• SillyTavern character cards</li>
                <li>• System prompts for Cursor/VS Code</li>
                <li>• .pcp.json protocol files</li>
                <li>• Markdown README profiles</li>
              </ul>
            </div>
            <div>
              <h3 className="font-mono text-[10px] text-[var(--neon-lime)] uppercase tracking-widest mb-3">
                Links
              </h3>
              <div className="space-y-1">
                <Link href="/" className="block text-[var(--text-ghost)] hover:text-[var(--gold)] transition-colors">
                  PCP Protocol →
                </Link>
                <Link href="/elements" className="block text-[var(--text-ghost)] hover:text-[var(--gold)] transition-colors">
                  View Ecosystem →
                </Link>
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <p className="font-mono text-[10px] text-[var(--text-ghost)]">
              Element Fu • PCP-Fun • Public data only
            </p>
          </div>
        </footer>
      </main>

      {/* Animations */}
      <style jsx global>{`
        @keyframes confetti {
          0% {
            transform: translateY(-10px) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }

        @keyframes float-orb {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          25% {
            transform: translate(10px, -20px) scale(1.1);
          }
          50% {
            transform: translate(-10px, 10px) scale(0.95);
          }
          75% {
            transform: translate(15px, 15px) scale(1.05);
          }
        }

        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-confetti {
          animation: confetti 3s ease-out forwards;
        }

        .animate-float-orb {
          animation: float-orb 20s ease-in-out infinite;
        }

        .animate-fade-in {
          animation: fade-in 0.3s ease-out forwards;
        }

        @keyframes float-name {
          0%, 100% {
            transform: translateY(0) translateX(0) rotate(-1deg);
            opacity: 0.03;
          }
          25% {
            transform: translateY(-20px) translateX(10px) rotate(1deg);
            opacity: 0.05;
          }
          50% {
            transform: translateY(-10px) translateX(-5px) rotate(-2deg);
            opacity: 0.04;
          }
          75% {
            transform: translateY(-30px) translateX(15px) rotate(2deg);
            opacity: 0.06;
          }
        }

        @keyframes chatter {
          0%, 100% {
            transform: rotate(0deg) scale(1);
          }
          10% {
            transform: rotate(-3deg) scale(1.05);
          }
          20% {
            transform: rotate(3deg) scale(0.98);
          }
          30% {
            transform: rotate(-2deg) scale(1.02);
          }
          40% {
            transform: rotate(2deg) scale(0.97);
          }
          50% {
            transform: rotate(0deg) scale(1);
          }
        }

        .animate-float-name {
          animation: float-name 20s ease-in-out infinite;
        }

        .animate-chatter {
          animation: chatter 0.3s ease-in-out infinite;
        }

        @keyframes float-ha {
          0%, 100% {
            transform: translateY(0) rotate(-10deg) scale(1);
            opacity: 0.06;
          }
          50% {
            transform: translateY(-30px) rotate(10deg) scale(1.1);
            opacity: 0.1;
          }
        }

        .animate-float-ha {
          animation: float-ha 4s ease-in-out infinite;
        }
      `}</style>
    </div>
  )
}
