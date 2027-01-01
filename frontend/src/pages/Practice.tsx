import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Play, Lightbulb, Eye, EyeOff, CheckCircle2, XCircle, Terminal, Trophy,
  Target, Activity, Zap, Timer, ListChecks, Shuffle, CalendarCheck,
} from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { useTimer } from '@/store/TimerContext'
import { Card, Button, Badge, Tabs, Select, Segmented, EmptyState } from '@/components/ui'
import { CodeEditor } from '@/components/CodeEditor'
import { QuizRunner } from '@/components/QuizRunner'
import { CHALLENGES, getChallenge } from '@/data/challenges'
import { QUESTION_BANK, questionsForSubject } from '@/data/questions'
import { effectiveSubjects } from '@/lib/subjectUtils'
import { codingStats } from '@/lib/analytics'
import { runChallenge, type RunResult } from '@/lib/codeRunner'
import { seededRandom, cn, uid } from '@/lib/utils'
import type { QuizQuestion, Submission } from '@/types'

const LANG_LABEL: Record<string, string> = { python: 'Python', javascript: 'JavaScript', sql: 'SQL', java: 'Java', dsa: 'DSA' }

export default function Practice() {
  const { data, mutate } = useStore()
  const timer = useTimer()
  const [params] = useSearchParams()
  const [tab, setTab] = useState(params.get('tab') ?? 'code')

  // ---- coding state ----
  const [langFilter, setLangFilter] = useState('all')
  const [diffFilter, setDiffFilter] = useState('all')
  const [selectedId, setSelectedId] = useState(params.get('challenge') ?? CHALLENGES[0].id)
  const challenge = getChallenge(selectedId) ?? CHALLENGES[0]
  const [code, setCode] = useState(challenge.starterCode)
  const [result, setResult] = useState<RunResult | null>(null)
  const [running, setRunning] = useState(false)
  const [showSolution, setShowSolution] = useState(false)
  const [showHints, setShowHints] = useState(false)

  // ---- quiz state ----
  const [quizQs, setQuizQs] = useState<QuizQuestion[] | null>(null)
  const [quizTitle, setQuizTitle] = useState('')
  const [subjectFilter, setSubjectFilter] = useState('all')
  const [count, setCount] = useState(10)
  const [quizMode, setQuizMode] = useState<'practice' | 'exam'>('practice')

  useEffect(() => {
    const cid = params.get('challenge')
    if (cid) selectChallenge(cid)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params])

  const stats = data ? codingStats(data) : { solved: 0, attempted: 0, accuracy: 0, totalRuns: 0, totalXp: 0 }
  const solvedIds = useMemo(() => new Set(data?.submissions.filter((s) => s.status === 'passed').map((s) => s.challengeId)), [data?.submissions])

  if (!data) return null

  const filtered = CHALLENGES.filter((c) => {
    if (langFilter !== 'all' && c.language !== langFilter) return false
    if (diffFilter !== 'all' && c.difficulty !== diffFilter) return false
    return true
  })

  function selectChallenge(id: string) {
    const c = getChallenge(id)
    if (!c) return
    setSelectedId(id)
    setCode(c.starterCode)
    setResult(null)
    setShowSolution(false)
    setShowHints(false)
  }

  const run = async () => {
    setRunning(true)
    setResult(null)
    const res = await runChallenge(challenge, code, data.settings.ai.backendUrl)
    setResult(res)
    const passedCount = res.cases.filter((c) => c.pass).length
    const totalTests = res.cases.length
    const status: Submission['status'] = totalTests
      ? res.ok ? 'passed' : 'failed'
      : res.error ? 'failed' : 'run'
    const submission: Submission = {
      id: uid('sub'),
      challengeId: challenge.id,
      language: challenge.language,
      code,
      status,
      output: res.error ? res.error : [res.output, ...res.cases.map((c) => `${c.pass ? 'PASS' : 'FAIL'} ${c.name}`)].filter(Boolean).join('\n'),
      passedCount,
      totalTests,
      durationMs: res.durationMs,
      at: new Date().toISOString(),
    }
    mutate((d) => {
      d.submissions.push(submission)
      if (d.submissions.length > 300) d.submissions = d.submissions.slice(-300)
    })
    setRunning(false)
  }

  const startQuiz = (qs: QuizQuestion[], title: string) => {
    setQuizQs(qs)
    setQuizTitle(title)
  }

  const startConfiguredQuiz = () => {
    const pool = subjectFilter === 'all' ? QUESTION_BANK : questionsForSubject(subjectFilter)
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(count, pool.length))
    startQuiz(shuffled, subjectFilter === 'all' ? 'Mixed MCQ Practice' : 'Subject MCQ Practice')
  }

  const startDaily = () => {
    const seed = new Date().toISOString().slice(0, 10)
    const rand = seededRandom(seed)
    const shuffled = [...QUESTION_BANK].sort(() => rand() - 0.5).slice(0, 10)
    startQuiz(shuffled, 'Daily Assessment')
  }

  const startChallengeTimer = () => {
    timer.start({ mode: 'countdown', plannedMinutes: 25, challengeId: challenge.id, label: challenge.title, productive: true })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Practice & Coding Lab</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Daily challenges, safe code execution, MCQs and timed assessments — every attempt is tracked.</p>
        </div>
        <Button variant="secondary" icon={CalendarCheck} onClick={startDaily}>Today’s 10-MCQ assessment</Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-4">
        {[
          { icon: Trophy, label: 'Solved', value: stats.solved, color: 'text-amber-500 bg-amber-500/10' },
          { icon: Target, label: 'Attempted', value: stats.attempted, color: 'text-brand-500 bg-brand-500/10' },
          { icon: Activity, label: 'Pass accuracy', value: `${stats.accuracy}%`, color: 'text-emerald-500 bg-emerald-500/10' },
          { icon: Zap, label: 'Total runs', value: stats.totalRuns, color: 'text-cyan-500 bg-cyan-500/10' },
        ].map((s) => (
          <Card key={s.label} className="flex items-center gap-3.5 p-4">
            <span className={cn('flex h-11 w-11 items-center justify-center rounded-2xl', s.color)}><s.icon className="h-5 w-5" /></span>
            <div>
              <p className="font-display text-xl font-bold text-slate-900 dark:text-white">{s.value}</p>
              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{s.label}</p>
            </div>
          </Card>
        ))}
      </div>

      <Tabs active={tab} onChange={(t) => { setTab(t); setQuizQs(null) }} tabs={[
        { id: 'code', label: 'Coding Challenges', icon: 'code-2', count: CHALLENGES.length },
        { id: 'mcq', label: 'MCQ Quiz Center', icon: 'list-checks', count: QUESTION_BANK.length },
      ]} />

      {/* ================= CODING ================= */}
      {tab === 'code' && (
        <div className="grid gap-5 xl:grid-cols-[330px_1fr]">
          {/* List */}
          <Card className="flex max-h-[560px] flex-col p-4 xl:max-h-[calc(100vh-250px)]">
            <div className="mb-3 space-y-2">
              <Select value={langFilter} onChange={(e) => setLangFilter(e.target.value)}>
                <option value="all">All languages</option>
                <option value="python">Python</option>
                <option value="javascript">JavaScript</option>
                <option value="sql">SQL</option>
                <option value="java">Java (backend)</option>
              </Select>
              <Segmented value={diffFilter} onChange={setDiffFilter} size="sm"
                options={[{ value: 'all', label: 'All' }, { value: 'Easy', label: 'Easy' }, { value: 'Medium', label: 'Medium' }, { value: 'Hard', label: 'Hard' }]} />
            </div>
            <div className="flex-1 space-y-1.5 overflow-y-auto pr-1">
              {filtered.map((c) => {
                const solved = solvedIds.has(c.id)
                return (
                  <button key={c.id} onClick={() => selectChallenge(c.id)}
                    className={cn('w-full rounded-xl border p-3 text-left transition',
                      selectedId === c.id ? 'border-brand-500/50 bg-brand-500/10 shadow-sm' : 'border-transparent hover:bg-slate-100 dark:hover:bg-white/[0.05]')}>
                    <div className="flex items-center gap-2">
                      {solved ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" /> : <div className="h-4 w-4 shrink-0 rounded-full border-2 border-slate-300 dark:border-slate-600" />}
                      <p className="flex-1 truncate text-[13px] font-bold text-slate-800 dark:text-slate-100">{c.title}</p>
                    </div>
                    <div className="mt-1.5 flex items-center gap-1.5 pl-6">
                      <Badge color={c.language === 'python' ? 'amber' : c.language === 'sql' ? 'blue' : c.language === 'java' ? 'orange' : 'violet'}>{LANG_LABEL[c.language]}</Badge>
                      <Badge color={c.difficulty === 'Easy' ? 'emerald' : c.difficulty === 'Medium' ? 'amber' : 'rose'}>{c.difficulty}</Badge>
                      <span className="ml-auto text-[10px] font-bold text-fuchsia-500">+{c.xp} XP</span>
                    </div>
                  </button>
                )
              })}
              {filtered.length === 0 && <p className="py-8 text-center text-xs text-slate-400">No challenges match filters.</p>}
            </div>
          </Card>

          {/* Workspace */}
          <div className="space-y-4">
            <Card className="p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">{challenge.title}</h2>
                    {solvedIds.has(challenge.id) && <Badge color="emerald"><CheckCircle2 className="h-3 w-3" /> Solved</Badge>}
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <Badge color="indigo">{LANG_LABEL[challenge.language]}</Badge>
                    <Badge color={challenge.difficulty === 'Easy' ? 'emerald' : challenge.difficulty === 'Medium' ? 'amber' : 'rose'}>{challenge.difficulty}</Badge>
                    <Badge color="fuchsia">{challenge.category}</Badge>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" icon={Timer} onClick={startChallengeTimer}>25-min timer</Button>
                  <Button size="sm" variant="secondary" icon={showSolution ? EyeOff : Eye} onClick={() => setShowSolution((v) => !v)}>
                    {showSolution ? 'Hide solution' : 'Solution'}
                  </Button>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-line text-[13.5px] leading-7 text-slate-600 dark:text-slate-300">{challenge.description}</p>

              <button onClick={() => setShowHints((v) => !v)} className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 hover:underline dark:text-amber-400">
                <Lightbulb className="h-4 w-4" /> {showHints ? 'Hide hints' : `Show ${challenge.hints.length} hints`}
              </button>
              {showHints && (
                <ul className="mt-2 space-y-1.5 rounded-2xl bg-amber-500/[0.08] p-4">
                  {challenge.hints.map((h, i) => <li key={i} className="flex gap-2 text-[12.5px] leading-5 text-amber-800 dark:text-amber-200"><Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {h}</li>)}
                </ul>
              )}
            </Card>

            <CodeEditor value={code} onChange={setCode} language={challenge.language} />

            <div className="flex flex-wrap items-center gap-2">
              <Button icon={Play} onClick={run} disabled={running} className="min-w-[150px]">
                {running ? 'Running…' : 'Run & test'}
              </Button>
              <Button variant="secondary" onClick={() => selectChallenge(challenge.id)}>Reset code</Button>
              <span className="text-[11px] text-slate-400">
                {challenge.language === 'java'
                  ? 'Java runs on the optional FastAPI sandbox runner.'
                  : challenge.language === 'python'
                    ? 'Python runs safely in your browser via Pyodide (first run downloads the engine).'
                    : challenge.language === 'sql'
                      ? 'SQL runs in an in-browser AlaSQL engine with the challenge dataset.'
                      : 'JavaScript runs in an isolated Web Worker with a 5s limit.'}
              </span>
            </div>

            {showSolution && (
              <Card className="animate-scale-in border-emerald-400/40 p-5">
                <p className="mb-2 flex items-center gap-2 text-sm font-bold text-emerald-700 dark:text-emerald-300"><CheckCircle2 className="h-4.5 w-4.5" /> Reference solution</p>
                <pre className="overflow-x-auto rounded-xl bg-ink-950 p-4 text-[12.5px] leading-6 text-emerald-200"><code>{challenge.solution}</code></pre>
              </Card>
            )}

            {result && (
              <Card className={cn('animate-scale-in p-5', result.ok ? 'border-emerald-400/50' : result.error ? 'border-amber-400/50' : 'border-rose-400/50')}>
                <div className="mb-3 flex items-center gap-2.5">
                  {result.ok ? <CheckCircle2 className="h-6 w-6 text-emerald-500" /> : result.error ? <Terminal className="h-6 w-6 text-amber-500" /> : <XCircle className="h-6 w-6 text-rose-500" />}
                  <div>
                    <p className="font-display text-[15px] font-bold text-slate-900 dark:text-white">
                      {result.ok ? 'All test cases passed! 🎉' : result.error ? 'Runtime / setup message' : 'Some tests failed'}
                    </p>
                    <p className="text-[11px] text-slate-400">Engine: {result.engine} · {result.durationMs} ms</p>
                  </div>
                </div>
                {result.cases.length > 0 && (
                  <div className="mb-3 space-y-1.5">
                    {result.cases.map((c, i) => (
                      <div key={i} className={cn('flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-[12.5px] font-mono', c.pass ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'bg-rose-500/10 text-rose-700 dark:text-rose-300')}>
                        {c.pass ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0" />}
                        <div className="min-w-0 flex-1">
                          <p className="break-all">{c.name}</p>
                          {!c.pass && !c.error && <p className="mt-1 text-[11px] opacity-90">expected {JSON.stringify(c.expected)} · got {JSON.stringify(c.actual)}</p>}
                          {c.error && <p className="mt-1 text-[11px] opacity-90">{c.error}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {(result.output || result.error) && (
                  <pre className="max-h-56 overflow-auto rounded-xl bg-ink-950 p-4 text-[12px] leading-6 text-slate-200">
                    {result.error ? result.error : result.output || '(no console output)'}
                  </pre>
                )}
              </Card>
            )}
          </div>
        </div>
      )}

      {/* ================= MCQ ================= */}
      {tab === 'mcq' && (
        quizQs ? (
          <Card className="p-5 sm:p-8">
            <QuizRunner questions={quizQs} title={quizTitle} mode={quizMode} onExit={() => setQuizQs(null)} />
          </Card>
        ) : (
          <div className="grid gap-5 lg:grid-cols-3">
            <Card className="p-6 lg:col-span-2">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">Build a custom quiz</h3>
              <p className="mt-1 text-sm text-slate-500">Questions include explanations and are saved to your analytics.</p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="label">Subject / skill</p>
                  <Select value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)}>
                    <option value="all">Mixed — all subjects</option>
                    {effectiveSubjects(data).map((s) => <option key={s.id} value={s.id}>{s.code} — {s.name}</option>)}
                  </Select>
                </div>
                <div>
                  <p className="label">Number of questions</p>
                  <Segmented value={String(count)} onChange={(v) => setCount(Number(v))} options={[{ value: '5', label: '5' }, { value: '10', label: '10' }, { value: '20', label: '20' }]} />
                </div>
                <div>
                  <p className="label">Mode</p>
                  <Segmented value={quizMode} onChange={(v) => setQuizMode(v as 'practice' | 'exam')} options={[{ value: 'practice', label: 'Practice (explanations)' }, { value: 'exam', label: 'Exam style' }]} />
                </div>
              </div>
              <Button className="mt-6" icon={Shuffle} onClick={startConfiguredQuiz}>Generate quiz</Button>
            </Card>
            <Card className="flex flex-col justify-between bg-gradient-to-br from-brand-600 to-fuchsia-600 p-6 text-white">
              <div>
                <ListChecks className="h-9 w-9" />
                <h3 className="mt-3 font-display text-lg font-bold">Daily assessment</h3>
                <p className="mt-1 text-xs leading-6 text-indigo-100">10 questions selected deterministically for today — retake tomorrow for a fresh set. Scores feed your accuracy and weak-topic analysis.</p>
              </div>
              <Button variant="secondary" className="mt-5 w-full border-0 bg-white text-brand-700 hover:bg-indigo-50" icon={CalendarCheck} onClick={startDaily}>Start today’s test</Button>
            </Card>
          </div>
        )
      )}
    </div>
  )
}


