import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, X, ChevronRight, RotateCcw, Trophy, Clock, Home } from 'lucide-react'
import type { QuizQuestion, QuizAttempt } from '@/types'
import { useStore } from '@/store/StoreContext'
import { Button, Progress, Ring } from '@/components/ui'
import { uid, cn } from '@/lib/utils'

interface Props {
  questions: QuizQuestion[]
  title: string
  mode?: 'practice' | 'exam'
  subjectId?: string
  onExit?: () => void
  /** Persist attempt to the store (default true). */
  save?: boolean
  /** Optional time limit in seconds; auto-submits at zero. */
  timeLimitSec?: number
}

export function QuizRunner({ questions, title, mode = 'practice', subjectId, onExit, save = true, timeLimitSec }: Props) {
  const { mutate } = useStore()
  const navigate = useNavigate()
  const [index, setIndex] = useState(0)
  const [chosen, setChosen] = useState<(number | null)[]>(() => questions.map(() => null))
  const [checked, setChecked] = useState<boolean[]>(() => questions.map(() => false))
  const [finished, setFinished] = useState(false)
  const [startedAt] = useState(() => new Date())
  const [timeLeft, setTimeLeft] = useState(timeLimitSec ?? 0)

  const q = questions[index]
  const totalMarks = useMemo(() => questions.reduce((n, x) => n + x.marks, 0), [questions])

  if (!questions.length) {
    return (
      <div className="py-14 text-center">
        <p className="text-sm font-semibold text-slate-500">No questions available for this selection yet.</p>
        {onExit && <Button variant="secondary" className="mt-4" onClick={onExit}>Go back</Button>}
      </div>
    )
  }

  const select = (opt: number) => {
    if (checked[index] && mode === 'practice') return
    const next = [...chosen]
    next[index] = opt
    setChosen(next)
    if (mode === 'practice') {
      const c = [...checked]
      c[index] = true
      setChecked(c)
    }
  }

  const next = () => {
    if (index < questions.length - 1) setIndex(index + 1)
    else finish()
  }

  const finish = () => {
    const answers = questions.map((question, i) => ({
      qid: question.id,
      chosen: chosen[i] ?? -1,
      correct: chosen[i] === question.answer,
    }))
    const correct = answers.filter((a) => a.correct).length
    const scorePct = Math.round((correct / questions.length) * 100)
    const weakTags = [...new Set(questions.filter((qq, i) => chosen[i] !== qq.answer).map((qq) => qq.topicTag))]
    const attempt: QuizAttempt = {
      id: uid('qa'),
      title,
      mode: mode === 'exam' ? 'mock' : 'topic',
      subjectId,
      startedAt: startedAt.toISOString(),
      endedAt: new Date().toISOString(),
      total: questions.length,
      correct,
      scorePct,
      durationSec: Math.round((Date.now() - startedAt.getTime()) / 1000),
      answers,
      weakTags,
    }
    if (save) mutate((d) => { d.quizAttempts.push(attempt) })
    setFinished(true)
  }

  // Countdown for timed exams — auto-submits when time is up.
  useEffect(() => {
    if (!timeLimitSec || finished) return
    if (timeLeft <= 0) { finish(); return }
    const id = window.setTimeout(() => setTimeLeft((t) => t - 1), 1000)
    return () => window.clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, finished, timeLimitSec])

  const restart = () => {
    setIndex(0)
    setChosen(questions.map(() => null))
    setChecked(questions.map(() => false))
    setFinished(false)
  }

  if (finished) {
    const correct = questions.filter((qq, i) => chosen[i] === qq.answer).length
    const pct = Math.round((correct / questions.length) * 100)
    const passed = pct >= 50
    return (
      <div className="animate-fade-up py-4">
        <div className="flex flex-col items-center text-center">
          <Ring value={pct} size={150} stroke={13} color={passed ? '#10b981' : '#f43f5e'}>
            <Trophy className={cn('h-7 w-7', passed ? 'text-emerald-500' : 'text-rose-500')} />
            <span className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white">{pct}%</span>
          </Ring>
          <h3 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">
            {pct >= 80 ? 'Excellent work! 🏆' : pct >= 50 ? 'Good progress 💪' : 'Keep practicing 📚'}
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            {correct}/{questions.length} correct · {totalMarks} marks · saved to Analytics
          </p>
        </div>

        <div className="mt-6 max-h-[340px] space-y-2.5 overflow-y-auto pr-1">
          {questions.map((qq, i) => {
            const ok = chosen[i] === qq.answer
            return (
              <div key={qq.id} className={cn('rounded-2xl border p-3.5', ok ? 'border-emerald-300/50 bg-emerald-50/70 dark:border-emerald-500/25 dark:bg-emerald-500/[0.07]' : 'border-rose-300/50 bg-rose-50/70 dark:border-rose-500/25 dark:bg-rose-500/[0.07]')}>
                <p className="flex gap-2 text-[13px] font-bold text-slate-800 dark:text-slate-100">
                  {ok ? <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> : <X className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />}
                  {i + 1}. {qq.question}
                </p>
                {!ok && (
                  <p className="mt-1.5 pl-6 text-xs text-rose-700 dark:text-rose-300">Your answer: {chosen[i] != null && chosen[i] >= 0 ? qq.options[chosen[i]] : '—'}</p>
                )}
                <p className="mt-1 pl-6 text-xs font-semibold text-emerald-700 dark:text-emerald-300">Correct: {qq.options[qq.answer]}</p>
                <p className="mt-1 pl-6 text-[11.5px] leading-5 text-slate-500 dark:text-slate-400">{qq.explanation}</p>
              </div>
            )
          })}
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button variant="secondary" icon={RotateCcw} onClick={restart}>Retry</Button>
          <Button variant="secondary" icon={Home} onClick={() => (onExit ? onExit() : navigate('/analytics'))}>
            {onExit ? 'Back' : 'View analytics'}
          </Button>
          <Button icon={ChevronRight} onClick={() => navigate('/revision')}>Revise weak topics</Button>
        </div>
      </div>
    )
  }

  const isChecked = checked[index]
  const selected = chosen[index]

  return (
    <div className="animate-fade-in">
      {/* Progress */}
      <div className="mb-5">
        <div className="mb-2 flex items-center justify-between text-xs font-bold">
          <span className="text-slate-500 dark:text-slate-400">Question {index + 1} of {questions.length}</span>
          <span className="inline-flex items-center gap-2">
            {timeLimitSec ? (
              <span className={cn('inline-flex items-center gap-1 rounded-lg px-2 py-1 font-mono', timeLeft < 60 ? 'bg-rose-500/15 text-rose-600' : 'bg-brand-500/10 text-brand-600 dark:text-brand-300')}>
                <Clock className="h-3.5 w-3.5" /> {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-slate-400"><Clock className="h-3.5 w-3.5" /> {mode === 'exam' ? 'Exam mode' : 'Practice mode'}</span>
            )}
          </span>
        </div>
        <Progress value={((index + (isChecked ? 1 : 0)) / questions.length) * 100} color="fuchsia" height={7} />
      </div>

      <div key={q.id} className="animate-fade-up">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="chip bg-brand-500/10 text-brand-700 dark:text-brand-300">{q.topicTag}</span>
          <span className="chip bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-400">{q.difficulty} · {q.marks} mark{q.marks > 1 ? 's' : ''}</span>
        </div>
        <h3 className="text-[16px] font-bold leading-7 text-slate-900 dark:text-white">{q.question}</h3>

        <div className="mt-4 space-y-2.5">
          {q.options.map((opt, oi) => {
            const isSel = selected === oi
            const showCorrect = isChecked || (mode === 'exam' && false)
            const correct = oi === q.answer
            return (
              <button
                key={oi}
                onClick={() => select(oi)}
                disabled={isChecked && mode === 'practice'}
                className={cn(
                  'flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-sm font-medium transition-all',
                  !showCorrect && isSel && 'border-brand-500 bg-brand-500/10 text-brand-800 dark:text-brand-100',
                  !showCorrect && !isSel && 'border-slate-200 bg-white hover:border-brand-300 hover:bg-brand-50/50 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-brand-400/50',
                  showCorrect && correct && 'border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200',
                  showCorrect && isSel && !correct && 'border-rose-500 bg-rose-500/10 text-rose-800 dark:text-rose-200',
                  showCorrect && !correct && !isSel && 'border-slate-200 opacity-70 dark:border-white/10',
                )}
              >
                <span className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold',
                  isSel ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-300',
                  showCorrect && correct && 'bg-emerald-500 text-white',
                  showCorrect && isSel && !correct && 'bg-rose-500 text-white',
                )}>
                  {String.fromCharCode(65 + oi)}
                </span>
                <span className="flex-1">{opt}</span>
                {showCorrect && correct && <Check className="h-5 w-5 text-emerald-500" />}
                {showCorrect && isSel && !correct && <X className="h-5 w-5 text-rose-500" />}
              </button>
            )
          })}
        </div>

        {isChecked && mode === 'practice' && (
          <div className="mt-4 animate-scale-in rounded-2xl border border-brand-300/40 bg-brand-50/80 p-4 dark:border-brand-500/25 dark:bg-brand-500/[0.08]">
            <p className="text-[13px] font-bold text-brand-800 dark:text-brand-200">Explanation</p>
            <p className="mt-1 text-[13px] leading-6 text-slate-700 dark:text-slate-300">{q.explanation}</p>
          </div>
        )}

        <div className="mt-5 flex items-center justify-between gap-3">
          {onExit && <Button variant="ghost" onClick={onExit}>Exit</Button>}
          <div className="ml-auto flex gap-2">
            {mode === 'practice' && !isChecked && (
              <Button disabled={selected == null} onClick={() => { const c = [...checked]; c[index] = true; setChecked(c) }}>
                Check answer
              </Button>
            )}
            {(isChecked || mode === 'exam') && selected != null && (
              <Button onClick={next} iconRight={ChevronRight}>
                {index === questions.length - 1 ? 'Finish & save' : 'Next'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
