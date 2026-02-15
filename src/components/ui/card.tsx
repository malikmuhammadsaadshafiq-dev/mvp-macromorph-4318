'use client'

import { cn } from '@/lib/utils'
import { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  hover?: boolean
}

export function Card({ children, className, hover = false }: CardProps) {
  return (
    <div className={cn(
      'bg-[var(--bg-raised)] border border-[var(--border-default)] rounded-xl p-4',
      hover && 'transition-all duration-200 hover:bg-[var(--bg-hover)] hover:border-[var(--border-strong)] cursor-pointer',
      className
    )}>
      {children}
    </div>
  )
}