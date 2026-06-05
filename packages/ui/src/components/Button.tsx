import { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'ghost' | 'danger'

const variants: Record<Variant, string> = {
  primary: 'bg-brand-green/10 border-brand-green/30 text-brand-green hover:bg-brand-green/20',
  ghost:   'bg-transparent border-ide-border text-ide-muted hover:text-ide-text hover:bg-white/5',
  danger:  'bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  variant?: Variant
  size?: 'sm' | 'md'
}

export function Button({ children, variant = 'ghost', size = 'md', className = '', ...props }: ButtonProps) {
  const sz = size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm'
  return (
    <button
      className={`inline-flex items-center gap-1.5 border rounded-lg font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${sz} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
