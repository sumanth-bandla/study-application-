import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Menu, Search, Bell, Sun, Moon, Flame, Settings, LogOut, User, CheckCheck, Timer,
} from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { Avatar } from '@/components/ui'
import { GlobalSearch } from '@/components/GlobalSearch'
import { streakInfo } from '@/lib/analytics'
import { cn } from '@/lib/utils'
import type { AppNotification } from '@/types'

function LiveClock() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <div className="hidden flex-col items-end leading-tight xl:flex">
      <span className="font-mono text-[13px] font-bold tabular-nums text-slate-800 dark:text-white">
        {now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
      </span>
      <span className="text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
        {now.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
      </span>
    </div>
  )
}

const NOTIF_ROUTE: Record<AppNotification['type'], string> = {
  exam: '/exams',
  revision: '/revision',
  streak: '/dashboard',
  session: '/timer',
  system: '/dashboard',
  career: '/career',
}

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const { user, data, logout, toggleTheme, mutate } = useStore()
  const navigate = useNavigate()
  const [searchOpen, setSearchOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const notifRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  const unread = data?.notifications.filter((n) => !n.read).length ?? 0
  const streak = data ? streakInfo(data).current : 0
  const isDark = data?.settings.theme === 'dark'

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false)
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const markAllRead = () => mutate((d) => d.notifications.forEach((n) => { n.read = true }))

  const openNotification = (n: AppNotification) => {
    mutate((d) => {
      const target = d.notifications.find((x) => x.id === n.id)
      if (target) target.read = true
    })
    setNotifOpen(false)
    navigate(NOTIF_ROUTE[n.type] ?? '/dashboard')
  }

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/75 backdrop-blur-2xl dark:border-white/[0.07] dark:bg-ink-900/70">
        <div className="flex h-16 items-center gap-2.5 px-4 sm:gap-3 sm:px-6 lg:px-8">
          <button className="icon-btn lg:hidden" onClick={onMenu} aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>

          <button
            onClick={() => setSearchOpen(true)}
            className="group flex h-10 flex-1 items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white/70 px-3.5 text-sm text-slate-400 transition hover:border-brand-400/60 hover:shadow-sm dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-brand-400/40 sm:max-w-md"
          >
            <Search className="h-4 w-4" />
            <span className="hidden flex-1 text-left sm:inline">Search topics, code, projects…</span>
            <span className="flex-1 text-left sm:hidden">Search…</span>
            <kbd className="hidden rounded-md border border-slate-300/80 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-500 group-hover:border-brand-300 dark:border-white/15 dark:bg-white/5 dark:text-slate-400 sm:inline">Ctrl K</kbd>
          </button>

          <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
            <LiveClock />

            <div className="hidden items-center gap-1.5 rounded-xl border border-orange-400/30 bg-orange-500/10 px-2.5 py-1.5 text-xs font-bold text-orange-600 dark:text-orange-300 sm:flex" title="Current study streak">
              <Flame className="h-4 w-4" /> {streak}
            </div>

            <button className="icon-btn" onClick={() => navigate('/timer')} title="Open timer">
              <Timer className="h-5 w-5" />
            </button>

            <button className="icon-btn" onClick={toggleTheme} title="Toggle theme" aria-label="Toggle theme">
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button className="icon-btn relative" onClick={() => setNotifOpen((v) => !v)} title="Notifications" aria-label="Notifications">
                <Bell className="h-5 w-5" />
                {unread > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white ring-2 ring-white dark:ring-ink-900">
                    {unread > 9 ? '9+' : unread}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-[min(92vw,380px)] origin-top-right animate-scale-in overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-ink-850">
                  <div className="flex items-center justify-between border-b border-slate-200/70 px-4 py-3 dark:border-white/[0.07]">
                    <p className="font-display text-sm font-bold text-slate-900 dark:text-white">Notifications</p>
                    <button onClick={markAllRead} className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-600 hover:underline dark:text-brand-300">
                      <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                    </button>
                  </div>
                  <div className="max-h-[60vh] overflow-y-auto">
                    {(data?.notifications ?? []).slice(0, 20).map((n) => (
                      <button
                        key={n.id}
                        onClick={() => openNotification(n)}
                        className={cn('flex w-full gap-3 border-b border-slate-100 px-4 py-3 text-left transition hover:bg-brand-50/60 dark:border-white/[0.05] dark:hover:bg-white/[0.04]', !n.read && 'bg-brand-50/50 dark:bg-brand-500/[0.07]')}
                      >
                        <span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', n.read ? 'bg-slate-300 dark:bg-slate-600' : 'bg-gradient-to-r from-brand-500 to-fuchsia-500')} />
                        <span className="min-w-0">
                          <span className="block truncate text-[13px] font-bold text-slate-800 dark:text-slate-100">{n.title}</span>
                          <span className="mt-0.5 line-clamp-2 block text-xs leading-5 text-slate-500 dark:text-slate-400">{n.body}</span>
                          <span className="mt-1 block text-[10px] font-medium text-slate-400">{new Date(n.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                        </span>
                      </button>
                    ))}
                    {(!data || data.notifications.length === 0) && (
                      <p className="px-4 py-10 text-center text-sm text-slate-500">You’re all caught up 🎉</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile menu */}
            <div className="relative" ref={menuRef}>
              <button onClick={() => setMenuOpen((v) => !v)} className="ml-0.5 rounded-2xl transition hover:ring-2 hover:ring-brand-400/50" aria-label="Account menu">
                <Avatar name={user?.name ?? 'S'} color={user?.avatarColor} size={38} />
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-56 origin-top-right animate-scale-in overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-2xl dark:border-white/10 dark:bg-ink-850">
                  <div className="border-b border-slate-100 px-3 py-2.5 dark:border-white/[0.07]">
                    <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{user?.name}</p>
                    <p className="truncate text-xs text-slate-500">{user?.email}</p>
                  </div>
                  <button onClick={() => { setMenuOpen(false); navigate('/settings') }} className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.07]">
                    <User className="h-4 w-4" /> Profile & Settings
                  </button>
                  <button onClick={() => { setMenuOpen(false); navigate('/settings') }} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.07]">
                    <Settings className="h-4 w-4" /> Preferences
                  </button>
                  <button onClick={() => { logout(); navigate('/login') }} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10">
                    <LogOut className="h-4 w-4" /> Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>
      <GlobalSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  )
}
