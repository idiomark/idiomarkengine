'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Footer } from '@/components/footer'
import { Navigation } from '@/components/navigation'
import { cn } from '@/lib/utils'

// Project cards for the showcase
const PROJECTS = [
  {
    id: 'peps',
    name: 'PEPs',
    element: 'Ep',
    color: '#00FF41',
    bg: '#0D1117',
    status: 'Active',
    version: '1.0',
    description: 'Enhancement Proposals for protocol evolution',
    href: 'https://peps.pcp.sh',
    icon: '📋',
  },
  {
    id: 'fun',
    name: 'Fun',
    element: 'Fu',
    color: '#FF00FF',
    bg: '#12121C',
    status: 'Beta',
    version: '0.9',
    description: 'Viral personality minting playground',
    href: '/fun',
    icon: '🎮',
  },
  {
    id: 'pcpd',
    name: 'PCPD',
    element: 'D',
    color: '#5B8DBE',
    bg: '#0A0E14',
    status: 'Alpha',
    version: '0.5',
    description: 'Developer data layer & APIs',
    href: '/pcpd',
    icon: '🔧',
  },
  {
    id: 'mcl',
    name: 'MCL',
    element: 'M',
    color: '#B8BFC6',
    bg: '#1A1D21',
    status: 'Research',
    version: '0.1',
    description: 'Machine learning consumer loops',
    href: '#',
    icon: '🧠',
  },
]

// Version timeline
const VERSIONS = [
  { version: 'v1.0', label: 'Stable', color: '#7FBF9A', progress: 100, description: 'Core protocol locked' },
  { version: 'v1.5', label: 'Current', color: '#8B6BB5', progress: 75, description: 'Adapter expansion' },
  { version: 'v2.0', label: 'Next', color: '#5A4A6E', progress: 25, description: 'ML integration' },
  { version: 'Beta', label: 'Experimental', color: '#D4A574', progress: 40, description: 'Community features' },
]

// Status badge component
function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    Active: 'bg-[#7FBF9A]/20 text-[#7FBF9A] border-[#7FBF9A]/30',
    Beta: 'bg-[#D4A574]/20 text-[#D4A574] border-[#D4A574]/30',
    Alpha: 'bg-[#8B6BB5]/20 text-[#8B6BB5] border-[#8B6BB5]/30',
    Research: 'bg-[#7AA5D4]/20 text-[#7AA5D4] border-[#7AA5D4]/30',
  }

  return (
    <span className={cn(
      'px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider border',
      colors[status] || 'bg-white/10 text-white/60 border-white/20'
    )}>
      {status}
    </span>
  )
}

