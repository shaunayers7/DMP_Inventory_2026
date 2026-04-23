import { ReactNode } from 'react'
import type { FilamentStatus } from '@/types'

interface BadgeProps {
  children: ReactNode
  variant?: FilamentStatus | 'info' | 'warning'
}

const variantClasses: Record<string, string> = {
  sealed: 'bg-sky-900 text-sky-300 border border-sky-700',
  partial: 'bg-green-900 text-green-300 border border-green-700',
  low: 'bg-yellow-900 text-yellow-300 border border-yellow-700',
  empty: 'bg-slate-700 text-slate-400 border border-slate-600',
  info: 'bg-slate-700 text-slate-300 border border-slate-600',
  warning: 'bg-orange-900 text-orange-300 border border-orange-700',
}

export function Badge({ children, variant = 'info' }: BadgeProps) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${variantClasses[variant] ?? variantClasses.info}`}>
      {children}
    </span>
  )
}

export function StatusBadge({ status }: { status: FilamentStatus }) {
  const labels: Record<FilamentStatus, string> = {
    sealed: 'Sealed',
    partial: 'In Use',
    low: 'Low',
    empty: 'Empty',
  }
  return <Badge variant={status}>{labels[status]}</Badge>
}
