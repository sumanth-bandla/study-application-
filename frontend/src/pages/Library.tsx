import { useMemo, useRef, useState } from 'react'
import {
  Search, Bookmark, BookmarkCheck, Star, ExternalLink, Plus, FileText,
  Video, Link2, BookOpen, FileQuestion, Paperclip, Trash2, CheckCircle2, GraduationCap, Target,
} from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { Card, Button, Badge, Modal, Field, Input, Textarea, Select, EmptyState, SearchInput } from '@/components/ui'
import { effectiveSubjects } from '@/lib/subjectUtils'
import { cn, uid } from '@/lib/utils'
import type { Resource, ResourceType } from '@/types'

const TYPE_META: Record<ResourceType, { icon: any; color: string; label: string }> = {
  pdf: { icon: FileText, color: 'text-rose-500 bg-rose-500/10', label: 'PDF' },
  doc: { icon: FileText, color: 'text-blue-500 bg-blue-500/10', label: 'Document' },
  video: { icon: Video, color: 'text-fuchsia-500 bg-fuchsia-500/10', label: 'Video' },
  link: { icon: Link2, color: 'text-brand-500 bg-brand-500/10', label: 'Link' },
  book: { icon: BookOpen, color: 'text-amber-500 bg-amber-500/10', label: 'Book' },
  paper: { icon: FileQuestion, color: 'text-cyan-500 bg-cyan-500/10', label: 'Paper' },
  playlist: { icon: Video, color: 'text-emerald-500 bg-emerald-500/10', label: 'Playlist' },
  file: { icon: Paperclip, color: 'text-slate-500 bg-slate-500/10', label: 'File' },
  course: { icon: GraduationCap, color: 'text-indigo-500 bg-indigo-500/10', label: 'Course' },
  docs: { icon: FileText, color: 'text-sky-500 bg-sky-500/10', label: 'Docs' },
  practice: { icon: Target, color: 'text-emerald-500 bg-emerald-500/10', label: 'Practice' },
}

