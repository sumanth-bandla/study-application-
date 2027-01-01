import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Send, Bot, User, Sparkles, BookOpen, GraduationCap, RotateCcw, KeyRound,
  Lightbulb, ListChecks, BrainCircuit, Wifi, WifiOff,
} from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { Card, Button, Select, Badge, Tabs } from '@/components/ui'
import { Markdown } from '@/components/Markdown'
import { TopicModal } from '@/components/TopicModal'
import { aiChat, type ChatMessage } from '@/lib/aiClient'
import { offlineReply, allTopicOptions } from '@/lib/tutor'
import { effectiveSubjects } from '@/lib/subjectUtils'
import { cn } from '@/lib/utils'
import type { Subject, Topic } from '@/types'

interface UIMessage extends ChatMessage {
  id: string
  mode?: string
}

const SUGGESTIONS = [
  'Explain gradient descent in simple English with an example',
  'Teach me SQL JOINs with a real example',
  'What is the difference between TCP and UDP?',
  'How do I start DSA as a beginner?',
  'Explain normalization in DBMS',
  'Make a 7-day plan to learn Pandas',
]

const LEVELS = [
  { id: 'beginner', label: 'Beginner' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'advanced', label: 'Advanced' },
] as const

export default function Teacher() {
  const { data } = useStore()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [tab, setTab] = useState('chat')
  const [messages, setMessages] = useState<UIMessage[]>([
    {
      id: 'welcome', role: 'assistant', mode: 'StudyOS Tutor',
      content: "Hi! I'm your **AI Teacher** 🎓 I follow your exact syllabus (23 subjects, 460+ topics). Ask me to explain a topic, give examples, create questions, or build a study plan.\n\nI work **fully offline** using your curriculum. Add a free Gemini key in **Settings → AI** for unrestricted conversation.",
    },
  ])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [level, setLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner')
  const [subjectId, setSubjectId] = useState('')
  const [topicId, setTopicId] = useState('')
  const [modalTopic, setModalTopic] = useState<{ topic: Topic; subject: Subject } | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  const subjects = useMemo(() => (data ? effectiveSubjects(data) : []), [data])
  const activeSubject = subjects.find((s) => s.id === subjectId)
  const topicOptions = useMemo(() => {
    if (!activeSubject) return allTopicOptions()
    return activeSubject.units.flatMap((u) => u.topics.map((t) => ({ topicId: t.id, label: t.title })))
  }, [activeSubject])

  // Deep link ?topic=
  useEffect(() => {
    const tid = params.get('topic')
    const sid = params.get('subject')
    if (sid) setSubjectId(sid)
    if (tid && data) {
      for (const s of effectiveSubjects(data)) {
        for (const u of s.units) {
          const t = u.topics.find((x) => x.id === tid)
          if (t) {
            setSubjectId(s.id)
            setTopicId(t.id)
            setModalTopic({ topic: t, subject: s })
            return
          }
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, busy])

  if (!data) return null
  const ai = data.settings.ai
  const live = ai.provider !== 'offline' && (ai.provider === 'backend' || !!ai.apiKey)

  const send = async (text?: string) => {
    const content = (text ?? input).trim()
    if (!content || busy) return
    const userMsg: UIMessage = { id: `m${Date.now()}`, role: 'user', content }
    const history: ChatMessage[] = [...messages.map((m) => ({ role: m.role, content: m.content })), { role: 'user', content }]
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setBusy(true)

    const topic = activeSubject?.units.flatMap((u) => u.topics).find((t) => t.id === topicId)
    try {
      const { text: reply, mode } = await aiChat(history, ai, {
        profile: data.profile,
        subjectName: activeSubject?.name,
        topicTitle: topic?.title,
        topicSummary: topic?.summary,
        level,
      })
      setMessages((prev) => [...prev, { id: `a${Date.now()}`, role: 'assistant', content: reply, mode }])
    } catch {
      const fallback = offlineReply(content)
      setMessages((prev) => [...prev, { id: `a${Date.now()}`, role: 'assistant', content: fallback.text, mode: 'Offline Tutor' }])
    } finally {
      setBusy(false)
    }
  }

  const openSelectedLesson = () => {
    const s = activeSubject ?? subjects[0]
    const t = s?.units.flatMap((u) => u.topics).find((x) => x.id === topicId) ?? s?.units[0]?.topics[0]
    if (s && t) setModalTopic({ topic: t, subject: s })
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">AI Personal Teacher</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">One topic at a time · simple English · examples · questions · revision.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge color={live ? 'emerald' : 'amber'} dot>
            {live ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
            {ai.provider === 'offline' ? 'Offline curriculum brain' : ai.provider === 'backend' ? 'Backend AI proxy' : `${ai.provider} connected`}
          </Badge>
          <Button size="sm" variant="secondary" icon={KeyRound} onClick={() => navigate('/settings')}>AI settings</Button>
        </div>
      </div>

      <Tabs active={tab} onChange={setTab} tabs={[
        { id: 'chat', label: 'AI Chat', icon: 'bot' },
        { id: 'lessons', label: 'Guided Lessons', icon: 'graduation-cap' },
      ]} />

      {tab === 'chat' && (
        <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
          {/* Chat window */}
          <Card className="flex h-[calc(100vh-230px)] min-h-[520px] flex-col overflow-hidden p-0">
            <div ref={scrollRef} className="flex-1 space-y-5 overflow-y-auto bg-gradient-to-b from-brand-50/40 to-transparent p-4 dark:from-brand-950/20 sm:p-6">
              {messages.map((m) => (
                <div key={m.id} className={cn('flex gap-3 animate-fade-up', m.role === 'user' && 'flex-row-reverse')}>
                  <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow',
                    m.role === 'assistant' ? 'bg-gradient-to-br from-brand-600 to-fuchsia-600' : 'bg-gradient-to-br from-cyan-600 to-blue-600')}>
                    {m.role === 'assistant' ? <Bot className="h-5 w-5" /> : <User className="h-5 w-5" />}
                  </span>
                  <div className={cn('max-w-[85%] rounded-2xl px-4 py-3 shadow-sm sm:max-w-[78%]',
                    m.role === 'assistant'
                      ? 'rounded-tl-sm border border-slate-200/80 bg-white dark:border-white/10 dark:bg-ink-800'
                      : 'rounded-tr-sm bg-gradient-to-br from-brand-600 to-violet-600 text-white')}>
                    {m.role === 'assistant'
                      ? <Markdown content={m.content} />
                      : <p className="whitespace-pre-wrap text-[14px] leading-6">{m.content}</p>}
                    {m.mode && m.role === 'assistant' && (
                      <p className="mt-2 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        <BrainCircuit className="h-3 w-3" /> {m.mode}
                      </p>
                    )}
                  </div>
                </div>
              ))}
              {busy && (
                <div className="flex gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-fuchsia-600 text-white"><Bot className="h-5 w-5" /></span>
                  <div className="flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 dark:border-white/10 dark:bg-ink-800">
                    {[0, 1, 2].map((i) => <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-brand-500" style={{ animationDelay: `${i * 0.15}s` }} />)}
                  </div>
                </div>
              )}
            </div>

            {/* Suggestions */}
            <div className="flex gap-2 overflow-x-auto border-t border-slate-200/70 px-4 py-2.5 no-scrollbar dark:border-white/[0.07]">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => send(s)} className="shrink-0 rounded-full border border-brand-300/50 bg-brand-500/[0.07] px-3 py-1.5 text-[11.5px] font-semibold text-brand-700 transition hover:bg-brand-500/15 dark:text-brand-200">
                  {s.length > 42 ? s.slice(0, 42) + '…' : s}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="flex items-end gap-2 border-t border-slate-200/70 p-3 dark:border-white/[0.07] sm:p-4">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
                rows={1}
                placeholder="Ask a concept, request an example, or say “quiz me on SQL joins”…"
                className="input max-h-32 min-h-[46px] flex-1 resize-none py-3"
              />
              <Button className="h-[46px] w-[46px] shrink-0 !p-0" onClick={() => send()} disabled={busy || !input.trim()} icon={Send} aria-label="Send" />
            </div>
          </Card>

          {/* Context panel */}
          <div className="space-y-4">
            <Card className="p-5">
              <h3 className="mb-3 flex items-center gap-2 font-display text-sm font-bold text-slate-900 dark:text-white"><BookOpen className="h-4.5 w-4.5 text-brand-500" /> Lesson context</h3>
              <div className="space-y-3">
                <Select value={subjectId} onChange={(e) => { setSubjectId(e.target.value); setTopicId('') }}>
                  <option value="">All subjects</option>
                  {subjects.map((s) => <option key={s.id} value={s.id}>{s.code} — {s.name}</option>)}
                </Select>
                <Select value={topicId} onChange={(e) => setTopicId(e.target.value)}>
                  <option value="">Choose a topic…</option>
                  {topicOptions.map((t) => <option key={t.topicId} value={t.topicId}>{t.label}</option>)}
                </Select>
                <div>
                  <p className="label">Teaching level</p>
                  <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-white/5">
                    {LEVELS.map((l) => (
                      <button key={l.id} onClick={() => setLevel(l.id)}
                        className={cn('rounded-lg py-1.5 text-[11px] font-bold transition', level === l.id ? 'bg-white text-brand-700 shadow-sm dark:bg-brand-600 dark:text-white' : 'text-slate-500')}>
                        {l.label}
                      </button>
                    ))}
                  </div>
                </div>
                <Button variant="secondary" className="w-full" icon={GraduationCap} onClick={openSelectedLesson}>Open full lesson</Button>
              </div>
            </Card>

            <Card className="p-5">
              <h3 className="mb-3 flex items-center gap-2 font-display text-sm font-bold text-slate-900 dark:text-white"><Lightbulb className="h-4.5 w-4.5 text-amber-500" /> Teaching method</h3>
              <ul className="space-y-2.5 text-[12.5px] leading-5 text-slate-600 dark:text-slate-300">
                {['One concept at a time, no skipped prerequisites', 'Real examples from college, data and software', 'Line-by-line code explanation', 'Questions + flashcards after each lesson', 'Adapts to Beginner → Advanced level'].map((t) => (
                  <li key={t} className="flex gap-2"><ListChecks className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" /> {t}</li>
                ))}
              </ul>
              <button onClick={() => send('Based on my progress, what should I learn next and why?')} className="mt-4 w-full rounded-xl bg-gradient-to-r from-brand-600 to-fuchsia-600 py-2.5 text-xs font-bold text-white transition hover:brightness-110">
                Recommend my next lesson
              </button>
            </Card>

            <button onClick={() => { setMessages([messages[0]]); }} className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 py-3 text-xs font-bold text-slate-500 transition hover:border-rose-400 hover:text-rose-500 dark:border-white/15">
              <RotateCcw className="h-4 w-4" /> Reset conversation
            </button>
          </div>
        </div>
      )}

      {tab === 'lessons' && (
        <Card className="p-6 sm:p-10">
          <div className="mx-auto max-w-2xl text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-brand-600 to-fuchsia-600 text-white shadow-glow"><GraduationCap className="h-8 w-8" /></span>
            <h2 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">Structured lessons with diagrams, flashcards & tests</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
              Every one of the 460+ syllabus topics has a prepared lesson. Pick a subject and topic to open its complete learning workspace.
            </p>
            <div className="mt-6 grid gap-3 text-left sm:grid-cols-2">
              <Select value={subjectId} onChange={(e) => { setSubjectId(e.target.value); setTopicId('') }}>
                <option value="">Select subject…</option>
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.code} — {s.name}</option>)}
              </Select>
              <Select value={topicId} onChange={(e) => setTopicId(e.target.value)}>
                <option value="">Select topic…</option>
                {topicOptions.map((t) => <option key={t.topicId} value={t.topicId}>{t.label}</option>)}
              </Select>
            </div>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <Button icon={BookOpen} onClick={openSelectedLesson} disabled={!subjectId}>Open lesson workspace</Button>
              <Button variant="secondary" icon={ListChecks} onClick={() => navigate('/subjects')}>Browse all subjects</Button>
            </div>
          </div>
        </Card>
      )}

      {modalTopic && <TopicModal topic={modalTopic.topic} subject={modalTopic.subject} open={!!modalTopic} onClose={() => setModalTopic(null)} />}
    </div>
  )
}
