import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Rocket, CheckCircle2, Circle, Github, ExternalLink, ListChecks, Code2,
  Server, Database, Cloud, FlaskConical, BookOpen, Target, Wrench,
} from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { Card, Button, Badge, Progress, Modal, Segmented, Field, Input, Textarea, EmptyState } from '@/components/ui'
import { Icon } from '@/components/Icon'
import { PROJECTS, getProject } from '@/data/projects'
import { COLORS } from '@/lib/colors'
import { cn } from '@/lib/utils'
import type { Project, ProjectState } from '@/types'

const LEVEL_COLOR = { Beginner: 'emerald', Intermediate: 'amber', Advanced: 'rose' } as const

export default function Projects() {
  const { data, mutate } = useStore()
  const [params] = useSearchParams()
  const [level, setLevel] = useState('all')
  const [selectedId, setSelectedId] = useState<string | null>(params.get('project'))
  const selected = selectedId ? getProject(selectedId) : null

  useEffect(() => {
    const p = params.get('project')
    if (p) setSelectedId(p)
  }, [params])

  const states = data?.projects ?? {}
  const completedCount = PROJECTS.filter((p) => states[p.id]?.status === 'done').length
  const inProgressCount = PROJECTS.filter((p) => states[p.id]?.status === 'building').length

  const filtered = useMemo(() => PROJECTS.filter((p) => level === 'all' || p.level === level), [level])

  if (!data) return null

  const getState = (id: string): ProjectState => states[id] ?? { status: 'idea', progress: 0, tasks: {} }

  const toggleTask = (project: Project, key: string) => {
    mutate((d) => {
      const cur = d.projects[project.id] ?? { status: 'idea' as const, progress: 0, tasks: {} }
      cur.tasks = { ...cur.tasks, [key]: !cur.tasks[key] }
      const total = project.stages.reduce((n, s) => n + s.tasks.length, 0)
      const done = Object.values(cur.tasks).filter(Boolean).length
      cur.progress = Math.round((done / total) * 100)
      if (cur.progress === 100) cur.status = 'done'
      else if (cur.progress > 0 && cur.status === 'idea') cur.status = 'building'
      d.projects[project.id] = cur
    })
  }

  const setStatus = (id: string, status: ProjectState['status']) => {
    mutate((d) => {
      const cur = d.projects[id] ?? { status: 'idea', progress: 0, tasks: {} }
      cur.status = status
      if (status === 'done') cur.progress = 100
      if (status === 'building' && cur.progress === 0) cur.progress = 10
      if (status === 'idea') cur.progress = 0
      d.projects[id] = cur
    })
  }

  const setRepo = (id: string, url: string) => mutate((d) => {
    const cur = d.projects[id] ?? { status: 'planning', progress: 0, tasks: {} }
    cur.repoUrl = url
    d.projects[id] = cur
  })

  const setNotes = (id: string, notes: string) => mutate((d) => {
    const cur = d.projects[id] ?? { status: 'planning', progress: 0, tasks: {} }
    cur.notes = notes
    d.projects[id] = cur
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Project Lab</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
            13 portfolio projects from beginner to advanced — each with architecture, modules, staged tasks, testing, deployment and GitHub documentation guidance.
          </p>
        </div>
        <Segmented value={level} onChange={setLevel} options={[
          { value: 'all', label: 'All' }, { value: 'Beginner', label: 'Beginner' }, { value: 'Intermediate', label: 'Intermediate' }, { value: 'Advanced', label: 'Advanced' },
        ]} />
      </div>

      <div className="grid grid-cols-3 gap-3.5">
        {[
          { label: 'Completed', value: completedCount, icon: CheckCircle2, cls: 'text-emerald-500 bg-emerald-500/10' },
          { label: 'In progress', value: inProgressCount, icon: Rocket, cls: 'text-brand-500 bg-brand-500/10' },
          { label: 'Total projects', value: PROJECTS.length, icon: BookOpen, cls: 'text-fuchsia-500 bg-fuchsia-500/10' },
        ].map((s) => (
          <Card key={s.label} className="flex items-center gap-3 p-4 sm:p-5">
            <span className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl', s.cls)}><s.icon className="h-5 w-5" /></span>
            <div><p className="font-display text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">{s.value}</p><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{s.label}</p></div>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((p) => {
          const st = getState(p.id)
          return (
            <Card key={p.id} hover onClick={() => setSelectedId(p.id)} className="group flex cursor-pointer flex-col p-5">
              <div className="mb-3 flex items-start justify-between">
                <span className={cn('flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg', COLORS[p.color].gradient)}>
                  <Icon name={p.icon} className="h-6 w-6" />
                </span>
                <Badge color={LEVEL_COLOR[p.level]}>{p.level}</Badge>
              </div>
              <h3 className="font-display text-[16px] font-bold text-slate-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">{p.title}</h3>
              <p className="mt-0.5 text-[11px] font-bold uppercase tracking-wide text-slate-400">{p.category}</p>
              <p className="mt-2 line-clamp-2 min-h-[38px] text-xs leading-5 text-slate-500 dark:text-slate-400">{p.tagline}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {p.technologies.slice(0, 4).map((t) => <span key={t} className="chip bg-slate-100 text-slate-600 dark:bg-white/[0.07] dark:text-slate-300">{t}</span>)}
                {p.technologies.length > 4 && <span className="chip bg-slate-100 text-slate-400">+{p.technologies.length - 4}</span>}
              </div>
              <div className="mt-4">
                <div className="mb-1.5 flex justify-between text-[11px] font-bold">
                  <span className="capitalize text-slate-500">{st.status === 'idea' ? 'Not started' : st.status}</span>
                  <span className="text-brand-600 dark:text-brand-300">{st.progress}%</span>
                </div>
                <Progress value={st.progress} color={p.color} height={7} />
              </div>
            </Card>
          )
        })}
      </div>

      {selected && (
        <ProjectModal
          project={selected}
          state={getState(selected.id)}
          onClose={() => setSelectedId(null)}
          onToggleTask={(k) => toggleTask(selected, k)}
          onStatus={(s) => setStatus(selected.id, s)}
          onRepo={(u) => setRepo(selected.id, u)}
          onNotes={(n) => setNotes(selected.id, n)}
        />
      )}
    </div>
  )
}

function ProjectModal({ project: p, state, onClose, onToggleTask, onStatus, onRepo, onNotes }: {
  project: Project
  state: ProjectState
  onClose: () => void
  onToggleTask: (key: string) => void
  onStatus: (s: ProjectState['status']) => void
  onRepo: (u: string) => void
  onNotes: (n: string) => void
}) {
  const totalTasks = p.stages.reduce((n, s) => n + s.tasks.length, 0)
  return (
    <Modal open onClose={onClose} size="xl" title={p.title} subtitle={`${p.level} · ${p.category}`}>
      <div className="space-y-6">
        {/* Meta */}
        <div className="flex flex-wrap items-center gap-2">
          <Badge color={LEVEL_COLOR[p.level]}>{p.level}</Badge>
          {p.languages.map((l) => <Badge key={l} color="indigo">{l}</Badge>)}
          {p.technologies.map((t) => <Badge key={t} color="slate">{t}</Badge>)}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Project status">
            <Segmented value={state.status} onChange={(v) => onStatus(v as ProjectState['status'])}
              options={[{ value: 'idea', label: 'Idea' }, { value: 'planning', label: 'Planning' }, { value: 'building', label: 'Building' }, { value: 'done', label: 'Done' }]} />
          </Field>
          <Field label="GitHub repository URL">
            <Input value={state.repoUrl ?? ''} onChange={(e) => onRepo(e.target.value)} placeholder="https://github.com/you/project" />
          </Field>
        </div>
        {state.repoUrl && (
          <a href={state.repoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:underline dark:text-brand-300">
            <Github className="h-4 w-4" /> Open repository <ExternalLink className="h-3 w-3" />
          </a>
        )}

        <Section icon={Target} title="Problem statement"><p className="text-[13.5px] leading-7 text-slate-600 dark:text-slate-300">{p.problem}</p></Section>

        <Section icon={CheckCircle2} title="Objectives">
          <ul className="grid gap-1.5 sm:grid-cols-2">
            {p.objectives.map((o) => <li key={o} className="flex gap-2 text-[13px] leading-6 text-slate-600 dark:text-slate-300"><CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-500" />{o}</li>)}
          </ul>
        </Section>

        <Section icon={Wrench} title="Architecture">
          <p className="rounded-2xl bg-brand-500/[0.07] p-4 text-[13px] leading-7 text-slate-700 dark:text-slate-300">{p.architecture}</p>
        </Section>

        <Section icon={Code2} title="Modules">
          <div className="grid gap-2.5 sm:grid-cols-2">
            {p.modules.map((m) => (
              <div key={m.name} className="rounded-2xl border border-slate-200 p-3.5 dark:border-white/10">
                <p className="text-[13px] font-bold text-slate-800 dark:text-white">{m.name}</p>
                <p className="mt-0.5 text-xs leading-5 text-slate-500 dark:text-slate-400">{m.desc}</p>
              </div>
            ))}
          </div>
        </Section>

        {/* Stages with checkable tasks */}
        <Section icon={ListChecks} title={`Development stages · ${state.progress}% complete`}>
          <Progress value={state.progress} color={p.color} height={9} className="mb-4" />
          <div className="space-y-3">
            {p.stages.map((stage, si) => (
              <div key={si} className="rounded-2xl border border-slate-200 p-4 dark:border-white/10">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[14px] font-bold text-slate-900 dark:text-white">Stage {si + 1}: {stage.title}</p>
                  <Badge color="cyan">{stage.weeks}</Badge>
                </div>
                <div className="space-y-1.5">
                  {stage.tasks.map((task, ti) => {
                    const key = `${si}-${ti}`
                    const checked = !!state.tasks[key]
                    return (
                      <button key={key} onClick={() => onToggleTask(key)} className="flex w-full items-start gap-2.5 rounded-xl px-2 py-1.5 text-left transition hover:bg-slate-50 dark:hover:bg-white/[0.04]">
                        {checked ? <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-500" /> : <Circle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-slate-300 dark:text-slate-600" />}
                        <span className={cn('text-[13px] leading-6', checked ? 'text-slate-400 line-through' : 'text-slate-700 dark:text-slate-300')}>{task}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </Section>

        <div className="grid gap-4 lg:grid-cols-2">
          <Section icon={FlaskConical} title="Testing">
            <ul className="space-y-1.5">{p.testing.map((t) => <li key={t} className="flex gap-2 text-[12.5px] leading-5 text-slate-600 dark:text-slate-300"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />{t}</li>)}</ul>
          </Section>
          <Section icon={Cloud} title="Deployment">
            <ul className="space-y-1.5">{p.deployment.map((t) => <li key={t} className="flex gap-2 text-[12.5px] leading-5 text-slate-600 dark:text-slate-300"><Cloud className="mt-0.5 h-4 w-4 shrink-0 text-cyan-500" />{t}</li>)}</ul>
          </Section>
        </div>

        <Section icon={Github} title="GitHub documentation checklist">
          <ul className="space-y-1.5">{p.githubGuide.map((t) => <li key={t} className="flex gap-2 text-[12.5px] leading-5 text-slate-600 dark:text-slate-300"><Github className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />{t}</li>)}</ul>
        </Section>

        <Section icon={BookOpen} title="Skills you will prove">
          <div className="flex flex-wrap gap-1.5">{p.outcomes.map((o) => <Badge key={o} color="violet">{o}</Badge>)}</div>
        </Section>

        <Field label="Project notes">
          <Textarea value={state.notes ?? ''} onChange={(e) => onNotes(e.target.value)} placeholder="Ideas, blockers, learnings, links…" />
        </Field>
        <p className="text-center text-[11px] text-slate-400">{totalTasks} tasks tracked · progress saved automatically</p>
      </div>
    </Modal>
  )
}

function Section({ icon: IconCmp, title, children }: { icon: any; title: string; children: React.ReactNode }) {
  return (
    <section>
      <h4 className="mb-2.5 flex items-center gap-2 font-display text-[15px] font-bold text-slate-900 dark:text-white">
        <IconCmp className="h-4.5 w-4.5 text-brand-500" /> {title}
      </h4>
      {children}
    </section>
  )
}
