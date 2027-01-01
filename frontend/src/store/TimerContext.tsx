import React, {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
} from 'react'
import type { ActiveTimer, StudySession, TimerMode, TimerPhase } from '@/types'
import { useStore } from '@/store/StoreContext'
import { uid, toISODate } from '@/lib/utils'

const timerKey = (userId: string) => `studyos_active_timer_v1_${userId}`

export interface StartOptions {
  mode: TimerMode
  phase?: TimerPhase
  plannedMinutes?: number
  productive?: boolean
  subjectId?: string
  topicId?: string
  challengeId?: string
  label?: string
  cycle?: number
}

interface TimerContextValue {
  active: ActiveTimer | null
  elapsedMs: number
  start: (opts: StartOptions) => void
  pause: () => void
  resume: () => void
  stop: (note?: string) => StudySession | null
  discard: () => void
  /** Add/subtract planned minutes (countdown) before starting. */
  setPlannedMinutes: (mins: number) => void
}

const TimerContext = createContext<TimerContextValue | null>(null)

function beep(frequency = 880, duration = 0.18) {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new Ctx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.value = frequency
    osc.type = 'sine'
    gain.gain.setValueAtTime(0.0001, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration)
    osc.start()
    osc.stop(ctx.currentTime + duration + 0.02)
    osc.onended = () => ctx.close()
  } catch {
    /* audio not available */
  }
}

function loadTimer(userId: string | null): ActiveTimer | null {
  if (!userId) return null
  try {
    const raw = localStorage.getItem(timerKey(userId))
    if (!raw) return null
    const t = JSON.parse(raw) as ActiveTimer
    // Crash recovery: count only time until the last persisted heartbeat.
    if (t.status === 'running' && t.runStartedAt != null) {
      const last = t.lastTickAt || t.runStartedAt
      t.baseMs += Math.max(0, last - t.runStartedAt)
      t.status = 'paused'
      t.runStartedAt = null
    }
    return t
  } catch {
    return null
  }
}

