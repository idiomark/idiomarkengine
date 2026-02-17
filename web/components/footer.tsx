'use client'

import Image from 'next/image'

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="mt-20 py-8">
      <div className="max-w-6xl mx-auto px-4 flex flex-col items-center justify-center gap-3">
        <div className="relative w-8 h-8">
          <Image
            src="/brand/logos/pcp.bl.gld.png"
            alt="PCP"
            fill
            className="object-contain"
          />
        </div>
        <span className="text-xs text-muted-foreground font-mono">
          © {currentYear} PCP Protocol
        </span>
      </div>
    </footer>
  )
}
