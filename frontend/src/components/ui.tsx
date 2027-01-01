import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { X, Search, Inbox, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { COLORS } from '@/lib/colors'
import type { ColorKey } from '@/types'
import { Icon } from '@/components/Icon'
import { Tilt } from '@/components/Tilt'

// ---------------- Card ----------------

export function Card({ className, children, hover = false, ...rest }: React.HTMLAttributes<HTMLDivElement> & { hover?: boolean }) {
  return (
    <div className={cn('card', hover && 'card-hover cursor-default', className)} {...rest}>
      {children}
    </div>
  )
}

export function CardHeader({
  icon, title, subtitle, action, color = 'indigo', className,
}: {
  icon?: string | LucideIcon
  title: React.ReactNode
  subtitle?: React.ReactNode
  action?: React.ReactNode
  color?: ColorKey
  className?: string
}) {
  const c = COLORS[color]
  return (
    <div className={cn('mb-4 flex items-start justify-between gap-3', className)}>
      <div className="flex min-w-0 items-center gap-3">
        {icon && (
          <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-md', c.gradient)}>
            {typeof icon === 'string' ? <Icon name={icon} className="h-5 w-5" /> : (() => { const I = icon; return <I className="h-5 w-5" /> })()}
          </div>
        )}
        <div className="min-w-0">
          <h3 className="truncate font-display text-[15.5px] font-bold text-slate-900 dark:text-white">{title}</h3>
          {subtitle && <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

// ---------------- Button ----------------

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success'
  size?: 'sm' | 'md' | 'lg'
  icon?: string | LucideIcon
  iconRight?: string | LucideIcon
}

export function Button({ variant = 'primary', size = 'md', icon, iconRight, className, children, ...rest }: ButtonProps) {
  const variants: Record<string, string> = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    ghost: 'btn-ghost',
    danger: 'btn-danger',
    success: 'btn bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-600/20 hover:brightness-110',
  }
  const sizes: Record<string, string> = {
    sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
    md: '',
    lg: 'px-6 py-3 text-base',
  }
  const renderIcon = (ic: string | LucideIcon, cls: string) => {
    if (typeof ic === 'string') return <Icon name={ic} className={cls} />
    const I = ic
    return <I className={cls} />
  }
  return (
    <button className={cn(variants[variant], sizes[size], className)} {...rest}>
      {icon && renderIcon(icon, size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4')}
      {children}
      {iconRight && renderIcon(iconRight, size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4')}
    </button>
  )
}

// ---------------- Badge ----------------

export function Badge({ color = 'slate', children, className, dot = false }: { color?: ColorKey; children: React.ReactNode; className?: string; dot?: boolean }) {
  const c = COLORS[color]
  return (
    <span className={cn('chip', c.bgSoft, className)}>
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', c.dot)} />}
      {children}
    </span>
  )
}

// ---------------- Progress ----------------

export function Progress({ value, color = 'indigo', className, height = 8, animated = true }: { value: number; color?: ColorKey; className?: string; height?: number; animated?: boolean }) {
  const c = COLORS[color]
  const v = Math.max(0, Math.min(100, value))
  return (
    <div className={cn('w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/[0.08]', className)} style={{ height }}>
      <div
        className={cn('h-full rounded-full bg-gradient-to-r transition-[width] duration-700 ease-out', c.gradient, animated && 'relative overflow-hidden')}
        style={{ width: `${v}%` }}
      >
        {animated && v > 8 && (
          <span className="absolute inset-0 -translate-x-full animate-[shimmer_2.2s_infinite] bg-gradient-to-r from-transparent via-white/30 to-transparent" />
        )}
      </div>
    </div>
  )
}

// ---------------- Ring ----------------

export function Ring({ value, size = 120, stroke = 10, color = '#6366f1', track = 'rgba(148,163,184,0.2)', children }: {
  value: number; size?: number; stroke?: number; color?: string; track?: string; children?: React.ReactNode
}) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const v = Math.max(0, Math.min(100, value))
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none"
          strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (c * v) / 100}
          style={{ transition: 'stroke-dashoffset 0.9s cubic-bezier(.22,1,.36,1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  )
}

// ---------------- Animated number ----------------

export function AnimatedNumber({ value, duration = 900, format }: { value: number; duration?: number; format?: (n: number) => string }) {
  const [display, setDisplay] = useState(0)
  const raf = useRef<number>(0)
  useEffect(() => {
    const start = performance.now()
    const from = 0
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      setDisplay(from + (value - from) * eased)
      if (p < 1) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [value, duration])
  return <>{format ? format(display) : Math.round(display).toLocaleString()}</>
}

// ---------------- Stat card ----------------

export function StatCard({ icon, label, value, sub, color = 'indigo', delay = 0, tilt = false }: {
  icon: string
  label: string
  value: React.ReactNode
  sub?: React.ReactNode
  color?: ColorKey
  delay?: number
  tilt?: boolean
}) {
  const c = COLORS[color]
  const inner = (
    <Card hover className="h-full p-5" >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</p>
          <div className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-[28px]">{value}</div>
          {sub && <div className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">{sub}</div>}
        </div>
        <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg', c.gradient)}>
          <Icon name={icon} className="h-5 w-5" />
        </div>
      </div>
    </Card>
  )
  return (
    <div className="animate-fade-up" style={{ animationDelay: `${delay}ms` }}>
      {tilt ? <Tilt className="h-full">{inner}</Tilt> : inner}
    </div>
  )
}

// ---------------- Modal ----------------

export function Modal({ open, onClose, title, subtitle, children, size = 'md', footer }: {
  open: boolean
  onClose: () => void
  title: React.ReactNode
  subtitle?: React.ReactNode
  children: React.ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
  footer?: React.ReactNode
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null
  const widths = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl', xl: 'max-w-5xl' }
  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-end justify-center p-0 sm:items-center sm:p-6" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-ink-950/60 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div className={cn('relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-white shadow-2xl animate-scale-in dark:bg-ink-850 sm:rounded-3xl', widths[size])}>
        <div className="flex items-start justify-between gap-4 border-b border-slate-200/70 px-5 py-4 dark:border-white/[0.07] sm:px-6">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>}
          </div>
          <button className="icon-btn -mr-1.5 -mt-1" onClick={onClose} aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {footer && <div className="border-t border-slate-200/70 px-5 py-4 dark:border-white/[0.07] sm:px-6">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

export function ConfirmModal({ open, onClose, onConfirm, title, body, confirmText = 'Confirm', danger = true }: {
  open: boolean; onClose: () => void; onConfirm: () => void; title: string; body: string; confirmText?: string; danger?: boolean
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={() => { onConfirm(); onClose() }}>{confirmText}</Button>
        </div>
      }
    >
      <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{body}</p>
    </Modal>
  )
}

// ---------------- Tabs ----------------

export interface TabItem {
  id: string
  label: string
  icon?: string
  count?: number
}

export function Tabs({ tabs, active, onChange, className, variant = 'pill' }: {
  tabs: TabItem[]
  active: string
  onChange: (id: string) => void
  className?: string
  variant?: 'pill' | 'underline'
}) {
  if (variant === 'underline') {
    return (
      <div className={cn('flex gap-1 overflow-x-auto border-b border-slate-200 dark:border-white/10 no-scrollbar', className)}>
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            className={cn(
              'relative flex shrink-0 items-center gap-2 px-4 py-2.5 text-sm font-semibold transition-colors',
              active === t.id ? 'text-brand-600 dark:text-brand-300' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200',
            )}
          >
            {t.icon && <Icon name={t.icon} className="h-4 w-4" />}
            {t.label}
            {typeof t.count === 'number' && <span className="rounded-full bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold dark:bg-white/10">{t.count}</span>}
            {active === t.id && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-gradient-to-r from-brand-500 to-fuchsia-500" />}
          </button>
        ))}
      </div>
    )
  }
  return (
    <div className={cn('flex flex-wrap gap-1.5 rounded-2xl bg-slate-200/60 p-1.5 dark:bg-white/[0.05]', className)}>
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={cn(
            'flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[13px] font-semibold transition-all duration-200',
            active === t.id
              ? 'bg-white text-brand-700 shadow-sm dark:bg-gradient-to-r dark:from-brand-600 dark:to-violet-600 dark:text-white dark:shadow-glow'
              : 'text-slate-600 hover:bg-white/70 dark:text-slate-300 dark:hover:bg-white/[0.07]',
          )}
        >
          {t.icon && <Icon name={t.icon} className="h-4 w-4" />}
          {t.label}
          {typeof t.count === 'number' && (
            <span className={cn('rounded-full px-1.5 py-0.5 text-[10px] font-bold', active === t.id ? 'bg-brand-100 text-brand-700 dark:bg-white/20 dark:text-white' : 'bg-slate-300/70 text-slate-600 dark:bg-white/10 dark:text-slate-300')}>{t.count}</span>
          )}
        </button>
      ))}
    </div>
  )
}

// ---------------- Forms ----------------

export function Field({ label, hint, children, className }: { label?: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn('block', className)}>
      {label && <span className="label">{label}</span>}
      {children}
      {hint && <span className="mt-1 block text-[11px] text-slate-400">{hint}</span>}
    </label>
  )
}

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...rest }, ref) => <input ref={ref} className={cn('input', className)} {...rest} />,
)
Input.displayName = 'Input'

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...rest }, ref) => <textarea ref={ref} className={cn('input min-h-[90px] resize-y', className)} {...rest} />,
)
Textarea.displayName = 'Textarea'

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...rest }, ref) => (
    <select ref={ref} className={cn('input appearance-none bg-[length:16px] bg-[right_0.75rem_center] bg-no-repeat pr-9', className)}
      style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }}
      {...rest}>
      {children}
    </select>
  ),
)
Select.displayName = 'Select'

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn('relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200', checked ? 'bg-gradient-to-r from-brand-600 to-violet-600' : 'bg-slate-300 dark:bg-white/15')}>
      <span className={cn('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200', checked ? 'translate-x-[22px]' : 'translate-x-0.5')} />
    </button>
  )
}

