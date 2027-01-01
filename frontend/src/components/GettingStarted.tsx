import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  UserCog, BookOpen, GraduationCap, Timer, Code2, ListChecks, CalendarDays,
  CalendarClock, CheckCircle2, Circle, X, Rocket,
} from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { Card, Progress } from '@/components/ui'
import { cn } from '@/lib/utils'

/** Evidence-based onboarding checklist for new / low-activity accounts. */
export function GettingStarted() {
  const { user, data } = useStore()
  const navigate = useNavigate()
  const dismissKey = `studyos_checklist_dismissed_${user?.id ?? 'anon'}`
  const [dismissed, setDismissed] = useState(() => localStorage.getItem(dismissKey) === '1')

  if (!data || dismissed) return null

  const steps = [
    { icon: UserCog, title: 'Confirm your profile & goal', desc: 'College, branch, target role', done: !!data.profile.goal && data.profile.goal.length > 5, to: '/settings' },
    { icon: BookOpen, title: 'Set your active subjects & priority', desc: 'Activate/deactivate and star priority', done: data.subjectOverrides && Object.keys(data.subjectOverrides).length > 0, to: '/subjects' },
    { icon: GraduationCap, title: 'Study your first topic', desc: 'Open a topic → Study → Mark studied', done: Object.values(data.topicProgress).some((p) => p.completed), to: '/subjects' },
    { icon: Timer, title: 'Start a 25-min focus session', desc: 'Pomodoro saves real study time', done: data.sessions.length > 0, to: '/timer' },
    { icon: Code2, title: 'Solve your first challenge', desc: 'Python / JavaScript / SQL in-browser', done: data.submissions.length > 0, to: '/practice' },
    { icon: ListChecks, title: 'Take your first MCQ quiz', desc: '10 questions with explanations', done: data.quizAttempts.length > 0, to: '/practice?tab=mcq' },
    { icon: CalendarDays, title: 'Add an exam date', desc: 'Get an automatic revision plan', done: data.exams.length > 0, to: '/exams' },
    { icon: CalendarClock, title: 'Clear your first revision', desc: 'Rate a topic in Revision Center', done: data.revisions.some((r) => r.status === 'done'), to: '/revision' },
  ]

  const doneCount = steps.filter((s) => s.done).length
  if (doneCount >= 7) return null
  const pct = Math.round((doneCount / steps.length) * 100)

  const dismiss = () => { localStorage.setItem(dismissKey, '1'); setDismissed(true) }

  return (
    <Card className="relative overflow-hidden border-brand-400/30 p-5 sm:p-6">
      <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-brand-500/10 blur-3xl" />
      <button onClick={dismiss} className="icon-btn absolute right-3 top-3 z-10 h-8 w-8" title="Dismiss checklist">
        <X className="h-4 w-4" />
      </button>

      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-fuchsia-600 text-white shadow-glow">
            <Rocket className="h-6 w-6" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Getting started with StudyOS</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Complete these 8 steps and your entire learning system comes alive — {doneCount}/{steps.length} done.</p>
          </div>
        </div>
        <div className="flex items-center gap-3 sm:w-56">
          <Progress value={pct} color="fuchsia" height={9} />
          <span className="shrink-0 font-display text-sm font-bold text-brand-600 dark:text-brand-300">{pct}%</span>
        </div>
      </div>

      <div className="relative mt-5 grid gap-2.5 sm:grid-cols-2">
        {steps.map((s) => (
          <button
            key={s.title}
            onClick={() => navigate(s.to)}
            className={cn(
              'group flex items-center gap-3 rounded-2xl border p-3 text-left transition-all hover:-translate-y-0.5 hover:shadow-card',
              s.done
                ? 'border-emerald-300/50 bg-emerald-50/70 dark:border-emerald-500/25 dark:bg-emerald-500/[0.07]'
                : 'border-slate-200 bg-white/70 hover:border-brand-400/60 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-brand-400/40',
            )}
          >
            {s.done
              ? <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-500" />
              : <Circle className="h-6 w-6 shrink-0 text-slate-300 transition group-hover:text-brand-400 dark:text-slate-600" />}
            <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl', s.done ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-brand-500/10 text-brand-600 dark:text-brand-300')}>
              <s.icon className="h-4.5 w-4.5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className={cn('block truncate text-[13px] font-bold', s.done ? 'text-emerald-800 line-through dark:text-emerald-300' : 'text-slate-800 dark:text-slate-100')}>{s.title}</span>
              <span className="block truncate text-[11px] text-slate-500 dark:text-slate-400">{s.desc}</span>
            </span>
          </button>
        ))}
      </div>
    </Card>
  )
}
