import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Target, CheckCircle2, Circle, Briefcase, Plus, Trash2, Mic, Building2,
  GraduationCap, Code2, FolderGit2, ClipboardCheck, TrendingUp, Sparkles, Bot,
} from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { Card, CardHeader, Button, Badge, Progress, Ring, Modal, Field, Input, Textarea, Select, Tabs } from '@/components/ui'
import { CAREER_ITEMS, INTERVIEW_BANK } from '@/data/career'
import { codingStats, quizStats } from '@/lib/analytics'
import { cn, uid, formatDate } from '@/lib/utils'
import type { JobApplication, MockInterview } from '@/types'

const CATEGORY_ICONS: Record<string, any> = {
  Resume: GraduationCap, Portfolio: FolderGit2, LinkedIn: Building2, DSA: Code2,
  Python: Code2, SQL: Code2, ML: BrainIcon, Aptitude: Target, Communication: Mic,
  Interview: Briefcase,
}
function BrainIcon(props: any) { return <Sparkles {...props} /> }

export default function Career() {
  const { data, mutate } = useStore()
  const navigate = useNavigate()
  const [tab, setTab] = useState('readiness')
  const [catFilter, setCatFilter] = useState('All')
  const [qFilter, setQFilter] = useState('All')
  const [revealed, setRevealed] = useState<Record<string, boolean>>({})
  const [appOpen, setAppOpen] = useState(false)
  const [ivOpen, setIvOpen] = useState(false)

  const coding = data ? codingStats(data) : { solved: 0, accuracy: 0 }
  const quiz = data ? quizStats(data) : { avg: 0 }

  const readiness = useMemo(() => {
    if (!data) return { score: 0, parts: [] as Array<{ label: string; value: number; detail: string }> }
    const coreSkills = ['python', 'pandas', 'sqlskill', 'ml', 'sklearn', 'git', 'github', 'eda', 'stats', 'fastapi']
    const coreDone = coreSkills.filter((id) => data.skills[id]?.status === 'completed').length
    const skillsPart = Math.min(1, coreDone / 8)

    const projDone = Object.values(data.projects).filter((p) => p.status === 'done').length
    const projBuilding = Object.values(data.projects).filter((p) => p.status === 'building').length
    const projectsPart = Math.min(1, (projDone + projBuilding * 0.5) / 3)

    const codingPart = Math.min(1, coding.solved / 40)
    const quizPart = Math.min(1, quiz.avg / 75)

    const checked = CAREER_ITEMS.filter((i) => data.career.checklist[i.id]).length
    const checklistPart = checked / CAREER_ITEMS.length

    const parts = [
      { label: 'Core skills', value: Math.round(skillsPart * 100), detail: `${coreDone}/${coreSkills.length} core skills completed` },
      { label: 'Projects', value: Math.round(projectsPart * 100), detail: `${projDone} done · ${projBuilding} in progress` },
      { label: 'Coding practice', value: Math.round(codingPart * 100), detail: `${coding.solved} challenges solved` },
      { label: 'Quiz performance', value: Math.round(quizPart * 100), detail: `${quiz.avg}% average score` },
      { label: 'Career checklist', value: Math.round(checklistPart * 100), detail: `${checked}/${CAREER_ITEMS.length} actions done` },
    ]
    const weights = [0.25, 0.2, 0.2, 0.15, 0.2]
    const score = Math.round(parts.reduce((n, p, i) => n + p.value * weights[i], 0))
    return { score, parts }
  }, [data, coding, quiz])

  if (!data) return null

  const categories = ['All', ...Array.from(new Set(CAREER_ITEMS.map((i) => i.category)))]
  const filteredItems = CAREER_ITEMS.filter((i) => catFilter === 'All' || i.category === catFilter)
  const qCategories = ['All', ...Array.from(new Set(INTERVIEW_BANK.map((q) => q.category)))]
  const filteredQ = INTERVIEW_BANK.filter((q) => qFilter === 'All' || q.category === qFilter)

  const toggleItem = (id: string) => mutate((d) => { d.career.checklist[id] = !d.career.checklist[id] })

  const addApp = (a: Omit<JobApplication, 'id'>) => mutate((d) => { d.career.applications.unshift({ ...a, id: uid('app') }) })
  const removeApp = (id: string) => mutate((d) => { d.career.applications = d.career.applications.filter((a) => a.id !== id) })
  const addInterview = (iv: Omit<MockInterview, 'id'>) => mutate((d) => { d.career.interviews.unshift({ ...iv, id: uid('iv') }) })
  const removeInterview = (id: string) => mutate((d) => { d.career.interviews = d.career.interviews.filter((x) => x.id !== id) })

  const avgInterview = data.career.interviews.length
    ? Math.round(data.career.interviews.reduce((n, x) => n + x.score, 0) / data.career.interviews.length) : 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Career & Internship Studio</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Data Science / AI / Software interview preparation, portfolio evidence and application tracking.</p>
      </div>

      <Tabs active={tab} onChange={setTab} tabs={[
        { id: 'readiness', label: 'Readiness Report', icon: 'gauge' },
        { id: 'checklist', label: 'Preparation Checklist', icon: 'list-checks', count: CAREER_ITEMS.length },
        { id: 'interview', label: 'Interview Bank', icon: 'messages-square', count: INTERVIEW_BANK.length },
        { id: 'tracker', label: 'Applications & Mocks', icon: 'briefcase' },
      ]} />

      {/* ================= READINESS ================= */}
      {tab === 'readiness' && (
        <div className="grid gap-5 lg:grid-cols-3">
          <Card className="flex flex-col items-center justify-center p-8 text-center">
            <Ring value={readiness.score} size={190} stroke={15} color={readiness.score >= 75 ? '#10b981' : readiness.score >= 45 ? '#f59e0b' : '#f43f5e'}>
              <span className="font-display text-5xl font-bold text-slate-900 dark:text-white">{readiness.score}</span>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">readiness</span>
            </Ring>
            <h3 className="mt-5 font-display text-lg font-bold text-slate-900 dark:text-white">
              {readiness.score >= 75 ? 'Interview-ready 🚀' : readiness.score >= 45 ? 'Building strong evidence 💪' : 'Foundation phase 🌱'}
            </h3>
            <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500">
              This score is computed only from completed skills, projects, solved problems, quiz scores and checklist evidence — never arbitrary.
            </p>
            <Button className="mt-5" icon={Bot} onClick={() => navigate('/teacher')}>Practice mock interview with AI</Button>
          </Card>

          <Card className="p-6 lg:col-span-2">
            <CardHeader icon="gauge" title="Evidence breakdown" subtitle="What contributes to your readiness" />
            <div className="space-y-4">
              {readiness.parts.map((p) => (
                <div key={p.label}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="font-bold text-slate-700 dark:text-slate-200">{p.label}</span>
                    <span className="text-xs font-bold text-slate-500">{p.value}% · {p.detail}</span>
                  </div>
                  <Progress value={p.value} color={p.value >= 70 ? 'emerald' : p.value >= 40 ? 'amber' : 'rose'} height={9} />
                </div>
              ))}
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <MiniStat icon={Code2} label="Challenges solved" value={coding.solved} />
              <MiniStat icon={ClipboardCheck} label="Quiz average" value={`${quiz.avg}%`} />
              <MiniStat icon={Mic} label="Mock avg score" value={avgInterview ? `${avgInterview}%` : '—'} />
            </div>
            <div className="mt-5 rounded-2xl border border-brand-500/20 bg-brand-500/[0.06] p-4">
              <p className="flex items-center gap-2 text-sm font-bold text-brand-700 dark:text-brand-300"><TrendingUp className="h-4.5 w-4.5" /> Next highest-impact actions</p>
              <ul className="mt-2 space-y-1.5 text-[13px] leading-6 text-slate-600 dark:text-slate-300">
                {readiness.parts.filter((p) => p.value < 70).slice(0, 3).map((p) => (
                  <li key={p.label} className="flex gap-2"><Target className="mt-1 h-4 w-4 shrink-0 text-brand-500" /> Improve <b>{p.label}</b> — {p.detail}.</li>
                ))}
                {readiness.score >= 70 && <li className="flex gap-2"><CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-500" /> Focus on mock interviews and applications now.</li>}
              </ul>
            </div>
          </Card>
        </div>
      )}

      {/* ================= CHECKLIST ================= */}
      {tab === 'checklist' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {categories.map((c) => (
              <button key={c} onClick={() => setCatFilter(c)}
                className={cn('rounded-xl px-3.5 py-2 text-xs font-bold transition', catFilter === c ? 'bg-gradient-to-r from-brand-600 to-violet-600 text-white shadow' : 'bg-white/70 text-slate-600 hover:bg-white dark:bg-white/5 dark:text-slate-300')}>
                {c}
              </button>
            ))}
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {filteredItems.map((item) => {
              const done = !!data.career.checklist[item.id]
              const IconCmp = CATEGORY_ICONS[item.category] ?? Target
              return (
                <Card key={item.id} hover className={cn('flex cursor-pointer gap-3.5 p-4', done && 'bg-emerald-50/50 dark:bg-emerald-500/[0.05]')} >
                  <button onClick={() => toggleItem(item.id)} className="mt-0.5 shrink-0" aria-label="Toggle">
                    {done ? <CheckCircle2 className="h-6 w-6 text-emerald-500" /> : <Circle className="h-6 w-6 text-slate-300 dark:text-slate-600" />}
                  </button>
                  <div className="min-w-0 flex-1" onClick={() => toggleItem(item.id)}>
                    <div className="flex items-center gap-2">
                      <IconCmp className="h-4 w-4 shrink-0 text-brand-500" />
                      <p className={cn('text-[13.5px] font-bold', done ? 'text-slate-400 line-through' : 'text-slate-800 dark:text-slate-100')}>{item.title}</p>
                    </div>
                    <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">{item.detail}</p>
                    <p className="mt-1.5 text-[11px] font-bold text-brand-600 dark:text-brand-300">→ {item.action}</p>
                  </div>
                  <Badge color="slate" className="h-fit shrink-0">{item.category}</Badge>
                </Card>
              )
            })}
          </div>
        </div>
      )}

      {/* ================= INTERVIEW BANK ================= */}
      {tab === 'interview' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {qCategories.map((c) => (
                <button key={c} onClick={() => setQFilter(c)}
                  className={cn('rounded-full px-3.5 py-1.5 text-xs font-bold transition', qFilter === c ? 'bg-brand-600 text-white' : 'bg-white/70 text-slate-600 dark:bg-white/5 dark:text-slate-300')}>
                  {c}
                </button>
              ))}
            </div>
            <Button size="sm" icon={Bot} onClick={() => navigate('/teacher')}>Mock interview with AI</Button>
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            {filteredQ.map((qa, i) => {
              const key = `${qa.category}-${i}`
              const open = revealed[key]
              return (
                <Card key={key} className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <Badge color="violet">{qa.category}</Badge>
                    <button onClick={() => setRevealed((r) => ({ ...r, [key]: !r[key] }))} className="text-[11px] font-bold text-brand-600 hover:underline dark:text-brand-300">
                      {open ? 'Hide answer' : 'Reveal answer'}
                    </button>
                  </div>
                  <p className="mt-2.5 text-[14px] font-bold leading-6 text-slate-900 dark:text-white">{qa.q}</p>
                  {open && (
                    <div className="mt-2.5 animate-fade-in space-y-2">
                      <p className="rounded-xl bg-brand-500/[0.07] p-3 text-[13px] leading-6 text-slate-700 dark:text-slate-300">{qa.a}</p>
                      {qa.tip && <p className="text-[11.5px] font-semibold text-amber-600 dark:text-amber-400">💡 {qa.tip}</p>}
                    </div>
                  )}
                </Card>
              )
            })}
          </div>
        </div>
      )}

      {/* ================= TRACKER ================= */}
      {tab === 'tracker' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card className="p-6">
            <CardHeader icon={Briefcase} title="Job / internship applications" action={<Button size="sm" icon={Plus} onClick={() => setAppOpen(true)}>Add</Button>} />
            <div className="space-y-2.5">
              {data.career.applications.length === 0 && <p className="py-8 text-center text-sm text-slate-400">No applications tracked yet.</p>}
              {data.career.applications.map((a) => (
                <div key={a.id} className="flex items-center gap-3 rounded-2xl border border-slate-200 p-3.5 dark:border-white/10">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-violet-600 text-white"><Building2 className="h-5 w-5" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-bold text-slate-800 dark:text-white">{a.role} · {a.company}</p>
                    <p className="text-[11px] text-slate-400">{formatDate(a.date)}</p>
                  </div>
                  <Badge color={a.status === 'offer' ? 'emerald' : a.status === 'interview' ? 'amber' : a.status === 'rejected' ? 'rose' : 'indigo'}>{a.status}</Badge>
                  <button className="icon-btn h-8 w-8 hover:text-rose-500" onClick={() => removeApp(a.id)}><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <CardHeader icon={Mic} title="Mock interviews" subtitle={`Average score: ${avgInterview || '—'}`} action={<Button size="sm" icon={Plus} onClick={() => setIvOpen(true)}>Add</Button>} />
            <div className="space-y-2.5">
              {data.career.interviews.length === 0 && <p className="py-8 text-center text-sm text-slate-400">Record mock interview scores and notes here.</p>}
              {data.career.interviews.map((iv) => (
                <div key={iv.id} className="rounded-2xl border border-slate-200 p-4 dark:border-white/10">
                  <div className="flex items-center gap-3">
                    <Ring value={iv.score} size={52} stroke={6} color={iv.score >= 70 ? '#10b981' : iv.score >= 50 ? '#f59e0b' : '#f43f5e'}>
                      <span className="text-[11px] font-bold">{iv.score}</span>
                    </Ring>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-bold text-slate-800 dark:text-white">{iv.role}</p>
                      <p className="text-[11px] text-slate-400">{formatDate(iv.date)}</p>
                    </div>
                    <button className="icon-btn h-8 w-8 hover:text-rose-500" onClick={() => removeInterview(iv.id)}><Trash2 className="h-4 w-4" /></button>
                  </div>
                  {iv.notes && <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">{iv.notes}</p>}
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      <ApplicationModal open={appOpen} onClose={() => setAppOpen(false)} onAdd={addApp} />
      <InterviewModal open={ivOpen} onClose={() => setIvOpen(false)} onAdd={addInterview} />
    </div>
  )
}

function MiniStat({ icon: IconCmp, label, value }: { icon: any; label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-slate-200 p-3.5 text-center dark:border-white/10">
      <IconCmp className="mx-auto h-5 w-5 text-brand-500" />
      <p className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">{value}</p>
      <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{label}</p>
    </div>
  )
}

function ApplicationModal({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (a: Omit<JobApplication, 'id'>) => void }) {
  const [company, setCompany] = useState(''); const [role, setRole] = useState('')
  const [status, setStatus] = useState<JobApplication['status']>('applied'); const [date, setDate] = useState(new Date().toISOString().slice(0, 10)); const [link, setLink] = useState('')
  const save = () => { if (!company || !role) return; onAdd({ company, role, status, date, link: link || undefined }); setCompany(''); setRole(''); setLink(''); onClose() }
  return (
    <Modal open={open} onClose={onClose} title="Track application" footer={<div className="flex justify-end gap-2"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={save} disabled={!company || !role}>Save</Button></div>}>
      <div className="space-y-3">
        <Field label="Company"><Input value={company} onChange={(e) => setCompany(e.target.value)} /></Field>
        <Field label="Role"><Input value={role} onChange={(e) => setRole(e.target.value)} placeholder="Data Science Intern" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Status"><Select value={status} onChange={(e) => setStatus(e.target.value as JobApplication['status'])}>{['saved', 'applied', 'interview', 'offer', 'rejected'].map((s) => <option key={s} value={s}>{s}</option>)}</Select></Field>
          <Field label="Date"><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
        </div>
        <Field label="Job link (optional)"><Input value={link} onChange={(e) => setLink(e.target.value)} /></Field>
      </div>
    </Modal>
  )
}

function InterviewModal({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (iv: Omit<MockInterview, 'id'>) => void }) {
  const [role, setRole] = useState('Data Analyst Mock'); const [score, setScore] = useState(70); const [notes, setNotes] = useState(''); const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const save = () => { onAdd({ role, score, notes, date }); setNotes(''); onClose() }
  return (
    <Modal open={open} onClose={onClose} title="Record mock interview" footer={<div className="flex justify-end gap-2"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={save}>Save</Button></div>}>
      <div className="space-y-3">
        <Field label="Role / type"><Input value={role} onChange={(e) => setRole(e.target.value)} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Score (0–100)"><Input type="number" min={0} max={100} value={score} onChange={(e) => setScore(Number(e.target.value))} /></Field>
          <Field label="Date"><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
        </div>
        <Field label="Feedback & notes"><Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="What went well? What to improve?" /></Field>
      </div>
    </Modal>
  )
}
