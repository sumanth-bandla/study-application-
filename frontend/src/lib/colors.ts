import type { ColorKey } from '@/types'

// Static class maps — Tailwind scans source files and keeps these literal classes.
export interface ColorSet {
  hex: string
  hex2: string
  text: string
  bg: string
  bgSoft: string
  border: string
  gradient: string
  ring: string
  dot: string
}

export const COLORS: Record<ColorKey, ColorSet> = {
  indigo: {
    hex: '#6366f1', hex2: '#818cf8', text: 'text-indigo-600 dark:text-indigo-300',
    bg: 'bg-indigo-500', bgSoft: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300',
    border: 'border-indigo-500/30', gradient: 'from-indigo-500 to-violet-500',
    ring: 'ring-indigo-500/30', dot: 'bg-indigo-500',
  },
  violet: {
    hex: '#8b5cf6', hex2: '#a78bfa', text: 'text-violet-600 dark:text-violet-300',
    bg: 'bg-violet-500', bgSoft: 'bg-violet-500/10 text-violet-700 dark:text-violet-300',
    border: 'border-violet-500/30', gradient: 'from-violet-500 to-purple-500',
    ring: 'ring-violet-500/30', dot: 'bg-violet-500',
  },
  fuchsia: {
    hex: '#d946ef', hex2: '#e879f9', text: 'text-fuchsia-600 dark:text-fuchsia-300',
    bg: 'bg-fuchsia-500', bgSoft: 'bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-300',
    border: 'border-fuchsia-500/30', gradient: 'from-fuchsia-500 to-pink-500',
    ring: 'ring-fuchsia-500/30', dot: 'bg-fuchsia-500',
  },
  cyan: {
    hex: '#06b6d4', hex2: '#22d3ee', text: 'text-cyan-600 dark:text-cyan-300',
    bg: 'bg-cyan-500', bgSoft: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300',
    border: 'border-cyan-500/30', gradient: 'from-cyan-500 to-sky-500',
    ring: 'ring-cyan-500/30', dot: 'bg-cyan-500',
  },
  blue: {
    hex: '#3b82f6', hex2: '#60a5fa', text: 'text-blue-600 dark:text-blue-300',
    bg: 'bg-blue-500', bgSoft: 'bg-blue-500/10 text-blue-700 dark:text-blue-300',
    border: 'border-blue-500/30', gradient: 'from-blue-500 to-indigo-500',
    ring: 'ring-blue-500/30', dot: 'bg-blue-500',
  },
  sky: {
    hex: '#0ea5e9', hex2: '#38bdf8', text: 'text-sky-600 dark:text-sky-300',
    bg: 'bg-sky-500', bgSoft: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
    border: 'border-sky-500/30', gradient: 'from-sky-500 to-cyan-500',
    ring: 'ring-sky-500/30', dot: 'bg-sky-500',
  },
  emerald: {
    hex: '#10b981', hex2: '#34d399', text: 'text-emerald-600 dark:text-emerald-300',
    bg: 'bg-emerald-500', bgSoft: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    border: 'border-emerald-500/30', gradient: 'from-emerald-500 to-teal-500',
    ring: 'ring-emerald-500/30', dot: 'bg-emerald-500',
  },
  teal: {
    hex: '#14b8a6', hex2: '#2dd4bf', text: 'text-teal-600 dark:text-teal-300',
    bg: 'bg-teal-500', bgSoft: 'bg-teal-500/10 text-teal-700 dark:text-teal-300',
    border: 'border-teal-500/30', gradient: 'from-teal-500 to-emerald-500',
    ring: 'ring-teal-500/30', dot: 'bg-teal-500',
  },
  lime: {
    hex: '#84cc16', hex2: '#a3e635', text: 'text-lime-600 dark:text-lime-300',
    bg: 'bg-lime-500', bgSoft: 'bg-lime-500/10 text-lime-700 dark:text-lime-300',
    border: 'border-lime-500/30', gradient: 'from-lime-500 to-emerald-500',
    ring: 'ring-lime-500/30', dot: 'bg-lime-500',
  },
  amber: {
    hex: '#f59e0b', hex2: '#fbbf24', text: 'text-amber-600 dark:text-amber-300',
    bg: 'bg-amber-500', bgSoft: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
    border: 'border-amber-500/30', gradient: 'from-amber-500 to-orange-500',
    ring: 'ring-amber-500/30', dot: 'bg-amber-500',
  },
  orange: {
    hex: '#f97316', hex2: '#fb923c', text: 'text-orange-600 dark:text-orange-300',
    bg: 'bg-orange-500', bgSoft: 'bg-orange-500/10 text-orange-700 dark:text-orange-300',
    border: 'border-orange-500/30', gradient: 'from-orange-500 to-amber-500',
    ring: 'ring-orange-500/30', dot: 'bg-orange-500',
  },
  rose: {
    hex: '#f43f5e', hex2: '#fb7185', text: 'text-rose-600 dark:text-rose-300',
    bg: 'bg-rose-500', bgSoft: 'bg-rose-500/10 text-rose-700 dark:text-rose-300',
    border: 'border-rose-500/30', gradient: 'from-rose-500 to-pink-500',
    ring: 'ring-rose-500/30', dot: 'bg-rose-500',
  },
  pink: {
    hex: '#ec4899', hex2: '#f472b6', text: 'text-pink-600 dark:text-pink-300',
    bg: 'bg-pink-500', bgSoft: 'bg-pink-500/10 text-pink-700 dark:text-pink-300',
    border: 'border-pink-500/30', gradient: 'from-pink-500 to-fuchsia-500',
    ring: 'ring-pink-500/30', dot: 'bg-pink-500',
  },
  red: {
    hex: '#ef4444', hex2: '#f87171', text: 'text-red-600 dark:text-red-300',
    bg: 'bg-red-500', bgSoft: 'bg-red-500/10 text-red-700 dark:text-red-300',
    border: 'border-red-500/30', gradient: 'from-red-500 to-rose-500',
    ring: 'ring-red-500/30', dot: 'bg-red-500',
  },
  slate: {
    hex: '#64748b', hex2: '#94a3b8', text: 'text-slate-600 dark:text-slate-300',
    bg: 'bg-slate-500', bgSoft: 'bg-slate-500/10 text-slate-700 dark:text-slate-300',
    border: 'border-slate-500/30', gradient: 'from-slate-500 to-slate-600',
    ring: 'ring-slate-500/30', dot: 'bg-slate-500',
  },
}

export const CHART_PALETTE = [
  '#6366f1', '#06b6d4', '#d946ef', '#10b981', '#f59e0b',
  '#f43f5e', '#8b5cf6', '#0ea5e9', '#84cc16', '#f97316',
]
