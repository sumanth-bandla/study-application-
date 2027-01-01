import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Mail, Lock, User as UserIcon, Eye, EyeOff, ArrowRight, Sparkles,
  CalendarCheck, Timer, BrainCircuit, Code2, BarChart3, Briefcase, ShieldCheck, Zap,
} from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { Logo } from '@/components/Logo'
import { Button, Input } from '@/components/ui'
import { DEMO_EMAIL, DEMO_PASSWORD } from '@/lib/seed'

const FEATURES = [
  { icon: CalendarCheck, title: 'Smart Planner', desc: 'Weekday / weekend / exam timetables with real hour math' },
  { icon: BrainCircuit, title: 'AI Teacher', desc: 'Step-by-step lessons, flashcards, quizzes & RAG-ready' },
  { icon: Timer, title: 'Recovery-safe Timer', desc: 'Pomodoros, sessions and streak analytics' },
  { icon: Code2, title: 'Coding Lab', desc: 'Python · JavaScript · SQL · Java with safe execution' },
  { icon: BarChart3, title: 'Real Analytics', desc: 'Every chart computed from your recorded activity' },
  { icon: Briefcase, title: 'Career Studio', desc: 'Interview bank, readiness report and application tracker' },
]

function HeroCube() {
  const faces = [
    { icon: BrainCircuit, cls: 'from-indigo-500 to-violet-600' },
    { icon: Code2, cls: 'from-cyan-500 to-blue-600' },
    { icon: BarChart3, cls: 'from-fuchsia-500 to-pink-600' },
    { icon: Timer, cls: 'from-amber-500 to-orange-600' },
    { icon: Briefcase, cls: 'from-emerald-500 to-teal-600' },
    { icon: Sparkles, cls: 'from-violet-500 to-purple-600' },
  ]
  return (
    <div className="cube-scene mx-auto hidden h-44 w-44 [perspective:900px] xl:block">
      <div className="cube relative h-full w-full animate-[cube-spin_18s_linear_infinite] [transform-style:preserve-3d]">
        {faces.map((f, i) => {
          const transforms = [
            'translateZ(88px)',
            'rotateY(180deg) translateZ(88px)',
            'rotateY(90deg) translateZ(88px)',
            'rotateY(-90deg) translateZ(88px)',
            'rotateX(90deg) translateZ(88px)',
            'rotateX(-90deg) translateZ(88px)',
          ]
          const IconCmp = f.icon
          return (
            <div key={i} className={`absolute flex h-44 w-44 items-center justify-center rounded-3xl border border-white/25 bg-gradient-to-br ${f.cls} shadow-2xl`} style={{ transform: transforms[i] }}>
              <IconCmp className="h-16 w-16 text-white/95" strokeWidth={1.4} />
            </div>
          )
        })}
      </div>
      <style>{`@keyframes cube-spin { from { transform: rotateX(-18deg) rotateY(0deg);} to { transform: rotateX(-18deg) rotateY(360deg);} }`}</style>
    </div>
  )
}

