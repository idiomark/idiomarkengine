interface GridFadeProps {
  position: 'top' | 'bottom'
  className?: string
}

export function GridFade({ position, className = '' }: GridFadeProps) {
  const maskClass = position === 'top'
    ? '[mask-image:linear-gradient(to_bottom,black_0%,transparent_70%)] [-webkit-mask-image:linear-gradient(to_bottom,black_0%,transparent_70%)]'
    : '[mask-image:linear-gradient(to_bottom,transparent_0%,black_60%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,black_60%)]'

  return (
    <div className={`absolute inset-0 archive-grid opacity-20 ${maskClass} ${className}`} />
  )
}
