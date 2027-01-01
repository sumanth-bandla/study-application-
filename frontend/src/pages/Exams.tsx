import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Plus, CalendarDays, Clock, Pencil, Trash2, ClipboardList, Sparkles,
  FileQuestion, Timer, CheckCircle2, AlertTriangle, Target,
} from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { Card, Button, Badge, Modal, Field, Input, Textarea, Select, EmptyState, ConfirmModal } from '@/components/ui'
import { QuizRunner } from '@/components/QuizRunner'
import { effectiveSubjects } from '@/lib/subjectUtils'
import { questionsForSubject } from '@/data/questions'
import { getTopic } from '@/data/subjects'
import { buildExamPlan } from '@/lib/srs'
import { upcomingExams } from '@/lib/analytics'
import { daysUntil, formatDate, uid, cn } from '@/lib/utils'
import type { Exam, QuizQuestion } from '@/types'

const EXAM_TYPES: Record<Exam['type'], string> = {
  unit: 'Unit Test', mid: 'Mid Exam', semester: 'Semester / Supply', mock: 'Mock', practice: 'Practice',
}

const EMPTY: Omit<Exam, 'id' | 'createdAt'> = {
  title: '', subjectId: '', date: '', time: '10:00', type: 'unit', totalMarks: 25, syllabus: '', topicIds: [],
}

