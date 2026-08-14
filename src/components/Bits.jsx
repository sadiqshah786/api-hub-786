import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import { highlight } from '../lib/search'

export function Highlight({ text, query }) {
  if (!query) return text
  return highlight(text, query).map((p, i) =>
    p.hit ? <mark key={i}>{p.text}</mark> : <span key={i}>{p.text}</span>
  )
}

const TONES = {
  green: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 ring-emerald-500/20',
  amber: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 ring-amber-500/20',
  blue:  'bg-sky-500/10 text-sky-700 dark:text-sky-300 ring-sky-500/20',
  slate: 'bg-slate-500/10 text-slate-600 dark:text-slate-300 ring-slate-500/20',
  violet:'bg-violet-500/10 text-violet-700 dark:text-violet-300 ring-violet-500/20',
  // Uses the --tint custom property supplied by the caller.
  tint:  'bg-[color-mix(in_oklab,var(--tint)_12%,transparent)] text-[var(--tint)] ring-[color-mix(in_oklab,var(--tint)_25%,transparent)]',
}

export function Badge({ tone = 'slate', children, className = '', style }) {
  return (
    <span
      style={style}
      className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium leading-5 ring-1 ring-inset whitespace-nowrap ${TONES[tone]} ${className}`}
    >
      {children}
    </span>
  )
}

export function CopyButton({ value, label = 'Copy', className = '', onCopy }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      title="Copy"
      onClick={(e) => {
        e.stopPropagation()
        navigator.clipboard?.writeText(value).then(() => {
          setDone(true)
          onCopy?.()
          setTimeout(() => setDone(false), 1400)
        })
      }}
      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition
        hover:bg-[var(--line)] active:scale-[.97] ${done ? 'text-emerald-500' : 'text-[var(--muted)]'} ${className}`}
    >
      {done ? <Check size={14} strokeWidth={2.2} /> : <Copy size={14} strokeWidth={1.8} />}
      {label && (done ? 'Copied' : label)}
    </button>
  )
}
