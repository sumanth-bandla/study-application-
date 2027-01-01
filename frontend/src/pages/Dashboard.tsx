import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts'
import {
  Play, Bot, CalendarDays, ArrowRight, Flame, Clock, BookOpenCheck, Code2,
  Target, Trophy, CalendarClock, ClipboardList, Sparkles, ChevronRight, Map,
} from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { Card, CardHeader, StatCard, Progress, Ring, Badge, Button } from '@/components/ui'
import { Icon } from '@/components/Icon'
import { Tilt } from '@/components/Tilt'
import { GettingStarted } from '@/components/GettingStarted'
import {
  dailySeries, weeklySeries, subjectMinutes, curriculumStats, streakInfo,
  codingStats, quizStats, revisionStats, upcomingExams, recommendations,
  dayTypeFor,
} from '@/lib/analytics'
import { recommendSkills } from '@/data/roadmap'
import { BLOCK_KIND_STYLES } from '@/data/schedule'
import { COLORS, CHART_PALETTE } from '@/lib/colors'
import { greeting, formatHours, daysUntil, cn } from '@/lib/utils'

function ChartTip({ active, payload, label, suffix = ' min' }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-xs shadow-xl backdrop-blur dark:border-white/10 dark:bg-ink-800/95">
      {label && <p className="mb-1 font-bold text-slate-800 dark:text-white">{label}</p>}
      {payload.map((p: any, i: number) => (
        <p key={i} className="flex items-center gap-1.5 font-semibold" style={{ color: p.color || p.fill }}>
          <span className="h-2 w-2 rounded-full" style={{ background: p.color || p.fill }} />
          {p.name}: {p.value}{suffix}
        </p>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const { data, user } = useStore()
  const navigate = useNavigate()
  const [range, setRange] = useState<7 | 30>(14 as 7 | 30)
  if (!data) return null

  const isDark = data.settings.theme === 'dark'
  const gridStroke = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(100,116,139,0.14)'
  const tickFill = isDark ? '#7c8aa8' : '#64748b'

  const daily = useMemo(() => dailySeries(data, range === 7 ? 7 : 30), [data, range])
  const weekly = useMemo(() => weeklySeries(data, 8), [data])
  const subjMins = useMemo(() => subjectMinutes(data).slice(0, 7), [data])
  const curr = curriculumStats(data)
  const streak = streakInfo(data)
  const coding = codingStats(data)
  const quiz = quizStats(data)
  const rev = revisionStats(data)
  const exams = upcomingExams(data, 45).slice(0, 3)
  const recs = recommendations(data)
  const nextSkills = recommendSkills(data.skills, 3)

  const today = new Date()
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  const dayType = dayTypeFor(data, todayStr)
  const nowMin = today.getHours() * 60 + today.getMinutes()
  const todaysBlocks = data.schedule
    .filter((b) => b.dayType === dayType)
    .sort((a, b) => a.start.localeCompare(b.start))
  const upcomingBlocks = todaysBlocks
    .filter((b) => {
      const [h, m] = b.start.split(':').map(Number)
      return h * 60 + m >= nowMin - 30
    })
    .slice(0, 5)
  const displayBlocks = upcomingBlocks.length ? upcomingBlocks : todaysBlocks.slice(0, 4)

  const todayMin = daily[daily.length - 1]?.minutes ?? 0
  const goal = data.settings.dailyGoalMinutes
  const weekMin = weekly[weekly.length - 1]?.minutes ?? 0
  const donutData = subjMins.length ? subjMins : [{ name: 'No sessions yet', value: 1, color: '#334155' }]

  return (
    <div className="space-y-6">
      {/* ============ HERO ============ */}
      <Tilt intensity={4} glare={false}>
        <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-brand-700 via-violet-700 to-fuchsia-700 p-6 text-white shadow-glow sm:p-8">
          <div className="bg-grid absolute inset-0 opacity-30" />
          <div className="orb -right-16 -top-24 h-72 w-72 bg-cyan-400/40" />
          <div className="orb -bottom-28 left-1/3 h-72 w-72 bg-fuchsia-400/40" />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-widest backdrop-blur">
                <span className="live-dot h-1.5 w-1.5 rounded-full bg-emerald-300 text-emerald-300" />
                {dayType} schedule · {today.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
              </div>
              <h1 className="font-display text-2xl font-bold leading-tight sm:text-[34px]">
                {greeting()}, {user?.name?.split(' ')[0] ?? 'Learner'} 👋
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-indigo-100/90 sm:text-[15px]">
                {recs[0] ? recs[0].body : 'Your system is ready. Start a focused session, clear revisions, or continue your roadmap.'}
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <Button variant="secondary" className="border-0 bg-white text-brand-700 hover:bg-indigo-50" icon={Play} onClick={() => navigate('/timer')}>
                  Start focus
                </Button>
                <button onClick={() => navigate('/teacher')} className="btn border border-white/30 bg-white/10 text-white backdrop-blur hover:bg-white/20">
                  <Bot className="h-4 w-4" /> Ask AI Teacher
                </button>
                <button onClick={() => navigate('/planner')} className="btn border border-white/30 bg-white/10 text-white backdrop-blur hover:bg-white/20">
                  <CalendarDays className="h-4 w-4" /> Planner
                </button>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-5 self-center rounded-3xl border border-white/20 bg-white/10 p-5 backdrop-blur-xl">
              <Ring value={Math.min(100, (todayMin / goal) * 100)} size={128} stroke={11} color="#67e8f9" track="rgba(255,255,255,0.2)">
                <span className="font-display text-2xl font-bold">{Math.round((todayMin / goal) * 100)}%</span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-100">daily goal</span>
              </Ring>
              <div className="space-y-2.5 text-sm">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-indigo-200">Today</p>
                  <p className="font-display text-lg font-bold">{formatHours(todayMin)}</p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-indigo-200">This week</p>
                  <p className="font-display text-lg font-bold">{formatHours(weekMin)}</p>
                </div>
                <div className="flex items-center gap-1.5 font-bold text-amber-300">
                  <Flame className="h-4 w-4" /> {streak.current} day streak
                </div>
              </div>
            </div>
          </div>
        </div>
      </Tilt>

      {/* ============ GETTING STARTED (new accounts) ============ */}
      <GettingStarted />

      {/* ============ STAT CARDS ============ */}
      <div className="grid grid-cols-2 gap-3.5 sm:gap-4 md:grid-cols-3 xl:grid-cols-6">
        <StatCard icon="clock" label="Today" value={formatHours(todayMin)} sub={`Goal ${formatHours(goal)}`} color="indigo" delay={0} />
        <StatCard icon="flame" label="Streak" value={`${streak.current}d`} sub={`Best ${streak.longest} days`} color="orange" delay={50} />
        <StatCard icon="book-open-check" label="Topics" value={`${curr.completed}/${curr.total}`} sub={`${curr.pending} pending`} color="emerald" delay={100} />
        <StatCard icon="code-2" label="Solved" value={coding.solved} sub={`${coding.accuracy}% run pass`} color="cyan" delay={150} />
        <StatCard icon="clipboard-check" label="Quiz avg" value={`${quiz.avg}%`} sub={`${quiz.attempts} attempts`} color="fuchsia" delay={200} />
        <StatCard icon="calendar-clock" label="Revision" value={rev.dueToday + rev.overdue} sub={`${rev.overdue} overdue`} color="rose" delay={250} />
      </div>

      {/* ============ CHARTS ROW ============ */}
      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="p-5 sm:p-6 xl:col-span-2">
          <CardHeader
            icon="trending-up" title="Daily learning activity" subtitle="Actual focused minutes vs planned study time"
            action={
              <div className="flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-white/5">
                {([7, 30] as const).map((r) => (
                  <button key={r} onClick={() => setRange(r as 7 | 30)} className={cn('rounded-lg px-3 py-1.5 text-xs font-bold transition', range === r ? 'bg-white text-brand-700 shadow-sm dark:bg-brand-600 dark:text-white' : 'text-slate-500')}>
                    {r}D
                  </button>
                ))}
              </div>
            }
          />
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={daily} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="gMin" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: tickFill }} tickLine={false} axisLine={false} interval={range === 30 ? 4 : 0} />
                <YAxis tick={{ fontSize: 10, fill: tickFill }} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTip />} />
                <Area type="monotone" dataKey="planned" name="Planned" stroke="#22d3ee" strokeWidth={1.6} strokeDasharray="5 4" fill="none" dot={false} />
                <Area type="monotone" dataKey="minutes" name="Actual" stroke="#6366f1" strokeWidth={2.6} fill="url(#gMin)" dot={false} activeDot={{ r: 5 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <CardHeader icon="chart-pie" title="Subject time split" subtitle="Focused hours by subject (all time)" />
          {subjMins.length === 0 ? (
            <div className="flex h-[240px] flex-col items-center justify-center text-center text-sm text-slate-500">
              <Clock className="mb-2 h-8 w-8 text-slate-300" />
              No study sessions yet.<br />Start the timer to see this chart grow.
            </div>
          ) : (
            <div className="relative h-[210px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={donutData} dataKey="minutes" nameKey="code" innerRadius={58} outerRadius={88} paddingAngle={3} strokeWidth={0}>
                    {donutData.map((_, i) => <Cell key={i} fill={CHART_PALETTE[i % CHART_PALETTE.length]} />)}
                  </Pie>
                  <Tooltip content={<ChartTip suffix=" min" />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-xl font-bold text-slate-900 dark:text-white">{formatHours(subjMins.reduce((n, s) => n + s.minutes, 0))}</span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">total</span>
              </div>
            </div>
          )}
          <div className="mt-2 space-y-1.5">
            {subjMins.slice(0, 4).map((s, i) => (
              <div key={s.subjectId} className="flex items-center gap-2 text-xs">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: CHART_PALETTE[i % CHART_PALETTE.length] }} />
                <span className="flex-1 truncate font-semibold text-slate-600 dark:text-slate-300">{s.code}</span>
                <span className="font-bold text-slate-800 dark:text-slate-100">{formatHours(s.minutes)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* ============ PROGRESS + RECOMMENDATIONS ============ */}
      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="p-5 sm:p-6 xl:col-span-2">
          <CardHeader
            icon="book-open" title="Subject syllabus progress" subtitle="Manually verified topic completion — never auto-marked"
            action={<Button size="sm" variant="secondary" iconRight={ArrowRight} onClick={() => navigate('/subjects')}>All subjects</Button>}
          />
          <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {curr.perSubject
              .filter((p) => p.subject.active)
              .sort((a, b) => a.subject.priority - b.subject.priority || b.pct - a.pct)
              .slice(0, 8)
              .map((p) => (
                <button key={p.subject.id} onClick={() => navigate(`/subjects/${p.subject.id}`)} className="group text-left">
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-2 text-[13px] font-bold text-slate-700 dark:text-slate-200">
                      <Icon name={p.subject.icon} className={cn('h-4 w-4 shrink-0', COLORS[p.subject.color].text)} />
                      <span className="truncate">{p.subject.code} · {p.subject.name}</span>
                    </span>
                    <span className="shrink-0 text-xs font-bold text-slate-500 dark:text-slate-400">{p.completed}/{p.total} · {p.pct}%</span>
                  </div>
                  <Progress value={p.pct} color={p.subject.color} height={7} />
                </button>
              ))}
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <CardHeader icon="sparkles" title="Personal recommendations" subtitle="From your real activity" color="fuchsia" />
          <div className="space-y-2.5">
            {recs.map((r) => (
              <button key={r.id} onClick={() => navigate(r.to)} className="group w-full rounded-2xl border border-slate-200/80 p-3.5 text-left transition-all hover:-translate-y-0.5 hover:border-brand-400/50 hover:shadow-card dark:border-white/[0.07] dark:hover:border-brand-400/40">
                <div className="flex items-start gap-3">
                  <span className={cn('mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                    r.tone === 'danger' ? 'bg-rose-500/15 text-rose-500' :
                    r.tone === 'warn' ? 'bg-amber-500/15 text-amber-500' :
                    r.tone === 'good' ? 'bg-emerald-500/15 text-emerald-500' : 'bg-brand-500/15 text-brand-500')}>
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-bold text-slate-800 dark:text-slate-100">{r.title}</span>
                    <span className="mt-0.5 block text-xs leading-5 text-slate-500 dark:text-slate-400">{r.body}</span>
                    <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-brand-600 dark:text-brand-300">
                      {r.cta} <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </span>
                </div>
              </button>
            ))}
          </div>
        </Card>
      </div>

      {/* ============ SCHEDULE / EXAMS / SKILLS ============ */}
      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="p-5 sm:p-6">
          <CardHeader
            icon="calendar-days" title="Today’s timetable" subtitle={`${dayType} schedule`}
            action={<button onClick={() => navigate('/planner')} className="text-xs font-bold text-brand-600 hover:underline dark:text-brand-300">Edit</button>}
          />
          <div className="relative space-y-1">
            {displayBlocks.map((b) => {
              const style = BLOCK_KIND_STYLES[b.kind]
              const [sh, sm] = b.start.split(':').map(Number)
              const [eh, em] = b.end.split(':').map(Number)
              const active = nowMin >= sh * 60 + sm && nowMin <= eh * 60 + em
              return (
                <div key={b.id} className={cn('flex items-center gap-3 rounded-xl border px-3 py-2.5 transition', style.classes, active && 'ring-2 ring-brand-500/40')}>
                  <div className="w-12 shrink-0 text-center">
                    <p className="font-mono text-[11px] font-bold text-slate-700 dark:text-slate-200">{b.start}</p>
                    <p className="font-mono text-[10px] text-slate-400">{b.end}</p>
                  </div>
                  <span className={cn('h-8 w-1 shrink-0 rounded-full', style.dot)} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-bold text-slate-800 dark:text-slate-100">{b.title}</p>
                    {b.topic && <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">{b.topic}</p>}
                  </div>
                  {active && <Badge color="emerald" dot>Now</Badge>}
                </div>
              )
            })}
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <CardHeader
            icon="clipboard-list" title="Upcoming exams" subtitle="Countdowns & preparation"
            action={<button onClick={() => navigate('/exams')} className="text-xs font-bold text-brand-600 hover:underline dark:text-brand-300">All</button>}
          />
          <div className="space-y-2.5">
            {exams.length === 0 && <p className="py-8 text-center text-sm text-slate-500">No exams added. Add dates in Exam Center.</p>}
            {exams.map((e) => {
              const d = daysUntil(e.date)
              const subj = e.subjectId ? undefined : undefined
              void subj
              return (
                <button key={e.id} onClick={() => navigate('/exams')} className="flex w-full items-center gap-3 rounded-2xl border border-slate-200/80 p-3.5 text-left transition hover:border-rose-400/50 hover:shadow-card dark:border-white/[0.07]">
                  <div className={cn('flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl text-white shadow', d <= 7 ? 'bg-gradient-to-br from-rose-500 to-orange-500' : 'bg-gradient-to-br from-brand-500 to-violet-600')}>
                    <span className="font-display text-base font-bold leading-none">{d >= 0 ? d : '✓'}</span>
                    <span className="text-[8.5px] font-bold uppercase">{d >= 0 ? 'days' : 'past'}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-bold text-slate-800 dark:text-white">{e.title}</p>
                    <p className="truncate text-[11.5px] text-slate-500">{e.syllabus}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                </button>
              )
            })}
          </div>
          <button onClick={() => navigate('/revision')} className="mt-3 flex w-full items-center justify-between rounded-2xl bg-gradient-to-r from-amber-500/15 to-orange-500/10 px-4 py-3 text-left transition hover:from-amber-500/25">
            <span className="flex items-center gap-2 text-[13px] font-bold text-amber-700 dark:text-amber-300">
              <CalendarClock className="h-4.5 w-4.5" /> {rev.dueToday + rev.overdue} revisions waiting
            </span>
            <ArrowRight className="h-4 w-4 text-amber-600 dark:text-amber-300" />
          </button>
        </Card>

        <Card className="p-5 sm:p-6">
          <CardHeader
            icon="map" title="Continue your roadmap" subtitle="Recommended by goals & prerequisites"
            action={<button onClick={() => navigate('/roadmap')} className="text-xs font-bold text-brand-600 hover:underline dark:text-brand-300">Roadmap</button>}
          />
          <div className="space-y-3">
            {nextSkills.map((s) => {
              const p = data.skills[s.id]?.progress ?? 0
              return (
                <button key={s.id} onClick={() => navigate('/roadmap')} className="w-full rounded-2xl border border-slate-200/80 p-3.5 text-left transition hover:-translate-y-0.5 hover:border-brand-400/50 dark:border-white/[0.07]">
                  <div className="flex items-center gap-2.5">
                    <span className={cn('flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br text-white', COLORS[s.color].gradient)}>
                      <Icon name={s.icon} className="h-4.5 w-4.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-bold text-slate-800 dark:text-white">{s.name}</p>
                      <p className="truncate text-[11px] text-slate-500">{s.category} · {s.level}</p>
                    </div>
                    <span className="text-xs font-bold text-brand-600 dark:text-brand-300">{p}%</span>
                  </div>
                  <Progress value={p} color={s.color} height={6} className="mt-2.5" />
                </button>
              )
            })}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button onClick={() => navigate('/practice')} className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 px-3 py-2.5 text-xs font-bold text-white transition hover:brightness-110">
              <Code2 className="h-4 w-4" /> Coding Lab
            </button>
            <button onClick={() => navigate('/projects')} className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-3 py-2.5 text-xs font-bold text-white transition hover:brightness-110">
              <Trophy className="h-4 w-4" /> Projects
            </button>
          </div>
        </Card>
      </div>

      {/* ============ WEEKLY CHART ============ */}
      <Card className="p-5 sm:p-6">
        <CardHeader icon="calendar-check" title="Weekly study performance" subtitle="Total focused minutes per week vs planned capacity" />
        <div className="h-[240px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weekly} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: tickFill }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10, fill: tickFill }} tickLine={false} axisLine={false} />
              <Tooltip content={<ChartTip />} cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(99,102,241,0.06)' }} />
              <Bar dataKey="planned" name="Planned" fill={isDark ? '#334155' : '#c7d2fe'} radius={[6, 6, 0, 0]} barSize={18} />
              <Bar dataKey="minutes" name="Actual" fill="url(#weekGrad)" radius={[6, 6, 0, 0]} barSize={18} />
              <defs>
                <linearGradient id="weekGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#6366f1" />
                </linearGradient>
              </defs>
              <ReferenceLine y={goal * 7} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: 'Weekly goal', fontSize: 10, fill: '#f59e0b', position: 'insideTopRight' }} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  )
}
