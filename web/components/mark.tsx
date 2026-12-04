// Protocol whorl mark — same geometry as idiomark.org logo.svg.
// Arcs use currentColor (follows text color/theme); dot is always sepia.
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="Idiomark" className={className}>
      <circle cx="32" cy="32" r="6" fill="#C08A4E" className="dark:[fill:#D9A86A]" />
      <path d="M43.06 24.26A13.5 13.5 0 1 1 29.66 18.71" fill="none" stroke="currentColor" strokeWidth="6" />
      <path d="M9.45 23.79A24 24 0 1 1 27.83 55.64" fill="none" stroke="currentColor" strokeWidth="6" />
    </svg>
  )
}
