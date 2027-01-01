import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Lock, CheckCircle2, Circle, PlayCircle, ExternalLink, Lightbulb, Wrench,
  Rocket, ArrowRight, Target, Award,
} from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { Card, CardHeader, Button, Badge, Progress, Modal, Segmented, Ring, EmptyState } from '@/components/ui'
import { Icon } from '@/components/Icon'
import { SKILLS, SKILL_CATEGORIES, getSkill, recommendSkills, unlockedSkills } from '@/data/roadmap'
import { skillStats } from '@/lib/analytics'
import { COLORS } from '@/lib/colors'
import { cn } from '@/lib/utils'
import type { Skill, SkillStatus } from '@/types'

export default function Roadmap() {
  const { data, mutate } = useStore()
  const navigate = useNavigate()
  const [cat, setCat] = useState<string>('All')
  const [level, setLevel] = useState<string>('all')
  const [selected, setSelected] = useState<Skill | null>(null)

  const stats = data ? skillStats(data) : null
  const unlocked = useMemo(() => (data ? unlockedSkills(data.skills) : new Set<string>()), [data])
  const recommended = useMemo(() => (data ? recommendSkills(data.skills, 4) : []), [data])

  if (!data || !stats) return null

  const filtered = SKILLS.filter((s) => {
    if (cat !== 'All' && s.category !== cat) return false
    if (level !== 'all' && s.level !== level) return false
    return true
  })

  const setStatus = (id: string, status: SkillStatus) => {
    mutate((d) => {
      const cur = d.skills[id] ?? { status: 'not-started', progress: 0 }
      cur.status = status
      if (status === 'completed') { cur.progress = 100; cur.score = cur.score ?? 80 }
      if (status === 'learning' && cur.progress === 0) cur.progress = 10
      cur.updatedAt = new Date().toISOString()
      d.skills[id] = cur
    })
  }
  const setProgress = (id: string, progress: number) => {
    mutate((d) => {
      const cur = d.skills[id] ?? { status: 'not-started', progress: 0 }
      cur.progress = progress
      cur.status = progress >= 100 ? 'completed' : progress > 0 ? 'learning' : 'not-started'
      if (cur.status === 'completed') cur.score = cur.score ?? 80
      cur.updatedAt = new Date().toISOString()
      d.skills[id] = cur
    })
  }
  const setScore = (id: string, score: number) => {
    mutate((d) => {
      const cur = d.skills[id] ?? { status: 'completed', progress: 100 }
      cur.score = score
      d.skills[id] = cur
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Technical Skills Roadmap</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
            Beginner → Intermediate → Advanced path for Data Science, AI and Software Development. Prerequisites gate skills so you never skip fundamentals.
          </p>
        </div>
        <Card className="flex items-center gap-4 px-5 py-3">
          <Ring value={stats.avgProgress} size={64} stroke={7} color="#8b5cf6">
            <span className="text-xs font-bold">{stats.avgProgress}%</span>
          </Ring>
          <div>
            <p className="font-display text-lg font-bold leading-none text-slate-900 dark:text-white">{stats.completed}/{stats.total}</p>
            <p className="mt-1 text-[11px] font-semibold text-slate-500">skills completed · avg score {stats.avgScore || '—'}</p>
          </div>
        </Card>
      </div>

      {/* Recommended */}
      <Card className="overflow-hidden p-5 sm:p-6">
        <CardHeader icon="sparkles" title="Recommended next for your goal" subtitle="Based on prerequisites and your current progress" color="fuchsia"
          action={<Button size="sm" variant="ghost" iconRight={ArrowRight} onClick={() => navigate('/teacher')}>Ask AI for a plan</Button>} />
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {recommended.map((s) => {
            const p = data.skills[s.id]?.progress ?? 0
            return (
              <button key={s.id} onClick={() => setSelected(s)} className="group rounded-2xl border border-brand-500/25 bg-gradient-to-br from-brand-500/[0.08] to-fuchsia-500/[0.06] p-4 text-left transition hover:-translate-y-1 hover:shadow-glow">
                <div className="flex items-center justify-between">
                  <span className={cn('flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white', COLORS[s.color].gradient)}><Icon name={s.icon} className="h-5 w-5" /></span>
                  <Badge color={s.level === 'beginner' ? 'emerald' : s.level === 'intermediate' ? 'amber' : 'rose'}>{s.level}</Badge>
                </div>
                <p className="mt-2.5 text-[14px] font-bold text-slate-900 dark:text-white">{s.name}</p>
                <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-5 text-slate-500 dark:text-slate-400">{s.tagline}</p>
                <Progress value={p} color={s.color} height={6} className="mt-3" />
              </button>
            )
          })}
        </div>
      </Card>

      {/* Filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {['All', ...SKILL_CATEGORIES].map((c) => (
            <button key={c} onClick={() => setCat(c)}
              className={cn('rounded-xl px-3.5 py-2 text-xs font-bold transition', cat === c ? 'bg-gradient-to-r from-brand-600 to-violet-600 text-white shadow' : 'bg-white/70 text-slate-600 hover:bg-white dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10')}>
              {c}
            </button>
          ))}
        </div>
        <Segmented
          value={level}
          onChange={setLevel}
          options={[
            { value: 'all', label: 'All levels' },
            { value: 'beginner', label: 'Beginner' },
            { value: 'intermediate', label: 'Intermediate' },
            { value: 'advanced', label: 'Advanced' },
          ]}
        />
      </div>

      {/* Grid */}
      {filtered.length === 0 ? <EmptyState icon="map" title="No skills in this filter" /> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {filtered.map((s) => {
            const sp = data.skills[s.id]
            const status = sp?.status ?? 'not-started'
            const p = sp?.progress ?? 0
            const locked = !unlocked.has(s.id) && status === 'not-started'
            return (
              <Card key={s.id} hover onClick={() => setSelected(s)}
                className={cn('group flex cursor-pointer flex-col p-5', locked && 'opacity-75')}>
                <div className="mb-3 flex items-start justify-between">
                  <span className={cn('flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg', COLORS[s.color].gradient)}>
                    <Icon name={s.icon} className="h-6 w-6" />
                  </span>
                  {locked ? <Lock className="h-4.5 w-4.5 text-slate-400" />
                    : status === 'completed' ? <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    : status === 'learning' ? <PlayCircle className="h-5 w-5 text-brand-500" />
                    : <Circle className="h-5 w-5 text-slate-300 dark:text-slate-600" />}
                </div>
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-[15px] font-bold text-slate-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">{s.name}</h3>
                </div>
                <p className="mt-0.5 text-[11px] font-bold uppercase tracking-wide text-slate-400">{s.category} · {s.level}</p>
                <p className="mt-2 line-clamp-2 min-h-[38px] text-xs leading-5 text-slate-500 dark:text-slate-400">{s.tagline}</p>
                <div className="mt-3">
                  <div className="mb-1 flex justify-between text-[11px] font-bold">
                    <span className={status === 'completed' ? 'text-emerald-500' : 'text-slate-500'}>
                      {locked ? 'Prerequisites locked' : status === 'completed' ? 'Completed' : status === 'learning' ? 'In progress' : 'Not started'}
                    </span>
                    <span className="text-slate-500">{p}%</span>
                  </div>
                  <Progress value={p} color={locked ? 'slate' : s.color} height={7} />
                </div>
                {s.prerequisites.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {s.prerequisites.slice(0, 3).map((pid) => {
                      const pre = getSkill(pid)
                      const done = data.skills[pid]?.status === 'completed'
                      return (
                        <span key={pid} className={cn('chip', done ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300' : 'bg-slate-100 text-slate-500 dark:bg-white/[0.07] dark:text-slate-400')}>
                          {done ? <CheckCircle2 className="h-3 w-3" /> : <Lock className="h-3 w-3" />} {pre?.name ?? pid}
                        </span>
                      )
                    })}
                    {s.prerequisites.length > 3 && <span className="chip bg-slate-100 text-slate-400">+{s.prerequisites.length - 3}</span>}
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}

      {/* Detail modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} size="lg"
        title={selected?.name}
        subtitle={selected ? `${selected.category} · ${selected.level}` : ''}
        footer={selected ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Segmented
              value={data.skills[selected.id]?.status ?? 'not-started'}
              onChange={(v) => setStatus(selected.id, v as SkillStatus)}
              options={[
                { value: 'not-started', label: 'Not started' },
                { value: 'learning', label: 'Learning' },
                { value: 'completed', label: 'Completed' },
              ]}
            />
            <div className="flex gap-2">
              <Button variant="secondary" icon={Target} onClick={() => { setSelected(null); navigate('/practice') }}>Practice</Button>
              <Button icon={Rocket} onClick={() => { setSelected(null); navigate('/projects') }}>Build project</Button>
            </div>
          </div>
        ) : null}
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex items-start gap-4">
              <span className={cn('flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-glow', COLORS[selected.color].gradient)}>
                <Icon name={selected.icon} className="h-7 w-7" />
              </span>
              <div>
                <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{selected.what}</p>
                <p className="mt-2 rounded-xl bg-brand-500/[0.07] p-3 text-[13px] leading-6 text-slate-700 dark:text-slate-300"><b className="text-brand-700 dark:text-brand-300">Why it matters:</b> {selected.why}</p>
              </div>
            </div>

            {/* Progress control */}
            <div className="rounded-2xl border border-slate-200 p-4 dark:border-white/10">
              <div className="mb-2 flex items-center justify-between text-xs font-bold">
                <span>Your mastery progress</span>
                <span className="text-brand-600 dark:text-brand-300">{data.skills[selected.id]?.progress ?? 0}%</span>
              </div>
              <input type="range" min={0} max={100} step={5}
                value={data.skills[selected.id]?.progress ?? 0}
                onChange={(e) => setProgress(selected.id, Number(e.target.value))}
                className="w-full"
                style={{ ['--fill' as any]: `${data.skills[selected.id]?.progress ?? 0}%` }}
              />
              {(data.skills[selected.id]?.status === 'completed') && (
                <div className="mt-3 flex items-center gap-3">
                  <Award className="h-5 w-5 text-amber-500" />
                  <label className="text-xs font-bold text-slate-500">Assessment score</label>
                  <input type="number" min={0} max={100} value={data.skills[selected.id]?.score ?? 80}
                    onChange={(e) => setScore(selected.id, Math.max(0, Math.min(100, Number(e.target.value))))}
                    className="input w-24 py-1.5" />
                  <span className="text-xs text-slate-400">/ 100</span>
                </div>
              )}
            </div>

            {selected.prerequisites.length > 0 && (
              <div>
                <h4 className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white"><Lock className="h-4 w-4 text-amber-500" /> Prerequisites</h4>
                <div className="flex flex-wrap gap-2">
                  {selected.prerequisites.map((pid) => {
                    const pre = getSkill(pid)
                    const done = data.skills[pid]?.status === 'completed'
                    return (
                      <button key={pid} onClick={() => pre && setSelected(pre)} className={cn('chip transition hover:scale-105', done ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'bg-amber-500/10 text-amber-700 dark:text-amber-300')}>
                        {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />} {pre?.name ?? pid}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            <div>
              <h4 className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white"><Target className="h-4 w-4 text-brand-500" /> What to learn first</h4>
              <ol className="space-y-1.5">
                {selected.firstSteps.map((step, i) => (
                  <li key={i} className="flex gap-3 rounded-xl bg-slate-50 p-3 text-[13px] leading-5 dark:bg-white/[0.04]">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-brand-gradient text-[11px] font-bold text-white">{i + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <h4 className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white"><Wrench className="h-4 w-4 text-cyan-500" /> Exercises</h4>
                <ul className="space-y-1.5">
                  {selected.exercises.map((ex) => (
                    <li key={ex} className="flex gap-2 text-[12.5px] leading-5 text-slate-600 dark:text-slate-300">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" /> {ex}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white"><Rocket className="h-4 w-4 text-fuchsia-500" /> Mini-projects</h4>
                <ul className="space-y-1.5">
                  {selected.miniProjects.map((p) => (
                    <li key={p} className="flex gap-2 text-[12.5px] leading-5 text-slate-600 dark:text-slate-300">
                      <Rocket className="mt-0.5 h-4 w-4 shrink-0 text-fuchsia-500" /> {p}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {selected.resources.length > 0 && (
              <div>
                <h4 className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white"><Lightbulb className="h-4 w-4 text-amber-500" /> Best resources</h4>
                <div className="grid gap-2 sm:grid-cols-2">
                  {selected.resources.map((r) => (
                    <a key={r.url} href={r.url} target="_blank" rel="noreferrer noopener"
                      className="flex items-center gap-2.5 rounded-xl border border-slate-200 p-3 text-[12.5px] font-semibold text-slate-700 transition hover:border-brand-400/50 hover:text-brand-700 dark:border-white/10 dark:text-slate-200 dark:hover:text-brand-300">
                      <ExternalLink className="h-4 w-4 shrink-0 text-brand-500" />
                      <span className="flex-1">{r.label}</span>
                      <span className="chip bg-slate-100 text-slate-400 dark:bg-white/10">{r.kind}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
