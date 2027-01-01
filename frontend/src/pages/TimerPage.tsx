import { useMemo, useState } from 'react'
import {
  Play, Pause, Square, RotateCcw, Timer as TimerIcon, Hourglass, Watch,
  BrainCircuit, Plus, Trash2, Coffee, CheckCircle2, History,
} from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { useTimer } from '@/store/TimerContext'
import { Card, Button, Ring, Modal, Field, Input, Select, Badge, ConfirmModal } from '@/components/ui'
import { Icon } from '@/components/Icon'
import { effectiveSubjects } from '@/lib/subjectUtils'
import { todayMinutes, productiveSessions } from '@/lib/analytics'
import { formatClock, formatDuration, formatDateTime, toISODate, uid, cn } from '@/lib/utils'
import type { StudySession } from '@/types'

type ModeTab = 'pomodoro' | 'focus' | 'stopwatch' | 'countdown'

export default function TimerPage() {
  const { data, mutate } = useStore()
  const timer = useTimer()
  const [mode, setMode] = useState<ModeTab>('pomodoro')
  const [focusMins, setFocusMins] = useState(45)
  const [countMins, setCountMins] = useState(15)
  const [subjectId, setSubjectId] = useState('')
  const [topicId, setTopicId] = useState('')
  const [label, setLabel] = useState('')
  const [logOpen, setLogOpen] = useState(false)
  const [deleteSession, setDeleteSession] = useState<string | null>(null)

  const subjects = useMemo(() => (data ? effectiveSubjects(data) : []), [data])
  const subject = subjects.find((s) => s.id === subjectId)
  const topicOptions = subject?.units.flatMap((u) => u.topics) ?? []

  if (!data) return null
  const settings = data.settings
  const active = timer.active
  const elapsed = timer.elapsedMs
  const planned = active?.plannedMs
  const remain = planned ? Math.max(0, planned - elapsed) : elapsed
  const progress = planned ? Math.min(100, (elapsed / planned) * 100) : 100

  const today = toISODate()
  const todays = productiveSessions(data).filter((s) => s.date === today)
  const todayTotal = todayMinutes(data)
  const pomodorosToday = todays.filter((s) => s.kind === 'pomodoro').length
  const weekTotal = productiveSessions(data).filter((s) => s.date >= new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10)).reduce((n, s) => n + s.durationSec, 0)

  const startTimer = () => {
    const common = { subjectId: subjectId || undefined, topicId: topicId || undefined, label: label || undefined }
    if (mode === 'pomodoro') {
      timer.start({ ...common, mode: 'pomodoro', phase: 'focus', plannedMinutes: settings.pomodoroFocus, cycle: 1, productive: true })
    } else if (mode === 'focus') {
      timer.start({ ...common, mode: 'focus', plannedMinutes: focusMins, productive: true })
    } else if (mode === 'countdown') {
      timer.start({ ...common, mode: 'countdown', plannedMinutes: countMins, productive: true })
    } else {
      timer.start({ ...common, mode: 'stopwatch', productive: true })
    }
  }

  const sessions = [...data.sessions].sort((a, b) => b.startedAt.localeCompare(a.startedAt)).slice(0, 40)

  const saveManual = (s: Omit<StudySession, 'id'>) => {
    mutate((d) => { d.sessions.push({ ...s, id: uid('ses') }); d.sessions.sort((a, b) => a.startedAt.localeCompare(b.startedAt)) })
  }

  const modeTabs: Array<{ id: ModeTab; label: string; icon: any }> = [
    { id: 'pomodoro', label: 'Pomodoro', icon: BrainCircuit },
    { id: 'focus', label: 'Focus', icon: TimerIcon },
    { id: 'stopwatch', label: 'Stopwatch', icon: Watch },
    { id: 'countdown', label: 'Countdown', icon: Hourglass },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Study Timer</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Accurate sessions with crash recovery. Breaks are never counted as productive time.</p>
        </div>
        <Button variant="secondary" icon={Plus} onClick={() => setLogOpen(true)}>Log past session</Button>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.1fr_1fr]">
        {/* Timer card */}
        <Card className="relative overflow-hidden p-6 sm:p-10">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand-500/15 blur-3xl" />
          <div className="relative flex flex-col items-center">
            {/* Mode tabs */}
            <div className="mb-8 grid w-full max-w-md grid-cols-4 gap-1 rounded-2xl bg-slate-100 p-1.5 dark:bg-white/[0.06]">
              {modeTabs.map((t) => (
                <button key={t.id} disabled={!!active} onClick={() => setMode(t.id)}
                  className={cn('flex flex-col items-center gap-1 rounded-xl py-2 text-[10.5px] font-bold transition sm:flex-row sm:justify-center sm:gap-1.5 sm:text-xs',
                    mode === t.id && !active ? 'bg-white text-brand-700 shadow-sm dark:bg-brand-600 dark:text-white' : 'text-slate-500 disabled:opacity-50')}>
                  <t.icon className="h-4 w-4" /> {t.label}
                </button>
              ))}
            </div>

            {/* Dial */}
            <div className="relative">
              <Ring value={active ? progress : mode === 'stopwatch' ? 100 : 0} size={280} stroke={14}
                color={active?.phase === 'short' || active?.phase === 'long' ? '#10b981' : '#6366f1'}>
                <div className="text-center">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">
                    {active
                      ? active.mode === 'pomodoro'
                        ? active.phase === 'focus' ? `Focus #${active.cycle}` : active.phase === 'short' ? 'Short break' : 'Long break'
                        : active.mode
                      : mode}
                  </p>
                  <p className="mt-1 font-mono text-[52px] font-bold leading-none tabular-nums text-slate-900 dark:text-white sm:text-[64px]">
                    {formatClock(active
                      ? remain
                      : mode === 'countdown' ? countMins * 60000
                      : mode === 'focus' ? focusMins * 60000
                      : settings.pomodoroFocus * 60000)}
                  </p>
                  <p className="mt-2 max-w-[200px] truncate text-xs font-semibold text-slate-500">
                    {active?.label ?? (subject ? `${subject.code}${topicId ? ' · topic' : ''}` : 'No subject linked')}
                  </p>
                </div>
              </Ring>
              {active?.status === 'running' && <span className="live-dot absolute right-8 top-8 h-3 w-3 rounded-full bg-emerald-500 text-emerald-500" />}
            </div>

            {/* Controls */}
            <div className="mt-8 flex items-center gap-3">
              {!active ? (
                <Button size="lg" className="min-w-[180px] py-3.5 text-base" icon={Play} onClick={startTimer}>Start session</Button>
              ) : (
                <>
                  {active.status === 'running' ? (
                    <Button size="lg" variant="secondary" className="min-w-[140px] py-3.5" icon={Pause} onClick={timer.pause}>Pause</Button>
                  ) : (
                    <Button size="lg" className="min-w-[140px] py-3.5" icon={Play} onClick={timer.resume}>Resume</Button>
                  )}
                  <Button size="lg" variant="danger" className="py-3.5" icon={Square} onClick={() => timer.stop()}>Stop & save</Button>
                  <Button size="lg" variant="ghost" className="!px-3" icon={RotateCcw} onClick={timer.discard} title="Discard without saving" />
                </>
              )}
            </div>
            {active && (
              <p className="mt-3 text-[11px] text-slate-400">
                {active.status === 'paused' ? 'Paused — time is not being counted.' : 'Running — this session survives a browser refresh.'}
              </p>
            )}

            {/* Configuration */}
            {!active && (
              <div className="mt-8 grid w-full max-w-2xl gap-3 sm:grid-cols-2">
                {mode === 'pomodoro' && (
                  <div className="rounded-2xl border border-slate-200 p-4 dark:border-white/10 sm:col-span-2">
                    <p className="mb-3 text-xs font-bold text-slate-600 dark:text-slate-300">Pomodoro durations (minutes)</p>
                    <div className="grid grid-cols-4 gap-2">
                      {([
                        ['Focus', 'pomodoroFocus'], ['Short', 'pomodoroShort'], ['Long', 'pomodoroLong'], ['Cycles', 'pomodoroCycles'],
                      ] as const).map(([label, key]) => (
                        <label key={key} className="text-center">
                          <span className="mb-1 block text-[10px] font-bold uppercase text-slate-400">{label}</span>
                          <Input type="number" min={1} value={settings[key]}
                            onChange={(e) => mutate((d) => { (d.settings as any)[key] = Math.max(1, Number(e.target.value) || 1) })}
                            className="px-2 text-center" />
                        </label>
                      ))}
                    </div>
                  </div>
                )}
                {mode === 'focus' && (
                  <Field label="Focus duration (minutes)">
                    <Input type="number" min={5} value={focusMins} onChange={(e) => setFocusMins(Math.max(5, Number(e.target.value) || 25))} />
                  </Field>
                )}
                {mode === 'countdown' && (
                  <Field label="Countdown (minutes)">
                    <Input type="number" min={1} value={countMins} onChange={(e) => setCountMins(Math.max(1, Number(e.target.value) || 10))} />
                  </Field>
                )}
                <Field label="Link subject">
                  <Select value={subjectId} onChange={(e) => { setSubjectId(e.target.value); setTopicId('') }}>
                    <option value="">General / no subject</option>
                    {subjects.map((s) => <option key={s.id} value={s.id}>{s.code} — {s.name}</option>)}
                  </Select>
                </Field>
                <Field label="Link topic (optional)">
                  <Select value={topicId} onChange={(e) => setTopicId(e.target.value)} disabled={!subject}>
                    <option value="">No specific topic</option>
                    {topicOptions.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
                  </Select>
                </Field>
                <Field label="Session label" className="sm:col-span-2">
                  <Input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Gradient descent practice" />
                </Field>
              </div>
            )}
          </div>
        </Card>

        {/* Stats + history */}
        <div className="space-y-5">
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Today', value: formatDuration(todayTotal * 60), icon: TimerIcon, color: 'text-brand-500 bg-brand-500/10' },
              { label: 'Pomodoros', value: String(pomodorosToday), icon: Coffee, color: 'text-rose-500 bg-rose-500/10' },
              { label: '7 days', value: formatDuration(weekTotal), icon: History, color: 'text-emerald-500 bg-emerald-500/10' },
            ].map((s) => (
              <Card key={s.label} className="p-4 text-center">
                <span className={cn('mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-xl', s.color)}><s.icon className="h-4.5 w-4.5" /></span>
                <p className="font-display text-base font-bold text-slate-900 dark:text-white">{s.value}</p>
                <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{s.label}</p>
              </Card>
            ))}
          </div>

          <Card className="flex max-h-[560px] flex-col p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-display text-[15px] font-bold text-slate-900 dark:text-white"><History className="h-4.5 w-4.5 text-brand-500" /> Session history</h3>
              <Badge color="slate">{sessions.length} recent</Badge>
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto pr-1">
              {sessions.length === 0 && (
                <div className="py-10 text-center">
                  <CheckCircle2 className="mx-auto mb-2 h-9 w-9 text-slate-300" />
                  <p className="text-sm text-slate-500">No sessions yet. Start your first timer!</p>
                </div>
              )}
              {sessions.map((s) => {
                const subj = subjects.find((x) => x.id === s.subjectId)
                return (
                  <div key={s.id} className="group flex items-center gap-3 rounded-2xl border border-slate-200/80 p-3 transition hover:border-brand-300/60 dark:border-white/[0.07]">
                    <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', s.productive ? 'bg-brand-500/10 text-brand-500' : 'bg-emerald-500/10 text-emerald-500')}>
                      <Icon name={s.kind === 'pomodoro' ? 'brain-circuit' : s.challengeId ? 'code-2' : 'clock'} className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-bold text-slate-800 dark:text-slate-100">
                        {subj?.code ?? (s.challengeId ? 'Coding Lab' : 'General study')}
                        {s.pomodoroCycle ? ` · Pomodoro ${s.pomodoroCycle}` : ''}
                      </p>
                      <p className="truncate text-[11px] text-slate-400">{formatDateTime(s.startedAt)}{s.note ? ` · ${s.note}` : ''}</p>
                    </div>
                    <span className="shrink-0 font-mono text-[13px] font-bold text-emerald-600 dark:text-emerald-400">{formatDuration(s.durationSec)}</span>
                    <button className="icon-btn h-8 w-8 opacity-0 transition group-hover:opacity-100 hover:text-rose-500" onClick={() => setDeleteSession(s.id)}><Trash2 className="h-4 w-4" /></button>
                  </div>
                )
              })}
            </div>
          </Card>
        </div>
      </div>

      <ManualSessionModal open={logOpen} onClose={() => setLogOpen(false)} subjects={subjects} onSave={saveManual} />
      <ConfirmModal open={!!deleteSession} onClose={() => setDeleteSession(null)} onConfirm={() => { mutate((d) => { d.sessions = d.sessions.filter((s) => s.id !== deleteSession) }); setDeleteSession(null) }} title="Delete session?" body="This removes the session and its contribution to analytics. This cannot be undone." confirmText="Delete" />
    </div>
  )
}