export function SearchInput({ value, onChange, placeholder = 'Search…', className }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string }) {
  return (
    <div className={cn('relative', className)}>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="input pl-10"
      />
    </div>
  )
}

// ---------------- Avatar ----------------

export function Avatar({ name, color = '#6366f1', size = 40, className }: { name: string; color?: string; size?: number; className?: string }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || 'S'
  return (
    <div
      className={cn('flex shrink-0 items-center justify-center rounded-2xl font-display font-bold text-white shadow-md', className)}
      style={{ width: size, height: size, fontSize: size * 0.38, background: `linear-gradient(135deg, ${color}, #d946ef)` }}
    >
      {initials}
    </div>
  )
}

// ---------------- Empty state ----------------

export function EmptyState({ icon = 'inbox', title, body, action }: { icon?: string; title: string; body?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 px-6 py-14 text-center dark:border-white/10">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-brand-500/15 to-fuchsia-500/15 text-brand-500 dark:text-brand-300">
        {icon === 'inbox' ? <Inbox className="h-8 w-8" /> : <Icon name={icon} className="h-8 w-8" />}
      </div>
      <h3 className="font-display text-base font-bold text-slate-800 dark:text-white">{title}</h3>
      {body && <p className="mt-1.5 max-w-sm text-sm text-slate-500 dark:text-slate-400">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

// ---------------- Page header ----------------

export function PageHeader({ title, subtitle, icon, actions, badge }: {
  title: string
  subtitle?: string
  icon?: string
  actions?: React.ReactNode
  badge?: React.ReactNode
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        {icon && (
          <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 via-violet-600 to-fuchsia-600 text-white shadow-glow sm:flex">
            <Icon name={icon} className="h-7 w-7" />
          </div>
        )}
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-[30px]">{title}</h1>
            {badge}
          </div>
          {subtitle && <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

// ---------------- Segmented control ----------------

export function Segmented<T extends string>({ options, value, onChange, size = 'md' }: {
  options: Array<{ value: T; label: React.ReactNode }>
  value: T
  onChange: (v: T) => void
  size?: 'sm' | 'md'
}) {
  return (
    <div className={cn('inline-flex rounded-xl bg-slate-200/70 p-1 dark:bg-white/[0.06]', size === 'sm' && 'rounded-lg')}>
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'rounded-lg font-semibold transition-all',
            size === 'sm' ? 'px-2.5 py-1 text-[11px]' : 'px-3.5 py-1.5 text-xs',
            value === o.value
              ? 'bg-white text-brand-700 shadow-sm dark:bg-brand-600 dark:text-white'
              : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

// ---------------- Spinner ----------------

export function Spinner({ className }: { className?: string }) {
  return <div className={cn('h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent', className)} />
}
