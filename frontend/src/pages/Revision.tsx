import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CalendarClock, AlertTriangle, CheckCircle2, Layers, Plus, Brain,
  ChevronRight, RotateCcw, Sparkles, ListChecks,
} from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { Card, Button, Badge, Modal, Field, Input, Select, EmptyState, Progress } from '@/components/ui'
import { getTopic } from '@/data/subjects'
import { effectiveSubjects } from '@/lib/subjectUtils'
import { applyReview } from '@/lib/srs'
import { revisionStats } from '@/lib/analytics'
import { toISODate, addDays, formatDate, relativeDay, cn, uid } from '@/lib/utils'
import type { RevisionTask } from '@/types'

const RATINGS = [
  { q: 1, label: 'Forgot', color: 'bg-rose-500 hover:bg-rose-600' },
  { q: 3, label: 'Hard', color: 'bg-amber-500 hover:bg-amber-600' },
  { q: 4, label: 'Good', color: 'bg-brand-600 hover:bg-brand-700' },
  { q: 5, label: 'Easy', color: 'bg-emerald-600 hover:bg-emerald-700' },
]

export default function Revision() {
  const { data, mutate } = useStore()
  const navigate = useNavigate()
  const [tab, setTab] = useState<'queue' | 'upcoming' | 'done'>('queue')
  const [addOpen, setAddOpen] = useState(false)
  const [expanded, setExpanded] = useState<string | null>(null)

  const stats = data ? revisionStats(data) : { dueToday: 0, overdue: 0, pending: 0, done: 0 }
  const subjects = useMemo(() => (data ? effectiveSubjects(data) : []), [data])
  if (!data) return null

  const today = toISODate()
  const pending = data.revisions.filter((r) => r.status === 'pending')
  const due = pending.filter((r) => r.due <= today).sort((a, b) => a.due.localeCompare(b.due))
  const upcoming = pending.filter((r) => r.due > today).sort((a, b) => a.due.localeCompare(b.due))
  const done = data.revisions.filter((r) => r.status === 'done').sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''))

  const review = (task: RevisionTask, quality: number) => {
    mutate((d) => {
      const t = d.revisions.find((x) => x.id === task.id)
      if (t) Object.assign(t, applyReview(t, quality))
      if (quality < 3 && t) {
        // Forgotten topics get an extra next-day repetition.
        d.revisions.push({
          ...t, id: uid('rev'), stage: t.stage, due: addDays(today, 1),
          status: 'pending', completedAt: undefined, quality: undefined,
          intervalDays: 1, createdAt: new Date().toISOString(),
        })
      }
    })
    setExpanded(null)
  }

  const openTopic = (task: RevisionTask) => {
    if (task.topicId) {
      const info = getTopic(task.topicId)
      const sid = task.subjectId ?? info?.subject.id
      navigate(`/subjects/${sid}?topic=${task.topicId}`)
    }
  }

  const list = tab === 'queue' ? due : tab === 'upcoming' ? upcoming : done

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Revision Center</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Spaced repetition at {data.settings.srsIntervals.join(' → ')} days. Rate honestly — forgotten topics return tomorrow.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" icon={ListChecks} onClick={() => navigate('/practice')}>Weekly test</Button>
          <Button icon={Plus} onClick={() => setAddOpen(true)}>Custom task</Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {[
          { label: 'Overdue', value: stats.overdue, icon: AlertTriangle, cls: 'from-rose-500 to-red-600' },
          { label: 'Due today', value: stats.dueToday, icon: CalendarClock, cls: 'from-amber-500 to-orange-600' },
          { label: 'Scheduled', value: stats.pending, icon: Layers, cls: 'from-brand-500 to-violet-600' },
          { label: 'Completed reviews', value: stats.done, icon: CheckCircle2, cls: 'from-emerald-500 to-teal-600' },
        ].map((s) => (
          <Card key={s.label} className="flex items-center gap-3.5 p-5">
            <span className={cn('flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg', s.cls)}><s.icon className="h-6 w-6" /></span>
            <div>
              <p className="font-display text-2xl font-bold text-slate-900 dark:text-white">{s.value}</p>
              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{s.label}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Queue progress */}
      {due.length > 0 && (
        <Card className="flex flex-col gap-3 bg-gradient-to-r from-brand-600/10 via-violet-600/10 to-fuchsia-600/10 p-5 sm:flex-row sm:items-center">
          <Brain className="h-10 w-10 shrink-0 text-brand-500" />
          <div className="flex-1">
            <p className="text-sm font-bold text-slate-800 dark:text-white">Today’s memory queue: {due.length} topic{due.length > 1 ? 's' : ''}</p>
            <p className="text-xs text-slate-500">Open a topic, recall the answer, then rate yourself. This is active recall — far more effective than re-reading.</p>
            <Progress value={stats.pending ? (stats.done / (stats.done + stats.pending)) * 100 : 0} color="violet" height={7} className="mt-2" />
          </div>
        </Card>
      )}

      {/* Tabs */}
      <div className="flex gap-1.5 rounded-2xl bg-slate-200/60 p-1.5 dark:bg-white/[0.05] w-fit">
        {([
          { id: 'queue', label: `Review queue (${due.length})` },
          { id: 'upcoming', label: `Upcoming (${upcoming.length})` },
          { id: 'done', label: `Completed (${done.length})` },
        ] as const).map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={cn('rounded-xl px-4 py-2 text-[13px] font-bold transition', tab === t.id ? 'bg-white text-brand-700 shadow-sm dark:bg-brand-600 dark:text-white' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400')}>
            {t.label}
          </button>
        ))}
      </div>

      {/* List */}
      {list.length === 0 ? (
        <EmptyState
          icon="calendar-clock"
          title={tab === 'queue' ? 'All caught up! 🎉' : tab === 'upcoming' ? 'Nothing scheduled ahead' : 'No completed reviews yet'}
          body={tab === 'queue' ? 'Complete topics in Subjects to automatically schedule spaced revisions.' : 'Your future revision tasks will appear here.'}
          action={<Button icon={Sparkles} onClick={() => navigate('/subjects')}>Go to subjects</Button>}
        />
      ) : (
        <div className="space-y-2.5">
          {list.map((task) => {
            const info = task.topicId ? getTopic(task.topicId) : undefined
            const subject = subjects.find((s) => s.id === task.subjectId) ?? info?.subject
            const isOpen = expanded === task.id
            const overdue = task.status === 'pending' && task.due < today
            return (
              <Card key={task.id} className={cn('overflow-hidden', overdue && 'border-rose-300/60 dark:border-rose-500/30')}>
                <div className="flex items-center gap-3 p-4">
                  <span className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl',
                    task.status === 'done' ? 'bg-emerald-500/15 text-emerald-500' : overdue ? 'bg-rose-500/15 text-rose-500' : 'bg-amber-500/15 text-amber-500')}>
                    {task.status === 'done' ? <CheckCircle2 className="h-5 w-5" /> : <CalendarClock className="h-5 w-5" />}
                  </span>
                  <button className="min-w-0 flex-1 text-left" onClick={() => task.topicId && setExpanded(isOpen ? null : task.id)}>
                    <p className="truncate text-[14px] font-bold text-slate-800 dark:text-white">
                      {info?.topic.title ?? task.title}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11.5px] text-slate-500">
                      <span className="font-bold text-brand-600 dark:text-brand-300">{subject?.code ?? 'General'}</span>
                      <span>·</span>
                      <span>Stage {task.stage}</span>
                      <span>·</span>
                      <span className={cn(overdue && 'font-bold text-rose-500')}>
                        {task.status === 'done' && task.completedAt ? `Reviewed ${formatDate(task.completedAt.slice(0, 10))}` : `Due ${formatDate(task.due)} (${relativeDay(task.due)})`}
                      </span>
                      {task.quality != null && <Badge color="emerald">rated {task.quality}/5</Badge>}
                    </p>
                  </button>
                  {task.topicId && task.status === 'pending' && (
                    <Button size="sm" variant="secondary" className="hidden sm:inline-flex" onClick={() => openTopic(task)}>
                      Open lesson <ChevronRight className="h-3.5 w-3.5" />
                    </Button>
                  )}
                  {task.status === 'pending' && (
                    <Button size="sm" onClick={() => setExpanded(isOpen ? null : task.id)}>
                      {isOpen ? 'Close' : 'Review'}
                    </Button>
                  )}
                </div>

                {isOpen && task.status === 'pending' && (
                  <div className="animate-fade-in border-t border-slate-100 p-4 dark:border-white/[0.07]">
                    {info && (
                      <div className="mb-3 rounded-2xl bg-brand-500/[0.06] p-4">
                        <p className="text-[13px] leading-6 text-slate-700 dark:text-slate-300">{info.topic.summary}</p>
                        <ul className="mt-2 space-y-1">
                          {info.topic.points.slice(0, 3).map((p, i) => <li key={i} className="flex gap-2 text-[12.5px] text-slate-600 dark:text-slate-300"><RotateCcw className="mt-1 h-3 w-3 shrink-0 text-brand-400" /> {p}</li>)}
                        </ul>
                      </div>
                    )}
                    <p className="mb-2 text-xs font-bold text-slate-500">How well did you recall it?</p>
                    <div className="grid grid-cols-4 gap-2">
                      {RATINGS.map((r) => (
                        <button key={r.q} onClick={() => review(task, r.q)}
                          className={cn('rounded-xl px-2 py-2.5 text-xs font-bold text-white shadow transition hover:-translate-y-0.5', r.color)}>
                          {r.label}
                          <span className="block text-[10px] font-semibold opacity-80">{r.q === 1 ? '1 day' : r.q === 3 ? 'soon' : r.q === 4 ? `${task.intervalDays}d` : 'longer'}</span>
                        </button>
                      ))}
                    </div>
                    {task.topicId && (
                      <button onClick={() => openTopic(task)} className="mt-3 text-xs font-bold text-brand-600 hover:underline dark:text-brand-300">Open full lesson with flashcards →</button>
                    )}
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}

      <AddRevisionModal open={addOpen} onClose={() => setAddOpen(false)} subjects={subjects} onAdd={(t) => mutate((d) => { d.revisions.push(t) })} />
    </div>
  )
}

function AddRevisionModal({ open, onClose, subjects, onAdd }: {
  open: boolean
  onClose: () => void
  subjects: ReturnType<typeof effectiveSubjects>
  onAdd: (t: RevisionTask) => void
}) {
  const [title, setTitle] = useState('')
  const [subjectId, setSubjectId] = useState('')
  const [due, setDue] = useState(toISODate())

  const add = () => {
    if (!title.trim()) return
    onAdd({
      id: uid('rev'), title: title.trim(), subjectId: subjectId || undefined,
      kind: 'custom', stage: 0, due, intervalDays: 0, repetitions: 0, ease: 2.5,
      status: 'pending', createdAt: new Date().toISOString(),
    })
    setTitle(''); onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Custom revision task"
      footer={<div className="flex justify-end gap-2"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={add} disabled={!title.trim()}>Add task</Button></div>}>
      <div className="space-y-4">
        <Field label="What do you want to revise?"><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. TCP congestion control" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Subject">
            <Select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
              <option value="">General</option>
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.code}</option>)}
            </Select>
          </Field>
          <Field label="Due date"><Input type="date" value={due} onChange={(e) => setDue(e.target.value)} /></Field>
        </div>
      </div>
    </Modal>
  )
}
