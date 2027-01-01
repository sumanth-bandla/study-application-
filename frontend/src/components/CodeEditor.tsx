import { useMemo, useRef } from 'react'
import { cn } from '@/lib/utils'

interface Props {
  value: string
  onChange: (v: string) => void
  language?: string
  minHeight?: number
}

/** Lightweight code editor: textarea + synced line-number gutter + Tab handling. */
export function CodeEditor({ value, onChange, language = 'python', minHeight = 340 }: Props) {
  const taRef = useRef<HTMLTextAreaElement>(null)
  const gutterRef = useRef<HTMLDivElement>(null)
  const lines = useMemo(() => value.split('\n').length, [value])

  const onScroll = () => {
    if (gutterRef.current && taRef.current) {
      gutterRef.current.scrollTop = taRef.current.scrollTop
    }
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault()
      const ta = e.currentTarget
      const start = ta.selectionStart
      const end = ta.selectionEnd
      const next = value.slice(0, start) + '  ' + value.slice(end)
      onChange(next)
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + 2
      })
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-ink-700/60 bg-ink-950 shadow-inner">
      <div className="flex items-center justify-between border-b border-white/[0.07] bg-ink-900/80 px-4 py-2">
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-rose-500/80" />
          <span className="h-3 w-3 rounded-full bg-amber-500/80" />
          <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
        </div>
        <span className="font-mono text-[10.5px] font-bold uppercase tracking-widest text-slate-500">{language}</span>
      </div>
      <div className="relative flex" style={{ minHeight }}>
        <div
          ref={gutterRef}
          aria-hidden
          className="code-area select-none overflow-hidden border-r border-white/[0.06] bg-ink-950 px-3 py-3 text-right text-[12.5px] text-slate-600"
          style={{ width: 52, minHeight }}
        >
          {Array.from({ length: lines }, (_, i) => (
            <div key={i} style={{ height: '1.65em' }}>{i + 1}</div>
          ))}
        </div>
        <textarea
          ref={taRef}
          value={value}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          onChange={(e) => onChange(e.target.value)}
          onScroll={onScroll}
          onKeyDown={onKeyDown}
          className={cn('code-area flex-1 resize-y bg-transparent px-4 py-3 text-[13px] text-slate-100 outline-none')}
          style={{ minHeight, tabSize: 2 }}
        />
      </div>
    </div>
  )
}