function ManualSessionModal({ open, onClose, subjects, onSave }: {
  open: boolean
  onClose: () => void
  subjects: ReturnType<typeof effectiveSubjects>
  onSave: (s: Omit<StudySession, 'id'>) => void
}) {
  const [date, setDate] = useState(toISODate())
  const [mins, setMins] = useState(30)
  const [subjectId, setSubjectId] = useState('')
  const [note, setNote] = useState('')

  const save = () => {
    const start = new Date(`${date}T19:00:00`)
    const end = new Date(start.getTime() + mins * 60000)
    onSave({
      date, startedAt: start.toISOString(), endedAt: end.toISOString(),
      durationSec: mins * 60, productive: true, kind: 'manual',
      subjectId: subjectId || undefined, note: note || undefined,
    })
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Log a past study session" subtitle="Useful when you studied without the timer"
      footer={<div className="flex justify-end gap-2"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={save} disabled={mins < 1}>Save session</Button></div>}>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Date"><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
          <Field label="Minutes"><Input type="number" min={1} value={mins} onChange={(e) => setMins(Number(e.target.value) || 0)} /></Field>
        </div>
        <Field label="Subject">
          <Select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
            <option value="">General</option>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.code} — {s.name}</option>)}
          </Select>
        </Field>
        <Field label="Note"><Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="What did you study?" /></Field>
      </div>
    </Modal>
  )
}
