import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from '@/components/Sidebar'
import { Topbar } from '@/components/Topbar'
import { TimerDock } from '@/components/TimerDock'
import { ReminderEngine } from '@/components/ReminderEngine'
import { Onboarding } from '@/components/Onboarding'

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <div className="min-h-screen">
      <div className="app-bg" aria-hidden>
        <div className="bg-grid absolute inset-0" />
        <div className="orb left-[-120px] top-[-80px] h-[380px] w-[380px] bg-brand-500/40 animate-float-slow" />
        <div className="orb right-[-140px] top-[28%] h-[420px] w-[420px] bg-fuchsia-500/30 animate-float-slow" style={{ animationDelay: '-6s' }} />
        <div className="orb bottom-[-160px] left-[28%] h-[380px] w-[380px] bg-cyan-400/25 animate-float-slow" style={{ animationDelay: '-11s' }} />
      </div>

      <ReminderEngine />
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />

      <div className="lg:pl-[280px]">
        <Topbar onMenu={() => setMenuOpen(true)} />
        <main className="mx-auto w-full max-w-[1560px] px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-14">
          <Outlet />
        </main>
      </div>

      <TimerDock />
      <Onboarding />
    </div>
  )
}
