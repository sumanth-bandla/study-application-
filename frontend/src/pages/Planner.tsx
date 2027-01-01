import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Plus, Pencil, Trash2, Clock, Coffee, BookOpen, CalendarRange, RotateCcw,
  CheckCircle2, Circle, Timer,
} from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { Card, CardHeader, Button, Modal, Field, Input, Select, Badge, ConfirmModal } from '@/components/ui'
import { Icon } from '@/components/Icon'
import { SUBJECTS } from '@/data/subjects'
import { DEFAULT_SCHEDULE, DAY_TYPE_LABELS, BLOCK_KIND_STYLES } from '@/data/schedule'
import { plannedStudyMinutes, minutesOnDate, dayTypeFor, dailySeries } from '@/lib/analytics'
import { COLORS } from '@/lib/colors'
import { uid, toISODate, addDays, minutesBetween, formatHours, cn } from '@/lib/utils'
import type { DayType, ScheduleBlock, BlockKind } from '@/types'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const KIND_ICONS: Record<BlockKind, string> = {
  study: 'book-open', class: 'school', break: 'coffee', personal: 'user',
  meal: 'utensils', exercise: 'dumbbell', commute: 'bus', exam: 'clipboard-list',
}

interface DraftBlock {
  id?: string
  title: string
  start: string
  end: string
  kind: BlockKind
  subjectId?: string
  topic?: string
}

const EMPTY_DRAFT: DraftBlock = { title: '', start: '18:00', end: '19:00', kind: 'study', subjectId: '', topic: '' }

