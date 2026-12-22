import type { HTMLAttributes, MouseEvent, ReactNode } from 'react'

interface SpotlightCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  className?: string
}

export function SpotlightCard({ children, className = '', onMouseMove, ...rest }: SpotlightCardProps) {
  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`)
    onMouseMove?.(e)
  }

  return (
    <div
      onMouseMove={handleMouseMove}
      className={`spotlight-card rounded-2xl ${className}`}
      {...rest}
    >
      {children}
    </div>
  )
}
