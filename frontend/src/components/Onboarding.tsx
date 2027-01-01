import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Sparkles, Rocket, Compass, ArrowRight, Check, GraduationCap, Timer, Code2, BrainCircuit } from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { LogoMark } from '@/components/Logo'
import { Button, Input } from '@/components/ui'
import { buildDemoData } from '@/lib/seed'

/** First-run wizard for genuinely empty accounts. Choice: explore sample data or guided fresh start. */
export function Onboarding() {
  const { user, data, replaceData, mutate } = useStore()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const [goal, setGoal] = useState('')

  const flagKey = `studyos_onboarded_${user?.id ?? 'anon'}`

  useEffect(() => {
    if (!user || !data) return
    if (localStorage.getItem(flagKey) === '1') return
    const fresh =
      data.sessions.length === 0 &&
      Object.keys(data.topicProgress).length === 0 &&
      data.quizAttempts.length === 0 &&
      data.exams.length === 0
    if (fresh) {
      setGoal(data.profile.goal)
      const t = window.setTimeout(() => setOpen(true), 700)
      return () => window.clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  if (!open || !data) return null

  const finish = () => {
    localStorage.setItem(flagKey, '1')
    setOpen(false)
  }

  const loadDemo = () => {
    const demo = buildDemoData()
    replaceData({ ...demo, profile: data.profile, settings: data.settings, createdAt: data.createdAt })
    localStorage.setItem(flagKey, '1')
    setOpen(false)
    navigate('/')
  }

  const saveGoalAndStart = () => {
    if (goal.trim()) mutate((d) => { d.profile.goal = goal.trim() })
    finish()
    navigate('/subjects')
  }

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink-950/75 backdrop-blur-md animate-fade-in" />
      <div className="relative w-full max-w-2xl overflow-hidden rounded-[28px] border border-white/10 bg-white shadow-2xl animate-scale-in dark:bg-ink-850">
        <div className="relative overflow-hidden bg-gradient-to-br from-brand-700 via-violet-700 to-fuchsia-700 p-7 text-white sm:p-9">
          <div className="bg-grid absolute inset-0 opacity-25" />
          <div className="orb -right-16 -top-20 h-56 w-56 bg-cyan-400/40" />
          <div className="relative flex items-center gap-3">
            <LogoMark size={48} />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-indigo-200">Welcome to StudyOS{user?.name ? ` · ${user.name}` : ''}</p>
              <h2 className="font-display text-2xl font-bold leading-tight sm:text-[32px]">Your AI study ecosystem is ready 🎓</h2>
            </div>
          </div>
          <p className="relative mt-3 max-w-xl text-sm leading-6 text-indigo-100">
            Subjects, planner, timer, coding lab, revision, exams, projects and career prep — all in one place,
            with private storage just for your account. Choose how you want to begin:
          </p>
        </div>

        <div className="p-6 sm:p-8">
          {step === 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <button onClick={loadDemo}
                className="group flex flex-col rounded-3xl border-2 border-brand-300/60 bg-gradient-to-br from-brand-50 to-fuchsia-50 p-6 text-left transition-all hover:-translate-y-1 hover:border-brand-500 hover:shadow-glow dark:border-brand-500/30 dark:from-brand-500/10 dark:to-fuchsia-500/10">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-fuchsia-600 text-white shadow-glow"><Sparkles className="h-6 w-6" /></span>
                <p className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">Explore with sample data</p>
                <p className="mt-1.5 flex-1 text-[13px] leading-6 text-slate-600 dark:text-slate-300">
                  See every chart, streak, revision queue and project pre-filled with 35 days of realistic activity. Best for a quick tour.
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 dark:text-brand-300">
                  Load demo workspace <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </button>

              <button onClick={() => setStep(1)}
                className="group flex flex-col rounded-3xl border-2 border-slate-200 bg-white p-6 text-left transition-all hover:-translate-y-1 hover:border-emerald-400 hover:shadow-card dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-emerald-500/50">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg"><Compass className="h-6 w-6" /></span>
                <p className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">Start fresh & guided</p>
                <p className="mt-1.5 flex-1 text-[13px] leading-6 text-slate-600 dark:text-slate-300">
                  Begin with an empty workspace and a step-by-step checklist: pick subjects, start a timer, solve code, take a quiz.
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-emerald-600 dark:text-emerald-400">
                  Guide me step by step <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </button>
            </div>
          )}

          {step === 1 && (
            <div className="animate-fade-up space-y-5">
              <div>
                <label className="label">Your main goal (you can edit this in Settings)</label>
                <Input value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="Become a skilled Data Science / AI professional while clearing B.Tech subjects" />
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {[
                  { icon: GraduationCap, t: 'Study university subjects', d: '23 syllabi with lessons & MCQs' },
                  { icon: Timer, t: 'Run focused sessions', d: 'Pomodoro + recovery-safe timer' },
                  { icon: Code2, t: 'Practice coding daily', d: 'Python · JS · SQL in-browser' },
                  { icon: BrainCircuit, t: 'Revise with AI', d: 'Spaced repetition + AI teacher' },
                ].map((f) => (
                  <div key={f.t} className="flex items-start gap-3 rounded-2xl border border-slate-200 p-3.5 dark:border-white/10">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-300"><f.icon className="h-4.5 w-4.5" /></span>
                    <div><p className="text-[13px] font-bold text-slate-800 dark:text-slate-100">{f.t}</p><p className="text-[11.5px] text-slate-500 dark:text-slate-400">{f.d}</p></div>
                  </div>
                ))}
              </div>
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
                <Button variant="ghost" onClick={() => setStep(0)}>Back</Button>
                <Button icon={Rocket} onClick={saveGoalAndStart}>
                  <Check className="h-4 w-4" /> Start guided setup
                </Button>
              </div>
            </div>
          )}

          <p className="mt-5 text-center text-[11px] text-slate-400">
            🔒 Your data is stored privately in this browser under your own account. No data is sent anywhere unless you add an AI key or connect the backend.
          </p>
        </div>
      </div>
    </div>
  )
}
