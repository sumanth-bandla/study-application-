import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Upload, Plus, Star, BookOpen, Clock, Layers, FileUp, FileText, Loader2, CheckCircle2, Power,
} from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { Card, Button, Badge, Progress, Modal, Field, Input, Textarea, Select, SearchInput, EmptyState, Toggle } from '@/components/ui'
import { Icon } from '@/components/Icon'
import { COLORS } from '@/lib/colors'
import { effectiveSubjects, subjectProgress } from '@/lib/subjectUtils'
import { subjectMinutes } from '@/lib/analytics'
import { extractTextFromFile, parseSyllabusText, fileKind } from '@/lib/syllabusImport'
import { uid, cn, formatHours } from '@/lib/utils'
import type { Subject, SubjectCategory, Unit } from '@/types'

const CATEGORY_TABS: Array<{ id: string; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'regular', label: 'Regular' },
  { id: 'supply', label: 'Supply' },
  { id: 'programming', label: 'Programming' },
  { id: 'foundation', label: 'Foundation' },
]

const CATEGORY_LABEL: Record<SubjectCategory, string> = {
  regular: 'Regular', supply: 'Supply', programming: 'Programming', foundation: 'Foundation',
}

export default function Subjects() {
  const { data, mutate } = useStore()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState('all')
  const [showInactive, setShowInactive] = useState(true)
  const [importOpen, setImportOpen] = useState(false)
  const [newOpen, setNewOpen] = useState(false)

  const subjects = useMemo(() => (data ? effectiveSubjects(data) : []), [data])
  const minsMap = useMemo(() => {
    const m = new Map<string, number>()
    if (data) for (const s of subjectMinutes(data)) m.set(s.subjectId, s.minutes)
    return m
  }, [data])

  if (!data) return null

  const filtered = subjects.filter((s) => {
    if (cat !== 'all' && s.category !== cat) return false
    if (!showInactive && !s.active) return false
    const q = query.trim().toLowerCase()
    if (q && !`${s.code} ${s.name} ${s.description}`.toLowerCase().includes(q)) return false
    return true
  })

  const toggleActive = (id: string, current: boolean) => {
    mutate((d) => {
      d.subjectOverrides[id] = { ...d.subjectOverrides[id], active: !current }
    })
  }
  const cyclePriority = (id: string, p: 1 | 2 | 3) => {
    const next = (p === 1 ? 2 : p === 2 ? 3 : 1) as 1 | 2 | 3
    mutate((d) => { d.subjectOverrides[id] = { ...d.subjectOverrides[id], priority: next } })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">My Subjects</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
            {subjects.length} subjects with complete syllabi. Activate only what you are studying now, set priority, and import your official syllabus.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" icon={Upload} onClick={() => setImportOpen(true)}>Import syllabus</Button>
          <Button icon={Plus} onClick={() => setNewOpen(true)}>New subject</Button>
        </div>
      </div>

      <Card className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
        <SearchInput value={query} onChange={setQuery} placeholder="Search subject name or code…" className="flex-1" />
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORY_TABS.map((t) => (
            <button key={t.id} onClick={() => setCat(t.id)}
              className={cn('rounded-xl px-3.5 py-2 text-xs font-bold transition',
                cat === t.id ? 'bg-gradient-to-r from-brand-600 to-violet-600 text-white shadow' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10')}>
              {t.label}
            </button>
          ))}
          <label className="ml-1 flex cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Toggle checked={showInactive} onChange={setShowInactive} /> Show inactive
          </label>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState icon="book-open" title="No subjects match your filters" body="Try a different search or category, or import/create a new subject."
          action={<Button icon={Plus} onClick={() => setNewOpen(true)}>Create subject</Button>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {filtered.map((s, idx) => {
            const prog = subjectProgress(data, s)
            const mins = minsMap.get(s.id) ?? 0
            const c = COLORS[s.color]
            return (
              <Card
                key={s.id}
                hover
                onClick={() => navigate(`/subjects/${s.id}`)}
                className={cn('group flex cursor-pointer flex-col p-5', !s.active && 'opacity-60 saturate-50')}
              >
                <div className="mb-3 flex items-start justify-between gap-2">
                  <span className={cn('flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg', c.gradient)}>
                    <Icon name={s.icon} className="h-6 w-6" />
                  </span>
                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => cyclePriority(s.id, s.priority)}
                      title={`Priority ${s.priority} — click to change`}
                      className="flex items-center gap-0.5 rounded-lg px-1.5 py-1 transition hover:bg-amber-500/10"
                    >
                      {[1, 2, 3].map((i) => (
                        <Star key={i} className={cn('h-3.5 w-3.5', i <= s.priority ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600')} />
                      ))}
                    </button>
                    <button onClick={() => toggleActive(s.id, s.active)} title={s.active ? 'Deactivate subject' : 'Activate subject'}
                      className={cn('icon-btn h-8 w-8', s.active ? 'text-emerald-500' : 'text-slate-400')}>
                      <Power className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mb-1 flex items-center gap-2">
                  <span className={cn('chip', c.bgSoft)}>{s.code}</span>
                  <Badge color={s.category === 'regular' ? 'indigo' : s.category === 'supply' ? 'rose' : s.category === 'programming' ? 'cyan' : 'slate'}>
                    {CATEGORY_LABEL[s.category]}
                  </Badge>
                </div>
                <h3 className="font-display text-[15.5px] font-bold leading-snug text-slate-900 transition-colors group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">{s.name}</h3>
                <p className="mt-1.5 line-clamp-2 min-h-[36px] text-xs leading-5 text-slate-500 dark:text-slate-400">{s.description}</p>

                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold">
                    <span className="text-slate-500 dark:text-slate-400">{prog.completed}/{prog.total} topics</span>
                    <span className={c.text}>{prog.pct}%</span>
                  </div>
                  <Progress value={prog.pct} color={s.color} height={7} />
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11.5px] font-semibold text-slate-500 dark:border-white/[0.06] dark:text-slate-400">
                  <span className="inline-flex items-center gap-1"><Layers className="h-3.5 w-3.5" /> {s.units.length} units</span>
                  <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {formatHours(mins)}</span>
                  <span className="inline-flex items-center gap-1 text-brand-600 opacity-0 transition group-hover:opacity-100 dark:text-brand-300">
                    Open <BookOpen className="h-3.5 w-3.5" />
                  </span>
                </div>
                <span className="sr-only">{idx}</span>
              </Card>
            )
          })}
        </div>
      )}

      <SyllabusImportModal open={importOpen} onClose={() => setImportOpen(false)} />
      <NewSubjectModal open={newOpen} onClose={() => setNewOpen(false)} />
    </div>
  )
}