export default function Library() {
  const { data, mutate } = useStore()
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [subjectFilter, setSubjectFilter] = useState('all')
  const [bookmarksOnly, setBookmarksOnly] = useState(false)
  const [addOpen, setAddOpen] = useState(false)
  const [editResource, setEditResource] = useState<Resource | null>(null)

  const subjects = useMemo(() => (data ? effectiveSubjects(data) : []), [data])
  if (!data) return null

  const subjectName = (id?: string) => subjects.find((s) => s.id === id)?.code

  const filtered = data.resources.filter((r) => {
    if (bookmarksOnly && !r.bookmarked) return false
    if (typeFilter !== 'all' && r.type !== typeFilter) return false
    if (subjectFilter !== 'all' && r.subjectId !== subjectFilter) return false
    const q = query.trim().toLowerCase()
    if (q && !`${r.title} ${r.description ?? ''} ${r.tags.join(' ')}`.toLowerCase().includes(q)) return false
    return true
  })

  const toggle = (id: string, patch: Partial<Resource>) =>
    mutate((d) => { const r = d.resources.find((x) => x.id === id); if (r) Object.assign(r, patch) })

  const remove = (id: string) => mutate((d) => { d.resources = d.resources.filter((r) => r.id !== id) })

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Learning Library</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Notes, question papers, books, videos, documentation and project files — searchable and tagged.</p>
        </div>
        <Button icon={Plus} onClick={() => setAddOpen(true)}>Add resource</Button>
      </div>

      <Card className="space-y-3 p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <SearchInput value={query} onChange={setQuery} placeholder="Search title, tags, description…" className="flex-1" />
          <div className="flex flex-wrap gap-2">
            <Select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="w-auto">
              <option value="all">All types</option>
              {Object.entries(TYPE_META).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </Select>
            <Select value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)} className="w-auto">
              <option value="all">All subjects</option>
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.code}</option>)}
            </Select>
            <Button variant={bookmarksOnly ? 'primary' : 'secondary'} icon={bookmarksOnly ? BookmarkCheck : Bookmark} onClick={() => setBookmarksOnly((v) => !v)}>
              Bookmarks
            </Button>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'pdf', 'video', 'playlist', 'book', 'link', 'paper', 'file'] as const).map((t) => (
            <button key={t} onClick={() => setTypeFilter(t)}
              className={cn('rounded-full px-3 py-1 text-[11px] font-bold capitalize transition', typeFilter === t ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-400')}>
              {t === 'all' ? 'All' : TYPE_META[t as ResourceType]?.label ?? t}
            </button>
          ))}
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState icon="library" title="No resources found" body="Try clearing filters, or add your own notes, links and files." action={<Button icon={Plus} onClick={() => setAddOpen(true)}>Add resource</Button>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((r) => {
            const meta = TYPE_META[r.type] ?? TYPE_META.link
            const IconCmp = meta.icon
            return (
              <Card key={r.id} hover className="group flex flex-col p-5">
                <div className="mb-3 flex items-start justify-between gap-2">
                  <span className={cn('flex h-11 w-11 items-center justify-center rounded-2xl', meta.color)}><IconCmp className="h-5 w-5" /></span>
                  <div className="flex items-center gap-0.5">
                    <button className="icon-btn h-8 w-8" onClick={() => toggle(r.id, { bookmarked: !r.bookmarked })} title="Bookmark">
                      {r.bookmarked ? <BookmarkCheck className="h-4.5 w-4.5 fill-amber-400 text-amber-500" /> : <Bookmark className="h-4.5 w-4.5" />}
                    </button>
                    <button className="icon-btn h-8 w-8 hover:text-rose-500" onClick={() => remove(r.id)} title="Delete"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
                <h3 className="line-clamp-2 text-[14.5px] font-bold leading-snug text-slate-900 dark:text-white">{r.title}</h3>
                {r.description && <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500 dark:text-slate-400">{r.description}</p>}
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {r.subjectId && <Badge color="indigo">{subjectName(r.subjectId)}</Badge>}
                  {r.tags.slice(0, 3).map((t) => <Badge key={t} color="slate">#{t}</Badge>)}
                  {r.builtin && <Badge color="emerald">Curated</Badge>}
                </div>
                <div className="mt-3 flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button key={star} onClick={() => toggle(r.id, { rating: star })} aria-label={`Rate ${star}`}>
                      <Star className={cn('h-4 w-4 transition', star <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300 hover:text-amber-300 dark:text-slate-600')} />
                    </button>
                  ))}
                  <button onClick={() => toggle(r.id, { completed: !r.completed })} className={cn('ml-auto inline-flex items-center gap-1 text-[11px] font-bold', r.completed ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 hover:text-emerald-500')}>
                    {r.completed ? <CheckCircle2 className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                    {r.completed ? 'Done' : 'Mark done'}
                  </button>
                </div>
                <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3 dark:border-white/[0.06]">
                  {r.url ? (
                    <a href={r.url} target="_blank" rel="noreferrer noopener" className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand-600/10 px-3 py-2 text-xs font-bold text-brand-700 transition hover:bg-brand-600 hover:text-white dark:text-brand-300">
                      Open <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : r.fileName ? (
                    <button onClick={() => setEditResource(r)} className="flex-1 truncate rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                      {r.fileName}
                    </button>
                  ) : (
                    <button onClick={() => setEditResource(r)} className="flex-1 rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600 dark:bg-white/10 dark:text-slate-300">Details / notes</button>
                  )}
                  <button onClick={() => setEditResource(r)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 transition hover:border-brand-400 dark:border-white/10 dark:text-slate-300">Edit</button>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <ResourceModal open={addOpen || !!editResource} resource={editResource} subjects={subjects}
        onClose={() => { setAddOpen(false); setEditResource(null) }}
        onSave={(r) => {
          mutate((d) => {
            if (editResource) {
              const idx = d.resources.findIndex((x) => x.id === editResource.id)
              if (idx >= 0) d.resources[idx] = { ...editResource, ...r }
            } else {
              d.resources.unshift({ ...r, id: uid('res'), addedAt: new Date().toISOString(), bookmarked: false, completed: false, rating: 0 })
            }
          })
          setAddOpen(false); setEditResource(null)
        }}
      />
    </div>
  )
}

function ResourceModal({ open, onClose, onSave, resource, subjects }: {
  open: boolean
  onClose: () => void
  onSave: (r: Omit<Resource, 'id' | 'addedAt' | 'bookmarked' | 'completed' | 'rating'> & Partial<Resource>) => void
  resource: Resource | null
  subjects: ReturnType<typeof effectiveSubjects>
}) {
  const [title, setTitle] = useState(resource?.title ?? '')
  const [type, setType] = useState<ResourceType>(resource?.type ?? 'link')
  const [url, setUrl] = useState(resource?.url ?? '')
  const [subjectId, setSubjectId] = useState(resource?.subjectId ?? '')
  const [tags, setTags] = useState(resource?.tags.join(', ') ?? '')
  const [description, setDescription] = useState(resource?.description ?? '')
  const [fileName, setFileName] = useState(resource?.fileName ?? '')
  const fileRef = useRef<HTMLInputElement>(null)

  // Reset when opening a different resource.
  useMemo(() => {
    if (open) {
      setTitle(resource?.title ?? ''); setType(resource?.type ?? 'link'); setUrl(resource?.url ?? '')
      setSubjectId(resource?.subjectId ?? ''); setTags(resource?.tags.join(', ') ?? ''); setDescription(resource?.description ?? '')
      setFileName(resource?.fileName ?? '')
    }
  }, [open, resource])

  const pickFile = (f?: File | null) => {
    if (!f) return
    setFileName(f.name)
    if (!title) setTitle(f.name.replace(/\.[^.]+$/, ''))
    if (f.type.includes('pdf')) setType('pdf')
    else if (f.type.includes('video')) setType('video')
    else if (f.name.match(/docx?$/)) setType('doc')
    else setType('file')
  }

  const save = () => {
    if (!title.trim()) return
    onSave({
      title: title.trim(), type, url: url.trim() || undefined,
      subjectId: subjectId || undefined,
      tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
      description: description.trim() || undefined,
      fileName: fileName || undefined,
    })
  }

  return (
    <Modal open={open} onClose={onClose} title={resource ? 'Edit resource' : 'Add learning resource'}
      footer={<div className="flex justify-end gap-2"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={save} disabled={!title.trim()}>Save resource</Button></div>}>
      <div className="space-y-4">
        <Field label="Title"><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. CN Unit 2 question paper 2024" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Type">
            <Select value={type} onChange={(e) => setType(e.target.value as ResourceType)}>
              {Object.entries(TYPE_META).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </Select>
          </Field>
          <Field label="Subject">
            <Select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
              <option value="">General</option>
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.code}</option>)}
            </Select>
          </Field>
        </div>
        <Field label="URL (for links, videos, playlists)">
          <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" />
        </Field>
        <div>
          <input ref={fileRef} type="file" className="hidden" onChange={(e) => pickFile(e.target.files?.[0])} />
          <button type="button" onClick={() => fileRef.current?.click()} className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 py-5 text-xs font-bold text-slate-500 transition hover:border-brand-400 hover:text-brand-600 dark:border-white/15">
            <Paperclip className="h-4 w-4" /> {fileName ? `Attached: ${fileName}` : 'Attach a file reference (PDF/DOCX/MP4…)'}
          </button>
          <p className="mt-1 text-[10.5px] text-slate-400">File metadata is stored locally. For large files, keep them in a cloud folder and paste the share URL above.</p>
        </div>
        <Field label="Tags (comma separated)"><Input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="cn, unit-2, question-paper" /></Field>
        <Field label="Notes / description"><Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Why is this useful? What does it cover?" /></Field>
      </div>
    </Modal>
  )
}
