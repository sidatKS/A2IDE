'use client'
import { signOut, useSession } from 'next-auth/react'
import { Bell, LogOut, Zap, GitBranch } from 'lucide-react'
import { ThemeToggle } from '@/components/ui/ThemeToggle'

export function TopBar() {
  const { data: session } = useSession()
  const orgId = (session?.user as any)?.orgId ?? 'workspace'

  return (
    <header className="h-10 flex items-center justify-between px-4 bg-ide-surface border-b border-ide-border shrink-0">
      {/* Left — branding + context */}
      <div className="flex items-center gap-3 text-xs">
        <div className="flex items-center gap-1.5 text-ide-muted">
          <Zap size={12} className="text-brand-green" />
          <span className="font-medium text-ide-text">A2IDE</span>
        </div>
        <span className="text-ide-border">|</span>
        <div className="flex items-center gap-1.5 text-ide-muted">
          <GitBranch size={12} />
          <span>epic/phase1-ide-shell-auth</span>
        </div>
        <span className="text-ide-border">|</span>
        <span className="text-brand-green/80">{orgId}</span>
      </div>

      {/* Right — actions + user */}
      <div className="flex items-center gap-1">
        <ThemeToggle />
        <button className="w-8 h-8 flex items-center justify-center text-ide-muted hover:text-ide-text hover:bg-white/5 rounded-lg transition-colors">
          <Bell size={14} />
        </button>
        <div className="flex items-center gap-2 ml-2 pl-2 border-l border-ide-border">
          {session?.user?.image && (
            <img src={session.user.image} alt="" className="w-6 h-6 rounded-full ring-1 ring-ide-border" />
          )}
          <span className="text-xs text-ide-muted hidden sm:block">{session?.user?.name}</span>
          <button
            onClick={() => signOut()}
            className="w-7 h-7 flex items-center justify-center text-ide-muted hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
            title="Sign out"
          >
            <LogOut size={13} />
          </button>
        </div>
      </div>
    </header>
  )
}
