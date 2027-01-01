import { NavLink, useNavigate } from 'react-router-dom'
import { X, Flame, LogOut, Sparkles } from 'lucide-react'
import { NAV_GROUPS } from '@/components/nav'
import { Logo } from '@/components/Logo'
import { Avatar } from '@/components/ui'
import { Icon } from '@/components/Icon'
import { useStore } from '@/store/StoreContext'
import { useTimer } from '@/store/TimerContext'
import { todayMinutes, streakInfo } from '@/lib/analytics'
import { cn, formatHours } from '@/lib/utils'

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, data, logout } = useStore()
  const { active } = useTimer()
  const navigate = useNavigate()

  const mins = data ? todayMinutes(data) : 0
  const goal = data?.settings.dailyGoalMinutes ?? 240
  const streak = data ? streakInfo(data).current : 0
  const goalPct = Math.min(100, Math.round((mins / goal) * 100))

  return (
    <>
      {/* Mobile overlay */}
      <div
        className={cn(
          'fixed inset-0 z-40 bg-ink-950/70 backdrop-blur-sm transition-opacity lg:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={onClose}
      />
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-white/[0.07] bg-gradient-to-b from-ink-950 via-ink-900 to-ink-950 transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {/* Decorative glow */}
        <div className="pointer-events-none absolute -top-20 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-brand-600/25 blur-3xl" />

        <div className="relative flex items-center justify-between px-5 pb-4 pt-5">
          <button onClick={() => navigate('/')} className="transition-transform hover:scale-[1.03]">
            <Logo />
          </button>
          <button className="icon-btn text-slate-400 hover:bg-white/10 hover:text-white lg:hidden" onClick={onClose} aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="relative flex-1 space-y-5 overflow-y-auto px-3.5 pb-4 no-scrollbar">
          {NAV_GROUPS.map((group) => (
            <div key={group.title}>
              <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">{group.title}</p>
              <div className="space-y-1">
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={onClose}
                    className={({ isActive }) => cn('nav-item group', isActive && 'nav-item-active')}
                  >
                    {({ isActive }) => (
                      <>
                        <Icon name={item.icon} className={cn('h-[18px] w-[18px] shrink-0', isActive ? 'text-white' : 'text-slate-400 group-hover:text-brand-300')} />
                        <span className="flex-1 truncate">{item.label}</span>
                        {item.to === '/timer' && active && (
                          <span className="live-dot h-2 w-2 rounded-full bg-emerald-400 text-emerald-400" />
                        )}
                        {item.to === '/teacher' && (
                          <Sparkles className="h-3.5 w-3.5 text-fuchsia-400/80" />
                        )}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* Daily goal mini card */}
        <div className="relative mx-3.5 mb-3 rounded-2xl border border-white/[0.08] bg-white/[0.05] p-3.5">
          <div className="mb-2 flex items-center justify-between text-[11px] font-semibold">
            <span className="text-slate-300">Today’s focus</span>
            <span className="text-brand-300">{formatHours(mins)} / {formatHours(goal)}</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-brand-500 to-fuchsia-500 transition-all duration-700" style={{ width: `${goalPct}%` }} />
          </div>
          <div className="mt-2.5 flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-orange-300">
              <Flame className="h-3.5 w-3.5" /> {streak}-day streak
            </span>
            <button
              onClick={() => navigate('/timer')}
              className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-white/20"
            >
              Start
            </button>
          </div>
        </div>

        {/* User */}
        <div className="relative flex items-center gap-2.5 border-t border-white/[0.07] px-4 py-3.5">
          <Avatar name={user?.name ?? 'Student'} color={user?.avatarColor} size={38} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-bold text-white">{user?.name ?? 'Student'}</p>
            <p className="truncate text-[11px] text-slate-400">{user?.email}</p>
          </div>
          <button
            className="icon-btn text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
            title="Log out"
            onClick={() => { logout(); navigate('/login') }}
          >
            <LogOut className="h-[18px] w-[18px]" />
          </button>
        </div>
      </aside>
    </>
  )
}
