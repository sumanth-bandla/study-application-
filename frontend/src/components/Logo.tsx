import { cn } from '@/lib/utils'

export function LogoMark({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={cn('shrink-0 drop-shadow-lg', className)} aria-hidden>
      <defs>
        <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6366f1" />
          <stop offset=".5" stopColor="#8b5cf6" />
          <stop offset="1" stopColor="#d946ef" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="17" fill="url(#logo-g)" />
      <path d="M32 13 L55 23.5 L32 34 L9 23.5 Z" fill="#fff" opacity=".96" />
      <path d="M19 29.2 V38.5 C19 41.6 24.8 44.5 32 44.5 C39.2 44.5 45 41.6 45 38.5 V29.2 L32 35.4 Z" fill="#fff" opacity=".82" />
      <path d="M55 23.5 V36.5" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <circle cx="55" cy="39.5" r="3.2" fill="#fde68a" stroke="#b45309" strokeWidth="1" />
    </svg>
  )
}

export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <LogoMark size={compact ? 34 : 40} />
      {!compact && (
        <div className="leading-none">
          <div className="font-display text-[19px] font-bold tracking-tight text-white">
            Study<span className="bg-gradient-to-r from-indigo-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">OS</span>
          </div>
          <div className="mt-1 text-[9.5px] font-bold uppercase tracking-[0.22em] text-indigo-300/80">AI Study Suite</div>
        </div>
      )}
    </div>
  )
}
