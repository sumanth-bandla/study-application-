import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Check, Timer, Bot, RotateCw, ChevronLeft, ChevronRight, Eye, EyeOff,
  GraduationCap, StickyNote, Layers, ListChecks,
} from 'lucide-react'
import type { Subject, Topic } from '@/types'
import { useStore } from '@/store/StoreContext'
import { useTimer } from '@/store/TimerContext'
import { Modal, Button, Badge, Tabs, Textarea } from '@/components/ui'
import { Diagram } from '@/components/Diagram'
import { QuizRunner } from '@/components/QuizRunner'
import { questionsForTopic } from '@/lib/tutor'
import { completeTopicWithSchedule } from '@/lib/srs'
import { uid, cn } from '@/lib/utils'

type Tab = 'lesson' | 'cards' | 'practice' | 'note'

export function TopicModal({ topic, subject, open, onClose }: {
  topic: Topic | null
  subject: Subject
  open: boolean
  onClose: () => void
}) {
  const { data, mutate } = useStore()
  const timer = useTimer()
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('lesson')
  const [mastery, setMastery] = useState(4)
  const [cardIdx, setCardIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [revealed, setRevealed] = useState<Record<string, boolean>>({})
  const [noteText, setNoteText] = useState('')
  const [quizMode, setQuizMode] = useState(false)

  const progress = topic ? data?.topicProgress[topic.id] : undefined

  useEffect(() => {
    if (open && topic) {
      setTab('lesson')
      setCardIdx(0)
      setFlipped(false)
      setQuizMode(false)
      setMastery(data?.topicProgress[topic.id]?.mastery ?? 4)
      const existing = data?.notes.find((n) => n.topicId === topic.id)
      setNoteText(existing?.body ?? '')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, topic?.id])

  const cards = useMemo(() => {
    if (!topic) return []
    return [
      ...topic.points.map((p, i) => ({ front: `${topic.title} · Key idea ${i + 1}`, back: p })),
      ...(topic.questions ?? []).map((q) => ({ front: q.q, back: q.a })),
    ]
  }, [topic])

  const mcqs = useMemo(() => (topic ? questionsForTopic(topic.id, 5) : []), [topic])

  if (!topic || !data) return null

  const markComplete = () => {
    mutate((d) => completeTopicWithSchedule(d, topic.id, subject.id, mastery))
  }

  const saveNote = () => {
    mutate((d) => {
      const existing = d.notes.find((n) => n.topicId === topic.id)
      if (existing) {
        existing.body = noteText
        existing.updatedAt = new Date().toISOString()
      } else {
        d.notes.unshift({
          id: uid('note'), title: topic.title, body: noteText,
          subjectId: subject.id, topicId: topic.id, pinned: false, updatedAt: new Date().toISOString(),
        })
      }
    })
  }

  const startFocus = () => {
    timer.start({ mode: 'focus', plannedMinutes: 25, subjectId: subject.id, topicId: topic.id, label: topic.title })
    onClose()
    navigate('/timer')
  }

  const askAI = () => {
    onClose()
    navigate(`/teacher?topic=${topic.id}`)
  }

  return (
    <Modal open={open} onClose={onClose} size="xl"
      title={<span className="flex flex-wrap items-center gap-2">{topic.title} {progress?.completed && <Badge color="emerald"><Check className="h-3 w-3" /> Completed</Badge>}</span>}
      subtitle={`${subject.code} · ${topic.level} · ~${topic.minutes} min`}
    >
      <Tabs
        className="mb-5"
        active={tab}
        onChange={(id) => setTab(id as Tab)}
        tabs={[
          { id: 'lesson', label: 'Lesson', icon: 'graduation-cap' },
          { id: 'cards', label: `Flashcards (${cards.length})`, icon: 'layers' },
          { id: 'practice', label: 'Practice', icon: 'list-checks' },
          { id: 'note', label: 'My note', icon: 'sticky-note' },
        ]}
      />

      {/* ---------------- LESSON ---------------- */}
      {tab === 'lesson' && (
        <div className="animate-fade-in space-y-5">
          <div className="rounded-2xl border border-brand-500/20 bg-gradient-to-br from-brand-500/[0.08] to-fuchsia-500/[0.05] p-4">
            <p className="text-[14.5px] leading-7 text-slate-700 dark:text-slate-200">{topic.summary}</p>
          </div>

          {topic.diagram && <Diagram diagram={topic.diagram} />}

          <div>
            <h4 className="mb-2 flex items-center gap-2 font-display text-[15px] font-bold text-slate-900 dark:text-white">
              <Layers className="h-4.5 w-4.5 text-brand-500" /> Key points
            </h4>
            <ul className="space-y-2">
              {topic.points.map((p, i) => (
                <li key={i} className="flex gap-3 rounded-xl bg-slate-50 p-3 text-[13.5px] leading-6 text-slate-700 dark:bg-white/[0.04] dark:text-slate-300">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-600 to-violet-600 text-[11px] font-bold text-white">{i + 1}</span>
                  {p}
                </li>
              ))}
            </ul>
          </div>

          {topic.example && (
            <div className="rounded-2xl border border-amber-400/30 bg-amber-50 p-4 dark:bg-amber-500/[0.08]">
              <p className="mb-1 text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">Real-world example</p>
              <p className="text-[13.5px] leading-6 text-slate-700 dark:text-slate-200">{topic.example}</p>
            </div>
          )}

          {topic.questions && topic.questions.length > 0 && (
            <div>
              <h4 className="mb-2 font-display text-[15px] font-bold text-slate-900 dark:text-white">University-style answers</h4>
              <div className="space-y-2">
                {topic.questions.map((qa, i) => (
                  <div key={i} className="rounded-xl border border-slate-200 p-3.5 dark:border-white/10">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[13.5px] font-bold text-slate-800 dark:text-slate-100">{qa.q}</p>
                      {qa.marks && <Badge color="violet">{qa.marks} marks</Badge>}
                    </div>
                    <button onClick={() => setRevealed((r) => ({ ...r, [String(i)]: !r[String(i)] }))} className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-brand-600 dark:text-brand-300">
                      {revealed[String(i)] ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      {revealed[String(i)] ? 'Hide answer' : 'Reveal answer'}
                    </button>
                    {revealed[String(i)] && <p className="mt-2 animate-fade-in rounded-lg bg-brand-500/[0.07] p-3 text-[13px] leading-6 text-slate-700 dark:text-slate-300">{qa.a}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Completion bar */}
          <div className="sticky bottom-0 -mx-1 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white/95 p-4 backdrop-blur dark:border-white/10 dark:bg-ink-850/95 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <GraduationCap className="h-5 w-5 text-brand-500" />
              <div>
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Self-assessed mastery</p>
                <div className="mt-1 flex gap-1">
                  {[1, 2, 3, 4, 5].map((m) => (
                    <button key={m} onClick={() => setMastery(m)}
                      className={cn('h-7 w-7 rounded-lg text-xs font-bold transition',
                        m <= mastery ? 'bg-gradient-to-br from-brand-600 to-violet-600 text-white shadow' : 'bg-slate-100 text-slate-400 dark:bg-white/10')}>
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" icon={Timer} onClick={startFocus}>25-min focus</Button>
              <Button variant="secondary" size="sm" icon={Bot} onClick={askAI}>Ask AI</Button>
              <Button size="sm" icon={Check} onClick={markComplete} variant={progress?.completed ? 'success' : 'primary'}>
                {progress?.completed ? 'Completed ✓' : 'Mark studied'}
              </Button>
            </div>
          </div>
          <p className="text-center text-[11px] text-slate-400">Mark complete only after you can explain the topic and answer a question — completion schedules spaced revision automatically.</p>
        </div>
      )}

      {/* ---------------- FLASHCARDS ---------------- */}
      {tab === 'cards' && (
        <div className="animate-fade-in">
          {cards.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-500">No flashcards for this topic yet.</p>
          ) : (
            <>
              <div className="[perspective:1200px]">
                <button
                  onClick={() => setFlipped((f) => !f)}
                  className="relative flex min-h-[240px] w-full flex-col items-center justify-center rounded-3xl border border-brand-500/25 bg-gradient-to-br from-white to-brand-50 p-8 text-center shadow-card transition-transform duration-500 [transform-style:preserve-3d] dark:from-ink-800 dark:to-brand-950/40"
                  style={{ transform: flipped ? 'rotateY(180deg)' : 'none' }}
                >
                  <div className={cn('flex flex-col items-center', flipped && '[transform:rotateY(180deg)]')}>
                    <span className="mb-4 chip bg-brand-500/10 text-brand-700 dark:text-brand-300">{flipped ? 'Answer' : 'Question'}</span>
                    <p className="text-[17px] font-bold leading-8 text-slate-900 dark:text-white">{flipped ? cards[cardIdx].back : cards[cardIdx].front}</p>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-400"><RotateCw className="h-3.5 w-3.5" /> Click card to flip</span>
                  </div>
                </button>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <Button variant="secondary" size="sm" icon={ChevronLeft}
                  onClick={() => { setCardIdx((i) => (i - 1 + cards.length) % cards.length); setFlipped(false) }}>Prev</Button>
                <span className="text-xs font-bold text-slate-500">{cardIdx + 1} / {cards.length}</span>
                <Button variant="secondary" size="sm" iconRight={ChevronRight}
                  onClick={() => { setCardIdx((i) => (i + 1) % cards.length); setFlipped(false) }}>Next</Button>
              </div>
            </>
          )}
        </div>
      )}

      {/* ---------------- PRACTICE ---------------- */}
      {tab === 'practice' && (
        <div className="animate-fade-in">
          {quizMode ? (
            <QuizRunner questions={mcqs} title={`${subject.code} · ${topic.title} MCQs`} subjectId={subject.id} onExit={() => setQuizMode(false)} />
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-brand-600/10 to-fuchsia-600/10 p-4">
                <div>
                  <p className="text-sm font-bold text-slate-800 dark:text-white">Topic MCQ test</p>
                  <p className="text-xs text-slate-500">{mcqs.length} curated questions with explanations, saved to Analytics.</p>
                </div>
                <Button size="sm" icon={ListChecks} onClick={() => setQuizMode(true)}>Start MCQ test</Button>
              </div>
              {topic.questions?.length ? (
                topic.questions.map((qa, i) => (
                  <div key={i} className="rounded-xl border border-slate-200 p-4 dark:border-white/10">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[13.5px] font-bold text-slate-800 dark:text-slate-100">{i + 1}. {qa.q}</p>
                      {qa.marks && <Badge color="violet">{qa.marks}M</Badge>}
                    </div>
                    <button onClick={() => setRevealed((r) => ({ ...r, [`p${i}`]: !r[`p${i}`] }))} className="mt-2 text-xs font-bold text-brand-600 dark:text-brand-300">
                      {revealed[`p${i}`] ? 'Hide model answer' : 'Show model answer'}
                    </button>
                    {revealed[`p${i}`] && <p className="mt-2 whitespace-pre-line rounded-lg bg-slate-50 p-3 text-[13px] leading-6 dark:bg-white/[0.05]">{qa.a}</p>}
                  </div>
                ))
              ) : (
                <p className="py-6 text-center text-sm text-slate-500">Use the MCQ test above for practice questions on this topic.</p>
              )}
            </div>
          )}
        </div>
      )}

      {/* ---------------- NOTE ---------------- */}
      {tab === 'note' && (
        <div className="animate-fade-in space-y-3">
          <Textarea className="min-h-[260px] leading-7" placeholder="Write your notes, definitions, mnemonics or doubts here…" value={noteText} onChange={(e) => setNoteText(e.target.value)} />
          <div className="flex items-center justify-between">
            <p className="inline-flex items-center gap-1.5 text-[11px] text-slate-400"><StickyNote className="h-3.5 w-3.5" /> Saved to your Notes library automatically on click.</p>
            <Button size="sm" icon={Check} onClick={saveNote}>Save note</Button>
          </div>
        </div>
      )}
    </Modal>
  )
}
