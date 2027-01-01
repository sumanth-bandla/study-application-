import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, CornerDownLeft, BookOpen, Code2, Rocket, LayoutGrid } from 'lucide-react'
import { Modal } from '@/components/ui'
import { Icon } from '@/components/Icon'
import { ALL_NAV_ITEMS } from '@/components/nav'
import { searchCurriculum } from '@/data/subjects'
import { CHALLENGES } from '@/data/challenges'
import { PROJECTS } from '@/data/projects'

interface Result {
  id: string
  group: string
  title: string
  subtitle: string
  to: string
  icon: string
}

export function GlobalSearch({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (open) {
      setQuery('')
      setActive(0)
      setTimeout(() => inputRef.current?.focus(), 60)
    }
  }, [open])

  const results = useMemo<Result[]>(() => {
    const q = query.trim().toLowerCase()
    if (!q) {
      return ALL_NAV_ITEMS.slice(0, 8).map((n) => ({
        id: n.to, group: 'Pages', title: n.label, subtitle: 'Navigate to page', to: n.to, icon: n.icon,
      }))
    }
    const out: Result[] = []
    for (const n of ALL_NAV_ITEMS) {
      if (n.label.toLowerCase().includes(q)) {
        out.push({ id: `page-${n.to}`, group: 'Pages', title: n.label, subtitle: 'Page', to: n.to, icon: n.icon })
      }
    }
    for (const r of searchCurriculum(q, 8)) {
      out.push({
        id: `topic-${r.topic.id}`, group: 'Syllabus Topics',
        title: r.topic.title, subtitle: `${r.subject.code} · ${r.unitTitle}`,
        to: `/subjects/${r.subject.id}?topic=${r.topic.id}`, icon: 'book-open',
      })
    }
    for (const c of CHALLENGES.filter((c) => c.title.toLowerCase().includes(q) || c.tags.some((t) => t.includes(q))).slice(0, 5)) {
      out.push({ id: `ch-${c.id}`, group: 'Coding Lab', title: c.title, subtitle: `${c.language} · ${c.difficulty}`, to: `/practice?challenge=${c.id}`, icon: 'code-2' })
    }
    for (const p of PROJECTS.filter((p) => p.title.toLowerCase().includes(q) || p.technologies.join(' ').toLowerCase().includes(q)).slice(0, 4)) {
      out.push({ id: `pj-${p.id}`, group: 'Projects', title: p.title, subtitle: `${p.level} · ${p.category}`, to: `/projects?project=${p.id}`, icon: 'rocket' })
    }
    return out.slice(0, 24)
  }, [query])

  useEffect(() => setActive(0), [query])

  const go = (r: Result) => {
    navigate(r.to)
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Quick Search" size="lg">
      <div className="-mt-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(results.length - 1, a + 1)) }
              if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)) }
              if (e.key === 'Enter' && results[active]) go(results[active])
            }}
            placeholder="Search pages, 460+ topics, challenges, projects…"
            className="input py-3.5 pl-12 pr-4 text-base"
          />
        </div>

        <div className="mt-3 max-h-[52vh] space-y-1 overflow-y-auto pr-1">
          {results.length === 0 && (
            <p className="py-10 text-center text-sm text-slate-500">No results. Try “SQL join”, “gradient descent” or “timer”.</p>
          )}
          {results.map((r, i) => (
            <button
              key={r.id}
              onMouseEnter={() => setActive(i)}
              onClick={() => go(r)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${i === active ? 'bg-brand-500/10 ring-1 ring-brand-500/30' : 'hover:bg-slate-100 dark:hover:bg-white/5'}`}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500/15 to-fuchsia-500/15 text-brand-600 dark:text-brand-300">
                <Icon name={r.icon} className="h-4.5 w-4.5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{r.title}</span>
                <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{r.subtitle}</span>
              </span>
              <span className="hidden shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:bg-white/10 dark:text-slate-400 sm:block">{r.group}</span>
              {i === active && <CornerDownLeft className="h-4 w-4 shrink-0 text-brand-500" />}
            </button>
          ))}
        </div>

        <div className="mt-3 flex items-center gap-4 border-t border-slate-200/70 pt-3 text-[11px] text-slate-400 dark:border-white/10">
          <span className="inline-flex items-center gap-1"><LayoutGrid className="h-3.5 w-3.5" /> Pages</span>
          <span className="inline-flex items-center gap-1"><BookOpen className="h-3.5 w-3.5" /> Syllabus</span>
          <span className="inline-flex items-center gap-1"><Code2 className="h-3.5 w-3.5" /> Code</span>
          <span className="inline-flex items-center gap-1"><Rocket className="h-3.5 w-3.5" /> Projects</span>
          <span className="ml-auto hidden items-center gap-1 sm:inline-flex"><kbd className="rounded border border-slate-300 px-1.5 py-0.5 font-mono dark:border-white/15">Ctrl K</kbd> to open</span>
        </div>
      </div>
    </Modal>
  )
}