export default function Planner() {
  const { data, mutate } = useStore()
  const navigate = useNavigate()
  const [date, setDate] = useState(toISODate())
  const [editorOpen, setEditorOpen] = useState(false)
  const [draft, setDraft] = useState<DraftBlock>(EMPTY_DRAFT)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  if (!data) return null

  const effectiveType = dayTypeFor(data, date)
  const override = data.scheduleOverrides[date]
  const blocks = useMemo(
    () => data.schedule.filter((b) => b.dayType === effectiveType).sort((a, b) => a.start.localeCompare(b.start)),
    [data.schedule, effectiveType],
  )

  const plannedMin = blocks.filter((b) => b.kind === 'study').reduce((n, b) => n + minutesBetween(b.start, b.end), 0)
  const breakMin = blocks.filter((b) => b.kind === 'break' || b.kind === 'meal').reduce((n, b) => n + minutesBetween(b.start, b.end), 0)
  const classMin = blocks.filter((b) => b.kind === 'class').reduce((n, b) => n + minutesBetween(b.start, b.end), 0)
  const totalMin = blocks.reduce((n, b) => n + minutesBetween(b.start, b.end), 0)
  const actualMin = minutesOnDate(data, date)
  const week = dailySeries(data, 7)

  const openAdd = () => { setDraft({ ...EMPTY_DRAFT }); setEditorOpen(true) }
  const openEdit = (b: ScheduleBlock) => {
    setDraft({ id: b.id, title: b.title, start: b.start, end: b.end, kind: b.kind, subjectId: b.subjectId ?? '', topic: b.topic ?? '' })
    setEditorOpen(true)
  }

  const saveBlock = () => {
    if (!draft.title.trim()) return
    if (draft.end <= draft.start) return
    mutate((d) => {
      if (draft.id) {
        const b = d.schedule.find((x) => x.id === draft.id)
        if (b) Object.assign(b, { ...draft, subjectId: draft.subjectId || undefined, topic: draft.topic || undefined })
      } else {
        d.schedule.push({
          id: uid('blk'), dayType: effectiveType, title: draft.title.trim(),
          start: draft.start, end: draft.end, kind: draft.kind,
          subjectId: draft.subjectId || undefined, topic: draft.topic || undefined, customizable: true,
        })
      }
    })
    setEditorOpen(false)
  }

  const removeBlock = () => {
    if (!deleteId) return
    mutate((d) => { d.schedule = d.schedule.filter((b) => b.id !== deleteId) })
    setDeleteId(null)
  }

  const setOverride = (t: DayType | '') => {
    mutate((d) => {
      if (t === '') delete d.scheduleOverrides[date]
      else d.scheduleOverrides[date] = t
    })
  }

  const resetTemplate = () => {
    mutate((d) => {
      d.schedule = d.schedule.filter((b) => b.dayType !== effectiveType)
      d.schedule.push(...DEFAULT_SCHEDULE.filter((b) => b.dayType === effectiveType).map((b) => ({ ...b, id: uid('blk') })))
    })
  }

  const isToday = date === toISODate()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Study Planner</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Fully editable timetable with separate weekday, weekend, holiday and exam schedules. Hours are calculated automatically.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-auto" />
          <Button icon={Plus} onClick={openAdd}>Add block</Button>
        </div>
      </div>

      {/* Date / type control */}
      <Card className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <CalendarRange className="h-5 w-5 text-brand-500" />
            <span className="text-sm font-bold text-slate-800 dark:text-white">
              {new Date(date + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
              {isToday && <Badge color="emerald" className="ml-2">Today</Badge>}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(DAY_TYPE_LABELS) as DayType[]).map((t) => (
              <button
                key={t}
                onClick={() => setOverride(t)}
                className={cn(
                  'rounded-xl px-3 py-1.5 text-xs font-bold transition',
                  effectiveType === t
                    ? 'bg-gradient-to-r from-brand-600 to-violet-600 text-white shadow'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10',
                )}
              >
                {DAY_TYPE_LABELS[t]}
              </button>
            ))}
            {override && (
              <button onClick={() => setOverride('')} className="rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-400 hover:text-rose-500" title="Clear override">
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
        <p className="text-[11.5px] text-slate-400">
          {override ? 'This date uses a manual schedule override.' : 'Schedule type is chosen automatically from weekends and exam dates.'}
          <br className="hidden sm:block" /> Editing blocks changes the <b>{DAY_TYPE_LABELS[effectiveType].toLowerCase()}</b> template.
        </p>
      </Card>

      {/* Hour stats */}
      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 xl:grid-cols-6">
        {[
          { label: 'Planned study', value: formatHours(plannedMin), icon: 'book-open', color: 'indigo' as const },
          { label: 'Actual (this date)', value: formatHours(actualMin), icon: 'check-circle-2', color: 'emerald' as const },
          { label: 'College / class', value: formatHours(classMin), icon: 'school', color: 'blue' as const },
          { label: 'Breaks & meals', value: formatHours(breakMin), icon: 'coffee', color: 'amber' as const },
          { label: 'Total scheduled', value: formatHours(totalMin), icon: 'clock', color: 'violet' as const },
          { label: 'Free / unplanned', value: formatHours(Math.max(0, 1440 - totalMin)), icon: 'sparkles', color: 'cyan' as const },
        ].map((s) => (
          <Card key={s.label} className="p-4">
            <div className="flex items-center gap-2.5">
              <span className={cn('flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br text-white', COLORS[s.color].gradient)}>
                <Icon name={s.icon} className="h-4.5 w-4.5" />
              </span>
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-wide text-slate-400">{s.label}</p>
                <p className="font-display text-lg font-bold text-slate-900 dark:text-white">{s.value}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        {/* Timeline */}
        <Card className="p-5 sm:p-6 xl:col-span-2">
          <CardHeader
            icon="calendar-days" title={`${DAY_TYPE_LABELS[effectiveType]} timeline`}
            subtitle={`${blocks.length} blocks · ${formatHours(plannedMin)} focused study planned`}
            action={
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" icon={RotateCcw} onClick={resetTemplate}>Reset template</Button>
                <Button size="sm" icon={Plus} onClick={openAdd}>Add</Button>
              </div>
            }
          />
          <div className="relative space-y-2.5 before:absolute before:bottom-2 before:left-[68px] before:top-2 before:w-px before:bg-gradient-to-b before:from-brand-400/50 before:via-slate-300/40 before:to-transparent dark:before:via-white/10">
            {blocks.map((b) => {
              const style = BLOCK_KIND_STYLES[b.kind]
              const done = isToday && (() => {
                const [eh, em] = b.end.split(':').map(Number)
                const endMin = eh * 60 + em
                return new Date().getHours() * 60 + new Date().getMinutes() > endMin
              })()
              return (
                <div key={b.id} className="group relative flex items-stretch gap-3">
                  <div className="z-10 flex w-[52px] shrink-0 flex-col items-end pt-3">
                    <span className="font-mono text-[11.5px] font-bold text-slate-700 dark:text-slate-200">{b.start}</span>
                    <span className="font-mono text-[10px] text-slate-400">{b.end}</span>
                  </div>
                  <span className={cn('z-10 mt-4 h-3 w-3 shrink-0 rounded-full ring-4 ring-white dark:ring-ink-850', style.dot)} />
                  <div className={cn('flex flex-1 items-center gap-3 rounded-2xl border p-3.5 transition group-hover:shadow-card', style.classes)}>
                    <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/70 text-slate-700 dark:bg-white/10 dark:text-white sm:flex">
                      <Icon name={KIND_ICONS[b.kind]} className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className={cn('truncate text-[14px] font-bold', done && 'text-slate-400 line-through')}>{b.title}</p>
                        <Badge color={b.kind === 'study' ? 'indigo' : b.kind === 'exam' ? 'red' : b.kind === 'break' || b.kind === 'meal' ? 'emerald' : 'slate'}>
                          {style.label}
                        </Badge>
                        {done && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                      </div>
                      {b.topic && <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">{b.topic}</p>}
                      {b.subjectId && <p className="mt-0.5 text-[11px] font-bold text-brand-600 dark:text-brand-300">{SUBJECTS.find((s) => s.id === b.subjectId)?.code}</p>}
                    </div>
                    <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition group-hover:opacity-100">
                      <button className="icon-btn h-8 w-8" onClick={() => openEdit(b)} title="Edit"><Pencil className="h-4 w-4" /></button>
                      <button className="icon-btn h-8 w-8 hover:text-rose-500" onClick={() => setDeleteId(b.id)} title="Delete"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                </div>
              )
            })}
            {blocks.length === 0 && (
              <div className="py-12 text-center">
                <Coffee className="mx-auto mb-3 h-10 w-10 text-slate-300" />
                <p className="text-sm font-semibold text-slate-500">No blocks for this schedule yet.</p>
                <Button size="sm" className="mt-4" icon={Plus} onClick={openAdd}>Add your first block</Button>
              </div>
            )}
          </div>
        </Card>

        {/* Right column */}
        <div className="space-y-5">
          <Card className="p-5 sm:p-6">
            <CardHeader icon="timer" title="This week vs plan" subtitle="Daily actual minutes (last 7 days)" />
            <div className="h-[210px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={week} margin={{ top: 8, right: 0, left: -26, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 9, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 9, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                  <Tooltip cursor={{ fill: 'rgba(99,102,241,0.07)' }} content={({ active, payload, label }: any) => active && payload?.length ? (
                    <div className="rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-xs shadow-xl dark:border-white/10 dark:bg-ink-800">
                      <p className="font-bold">{label}</p>
                      <p className="text-brand-600">Actual: {payload[0]?.payload?.minutes} min</p>
                      <p className="text-cyan-600">Planned: {payload[0]?.payload?.planned} min</p>
                    </div>
                  ) : null} />
                  <Bar dataKey="minutes" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="overflow-hidden p-0">
            <div className="bg-gradient-to-br from-brand-600 to-fuchsia-600 p-5 text-white">
              <h3 className="font-display text-base font-bold">Quick study session</h3>
              <p className="mt-1 text-xs text-indigo-100">Start a timer linked to this planner — sessions count automatically in analytics.</p>
              <Button variant="secondary" className="mt-4 w-full border-0 bg-white text-brand-700 hover:bg-indigo-50" icon={Timer} onClick={() => navigate('/timer')}>
                Open Study Timer
              </Button>
            </div>
            <div className="space-y-2 p-5">
              <p className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400"><Circle className="h-2 w-2 fill-emerald-500 text-emerald-500" /> Planning rules</p>
              {[
                'Keep 7–8 hours of sleep; never schedule after midnight.',
                'Use 25/5 Pomodoros for difficult subjects.',
                'Place the hardest subject in your best-energy slot.',
                'Keep one free evening block per week to avoid burnout.',
              ].map((t) => (
                <p key={t} className="flex gap-2 text-[12px] leading-5 text-slate-600 dark:text-slate-300">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" /> {t}
                </p>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Editor modal */}
      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={draft.id ? 'Edit schedule block' : 'Add schedule block'}
        subtitle={`Appears in the ${DAY_TYPE_LABELS[effectiveType]} template`}
        footer={<div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => setEditorOpen(false)}>Cancel</Button><Button onClick={saveBlock} disabled={!draft.title.trim() || draft.end <= draft.start}>Save block</Button></div>}
      >
        <div className="space-y-4">
          <Field label="Activity title">
            <Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="e.g. Machine Learning — Regression" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Start time"><Input type="time" value={draft.start} onChange={(e) => setDraft({ ...draft, start: e.target.value })} /></Field>
            <Field label="End time"><Input type="time" value={draft.end} onChange={(e) => setDraft({ ...draft, end: e.target.value })} /></Field>
          </div>
          {draft.end <= draft.start && <p className="text-xs font-semibold text-rose-500">End time must be after start time.</p>}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Block type">
              <Select value={draft.kind} onChange={(e) => setDraft({ ...draft, kind: e.target.value as BlockKind })}>
                {Object.entries(BLOCK_KIND_STYLES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </Select>
            </Field>
            <Field label="Linked subject (optional)">
              <Select value={draft.subjectId} onChange={(e) => setDraft({ ...draft, subjectId: e.target.value })}>
                <option value="">None</option>
                {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.code} — {s.name}</option>)}
              </Select>
            </Field>
          </div>
          <Field label="Topic / note">
            <Input value={draft.topic} onChange={(e) => setDraft({ ...draft, topic: e.target.value })} placeholder="e.g. Gradient descent + 5 MCQs" />
          </Field>
        </div>
      </Modal>

      <ConfirmModal
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={removeBlock}
        title="Delete this block?"
        body="This removes the block from this schedule template. Your recorded study sessions are not deleted."
        confirmText="Delete block"
      />
    </div>
  )
}
