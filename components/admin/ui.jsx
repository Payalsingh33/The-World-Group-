'use client'

import { cn } from '@/lib/utils'
import { Loader2 } from 'lucide-react'

export const card =
  'rounded-[22px] border border-navy/10 bg-white dark:border-white/10 dark:bg-white/[0.04]'

export const field =
  'w-full rounded-xl border border-navy/12 bg-white px-4 py-2.5 text-[13.5px] text-navy outline-none transition-all placeholder:text-navy/35 focus:border-gold focus:ring-4 focus:ring-gold/15 dark:border-white/12 dark:bg-white/[0.06] dark:text-white dark:placeholder:text-white/30'

export function Label({ children, className }) {
  return (
    <label
      className={cn(
        'mb-1.5 block text-[10.5px] font-semibold uppercase tracking-[0.18em] text-navy/50 dark:text-white/50',
        className
      )}
    >
      {children}
    </label>
  )
}

export function Btn({ children, variant = 'gold', size = 'md', className, loading, ...rest }) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-full font-semibold uppercase tracking-[0.14em] transition-all duration-300 disabled:opacity-60'
  const sizes = { sm: 'px-4 py-2 text-[10.5px]', md: 'px-6 py-3 text-[11.5px]' }
  const variants = {
    gold: 'bg-gold text-navy hover:shadow-[0_14px_34px_-14px_rgba(212,175,55,0.9)]',
    navy: 'bg-navy text-white hover:bg-royal dark:bg-white/10 dark:hover:bg-white/20',
    ghost:
      'border border-navy/15 text-navy/70 hover:border-gold hover:text-navy dark:border-white/15 dark:text-white/70 dark:hover:text-white',
    danger: 'border border-red-300 text-red-500 hover:bg-red-50 dark:border-red-500/40 dark:hover:bg-red-500/10',
  }
  return (
    <button className={cn(base, sizes[size], variants[variant], className)} {...rest}>
      {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
      {children}
    </button>
  )
}

export function Toggle({ on, onClick, labels = ['Published', 'Draft'] }) {
  return (
    <button
      onClick={onClick}
      className="group inline-flex items-center gap-2.5"
      title="Toggle publish state"
    >
      <span
        className={cn(
          'relative h-5 w-9 rounded-full transition-colors duration-300',
          on ? 'bg-emerald-500' : 'bg-navy/20 dark:bg-white/20'
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all duration-300',
            on ? 'left-[18px]' : 'left-0.5'
          )}
        />
      </span>
      <span
        className={cn(
          'text-[10.5px] font-semibold uppercase tracking-[0.16em]',
          on ? 'text-emerald-600 dark:text-emerald-400' : 'text-navy/40 dark:text-white/40'
        )}
      >
        {on ? labels[0] : labels[1]}
      </span>
    </button>
  )
}

export function PageHead({ title, subtitle, children }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-[clamp(1.6rem,3vw,2.2rem)] leading-tight text-navy dark:text-white">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-2 text-[13.5px] text-navy/55 dark:text-white/55">{subtitle}</p>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  )
}

export function Empty({ children }) {
  return (
    <div className={cn(card, 'p-14 text-center text-[14px] text-navy/45 dark:text-white/45')}>{children}</div>
  )
}

export const bytes = (n) =>
  !n ? '0 KB' : n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`

export const when = (d) => {
  if (!d) return ''
  const diff = (Date.now() - new Date(d).getTime()) / 1000
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}