export default function Login() {
  const { login, register, loginDemo } = useStore()
  const navigate = useNavigate()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [demoLoading, setDemoLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const res = mode === 'login' ? await login(email, password) : await register(name, email, password)
    setLoading(false)
    if (res.ok) navigate('/')
    else setError(res.error ?? 'Something went wrong.')
  }

  const enterDemo = async () => {
    setDemoLoading(true)
    await loginDemo()
    navigate('/')
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-ink-950">
      {/* Background */}
      <div className="absolute inset-0 bg-mesh-dark" />
      <div className="bg-grid absolute inset-0 opacity-60" />
      <div className="orb left-[-140px] top-[-100px] h-[460px] w-[460px] bg-brand-600/40 animate-float-slow" />
      <div className="orb bottom-[-180px] right-[-120px] h-[520px] w-[520px] bg-fuchsia-600/30 animate-float-slow" style={{ animationDelay: '-7s' }} />
      <div className="orb left-[40%] top-[55%] h-[300px] w-[300px] bg-cyan-500/20 animate-float-slow" style={{ animationDelay: '-12s' }} />

      <div className="relative mx-auto grid min-h-screen max-w-[1500px] lg:grid-cols-[1.15fr_1fr]">
        {/* Brand panel */}
        <section className="hidden flex-col justify-between p-10 lg:flex xl:p-14">
          <Logo />
          <div className="my-10">
            <HeroCube />
            <h1 className="mt-10 max-w-xl font-display text-[44px] font-bold leading-[1.08] tracking-tight text-white xl:text-[56px]">
              Your entire study journey,
              <span className="block bg-gradient-to-r from-cyan-300 via-indigo-300 to-fuchsia-300 bg-clip-text text-transparent">
                engineered in one OS.
              </span>
            </h1>
            <p className="mt-5 max-w-lg text-[15.5px] leading-7 text-slate-300/90">
              Subjects, syllabus, planner, timer, coding lab, spaced revision, exams, projects,
              analytics and career prep — guided by an AI teacher from beginner to professional.
            </p>
            <div className="mt-9 grid max-w-2xl grid-cols-2 gap-3.5 xl:grid-cols-3">
              {FEATURES.map((f, i) => (
                <div key={f.title} className="group rounded-2xl border border-white/10 bg-white/[0.05] p-4 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-brand-400/40 hover:bg-white/[0.09]" style={{ animationDelay: `${i * 80}ms` }}>
                  <f.icon className="h-6 w-6 text-brand-300 transition-transform group-hover:scale-110" />
                  <p className="mt-2.5 text-[13.5px] font-bold text-white">{f.title}</p>
                  <p className="mt-1 text-[11.5px] leading-5 text-slate-400">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[12px] font-medium text-slate-400">
            <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-emerald-400" /> Local-first & private</span>
            <span className="inline-flex items-center gap-1.5"><Zap className="h-4 w-4 text-amber-400" /> Works offline</span>
            <span className="inline-flex items-center gap-1.5"><BrainCircuit className="h-4 w-4 text-fuchsia-400" /> 23 subjects · 460+ topics</span>
          </div>
        </section>

        {/* Auth panel */}
        <section className="flex items-center justify-center p-4 sm:p-8">
          <div className="w-full max-w-md animate-fade-up">
            <div className="mb-6 flex justify-center lg:hidden"><Logo /></div>
            <div className="rounded-[28px] border border-white/10 bg-white/[0.97] p-7 shadow-2xl dark:bg-ink-850/90 sm:p-9">
              <div className="mb-6 grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 p-1.5 dark:bg-white/[0.06]">
                {(['login', 'register'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => { setMode(m); setError('') }}
                    className={`rounded-xl py-2.5 text-sm font-bold transition-all ${mode === m ? 'bg-gradient-to-r from-brand-600 to-violet-600 text-white shadow-glow' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'}`}
                  >
                    {m === 'login' ? 'Log in' : 'Register'}
                  </button>
                ))}
              </div>

              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                {mode === 'login' ? 'Welcome back 👋' : 'Create your workspace'}
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {mode === 'login' ? 'Continue your learning streak.' : 'Your data stays private in this browser.'}
              </p>

              <form onSubmit={submit} className="mt-6 space-y-4">
                {mode === 'register' && (
                  <div className="relative">
                    <UserIcon className="pointer-events-none absolute left-3.5 top-[38px] h-4.5 w-4.5 text-slate-400" />
                    <label className="label">Full name</label>
                    <Input className="pl-10" placeholder="Sumanth Bandla" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
                  </div>
                )}
                <div>
                  <label className="label">Email address</label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
                    <Input className="pl-10" type="email" placeholder="you@college.edu" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
                  </div>
                </div>
                <div>
                  <label className="label">Password</label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
                    <Input
                      className="pl-10 pr-11" type={showPw ? 'text' : 'password'} placeholder="Minimum 6 characters"
                      value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required
                    />
                    <button type="button" onClick={() => setShowPw((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white" aria-label="Toggle password visibility">
                      {showPw ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="animate-scale-in rounded-xl border border-rose-300/60 bg-rose-50 px-3.5 py-2.5 text-[13px] font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                    {error}
                  </div>
                )}

                <Button type="submit" className="w-full py-3 text-[15px]" disabled={loading}>
                  {loading ? 'Please wait…' : mode === 'login' ? 'Log in to StudyOS' : 'Create my workspace'}
                  {!loading && <ArrowRight className="h-4.5 w-4.5" />}
                </Button>
              </form>

              <div className="my-5 flex items-center gap-3 text-[11px] font-bold uppercase tracking-widest text-slate-400">
                <span className="h-px flex-1 bg-slate-200 dark:bg-white/10" /> or <span className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
              </div>

              <button
                onClick={enterDemo}
                disabled={demoLoading}
                className="group flex w-full items-center justify-between gap-3 rounded-2xl border-2 border-dashed border-brand-400/50 bg-gradient-to-r from-brand-50 to-fuchsia-50 px-4 py-3.5 text-left transition-all hover:border-brand-500 hover:shadow-glow disabled:opacity-60 dark:from-brand-500/10 dark:to-fuchsia-500/10"
              >
                <span>
                  <span className="flex items-center gap-2 text-sm font-bold text-brand-700 dark:text-brand-200">
                    <Sparkles className="h-4.5 w-4.5" /> {demoLoading ? 'Preparing demo…' : 'Explore the live demo workspace'}
                  </span>
                  <span className="mt-0.5 block text-[11.5px] text-slate-500 dark:text-slate-400">
                    35 days of sample activity · {DEMO_EMAIL} / {DEMO_PASSWORD}
                  </span>
                </span>
                <ArrowRight className="h-5 w-5 shrink-0 text-brand-500 transition-transform group-hover:translate-x-1" />
              </button>

              <p className="mt-5 text-center text-[11.5px] leading-5 text-slate-400">
                By continuing you agree to use this personal learning system responsibly.
                <br />No data leaves your browser unless you add an AI key or connect the backend.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