export default function Exams() {
  const { data, mutate } = useStore()
  const navigate = useNavigate()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Exam | null>(null)
  const [draft, setDraft] = useState(EMPTY)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [activeExam, setActiveExam] = useState<Exam | null>(null)
  const [mock, setMock] = useState<{ qs: QuizQuestion[]; minutes: number; title: string } | null>(null)
  const [mockCount, setMockCount] = useState(10)
  const [mockMins, setMockMins] = useState(20)
  const [planCreated, setPlanCreated] = useState(false)

  const subjects = useMemo(() => (data ? effectiveSubjects(data) : []), [data])
  if (!data) return null

  const exams = [...data.exams].sort((a, b) => a.date.localeCompare(b.date))
  const upcoming = upcomingExams(data, 120)
  const next = upcoming[0]
  const mockAttempts = data.quizAttempts.filter((a) => a.mode === 'mock')
  const mockAvg = mockAttempts.length ? Math.round(mockAttempts.reduce((n, a) => n + a.scorePct, 0) / mockAttempts.length) : 0

  const openAdd = () => { setEditing(null); setDraft(EMPTY); setFormOpen(true) }
  const openEdit = (e: Exam) => {
    setEditing(e)
    setDraft({ title: e.title, subjectId: e.subjectId, date: e.date, time: e.time ?? '', type: e.type, totalMarks: e.totalMarks, syllabus: e.syllabus, topicIds: e.topicIds })
    setFormOpen(true)
  }

  const save = () => {
    if (!draft.title.trim() || !draft.subjectId || !draft.date) return
    mutate((d) => {
      if (editing) {
        const e = d.exams.find((x) => x.id === editing.id)
        if (e) Object.assign(e, draft)
      } else {
        d.exams.push({ ...draft, id: uid('exm'), createdAt: new Date().toISOString() })
      }
    })
    setFormOpen(false)
  }

  const remove = () => {
    if (!deleteId) return
    mutate((d) => { d.exams = d.exams.filter((e) => e.id !== deleteId) })
    setDeleteId(null)
  }

  const openWorkspace = (e: Exam) => { setActiveExam(e); setMock(null); setPlanCreated(false) }

  const plan = activeExam ? buildExamPlan(data, activeExam.date, activeExam.subjectId) : []
  const examQuestions = activeExam ? questionsForSubject(activeExam.subjectId) : []

  const createPlanTasks = () => {
    if (!activeExam) return
    mutate((d) => {
      for (const day of plan) {
        for (const topicId of day.topicIds) {
          const exists = d.revisions.some((r) => r.topicId === topicId && r.due === day.date)
          if (!exists) {
            d.revisions.push({
              id: uid('rev'), title: `Exam plan · ${topicId}`, subjectId: activeExam.subjectId, topicId,
              kind: 'topic', stage: 0, due: day.date, intervalDays: 1, repetitions: 0, ease: 2.5,
              status: 'pending', createdAt: new Date().toISOString(),
            })
          }
        }
      }
    })
    setPlanCreated(true)
  }

  const startMock = () => {
    const pool = examQuestions
    const qs = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(mockCount, pool.length))
    if (!qs.length) return
    setMock({ qs, minutes: mockMins, title: `${activeExam?.title} · Mock` })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Examination Center</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Enter exam dates, get realistic preparation plans, take timed mocks and track readiness.</p>
        </div>
        <Button icon={Plus} onClick={openAdd}>Add examination</Button>
      </div>

      {/* Readiness strip */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="flex items-center gap-4 p-5">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-orange-500 text-white shadow-lg"><AlertTriangle className="h-6 w-6" /></span>
          <div>
            <p className="font-display text-2xl font-bold text-slate-900 dark:text-white">{next ? daysUntil(next.date) : '—'}</p>
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{next ? `days to ${next.title}` : 'no upcoming exam'}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4 p-5">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-600 text-white shadow-lg"><ClipboardList className="h-6 w-6" /></span>
          <div>
            <p className="font-display text-2xl font-bold text-slate-900 dark:text-white">{exams.length}</p>
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">exams tracked</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4 p-5">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg"><Target className="h-6 w-6" /></span>
          <div>
            <p className="font-display text-2xl font-bold text-slate-900 dark:text-white">{mockAvg ? `${mockAvg}%` : '—'}</p>
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">mock average · {mockAttempts.length} tests</p>
          </div>
        </Card>
      </div>

      {/* Exam cards */}
      {exams.length === 0 ? (
        <EmptyState icon="clipboard-list" title="No examinations yet" body="Add your university exam dates to unlock countdowns, day-wise revision plans and timed mock tests."
          action={<Button icon={Plus} onClick={openAdd}>Add your first exam</Button>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {exams.map((e) => {
            const d = daysUntil(e.date)
            const subject = subjects.find((s) => s.id === e.subjectId)
            const urgent = d <= 7 && d >= 0
            return (
              <Card key={e.id} hover className="flex flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <Badge color={e.type === 'semester' ? 'rose' : e.type === 'mid' ? 'amber' : 'indigo'}>{EXAM_TYPES[e.type]}</Badge>
                  <div className="flex gap-0.5">
                    <button className="icon-btn h-8 w-8" onClick={() => openEdit(e)}><Pencil className="h-4 w-4" /></button>
                    <button className="icon-btn h-8 w-8 hover:text-rose-500" onClick={() => setDeleteId(e.id)}><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
                <h3 className="mt-2 font-display text-[16px] font-bold leading-snug text-slate-900 dark:text-white">{e.title}</h3>
                <p className="text-xs font-bold text-brand-600 dark:text-brand-300">{subject?.code} · {subject?.name}</p>
                <div className="mt-3 flex items-center gap-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4" /> {formatDate(e.date)}</span>
                  {e.time && <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" /> {e.time}</span>}
                  <span>{e.totalMarks} marks</span>
                </div>
                {e.syllabus && <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500">{e.syllabus}</p>}
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-white/[0.06]">
                  <div className={cn('flex items-center gap-2', urgent ? 'text-rose-500' : d < 0 ? 'text-slate-400' : 'text-emerald-600 dark:text-emerald-400')}>
                    <span className="font-display text-2xl font-bold">{d >= 0 ? d : '✓'}</span>
                    <span className="text-[11px] font-bold uppercase leading-tight">{d >= 0 ? 'days left' : 'completed'}</span>
                  </div>
                  <Button size="sm" onClick={() => openWorkspace(e)} iconRight={Sparkles}>Prepare</Button>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* Add/Edit modal */}
      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editing ? 'Edit examination' : 'Add examination'}
        footer={<div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => setFormOpen(false)}>Cancel</Button><Button onClick={save} disabled={!draft.title || !draft.subjectId || !draft.date}>Save exam</Button></div>}>
        <div className="space-y-4">
          <Field label="Exam title"><Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="e.g. CN Mid Examination" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Subject">
              <Select value={draft.subjectId} onChange={(e) => setDraft({ ...draft, subjectId: e.target.value })}>
                <option value="">Select…</option>
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.code} — {s.name}</option>)}
              </Select>
            </Field>
            <Field label="Type">
              <Select value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value as Exam['type'] })}>
                {Object.entries(EXAM_TYPES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </Select>
            </Field>
            <Field label="Date"><Input type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} /></Field>
            <Field label="Time"><Input type="time" value={draft.time} onChange={(e) => setDraft({ ...draft, time: e.target.value })} /></Field>
            <Field label="Total marks"><Input type="number" value={draft.totalMarks} onChange={(e) => setDraft({ ...draft, totalMarks: Number(e.target.value) })} /></Field>
          </div>
          <Field label="Syllabus / units covered"><Textarea value={draft.syllabus} onChange={(e) => setDraft({ ...draft, syllabus: e.target.value })} placeholder="e.g. Units 1–3: OSI, TCP/IP, subnetting, routing…" /></Field>
        </div>
      </Modal>

      {/* Workspace modal */}
      <Modal open={!!activeExam} onClose={() => { setActiveExam(null); setMock(null) }} size="xl"
        title={mock ? mock.title : activeExam?.title}
        subtitle={mock ? `Timed mock · ${mock.minutes} minutes` : activeExam ? `${formatDate(activeExam.date)} · ${daysUntil(activeExam.date)} days left` : ''}>
        {mock ? (
          <QuizRunner questions={mock.qs} title={mock.title} mode="exam" subjectId={activeExam?.subjectId} timeLimitSec={mock.minutes * 60} onExit={() => setMock(null)} />
        ) : activeExam && (
          <div className="space-y-6">
            {/* Mock setup */}
            <Card className="border-brand-500/25 bg-gradient-to-br from-brand-500/[0.07] to-fuchsia-500/[0.05] p-5">
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white"><FileQuestion className="h-5 w-5 text-brand-500" /> Timed mock examination</h3>
              <p className="mt-1 text-xs text-slate-500">{examQuestions.length} MCQs available for this subject. The test auto-submits when time ends and saves to Analytics.</p>
              <div className="mt-4 flex flex-wrap items-end gap-3">
                <Field label="Questions">
                  <Select value={mockCount} onChange={(e) => setMockCount(Number(e.target.value))} className="w-28">
                    {[5, 10, 20, 30].filter((n) => n <= Math.max(5, examQuestions.length)).map((n) => <option key={n} value={n}>{n}</option>)}
                  </Select>
                </Field>
                <Field label="Time (min)">
                  <Select value={mockMins} onChange={(e) => setMockMins(Number(e.target.value))} className="w-28">
                    {[10, 20, 30, 60].map((n) => <option key={n} value={n}>{n}</option>)}
                  </Select>
                </Field>
                <Button icon={Timer} onClick={startMock} disabled={!examQuestions.length}>Start mock</Button>
                {!examQuestions.length && <span className="text-xs font-semibold text-amber-600">No MCQs for this subject yet — use the question bank subjects (CN, ML, SQL…).</span>}
              </div>
            </Card>

            {/* Revision plan */}
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white"><Sparkles className="h-5 w-5 text-fuchsia-500" /> Auto revision plan</h3>
                <Button size="sm" variant={planCreated ? 'success' : 'primary'} icon={planCreated ? CheckCircle2 : CalendarDays} onClick={createPlanTasks} disabled={planCreated}>
                  {planCreated ? 'Added to Revision Center' : 'Create revision tasks'}
                </Button>
              </div>
              <div className="max-h-[420px] space-y-2.5 overflow-y-auto pr-1">
                {plan.map((day, i) => (
                  <div key={day.date} className="rounded-2xl border border-slate-200 p-4 dark:border-white/10">
                    <div className="flex items-center gap-3">
                      <span className={cn('flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl text-white', i === plan.length - 1 ? 'bg-gradient-to-br from-rose-500 to-orange-500' : 'bg-gradient-to-br from-brand-600 to-violet-600')}>
                        <span className="text-[13px] font-bold leading-none">{new Date(day.date + 'T00:00:00').getDate()}</span>
                        <span className="text-[8px] font-bold uppercase">{new Date(day.date + 'T00:00:00').toLocaleDateString('en-IN', { month: 'short' })}</span>
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[13.5px] font-bold text-slate-800 dark:text-white">{day.label}</p>
                        {day.topicIds.length > 0 && (
                          <p className="mt-0.5 truncate text-[11.5px] text-slate-500">
                            {day.topicIds.slice(0, 4).map((tid) => topicTitle(tid)).filter(Boolean).join(' · ')}
                            {day.topicIds.length > 4 ? ` +${day.topicIds.length - 4} more` : ''}
                          </p>
                        )}
                      </div>
                      <Badge color={i === plan.length - 1 ? 'rose' : 'indigo'}>{i === plan.length - 1 ? 'Final' : `Day ${i + 1}`}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={remove} title="Delete exam?" body="The exam and its countdown will be removed. Generated revision tasks remain unless deleted separately." confirmText="Delete exam" />
    </div>
  )
}

function topicTitle(id: string): string {
  return getTopic(id)?.topic.title ?? 'Imported topic'
}