// ---------------------------------------------------------------------------
// Syllabus import
// ---------------------------------------------------------------------------

function SyllabusImportModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data, mutate } = useStore()
  const [tab, setTab] = useState<'file' | 'paste'>('file')
  const [file, setFile] = useState<File | null>(null)
  const [pasted, setPasted] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [units, setUnits] = useState<Unit[] | null>(null)
  const [target, setTarget] = useState('new')
  const [newCode, setNewCode] = useState('')
  const [newName, setNewName] = useState('')
  const [newCat, setNewCat] = useState<SubjectCategory>('regular')
  const fileRef = useRef<HTMLInputElement>(null)

  const reset = () => { setFile(null); setPasted(''); setUnits(null); setError(''); setBusy(false); setTarget('new'); setNewCode(''); setNewName('') }
  const close = () => { reset(); onClose() }

  const extract = async () => {
    setError(''); setBusy(true)
    try {
      let text = ''
      if (tab === 'file') {
        if (!file) throw new Error('Please choose a syllabus file first.')
        text = await extractTextFromFile(file)
      } else {
        text = pasted
      }
      if (!text.trim() || text.trim().length < 20) throw new Error('Could not read enough text. Try pasting the syllabus text directly.')
      const parsed = parseSyllabusText(text)
      if (!parsed.length) throw new Error('No topics could be detected. Use the paste tab and format with “Unit 1” and numbered topics.')
      setUnits(parsed)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const confirmImport = () => {
    if (!units || !data) return
    mutate((d) => {
      if (target === 'new') {
        const id = `subj-custom-${uid('x')}`
        d.customSubjects.push({
          id, code: newCode.trim().toUpperCase() || 'CUST', name: newName.trim() || 'Imported Subject',
          category: newCat, icon: 'book-open', color: 'teal', active: true, priority: 2, credits: 3,
          description: 'Custom subject created from an imported syllabus.',
          whyImportant: 'Added by you to match your exact university syllabus.',
          outcomes: ['Complete the imported units', 'Practice questions and revision'],
          resources: [], units,
        })
      } else {
        d.customUnits[target] = [...(d.customUnits[target] ?? []), ...units]
      }
    })
    close()
  }

  const totalTopics = units?.reduce((n, u) => n + u.topics.length, 0) ?? 0

  return (
    <Modal open={open} onClose={close} title="Import syllabus" subtitle="PDF · DOCX · PPTX · TXT — parsed privately in your browser" size="lg"
      footer={units ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1">
            {target === 'new' ? (
              <div className="grid grid-cols-2 gap-2">
                <Input placeholder="Code (e.g. CN)" value={newCode} onChange={(e) => setNewCode(e.target.value)} />
                <Input placeholder="Subject name" value={newName} onChange={(e) => setNewName(e.target.value)} />
              </div>
            ) : (
              <Select value={target} onChange={(e) => setTarget(e.target.value)}>
                {effectiveSubjects(data!).map((s) => <option key={s.id} value={s.id}>{s.code} — {s.name}</option>)}
              </Select>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setUnits(null)}>Back</Button>
            <Button icon={CheckCircle2} onClick={confirmImport} disabled={target === 'new' && !newName.trim()}>
              Import {totalTopics} topics
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={close}>Cancel</Button>
          <Button onClick={extract} disabled={busy || (tab === 'file' ? !file : pasted.trim().length < 20)} icon={busy ? Loader2 : FileUp}>
            {busy ? 'Reading…' : 'Extract & parse'}
          </Button>
        </div>
      )}
    >
      {!units ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 p-1.5 dark:bg-white/5">
            {(['file', 'paste'] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)} className={cn('rounded-xl py-2 text-sm font-bold transition', tab === t ? 'bg-white text-brand-700 shadow-sm dark:bg-brand-600 dark:text-white' : 'text-slate-500')}>
                {t === 'file' ? 'Upload file' : 'Paste text'}
              </button>
            ))}
          </div>

          {tab === 'file' ? (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) setFile(f) }}
              onClick={() => fileRef.current?.click()}
              className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/60 px-6 py-12 text-center transition hover:border-brand-400 hover:bg-brand-50/50 dark:border-white/15 dark:bg-white/[0.03] dark:hover:border-brand-400/60"
            >
              <input ref={fileRef} type="file" accept=".pdf,.docx,.doc,.pptx,.ppt,.txt,.md" className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
              {file ? (
                <>
                  <FileText className="mb-3 h-12 w-12 text-brand-500" />
                  <p className="text-sm font-bold text-slate-800 dark:text-white">{file.name}</p>
                  <p className="mt-1 text-xs text-slate-500">{(file.size / 1024).toFixed(0)} KB · {fileKind(file.name).toUpperCase()}</p>
                </>
              ) : (
                <>
                  <Upload className="mb-3 h-12 w-12 text-slate-400" />
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">Drop your syllabus here or click to browse</p>
                  <p className="mt-1 text-xs text-slate-500">PDF, DOCX, PPTX or TXT · processed locally, never uploaded</p>
                </>
              )}
            </div>
          ) : (
            <Field label="Paste syllabus text (works best with Unit/Module headings and numbered topics)">
              <Textarea className="min-h-[240px] font-mono text-xs" placeholder={'UNIT I Introduction\n1.1 Overview of networks\n1.2 OSI and TCP/IP models\n...'} value={pasted} onChange={(e) => setPasted(e.target.value)} />
            </Field>
          )}

          {error && <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-[13px] font-medium text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">{error}</p>}
          <p className="text-[11.5px] leading-5 text-slate-400">
            Parsing detects “Unit/Module/Chapter” headings and numbered topics. You can review the result before importing.
            Scanned image-only PDFs need OCR first — paste their text instead.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-300/50 bg-emerald-50 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10">
            <CheckCircle2 className="h-8 w-8 text-emerald-500" />
            <div>
              <p className="text-sm font-bold text-emerald-800 dark:text-emerald-200">Detected {units.length} units · {totalTopics} topics</p>
              <p className="text-xs text-emerald-700/80 dark:text-emerald-300/80">Review below, then choose where to add them.</p>
            </div>
          </div>
          <div className="max-h-[300px] space-y-3 overflow-y-auto pr-1">
            {units.map((u, i) => (
              <div key={u.id} className="rounded-2xl border border-slate-200 p-3.5 dark:border-white/10">
                <p className="text-[13px] font-bold text-slate-800 dark:text-white">{i + 1}. {u.title}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {u.topics.slice(0, 12).map((t) => <span key={t.id} className="chip bg-slate-100 text-slate-600 dark:bg-white/[0.07] dark:text-slate-300">{t.title}</span>)}
                  {u.topics.length > 12 && <span className="chip bg-brand-500/10 text-brand-600 dark:text-brand-300">+{u.topics.length - 12} more</span>}
                </div>
              </div>
            ))}
          </div>
          <Field label="Import into">
            <Select value={target} onChange={(e) => setTarget(e.target.value)}>
              <option value="new">➕ Create a new subject</option>
              {(data ? effectiveSubjects(data) : []).map((s) => <option key={s.id} value={s.id}>Append to {s.code} — {s.name}</option>)}
            </Select>
          </Field>
        </div>
      )}
    </Modal>
  )
}

