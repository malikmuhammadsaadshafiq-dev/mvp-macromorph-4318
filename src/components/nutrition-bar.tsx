'use client'

import { cn } from '@/lib/utils'

interface NutritionBarProps {
  label: string
  current: number
  target: number
  unit: string
  color?: 'orange' | 'green' | 'blue' | 'red'
}

export function NutritionBar({ label, current, target, unit, color = 'orange' }: NutritionBarProps) {
  const percentage = Math.min((current / target) * 100, 100)
  const colors = {
    orange: 'bg-gradient-to-r from-orange-400 to-rose-400',
    green: 'bg-[var(--color-success)]',
    blue: 'bg-blue-500',
    red: 'bg-[var(--color-error)]'
  }
  
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="font-medium text-[var(--text-primary)]">{label}</span>
        <span className="text-[var(--text-secondary)]">
          {current.toFixed(1)} / {target} {unit}
        </span>
      </div>
      <div className="h-2 bg-[var(--bg-hover)] rounded-full overflow-hidden">
        <div 
          className={cn("h-full transition-all duration-500 ease-out", colors[color])}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}