export function TimerProvider({ children }: { children: React.ReactNode }) {
  const { user, data, mutate } = useStore()
  const userId = user?.id ?? null
  const [active, setActive] = useState<ActiveTimer | null>(() => loadTimer(userId))
  const [now, setNow] = useState(Date.now())
  const activeRef = useRef<ActiveTimer | null>(active)
  activeRef.current = active
  const completingRef = useRef(false)

  // Load the correct timer when the account changes.
  useEffect(() => {
    setActive(loadTimer(userId))
  }, [userId])

  // Persist timer state (refresh recovery).
  useEffect(() => {
    if (!userId) return
    if (active) localStorage.setItem(timerKey(userId), JSON.stringify(active))
    else localStorage.removeItem(timerKey(userId))
  }, [active, userId])

  // High-frequency clock for the UI.
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(id)
  }, [])

  const elapsedMs = useMemo(() => {
    if (!active) return 0
    return active.baseMs + (active.status === 'running' && active.runStartedAt != null ? Math.max(0, now - active.runStartedAt) : 0)
  }, [active, now])

  // Heartbeat: persist lastTickAt every ~3s while running.
  useEffect(() => {
    if (!active || active.status !== 'running') return
    const id = window.setInterval(() => {
      setActive((prev) => (prev ? { ...prev, lastTickAt: Date.now() } : prev))
    }, 3000)
    return () => window.clearInterval(id)
  }, [active?.status, active?.mode])

  const pushNotification = useCallback((type: 'session' | 'streak', title: string, body: string) => {
    mutate((d) => {
      d.notifications.unshift({
        id: uid('ntf'), type, title, body, at: new Date().toISOString(), read: false,
      })
      if (d.notifications.length > 60) d.notifications.length = 60
    })
  }, [mutate])

  const saveSession = useCallback((t: ActiveTimer, durationMs: number, note?: string): StudySession | null => {
    const durationSec = Math.round(durationMs / 1000)
    if (durationSec < 5) return null
    const end = new Date()
    const start = new Date(end.getTime() - durationMs)
    const session: StudySession = {
      id: uid('ses'),
      date: toISODate(start),
      startedAt: start.toISOString(),
      endedAt: end.toISOString(),
      durationSec,
      productive: t.productive,
      kind: t.mode === 'pomodoro' ? 'pomodoro' : t.mode,
      subjectId: t.subjectId,
      topicId: t.topicId,
      challengeId: t.challengeId,
      note,
      pomodoroCycle: t.mode === 'pomodoro' && t.phase === 'focus' ? t.cycle : undefined,
    }
    mutate((d) => {
      d.sessions.push(session)
      // Keep sessions sorted by start time.
      d.sessions.sort((a, b) => a.startedAt.localeCompare(b.startedAt))
    })
    return session
  }, [mutate])

  const start = useCallback((opts: StartOptions) => {
    // Prevent duplicate concurrent timers.
    if (activeRef.current) return
    const plannedMs = opts.plannedMinutes ? opts.plannedMinutes * 60_000 : undefined
    const t: ActiveTimer = {
      mode: opts.mode,
      phase: opts.phase ?? (opts.mode === 'pomodoro' ? 'focus' : 'free'),
      status: 'running',
      baseMs: 0,
      runStartedAt: Date.now(),
      lastTickAt: Date.now(),
      plannedMs,
      cycle: opts.cycle ?? 1,
      productive: opts.productive ?? true,
      subjectId: opts.subjectId,
      topicId: opts.topicId,
      challengeId: opts.challengeId,
      label: opts.label,
    }
    completingRef.current = false
    setActive(t)
    beep(660, 0.1)
  }, [])

  const pause = useCallback(() => {
    setActive((prev) => {
      if (!prev || prev.status !== 'running' || prev.runStartedAt == null) return prev
      const baseMs = prev.baseMs + (Date.now() - prev.runStartedAt)
      return { ...prev, status: 'paused', baseMs, runStartedAt: null }
    })
  }, [])

  const resume = useCallback(() => {
    setActive((prev) => {
      if (!prev || prev.status !== 'paused') return prev
      return { ...prev, status: 'running', runStartedAt: Date.now(), lastTickAt: Date.now() }
    })
  }, [])

  const stop = useCallback((note?: string): StudySession | null => {
    const t = activeRef.current
    if (!t) return null
    const finalMs = t.baseMs + (t.status === 'running' && t.runStartedAt != null ? Date.now() - t.runStartedAt : 0)
    const session = saveSession(t, finalMs, note)
    setActive(null)
    completingRef.current = false
    return session
  }, [saveSession])

  const discard = useCallback(() => {
    setActive(null)
    completingRef.current = false
  }, [])

  const setPlannedMinutes = useCallback((mins: number) => {
    setActive((prev) => (prev ? { ...prev, plannedMs: mins * 60_000 } : prev))
  }, [])

  // ---- Pomodoro / countdown auto-completion --------------------------------
  useEffect(() => {
    if (!active || active.status !== 'running' || !active.plannedMs) return
    if (elapsedMs < active.plannedMs || completingRef.current) return
    completingRef.current = true

    const t = active
    if (t.mode === 'pomodoro' && t.phase === 'focus') {
      // Complete a focus block: save the full planned block.
      saveSession(t, t.plannedMs ?? 0, `Pomodoro #${t.cycle} completed`)
      beep(988, 0.25)
      beep(1319, 0.3)
      const cycles = data?.settings.pomodoroCycles ?? 4
      const isLong = t.cycle % cycles === 0
      const breakMin = isLong ? data?.settings.pomodoroLong ?? 15 : data?.settings.pomodoroShort ?? 5
      pushNotification('session', 'Focus block complete 🎉', `Time for a ${isLong ? 'long' : 'short'} break (${breakMin} min).`)
      setActive({
        ...t,
        phase: isLong ? 'long' : 'short',
        status: 'running',
        baseMs: 0,
        runStartedAt: Date.now(),
        lastTickAt: Date.now(),
        plannedMs: breakMin * 60_000,
        productive: false,
      })
      // allow next completion after state settles
      window.setTimeout(() => { completingRef.current = false }, 500)
    } else if (t.mode === 'pomodoro' && (t.phase === 'short' || t.phase === 'long')) {
      beep(784, 0.2)
      pushNotification('session', 'Break over ⏰', 'Start the next focus block when you are ready.')
      const nextCycle = t.phase === 'long' ? 1 : t.cycle + 1
      setActive({
        ...t,
        phase: 'focus',
        status: 'paused',
        baseMs: 0,
        runStartedAt: null,
        lastTickAt: Date.now(),
        plannedMs: (data?.settings.pomodoroFocus ?? 25) * 60_000,
        productive: true,
        cycle: nextCycle,
      })
      window.setTimeout(() => { completingRef.current = false }, 500)
    } else {
      // Plain countdown / focus timer completed.
      saveSession(t, t.plannedMs ?? 0, t.label ?? 'Countdown completed')
      beep(880, 0.3)
      pushNotification('session', 'Timer complete ⏱️', t.label ? `“${t.label}” finished and was saved.` : 'Your study session was saved.')
      setActive(null)
      completingRef.current = false
    }
  }, [elapsedMs, active, data?.settings, saveSession, pushNotification])

  // Live document title with remaining time.
  useEffect(() => {
    const base = 'StudyOS · AI Study & Career Manager'
    if (active && active.plannedMs) {
      const remain = Math.max(0, active.plannedMs - elapsedMs)
      const mm = Math.floor(remain / 60000)
      const ss = Math.floor((remain % 60000) / 1000)
      document.title = `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')} · StudyOS`
    } else if (active) {
      const mm = Math.floor(elapsedMs / 60000)
      const ss = Math.floor((elapsedMs % 60000) / 1000)
      document.title = `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')} · StudyOS`
    } else {
      document.title = base
    }
    return () => { document.title = base }
  }, [active, elapsedMs])

  const value = useMemo<TimerContextValue>(() => ({
    active, elapsedMs, start, pause, resume, stop, discard, setPlannedMinutes,
  }), [active, elapsedMs, start, pause, resume, stop, discard, setPlannedMinutes])

  return <TimerContext.Provider value={value}>{children}</TimerContext.Provider>
}

export function useTimer(): TimerContextValue {
  const ctx = useContext(TimerContext)
  if (!ctx) throw new Error('useTimer must be used inside TimerProvider')
  return ctx
}