// ---------------------------------------------------------------------------
// New blank subject
// ---------------------------------------------------------------------------

function NewSubjectModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { mutate } = useStore()
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [cat, setCat] = useState<SubjectCategory>('regular')
  const [color, setColor] = useState('indigo')

  const create = () => {
    if (!name.trim()) return
    mutate((d) => {
      d.customSubjects.push({
        id: `subj-custom-${uid('x')}`,
        code: code.trim().toUpperCase() || 'NEW',
        name: name.trim(),
        category: cat,
        icon: 'book-open',
        color: color as Subject['color'],
        active: true, priority: 2, credits: 3,
        description: 'Custom subject. Import its syllabus or add topics from the subject page.',
        whyImportant: 'A subject you added to match your learning plan.',
        outcomes: ['Add syllabus units', 'Track progress and revision'],
        resources: [], units: [],
      })
    })
    setCode(''); setName('')
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Create custom subject" subtitle="Add an elective, replacement or personal skill subject"
      footer={<div className="flex justify-end gap-2"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={create} disabled={!name.trim()}>Create subject</Button></div>}>
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <Field label="Code"><Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="ML" /></Field>
          <div className="col-span-2"><Field label="Subject name"><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Cloud Computing" /></Field></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Category">
            <Select value={cat} onChange={(e) => setCat(e.target.value as SubjectCategory)}>
              <option value="regular">Regular</option>
              <option value="supply">Supply</option>
              <option value="programming">Programming</option>
              <option value="foundation">Foundation</option>
            </Select>
          </Field>
          <Field label="Color">
            <div className="flex flex-wrap gap-1.5 pt-1">
              {(Object.keys(COLORS) as Array<keyof typeof COLORS>).slice(0, 10).map((k) => (
                <button key={k} onClick={() => setColor(k)} className={cn('h-7 w-7 rounded-lg bg-gradient-to-br transition', COLORS[k].gradient, color === k && 'ring-2 ring-offset-2 ring-brand-500 dark:ring-offset-ink-850')} aria-label={k} />
              ))}
            </div>
          </Field>
        </div>
        <p className="flex items-start gap-2 rounded-xl bg-brand-500/[0.07] p-3 text-xs leading-5 text-slate-600 dark:text-slate-300">
          <FileUp className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
          After creating, open the subject and use <b>Import syllabus</b> to load units from PDF/DOCX/PPTX/TXT.
        </p>
      </div>
    </Modal>
  )
}
