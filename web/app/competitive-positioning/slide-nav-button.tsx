'use client'

export function SlideNavButton({ id, title }: { id: number; title: string }) {
  return (
    <button
      onClick={() => document.getElementById(`slide-${id}`)?.scrollIntoView({ behavior: 'smooth' })}
      className="px-4 py-2 rounded-lg bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-primary transition-all text-sm"
    >
      {id}. {title}
    </button>
  )
}
