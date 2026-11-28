'use client'

import Image from 'next/image'
import Link from 'next/link'

export function Footer() {
  return (
    <footer className="mt-10 py-6 relative z-10">
      {/* Grid background - only in footer area */}
      <div
        className="absolute inset-0 archive-grid opacity-15 pointer-events-none"
        style={{
          maskImage: `
            linear-gradient(to bottom,
              transparent 0%,
              black 40%,
              black 100%
            )
          `,
          WebkitMaskImage: `
            linear-gradient(to bottom,
              transparent 0%,
              black 40%,
              black 100%
            )
          `
        }}
      />
      <div className="relative max-w-6xl mx-auto px-4 flex flex-col items-center justify-center gap-3">
        <Link href="/" className="group">
          <div className="relative w-8 h-8 opacity-40 group-hover:opacity-70 transition-opacity duration-300">
            <Image
              src="/brand/logos/idiomark.icon.rust.png"
              alt="Idiomark"
              fill
              className="object-contain"
            />
          </div>
        </Link>
        <Link
          href="/gold-paper"
          className="font-mono text-xs tracking-wider bg-primary text-primary-foreground px-3 py-1 rounded-full hover:shadow-[0_0_12px_rgba(184,64,42,0.3)] transition-all"
        >
          GOLD
        </Link>
      </div>
    </footer>
  )
}
