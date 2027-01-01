import { useNavigate } from 'react-router-dom'
import { Pause, Play, Square, Timer as TimerIcon, Maximize2 } from 'lucide-react'
import { useTimer } from '@/store/TimerContext'
import { getSubject } from '@/data/subjects'
import { formatClock, cn } from '@/lib/utils'

export function TimerDock() {
  const { active, elapsedMs, pause, resume, stop } = useTimer()
  const navigate = useNavigate()
  if (!active) return null

  const planned = active.plannedMs
  const pct = planned ? Math.min(100, (elapsedMs / planned) * 100) : 0
  const display = planned ? Math.max(0, planned - elapsedMs) : elapsedMs
  const subject = getSubject(active.subjectId)
  const phaseLabel =
    active.mode === 'pomodoro'
      ? active.phase === 'focus'
        ? `Focus · #${active.cycle}`
        : active.phase === 'short'
          ? 'Short break'
          : 'Long break'
      : active.mode === 'countdown'
        ? 'Countdown'
        : active.mode === 'stopwatch'
          ? 'Stopwatch'
          : 'Focus session'

  return (
    <div className="timer-dock fixed bottom-4 right-4 z-[70] w-[min(340px,calc(100vw-2rem))] animate-scale-in">
      <div className="overflow-hidden rounded-2xl border border-white/15 bg-ink-900/90 shadow-2xl shadow-brand-900/40 backdrop-blur-2xl">
        <div className="h-1 w-full bg-white/10">
          <div
            className={cn('h-full transition-[width] duration-500', active.phase !== 'focus' && active.mode === 'pomodoro' ? 'bg-gradient-to-r from-emerald-400 to-teal-400' : 'bg-gradient-to-r from-cyan-400 via-brand-500 to-fuchsia-500')}
            style={{ width: planned ? `${pct}%` : '100%' }}
          />
        </div>
        <div className="flex items-center gap-3 p-3.5">
          <button
            onClick={() => navigate('/timer')}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-fuchsia-600 text-white shadow-glow transition hover:scale-105"
            title="Open timer"
          >
            <TimerIcon className="h-5 w-5" />
          </button>
          <button onClick={() => navigate('/timer')} className="min-w-0 flex-1 text-left">
            <p className="truncate text-[11px] font-bold uppercase tracking-wider text-brand-300">{phaseLabel}</p>
            <p className="font-mono text-xl font-bold tabular-nums text-white">{formatClock(display)}</p>
            <p className="truncate text-[11px] text-slate-400">{active.label ?? subject?.name ?? 'General study'}</p>
          </button>
          <div className="flex shrink-0 items-center gap-1">
            {active.status === 'running' ? (
              <button className="icon-btn text-white hover:bg-white/15" onClick={pause} title="Pause">
                <Pause className="h-5 w-5" />
              </button>
            ) : (
              <button className="icon-btn text-emerald-300 hover:bg-white/15" onClick={resume} title="Resume">
                <Play className="h-5 w-5" />
              </button>
            )}
            <button
              className="icon-btn text-rose-300 hover:bg-rose-500/20"
              onClick={() => stop()}
              title="Stop & save session"
            >
              <Square className="h-4.5 w-4.5 fill-current" />
            </button>
            <button className="icon-btn text-slate-300 hover:bg-white/15" onClick={() => navigate('/timer')} title="Expand">
              <Maximize2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
