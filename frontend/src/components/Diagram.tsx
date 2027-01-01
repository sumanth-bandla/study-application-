import { ChevronDown, RefreshCw, Network, Layers } from 'lucide-react'
import type { TopicDiagram } from '@/types'

/** Lightweight, dependency-free diagrams rendered from a small DSL. */
export function Diagram({ diagram }: { diagram: TopicDiagram }) {
  const { kind, nodes, caption } = diagram
  return (
    <figure className="my-4 rounded-2xl border border-brand-500/20 bg-gradient-to-br from-brand-500/[0.07] to-fuchsia-500/[0.05] p-4 sm:p-5">
      {kind === 'flow' && (
        <div className="flex flex-col items-stretch gap-1.5">
          {nodes.map((n, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5">
              <div className="w-full max-w-md rounded-xl border border-brand-400/30 bg-white/85 px-4 py-2.5 text-center text-[13px] font-semibold text-slate-800 shadow-sm dark:bg-ink-800/90 dark:text-slate-100">
                <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-brand-gradient text-[10px] font-bold text-white">{i + 1}</span>
                {n}
              </div>
              {i < nodes.length - 1 && <ChevronDown className="h-4 w-4 text-brand-500" />}
            </div>
          ))}
        </div>
      )}

      {kind === 'cycle' && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {nodes.map((n, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="rounded-xl border border-violet-400/30 bg-white/85 px-3.5 py-2.5 text-center text-[12.5px] font-semibold text-slate-800 shadow-sm dark:bg-ink-800/90 dark:text-slate-100">
                {n}
              </div>
              {i < nodes.length - 1
                ? <ChevronDown className="h-4 w-4 -rotate-90 text-violet-500" />
                : <RefreshCw className="h-4 w-4 text-fuchsia-500" />}
            </div>
          ))}
        </div>
      )}

      {kind === 'layers' && (
        <div className="mx-auto flex max-w-md flex-col-reverse gap-2">
          {nodes.map((n, i) => (
            <div
              key={i}
              className="rounded-xl border border-cyan-400/30 px-4 py-3 text-center text-[13px] font-semibold text-white shadow-sm"
              style={{ background: `linear-gradient(135deg, rgba(6,182,212,${0.55 + i * 0.08}), rgba(99,102,241,${0.55 + i * 0.08}))` }}
            >
              {n}
            </div>
          ))}
        </div>
      )}

      {kind === 'tree' && (
        <div className="flex flex-col items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-xl bg-brand-gradient px-4 py-2 text-sm font-bold text-white shadow-glow">
            <Network className="h-4 w-4" /> Concept map
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {nodes.map((n, i) => (
              <div key={i} className="rounded-xl border border-brand-400/30 bg-white/85 px-3 py-2 text-[12.5px] font-medium text-slate-700 shadow-sm dark:bg-ink-800/90 dark:text-slate-200">
                {n}
              </div>
            ))}
          </div>
        </div>
      )}

      {caption && (
        <figcaption className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
          <Layers className="h-3.5 w-3.5" /> {caption}
        </figcaption>
      )}
    </figure>
  )
}
