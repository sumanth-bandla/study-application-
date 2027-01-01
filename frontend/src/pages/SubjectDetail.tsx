import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft, Play, Bot, ChevronDown, Check, Clock, Target, BookOpen,
  ExternalLink, Plus, Trash2, CalendarClock, FileQuestion, GraduationCap, ListChecks,
} from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { useTimer } from '@/store/TimerContext'
import { Card, Button, Badge, Progress, Tabs, EmptyState, Textarea, Modal } from '@/components/ui'
import { Icon } from '@/components/Icon'
import { TopicModal } from '@/components/TopicModal'
import { QuizRunner } from '@/components/QuizRunner'
import { effectiveSubject, subjectProgress } from '@/lib/subjectUtils'
import { COLORS } from '@/lib/colors'
import { questionsForSubject } from '@/data/questions'
import { completeTopicWithSchedule } from '@/lib/srs'
import { formatDate, cn, uid } from '@/lib/utils'
import type { Topic, QuizQuestion } from '@/types'

export default function SubjectDetail() {
  const { subjectId } = useParams()
  const [params, setParams] = useSearchParams()
  const { data, mutate } = useStore()
  const timer = useTimer()
  const navigate = useNavigate()

  const subject = data ? effectiveSubject(data, subjectId) : undefined
  const [tab, setTab] = useState('syllabus')
  const [openUnits, setOpenUnits] = useState<Record<string, boolean>>({})
  const [activeTopic, setActiveTopic] = useState<Topic | null>(null)
  const [quiz, setQuiz] = useState<{ qs: QuizQuestion[]; title: string } | null>(null)
  const [newNote, setNewNote] = useState('')
  const [noteOpen, setNoteOpen] = useState(false)

  const prog = useMemo(() => (subject && data ? subjectProgress(data, subject) : null), [subject, data])
  const bankQuestions = useMemo(() => (subject ? questionsForSubject(subject.id) : []), [subject])

  // Open topic from ?topic= deep link (global search).
  useEffect(() => {
    const tid = params.get('topic')
    if (tid && subject) {
      for (const u of subject.units) {
        const t = u.topics.find((x) => x.id === tid)
        if (t) {
          setActiveTopic(t)
          setOpenUnits((o) => ({ ...o, [u.id]: true }))
          break
        }
      }
      params.delete('topic')
      setParams(params, { replace: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjectId])

  if (!data) return null
  if (!subject || !prog) {
    return (
      <EmptyState icon="book-open" title="Subject not found" body="It may have been removed. Return to the subjects list."
        action={<Button icon={ArrowLeft} onClick={() => navigate('/subjects')}>Back to subjects</Button>} />
    )
  }

  const toggleUnit = (id: string) => setOpenUnits((o) => ({ ...o, [id]: !o[id] }))
  const isUnitOpen = (id: string, idx: number) => openUnits[id] ?? idx === 0

  const quickComplete = (topic: Topic) => {
    const done = data.topicProgress[topic.id]?.completed
    mutate((d) => {
      if (done) {
        if (d.topicProgress[topic.id]) d.topicProgress[topic.id].completed = false
      } else {
        completeTopicWithSchedule(d, topic.id, subject.id, 4)
      }
    })
  }

  const startSubjectTimer = () => {
    timer.start({ mode: 'focus', plannedMinutes: 45, subjectId: subject.id, label: subject.name })
    navigate('/timer')
  }

  const startQuiz = (qs: QuizQuestion[], title: string) => setQuiz({ qs, title })

  const subjectNotes = data.notes.filter((n) => n.subjectId === subject.id)
  const subjectRevisions = data.revisions.filter((r) => r.subjectId === subject.id)
  const subjectExams = data.exams.filter((e) => e.subjectId === subject.id)
  const allQA = subject.units.flatMap((u) => u.topics.flatMap((t) => (t.questions ?? []).map((q) => ({ q, topic: t.title }))))

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <button onClick={() => navigate('/subjects')} className="inline-flex w-fit items-center gap-1.5 text-sm font-bold text-slate-500 transition hover:text-brand-600 dark:text-slate-400">
          <ArrowLeft className="h-4 w-4" /> All subjects
        </button>
        <div className="flex flex-col gap-4 rounded-[26px] border border-slate-200/80 bg-white/80 p-5 shadow-card backdrop-blur-xl dark:border-white/[0.07] dark:bg-ink-850/70 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <span className={cn('flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br text-white shadow-glow', COLORS[subject.color].gradient)}>
              <Icon name={subject.icon} className="h-8 w-8" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge color="indigo">{subject.code}</Badge>
                <Badge color={subject.category === 'supply' ? 'rose' : subject.category === 'regular' ? 'violet' : 'cyan'}>{subject.category}</Badge>
                {!subject.active && <Badge color="slate">Inactive</Badge>}
                <Badge color="amber">Priority {subject.priority}</Badge>
              </div>
              <h1 className="mt-1.5 font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-[28px]">{subject.name}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5"><BookOpen className="h-4 w-4" /> {subject.units.length} units · {prog.total} topics</span>
                <span className="inline-flex items-center gap-1.5"><Check className="h-4 w-4 text-emerald-500" /> {prog.completed} completed</span>
                <span className="inline-flex items-center gap-1.5"><Target className="h-4 w-4 text-brand-500" /> {prog.pct}% syllabus</span>
              </div>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Button variant="secondary" icon={Bot} onClick={() => navigate(`/teacher?subject=${subject.id}`)}>AI Teach</Button>
            <Button icon={Play} onClick={startSubjectTimer}>45-min study</Button>
          </div>
        </div>
        <Progress value={prog.pct} color={subject.color} height={10} />
      </div>

      {quiz ? (
        <Card className="p-5 sm:p-8">
          <QuizRunner questions={quiz.qs} title={quiz.title} subjectId={subject.id} onExit={() => setQuiz(null)} />
        </Card>
      ) : (
        <>
          <Tabs
            variant="underline"
            active={tab}
            onChange={setTab}
            tabs={[
              { id: 'syllabus', label: 'Syllabus', icon: 'book-open', count: prog.total },
              { id: 'overview', label: 'Overview & Resources', icon: 'info' },
              { id: 'practice', label: 'Practice & Tests', icon: 'list-checks', count: bankQuestions.length },
              { id: 'notes', label: 'My Notes', icon: 'sticky-note', count: subjectNotes.length },
              { id: 'revision', label: 'Revision', icon: 'calendar-clock', count: subjectRevisions.filter((r) => r.status === 'pending').length },
            ]}
          />

          {/* ---------------- SYLLABUS ---------------- */}
          {tab === 'syllabus' && (
            <div className="space-y-3">
              {subject.units.length === 0 && (
                <EmptyState icon="upload" title="No units yet" body="Import the official syllabus (PDF/DOCX/PPTX/TXT) from the Subjects page, or add a topic manually."
                  action={<Button onClick={() => navigate('/subjects')}>Go to Subjects</Button>} />
              )}
              {subject.units.map((unit, ui) => {
                const open = isUnitOpen(unit.id, ui)
                const done = unit.topics.filter((t) => data.topicProgress[t.id]?.completed).length
                return (
                  <Card key={unit.id} className="overflow-hidden">
                    <button onClick={() => toggleUnit(unit.id)} className="flex w-full items-center gap-3 p-4 text-left transition hover:bg-slate-50 dark:hover:bg-white/[0.03] sm:p-5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-violet-600 font-display text-sm font-bold text-white">{ui + 1}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-display text-[15px] font-bold text-slate-900 dark:text-white">{unit.title}</span>
                        <span className="mt-0.5 block text-xs text-slate-500">{unit.topics.length} topics · {done} done</span>
                      </span>
                      <div className="hidden w-24 shrink-0 sm:block">
                        <Progress value={unit.topics.length ? (done / unit.topics.length) * 100 : 0} color={subject.color} height={6} />
                      </div>
                      <ChevronDown className={cn('h-5 w-5 shrink-0 text-slate-400 transition-transform', open && 'rotate-180')} />
                    </button>
                    {open && (
                      <div className="border-t border-slate-100 dark:border-white/[0.06]">
                        {unit.topics.map((topic, ti) => {
                          const tp = data.topicProgress[topic.id]
                          return (
                            <div key={topic.id} className="group flex items-center gap-3 border-b border-slate-100/80 px-4 py-3 transition last:border-0 hover:bg-brand-50/50 dark:border-white/[0.04] dark:hover:bg-white/[0.03] sm:px-5">
                              <button
                                onClick={() => quickComplete(topic)}
                                title={tp?.completed ? 'Mark as not completed' : 'Mark studied & schedule revision'}
                                className={cn('flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition',
                                  tp?.completed ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-300 text-transparent hover:border-emerald-400 dark:border-white/20')}
                              >
                                <Check className="h-4 w-4" />
                              </button>
                              <button onClick={() => setActiveTopic(topic)} className="min-w-0 flex-1 text-left">
                                <span className="flex flex-wrap items-center gap-2">
                                  <span className="text-[13.5px] font-semibold text-slate-800 group-hover:text-brand-700 dark:text-slate-100 dark:group-hover:text-brand-300">
                                    {ui + 1}.{ti + 1} {topic.title}
                                  </span>
                                  {topic.questions?.length ? <Badge color="violet">{topic.questions.length} Q</Badge> : null}
                                  {topic.diagram ? <Badge color="cyan">Diagram</Badge> : null}
                                </span>
                                <span className="mt-0.5 block truncate text-xs text-slate-500 dark:text-slate-400">{topic.summary}</span>
                              </button>
                              <span className="hidden shrink-0 items-center gap-1 text-[11px] font-semibold text-slate-400 sm:flex"><Clock className="h-3.5 w-3.5" />{topic.minutes}m</span>
                              <Button size="sm" variant="secondary" className="shrink-0" onClick={() => setActiveTopic(topic)}>Study</Button>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </Card>
                )
              })}
            </div>
          )}

          {/* ---------------- OVERVIEW ---------------- */}
          {tab === 'overview' && (
            <div className="grid gap-5 lg:grid-cols-3">
              <Card className="space-y-5 p-6 lg:col-span-2">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">Introduction</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">{subject.description}</p>
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">Why it matters</h3>
                  <p className="mt-2 rounded-2xl border border-brand-500/20 bg-brand-500/[0.06] p-4 text-sm leading-7 text-slate-700 dark:text-slate-300">{subject.whyImportant}</p>
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">Learning outcomes</h3>
                  <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                    {subject.outcomes.map((o) => (
                      <li key={o} className="flex gap-2 rounded-xl bg-slate-50 p-3 text-[13px] leading-5 text-slate-700 dark:bg-white/[0.04] dark:text-slate-300">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" /> {o}
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
              <div className="space-y-5">
                <Card className="p-6">
                  <h3 className="mb-3 font-display text-base font-bold text-slate-900 dark:text-white">Recommended resources</h3>
                  <div className="space-y-2.5">
                    {subject.resources.length === 0 && <p className="text-sm text-slate-500">Use the Learning Library for curated links.</p>}
                    {subject.resources.map((r) => (
                      <a key={r.url} href={r.url} target="_blank" rel="noreferrer noopener"
                        className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:-translate-y-0.5 hover:border-brand-400/50 hover:shadow-card dark:border-white/10">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500/10 text-brand-600 dark:text-brand-300"><ExternalLink className="h-4 w-4" /></span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-bold text-slate-800 dark:text-slate-100">{r.title}</span>
                          <span className="text-[11px] uppercase tracking-wide text-slate-400">{r.type}</span>
                        </span>
                      </a>
                    ))}
                    <button onClick={() => navigate('/library')} className="w-full rounded-xl border border-dashed border-slate-300 py-2.5 text-xs font-bold text-slate-500 transition hover:border-brand-400 hover:text-brand-600 dark:border-white/15">
                      Open full Learning Library →
                    </button>
                  </div>
                </Card>
                <Card className="bg-gradient-to-br from-brand-600 to-fuchsia-600 p-6 text-white">
                  <GraduationCap className="h-8 w-8" />
                  <h3 className="mt-2 font-display text-lg font-bold">Exam-ready plan</h3>
                  <p className="mt-1 text-xs leading-5 text-indigo-100">Add your exam date and get an automatic day-wise revision schedule with mock tests.</p>
                  <Button variant="secondary" className="mt-4 w-full border-0 bg-white text-brand-700 hover:bg-indigo-50" onClick={() => navigate('/exams')}>Open Exam Center</Button>
                </Card>
              </div>
            </div>
          )}

          {/* ---------------- PRACTICE ---------------- */}
          {tab === 'practice' && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <Card className="p-5">
                  <FileQuestion className="h-7 w-7 text-brand-500" />
                  <p className="mt-2 font-display text-2xl font-bold">{bankQuestions.length}</p>
                  <p className="text-xs text-slate-500">MCQs in bank</p>
                  <Button size="sm" className="mt-3 w-full" disabled={!bankQuestions.length}
                    onClick={() => startQuiz(bankQuestions.slice(0, 10), `${subject.code} · MCQ Practice`)}>
                    Practice 10
                  </Button>
                </Card>
                <Card className="p-5">
                  <ListChecks className="h-7 w-7 text-fuchsia-500" />
                  <p className="mt-2 font-display text-2xl font-bold">{allQA.length}</p>
                  <p className="text-xs text-slate-500">2/5/10-mark answers</p>
                  <Button size="sm" variant="secondary" className="mt-3 w-full" onClick={() => document.getElementById('qa-list')?.scrollIntoView({ behavior: 'smooth' })}>
                    View answers
                  </Button>
                </Card>
                <Card className="p-5">
                  <CalendarClock className="h-7 w-7 text-rose-500" />
                  <p className="mt-2 font-display text-2xl font-bold">{subjectExams.length}</p>
                  <p className="text-xs text-slate-500">Exams scheduled</p>
                  <Button size="sm" variant="secondary" className="mt-3 w-full" onClick={() => navigate('/exams')}>Timed mock exam</Button>
                </Card>
              </div>

              <Card className="p-5 sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">University-style questions</h3>
                  <div className="flex gap-2">
                    <Button size="sm" variant="secondary" onClick={() => startQuiz(bankQuestions.slice(0, 20), `${subject.code} · 20Q Mock`)}>20-Q mock</Button>
                    <Button size="sm" onClick={() => startQuiz(bankQuestions, `${subject.code} · Full bank`)}>All MCQs</Button>
                  </div>
                </div>
                <div id="qa-list" className="space-y-3">
                  {allQA.length === 0 && <p className="py-8 text-center text-sm text-slate-500">No long-answer questions attached yet. They are added with enriched topics and syllabus imports.</p>}
                  {allQA.map(({ q, topic }, i) => (
                    <details key={i} className="group rounded-2xl border border-slate-200 p-4 dark:border-white/10">
                      <summary className="flex cursor-pointer list-none items-start justify-between gap-3">
                        <span className="text-[13.5px] font-bold text-slate-800 dark:text-slate-100">{q.q}</span>
                        <span className="flex shrink-0 gap-1.5">
                          {q.marks && <Badge color="violet">{q.marks} marks</Badge>}
                          <Badge color="slate">{topic.slice(0, 22)}</Badge>
                        </span>
                      </summary>
                      <p className="mt-3 whitespace-pre-line rounded-xl bg-brand-500/[0.06] p-3.5 text-[13px] leading-7 text-slate-700 dark:text-slate-300">{q.a}</p>
                    </details>
                  ))}
                </div>
              </Card>
            </div>
          )}

          {/* ---------------- NOTES ---------------- */}
          {tab === 'notes' && (
            <div className="space-y-4">
              <Card className="p-5">
                <Textarea className="min-h-[110px]" placeholder="Write a subject-level note, formula list or doubt…" value={newNote} onChange={(e) => setNewNote(e.target.value)} />
                <div className="mt-3 flex justify-end">
                  <Button icon={Plus} onClick={() => {
                    if (!newNote.trim()) return
                    mutate((d) => {
                      d.notes.unshift({ id: uid('note'), title: `${subject.code} note`, body: newNote, subjectId: subject.id, pinned: false, updatedAt: new Date().toISOString() })
                    })
                    setNewNote('')
                  }}>Add note</Button>
                </div>
              </Card>
              {subjectNotes.length === 0 ? (
                <EmptyState icon="sticky-note" title="No notes yet" body="Your topic notes and subject notes appear here." />
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {subjectNotes.map((n) => (
                    <Card key={n.id} className="flex flex-col p-5">
                      <div className="mb-2 flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-slate-900 dark:text-white">{n.title}</p>
                        <button className="icon-btn h-8 w-8 hover:text-rose-500" onClick={() => mutate((d) => { d.notes = d.notes.filter((x) => x.id !== n.id) })}><Trash2 className="h-4 w-4" /></button>
                      </div>
                      <p className="flex-1 whitespace-pre-line text-[13px] leading-6 text-slate-600 dark:text-slate-300">{n.body}</p>
                      <p className="mt-3 text-[11px] text-slate-400">Updated {formatDate(n.updatedAt.slice(0, 10))}</p>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ---------------- REVISION ---------------- */}
          {tab === 'revision' && (
            <div className="space-y-4">
              <Card className="flex flex-col items-start justify-between gap-3 p-5 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">Spaced revision for {subject.code}</h3>
                  <p className="text-sm text-slate-500">{subjectRevisions.filter((r) => r.status === 'pending').length} pending · {subjectRevisions.filter((r) => r.status === 'done').length} completed. Reviews are scheduled automatically when you complete topics.</p>
                </div>
                <Button icon={CalendarClock} onClick={() => navigate('/revision')}>Open Revision Center</Button>
              </Card>
              {subjectRevisions.length === 0 ? (
                <EmptyState icon="calendar-clock" title="No revision tasks yet" body="Complete topics in the Syllabus tab to generate the 1/3/7/15/30-day revision schedule." />
              ) : (
                <div className="space-y-2">
                  {subjectRevisions.slice(0, 20).map((r) => (
                    <Card key={r.id} className="flex items-center gap-3 p-4">
                      <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', r.status === 'done' ? 'bg-emerald-500/15 text-emerald-500' : 'bg-amber-500/15 text-amber-500')}>
                        {r.status === 'done' ? <Check className="h-5 w-5" /> : <CalendarClock className="h-5 w-5" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13.5px] font-bold text-slate-800 dark:text-slate-100">{r.title}</p>
                        <p className="text-xs text-slate-500">Due {formatDate(r.due)} · Stage {r.stage}{r.quality ? ` · last rating ${r.quality}/5` : ''}</p>
                      </div>
                      <Badge color={r.status === 'done' ? 'emerald' : r.due < new Date().toISOString().slice(0, 10) ? 'rose' : 'amber'}>
                        {r.status === 'done' ? 'Done' : r.due < new Date().toISOString().slice(0, 10) ? 'Overdue' : 'Pending'}
                      </Badge>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      <TopicModal topic={activeTopic} subject={subject} open={!!activeTopic} onClose={() => setActiveTopic(null)} />
      <Modal open={noteOpen} onClose={() => setNoteOpen(false)} title="Quick note">
        <Textarea value={newNote} onChange={(e) => setNewNote(e.target.value)} />
      </Modal>
    </div>
  )
}