// Project card component
function ProjectCard({ project, mounted, delay }: { project: typeof PROJECTS[0]; mounted: boolean; delay: number }) {
  const content = (
    <div
      className={cn(
        "group relative p-5 border transition-all duration-500 h-full",
        "hover:border-[#8B6BB5]/50 hover:bg-[#8B6BB5]/5",
        mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      )}
      style={{
        backgroundColor: project.bg,
        borderColor: `${project.color}20`,
        transitionDelay: `${delay}ms`,
      }}
    >
      {/* Background pattern */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity"
        style={{
          backgroundImage: `radial-gradient(circle at 50% 50%, ${project.color} 1px, transparent 1px)`,
          backgroundSize: '16px 16px',
        }}
      />

      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{project.icon}</span>
          <div>
            <h3 className="font-mono text-sm font-bold" style={{ color: project.color }}>
              {project.name}
            </h3>
            <span className="text-[10px] text-[#A098A8] font-mono">Element {project.element}</span>
          </div>
        </div>
        <StatusBadge status={project.status} />
      </div>

      {/* Description */}
      <p className="text-sm text-[#A098A8] mb-4 leading-relaxed">
        {project.description}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between text-[10px] font-mono text-[#5A4A6E]">
        <span>v{project.version}</span>
        <span className="group-hover:text-[#8B6BB5] transition-colors">
          {project.href.startsWith('http') ? 'Visit ↗' : 'Explore →'}
        </span>
      </div>

      {/* Hover glow */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
        style={{
          boxShadow: `inset 0 0 60px ${project.color}10`,
        }}
      />
    </div>
  )

  if (project.href.startsWith('http')) {
    return (
      <a href={project.href} target="_blank" rel="noopener noreferrer" className="block h-full">
        {content}
      </a>
    )
  }

  return (
    <Link href={project.href} className="block h-full">
      {content}
    </Link>
  )
}

// Version progress bar
function VersionBar({ version, mounted, delay }: { version: typeof VERSIONS[0]; mounted: boolean; delay: number }) {
  return (
    <div
      className={cn(
        "transition-all duration-500",
        mounted ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-4"
      )}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm font-bold" style={{ color: version.color }}>
            {version.version}
          </span>
          <span className="text-[10px] font-mono text-[#A098A8] uppercase tracking-wider">
            {version.label}
          </span>
        </div>
        <span className="text-xs font-mono text-[#5A4A6E]">{version.progress}%</span>
      </div>
      <div className="h-2 bg-[#1A1520] border border-[#5A4A6E]/30 overflow-hidden">
        <div
          className="h-full transition-all duration-1000 ease-out"
          style={{
            width: mounted ? `${version.progress}%` : '0%',
            backgroundColor: version.color,
            transitionDelay: `${delay + 200}ms`,
          }}
        />
      </div>
      <p className="text-[10px] text-[#A098A8] mt-1 font-mono">{version.description}</p>
    </div>
  )
}

// Lx Logo SVG
function LabsLogo({ size = 60 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <rect width="100" height="100" fill="#110C14"/>
      <defs>
        <pattern id="dnaLabsLogo" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="10" cy="10" r="1.5" fill="#8B6BB5"/>
          <line x1="10" y1="0" x2="10" y2="20" stroke="#8B6BB5" stroke-width="0.3"/>
        </pattern>
      </defs>
      <rect width="100" height="100" fill="url(#dnaLabsLogo)" fill-opacity="0.15"/>
      <rect x="2" y="2" width="96" height="96" fill="none" stroke="#8B6BB5" stroke-width="2"/>
      <text x="50" y="68" text-anchor="middle" font-family="Georgia, serif" font-weight="400" font-size="48" fill="#8B6BB5">Lx</text>
      <path d="M2 15V2H15" fill="none" stroke="#8B6BB5" stroke-width="3"/>
      <path d="M85 2H98V15" fill="none" stroke="#8B6BB5" stroke-width="3"/>
    </svg>
  )
}

export default function LabsPage() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(timer)
  }, [])

  return (
    <div className="min-h-screen bg-[#110C14] text-[#E8E4DC] overflow-x-hidden">
      {/* Navigation */}
      <Navigation />

      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none">
        {/* DNA pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `radial-gradient(circle at 50% 50%, #8B6BB5 1px, transparent 1px)`,
            backgroundSize: '24px 24px',
          }}
        />

        {/* Gradient blobs */}
        <div
          className="absolute top-0 left-1/4 w-[800px] h-[800px] rounded-full blur-[200px] opacity-[0.08]"
          style={{ background: 'radial-gradient(circle, #8B6BB5 0%, transparent 70%)' }}
        />
        <div
          className="absolute bottom-0 right-1/4 w-[600px] h-[600px] rounded-full blur-[180px] opacity-[0.05]"
          style={{ background: 'radial-gradient(circle, #C9A86C 0%, transparent 70%)' }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 pt-32 pb-16">
        {/* Header */}
        <header className="text-center mb-20">
          <div className="flex justify-center mb-6">
            <div
              className={cn(
                "transition-all duration-700",
                mounted ? "opacity-100 scale-100" : "opacity-0 scale-90"
              )}
            >
              <LabsLogo size={80} />
            </div>
          </div>

          <div
            className={cn(
              "inline-flex items-center gap-2 px-4 py-2 mb-8 border border-[#8B6BB5]/30 bg-[#8B6BB5]/5 transition-all duration-700",
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
          >
            <span className="w-2 h-2 bg-[#8B6BB5] rounded-full animate-pulse" />
            <span className="font-mono text-xs uppercase tracking-[0.3em] text-[#8B6BB5]">
              Element Lx • Experimental
            </span>
          </div>

          <h1
            className={cn(
              "text-5xl md:text-7xl font-bold mb-6 transition-all duration-700 delay-100",
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
            style={{
              fontFamily: "'Crimson Pro', Georgia, serif",
              background: 'linear-gradient(135deg, #8B6BB5 0%, #A68BC8 50%, #E8E4DC 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            Labs
          </h1>

          <p
            className={cn(
              "text-lg text-[#A098A8] max-w-xl mx-auto font-mono transition-all duration-700 delay-200",
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
          >
            Where ideas become experiments. Explore what we&apos;re building,
            testing, and dreaming up next.
          </p>
        </header>

        {/* Projects Showcase */}
        <section className="mb-20">
          <div
            className={cn(
              "flex items-center gap-3 mb-8 transition-all duration-700 delay-300",
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
          >
            <span className="text-[#8B6BB5] font-mono text-xs uppercase tracking-[0.2em]">
              Active Experiments
            </span>
            <div className="flex-1 h-px bg-gradient-to-r from-[#8B6BB5]/50 to-transparent" />
            <span className="text-[#5A4A6E] font-mono text-xs">{PROJECTS.length} projects</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {PROJECTS.map((project, i) => (
              <ProjectCard
                key={project.id}
                project={project}
                mounted={mounted}
                delay={400 + i * 100}
              />
            ))}
          </div>
        </section>

        {/* Version Status */}
        <section className="mb-20">
          <div
            className={cn(
              "flex items-center gap-3 mb-8 transition-all duration-700 delay-500",
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
          >
            <span className="text-[#8B6BB5] font-mono text-xs uppercase tracking-[0.2em]">
              Version Timeline
            </span>
            <div className="flex-1 h-px bg-gradient-to-r from-[#8B6BB5]/50 to-transparent" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 border border-[#5A4A6E]/30 bg-[#1A1520]/50">
            {VERSIONS.map((version, i) => (
              <VersionBar
                key={version.version}
                version={version}
                mounted={mounted}
                delay={600 + i * 150}
              />
            ))}
          </div>
        </section>

        {/* Stats Row */}
        <section
          className={cn(
            "grid grid-cols-3 gap-4 text-center mb-20 transition-all duration-700 delay-700",
            mounted ? "opacity-100" : "opacity-0"
          )}
        >
          {[
            { value: '4', label: 'Experiments' },
            { value: '59', label: 'Adapters' },
            { value: '∞', label: 'Ideas' },
          ].map((stat) => (
            <div key={stat.label} className="p-6 border border-[#5A4A6E]/30 bg-[#1A1520]/30">
              <div className="text-4xl font-bold text-[#8B6BB5]" style={{ fontFamily: "'Crimson Pro', serif" }}>
                {stat.value}
              </div>
              <div className="text-xs font-mono text-[#A098A8] uppercase tracking-wider mt-2">
                {stat.label}
              </div>
            </div>
          ))}
        </section>

        {/* PEPs Highlight */}
        <section
          className={cn(
            "mb-20 p-8 border border-[#00FF41]/30 bg-[#0D1117]/80 transition-all duration-700 delay-800",
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          )}
        >
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="flex-shrink-0">
              <div className="w-24 h-24 border-2 border-[#00FF41] flex items-center justify-center bg-[#0D1117]">
                <span className="font-mono text-4xl text-[#00FF41]" style={{ fontFamily: 'Georgia, serif' }}>Ep</span>
              </div>
            </div>
            <div className="flex-1 text-center md:text-left">
              <h3 className="text-2xl font-bold text-[#00FF41] mb-2" style={{ fontFamily: "'Crimson Pro', serif" }}>
                PEPs: Enhancement Proposals
              </h3>
              <p className="text-[#A098A8] font-mono text-sm mb-4">
                The formal process for evolving the protocol. Browse proposals, contribute ideas,
                or track the roadmap. Every change starts here.
              </p>
              <a
                href="https://peps.pcp.sh"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 border border-[#00FF41]/50 text-[#00FF41] text-sm font-mono hover:bg-[#00FF41]/10 transition-colors"
              >
                Browse PEPs →
              </a>
            </div>
          </div>
        </section>

        {/* Back link */}
        <div className="text-center">
          <Link
            href="/elements"
            className="inline-flex items-center gap-2 text-sm font-mono text-[#A098A8] hover:text-[#8B6BB5] transition-colors"
          >
            <span className="text-lg">←</span>
            <span>View Full Ecosystem</span>
          </Link>
        </div>
      </div>

      {/* Decorative corner marks */}
      <div className="fixed top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-[#8B6BB5]/20 pointer-events-none" />
      <div className="fixed top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-[#8B6BB5]/20 pointer-events-none" />
      <div className="fixed bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-[#8B6BB5]/20 pointer-events-none" />
      <div className="fixed bottom-4 right-4 w-8 h-8 border-b-2 border-r-2 border-[#8B6BB5]/20 pointer-events-none" />

      {/* Footer */}
      <Footer />
    </div>
  )
}
