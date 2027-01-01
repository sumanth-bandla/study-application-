import { useMemo, useState } from 'react'
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, RadialBarChart, RadialBar, PolarAngleAxis,
} from 'recharts'
import { Download, TrendingUp, Clock, Flame, Target, Code2, Brain, Award } from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { Card, CardHeader, StatCard, Progress, Segmented, Button } from '@/components/ui'
import { Icon } from '@/components/Icon'
import {
  dailySeries, weeklySeries, subjectMinutes, curriculumStats, streakInfo,
  codingStats, quizStats, skillStats, productiveSessions,
} from '@/lib/analytics'
import { SKILLS } from '@/data/roadmap'
import { CHART_PALETTE, COLORS } from '@/lib/colors'
import { formatHours, downloadText, toISODate, addDays } from '@/lib/utils'

function Tip({ active, payload, label, suffix = '' }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-xs shadow-xl dark:border-white/10 dark:bg-ink-800/95">
      {label && <p className="mb-1 font-bold">{label}</p>}
      {payload.map((p: any, i: number) => (
        <p key={i} className="font-semibold" style={{ color: p.color || p.payload?.fill || p.fill }}>
          {p.name}: {p.value}{suffix}
        </p>
      ))}
    </div>
  )
}

export default function Analytics() {
  const { data } = useStore()
  const [range, setRange] = useState<'7' | '30' | '90'>('30')
  if (!data) return null
  const isDark = data.settings.theme === 'dark'
  const grid = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(100,116,139,0.15)'
  const tick = isDark ? '#7c8aa8' : '#64748b'

  const days = Number(range)
  const daily = useMemo(() => dailySeries(data, days), [data, days])
  const weekly = useMemo(() => weeklySeries(data, 12), [data])
  const subjects = useMemo(() => subjectMinutes(data), [data])
  const curr = curriculumStats(data)
  const streak = streakInfo(data)
  const coding = codingStats(data)
  const quiz = quizStats(data)
  const skills = skillStats(data)

  const totalMin = productiveSessions(data).reduce((n, s) => n + s.durationSec / 60, 0)
  const monthMin = productiveSessions(data).filter((s) => s.date >= addDays(toISODate(), -30)).reduce((n, s) => n + s.durationSec / 60, 0)
  const avgDaily = Math.round(daily.reduce((n, d) => n + d.minutes, 0) / days)
  const bestDay = daily.reduce((best, d) => (d.minutes > best.minutes ? d : best), daily[0])

  // Monthly aggregation (last 6 months)
  const monthly = useMemo(() => {
    const map = new Map<string, number>()
    for (let i = 5; i >= 0; i--) {
      const d = new Date(); d.setMonth(d.getMonth() - i)
      map.set(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, 0)
    }
    for (const s of productiveSessions(data)) {
      const key = s.date.slice(0, 7)
      if (map.has(key)) map.set(key, (map.get(key) ?? 0) + s.durationSec / 60)
    }
    return [...map.entries()].map(([key, min]) => ({ key, label: new Date(key + '-01').toLocaleDateString('en-IN', { month: 'short' }), hours: Math.round((min / 60) * 10) / 10 }))
  }, [data])

  // Quiz trend
  const quizTrend = useMemo(() => [...data.quizAttempts].sort((a, b) => a.endedAt.localeCompare(b.endedAt)).slice(-15).map((a, i) => ({
    label: `#${i + 1}`, score: a.scorePct, title: a.title,
  })), [data.quizAttempts])

  // Coding activity last 14 days
  const codingDaily = useMemo(() => {
    const out: Array<{ label: string; passed: number; failed: number }> = []
    for (let i = 13; i >= 0; i--) {
      const date = addDays(toISODate(), -i)
      const daySubs = data.submissions.filter((s) => s.at.slice(0, 10) === date)
      out.push({
        label: date.slice(5),
        passed: daySubs.filter((s) => s.status === 'passed').length,
        failed: daySubs.filter((s) => s.status !== 'passed').length,
      })
    }
    return out
  }, [data.submissions])

  const langDist = useMemo(() => {
    const map = new Map<string, number>()
    for (const s of data.submissions) map.set(s.language, (map.get(s.language) ?? 0) + 1)
    return [...map.entries()].map(([name, value]) => ({ name: name.toUpperCase(), value }))
  }, [data.submissions])

  const topSkills = useMemo(() => SKILLS
    .map((s) => ({ s, p: data.skills[s.id]?.progress ?? 0, score: data.skills[s.id]?.score }))
    .filter((x) => x.p > 0)
    .sort((a, b) => b.p - a.p)
    .slice(0, 10), [data.skills])

  const exportCSV = () => {
    const rows = [['date', 'started_at', 'duration_min', 'productive', 'kind', 'subject_id', 'topic_id', 'note']]
    for (const s of data.sessions) {
      rows.push([s.date, s.startedAt, String(Math.round(s.durationSec / 60)), String(s.productive), s.kind, s.subjectId ?? '', s.topicId ?? '', (s.note ?? '').replace(/[\n,]/g, ' ')])
    }
    downloadText(`studyos-sessions-${toISODate()}.csv`, rows.map((r) => r.join(',')).join('\n'), 'text/csv')
  }

  const radialData = [{ name: 'Goal', value: Math.min(100, Math.round((monthMin / (data.settings.dailyGoalMinutes * 30)) * 100)), fill: '#8b5cf6' }]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Progress Analytics</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Every number is computed from your recorded sessions, submissions, quizzes and completions — no fake data.</p>
        </div>
        <Button variant="secondary" icon={Download} onClick={exportCSV}>Export sessions CSV</Button>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-4 xl:grid-cols-8">
        <StatCard icon="clock" label="Total hours" value={formatHours(totalMin)} color="indigo" />
        <StatCard icon="calendar" label="30-day hours" value={formatHours(monthMin)} color="violet" />
        <StatCard icon="trending-up" label="Daily avg" value={`${avgDaily}m`} color="cyan" />
        <StatCard icon="flame" label="Streak" value={`${streak.current}d`} sub={`best ${streak.longest}`} color="orange" />
        <StatCard icon="book-open-check" label="Topics" value={curr.completed} sub={`of ${curr.total}`} color="emerald" />
        <StatCard icon="code-2" label="Solved" value={coding.solved} sub={`${coding.accuracy}% pass`} color="sky" />
        <StatCard icon="clipboard-check" label="Quiz avg" value={`${quiz.avg}%`} sub={`${quiz.attempts} tests`} color="fuchsia" />
        <StatCard icon="award" label="Skills" value={`${skills.completed}`} sub={`avg ${skills.avgProgress}%`} color="amber" />
      </div>

      {/* Daily + goal radial */}
      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="p-5 sm:p-6 xl:col-span-2">
          <CardHeader icon="trending-up" title="Daily learning hours" subtitle="Actual minutes per day"
            action={<Segmented value={range} onChange={setRange} size="sm" options={[{ value: '7', label: '7D' }, { value: '30', label: '30D' }, { value: '90', label: '90D' }]} />} />
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={daily} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="aMin" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6366f1" stopOpacity={0.5} /><stop offset="100%" stopColor="#6366f1" stopOpacity={0.02} /></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={grid} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: tick }} tickLine={false} axisLine={false} interval={days > 30 ? 11 : days > 7 ? 4 : 0} />
                <YAxis tick={{ fontSize: 10, fill: tick }} tickLine={false} axisLine={false} />
                <Tooltip content={<Tip suffix=" min" />} />
                <Area type="monotone" dataKey="minutes" name="Minutes" stroke="#6366f1" strokeWidth={2.5} fill="url(#aMin)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          {bestDay && <p className="mt-2 text-xs font-semibold text-slate-500">Best day in range: <b className="text-brand-600 dark:text-brand-300">{bestDay.label}</b> with {bestDay.minutes} minutes.</p>}
        </Card>

        <Card className="p-5 sm:p-6">
          <CardHeader icon="target" title="Monthly goal" subtitle="Last 30 days vs daily goal × 30" />
          <div className="relative h-[210px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart cx="50%" cy="50%" innerRadius="70%" outerRadius="100%" data={radialData} startAngle={90} endAngle={-270}>
                <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                <RadialBar background={{ fill: isDark ? 'rgba(255,255,255,0.08)' : '#e2e8f0' }} dataKey="value" cornerRadius={20} fill="#8b5cf6" angleAxisId={0} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-3xl font-bold">{radialData[0].value}%</span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">of goal</span>
            </div>
          </div>
          <div className="h-[120px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly} margin={{ top: 4, right: 0, left: -28, bottom: 0 }}>
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: tick }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: tick }} tickLine={false} axisLine={false} />
                <Tooltip content={<Tip suffix=" h" />} cursor={{ fill: 'rgba(99,102,241,0.07)' }} />
                <Bar dataKey="hours" name="Hours" fill="#06b6d4" radius={[6, 6, 0, 0]} barSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Weekly planned vs actual */}
      <Card className="p-5 sm:p-6">
        <CardHeader icon="calendar-check" title="Planned vs actual study time" subtitle="Weekly comparison over the last 12 weeks" />
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weekly} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={grid} vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: tick }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10, fill: tick }} tickLine={false} axisLine={false} />
              <Tooltip content={<Tip suffix=" min" />} cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(99,102,241,0.06)' }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="planned" name="Planned" fill={isDark ? '#334155' : '#c7d2fe'} radius={[6, 6, 0, 0]} barSize={14} />
              <Bar dataKey="minutes" name="Actual" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={14} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Subjects */}
      <div className="grid gap-5 xl:grid-cols-2">
        <Card className="p-5 sm:p-6">
          <CardHeader icon="book-open" title="Subject-wise learning hours" subtitle="Where your focused time goes" />
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjects.slice(0, 10)} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={grid} horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10, fill: tick }} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="code" width={56} tick={{ fontSize: 10, fill: tick, fontWeight: 700 }} tickLine={false} axisLine={false} />
                <Tooltip content={<Tip suffix=" min" />} cursor={{ fill: 'rgba(99,102,241,0.07)' }} />
                <Bar dataKey="minutes" name="Minutes" radius={[0, 6, 6, 0]} barSize={16}>
                  {subjects.slice(0, 10).map((s, i) => <Cell key={s.subjectId} fill={CHART_PALETTE[i % CHART_PALETTE.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <CardHeader icon="chart-pie" title="Subject time distribution" subtitle="Share of total study time" />
          {subjects.length === 0 ? (
            <EmptyChart text="Start the timer to populate this chart." />
          ) : (
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={subjects.slice(0, 8)} dataKey="minutes" nameKey="code" cx="50%" cy="50%" outerRadius={105} label={(e: any) => e.code} labelLine={false} fontSize={10}>
                    {subjects.slice(0, 8).map((s, i) => <Cell key={s.subjectId} fill={CHART_PALETTE[i % CHART_PALETTE.length]} />)}
                  </Pie>
                  <Tooltip content={<Tip suffix=" min" />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      {/* Coding + Quiz */}
      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="p-5 sm:p-6 xl:col-span-2">
          <CardHeader icon="code-2" title="Coding practice performance" subtitle="Runs per day (passed vs needs work), last 14 days" />
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={codingDaily} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={grid} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 9, fill: tick }} tickLine={false} axisLine={false} interval={1} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: tick }} tickLine={false} axisLine={false} />
                <Tooltip content={<Tip />} cursor={{ fill: 'rgba(99,102,241,0.07)' }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="passed" name="Passed" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} barSize={16} />
                <Bar dataKey="failed" name="Failed/Run" stackId="a" fill="#f43f5e" radius={[6, 6, 0, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <CardHeader icon="braces" title="Languages practiced" />
          {langDist.length === 0 ? <EmptyChart text="Run a coding challenge." /> : (
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={langDist} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>
                    {langDist.map((_, i) => <Cell key={i} fill={CHART_PALETTE[i % CHART_PALETTE.length]} />)}
                  </Pie>
                  <Tooltip content={<Tip suffix=" runs" />} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      {/* Quiz trend + skills */}
      <div className="grid gap-5 xl:grid-cols-2">
        <Card className="p-5 sm:p-6">
          <CardHeader icon="clipboard-check" title="Quiz score trend" subtitle="Your last 15 attempts (%)" />
          {quizTrend.length === 0 ? <EmptyChart text="Take an MCQ quiz to see your trend." /> : (
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={quizTrend} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={grid} vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: tick }} tickLine={false} axisLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: tick }} tickLine={false} axisLine={false} />
                  <Tooltip content={<Tip suffix="%" />} />
                  <Line type="monotone" dataKey="score" name="Score" stroke="#d946ef" strokeWidth={3} dot={{ r: 3.5, fill: '#d946ef' }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card className="p-5 sm:p-6">
          <CardHeader icon="brain" title="Skill development" subtitle="Progress across started roadmap skills" />
          {topSkills.length === 0 ? <EmptyChart text="Start skills in the Roadmap." /> : (
            <div className="max-h-[280px] space-y-3 overflow-y-auto pr-1">
              {topSkills.map(({ s, p, score }) => (
                <div key={s.id} className="flex items-center gap-3">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-white ${COLORS[s.color].gradient}`}>
                    <Icon name={s.icon} className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-bold text-slate-700 dark:text-slate-200">{s.name}</span>
                      <span className="shrink-0 text-[11px] font-bold text-slate-500">{p}%{score ? ` · ${score}` : ''}</span>
                    </div>
                    <Progress value={p} color={s.color} height={6} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}

function EmptyChart({ text }: { text: string }) {
  return (
    <div className="flex h-[240px] flex-col items-center justify-center gap-2 text-center text-sm text-slate-400">
      <Award className="h-9 w-9 text-slate-300" />
      {text}
    </div>
  )
}
