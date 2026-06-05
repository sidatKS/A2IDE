import { ReactNode } from 'react'

type Variant = 'green' | 'teal' | 'amber' | 'red' | 'gray'

const variants: Record<Variant, string> = {
  green: 'bg-green-500/10 text-green-400 border-green-500/20',
  teal:  'bg-teal-500/10 text-teal-400 border-teal-500/20',
  amber: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  red:   'bg-red-500/10 text-red-400 border-red-500/20',
  gray:  'bg-white/5 text-gray-400 border-white/10',
}

export function Badge({ children, variant = 'gray' }: { children: ReactNode; variant?: Variant }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border ${variants[variant]}`}>
      {children}
    </span>
  )
}
