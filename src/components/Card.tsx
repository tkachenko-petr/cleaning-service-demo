import type { ReactNode } from 'react'

type CardProps = {
  children: ReactNode
  className?: string
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <article className={`rounded-card border border-card-border bg-surface p-5 shadow-card sm:p-7 ${className}`}>
      {children}
    </article>
  )
}
