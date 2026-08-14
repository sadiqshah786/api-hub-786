import { useEffect, useMemo, useRef, useState } from 'react'
import { Search, CornerDownLeft, ArrowUp, ArrowDown, Hash, Star, LayoutGrid } from 'lucide-react'
import { search as scoreSearch } from '../lib/search'
import { metaFor, AUTH_LABELS } from '../lib/categories'
import { Highlight } from './Bits'

const LIMIT = 7

export function CommandPalette({ open, onClose, index, categories, onSubmitQuery, onPickCategory, onPickApi, onShowSaved }) {
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef(null)
  const listRef = useRef(null)

  useEffect(() => {
    if (open) {
      setQ('')
      setActive(0)
      requestAnimationFrame(() => inputRef.current?.focus())
      document.body.style.overflow = 'hidden'
    }
    return () => { document.body.style.overflow = '' }
  }, [open])

  const rows = useMemo(() => {
    const term = q.trim()
    if (!term) {
      return [
        { kind: 'nav', id: 'nav-all', label: 'Browse all APIs', Icon: LayoutGrid, run: () => onPickCategory(null) },
        { kind: 'nav', id: 'nav-saved', label: 'Saved APIs', Icon: Star, run: () => onShowSaved() },
        ...categories.slice(0, 6).map(([name, count]) => ({
          kind: 'category', id: `c-${name}`, label: name, count, run: () => onPickCategory(name),
        })),
      ]
    }

    const cats = categories
      .filter(([name]) => name.toLowerCase().includes(term.toLowerCase()))
      .slice(0, 3)
      .map(([name, count]) => ({ kind: 'category', id: `c-${name}`, label: name, count, run: () => onPickCategory(name) }))

    const apis = (scoreSearch(index, term) || []).slice(0, LIMIT).map((api) => ({
      kind: 'api', id: `a-${api.id}`, api, run: () => onPickApi(api),
    }))

    return [
      { kind: 'search', id: 'search', label: term, run: () => onSubmitQuery(term) },
      ...cats,
      ...apis,
    ]
  }, [q, index, categories, onPickCategory, onPickApi, onSubmitQuery, onShowSaved])

  useEffect(() => { setActive(0) }, [q])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose() }
      else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => (i + 1) % rows.length) }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => (i - 1 + rows.length) % rows.length) }
      else if (e.key === 'Enter') {
        e.preventDefault()
        rows[active]?.run()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, rows, active, onClose])

  useEffect(() => {
    listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [active])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center px-4 pt-[12vh]">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[3px]" onClick={onClose} />

      <div
        className="scale-in relative w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--panel)]"
        style={{ boxShadow: 'var(--shadow-lg)' }}
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
      >
        <div className="flex items-center gap-3 border-b border-[var(--line)] px-4">
          <Search size={18} strokeWidth={1.9} className="shrink-0 text-[var(--muted)]" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search APIs, categories…"
            className="w-full bg-transparent py-4 text-[15px] text-[var(--text)] outline-none placeholder:text-[var(--muted)]"
          />
          <kbd className="hidden shrink-0 rounded-md border border-[var(--line)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--muted)] sm:block">
            ESC
          </kbd>
        </div>

        <div ref={listRef} className="max-h-[52vh] overflow-y-auto p-2">
          {rows.length === 0 && (
            <p className="px-3 py-8 text-center text-sm text-[var(--muted)]">No matches.</p>
          )}

          {rows.map((row, i) => {
            const on = i === active
            const cls = `flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
              on ? 'bg-[color-mix(in_oklab,var(--accent)_13%,transparent)]' : 'hover:bg-[var(--panel-2)]'
            }`

            if (row.kind === 'search') {
              return (
                <button key={row.id} data-active={on} className={cls}
                  onMouseEnter={() => setActive(i)} onClick={() => { row.run(); onClose() }}>
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[var(--panel-2)] text-[var(--accent)]">
                    <Search size={15} strokeWidth={2} />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm text-[var(--text)]">
                    Search all APIs for <b className="font-semibold">“{row.label}”</b>
                  </span>
                  <CornerDownLeft size={14} className="shrink-0 text-[var(--muted)]" />
                </button>
              )
            }

            if (row.kind === 'nav') {
              const { Icon } = row
              return (
                <button key={row.id} data-active={on} className={cls}
                  onMouseEnter={() => setActive(i)} onClick={() => { row.run(); onClose() }}>
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[var(--panel-2)] text-[var(--muted)]">
                    <Icon size={15} strokeWidth={1.9} />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm text-[var(--text)]">{row.label}</span>
                </button>
              )
            }

            if (row.kind === 'category') {
              const { Icon, hue } = metaFor(row.label)
              return (
                <button key={row.id} data-active={on} className={cls}
                  onMouseEnter={() => setActive(i)} onClick={() => { row.run(); onClose() }}>
                  <span
                    className="grid size-8 shrink-0 place-items-center rounded-lg"
                    style={{ background: `hsl(${hue} 70% 55% / .14)`, color: `hsl(${hue} 70% 55%)` }}
                  >
                    <Icon size={15} strokeWidth={1.9} />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm text-[var(--text)]">
                    <Highlight text={row.label} query={q} />
                  </span>
                  <span className="shrink-0 font-mono text-[11px] text-[var(--muted)]">{row.count}</span>
                  <Hash size={13} className="shrink-0 text-[var(--muted)]" />
                </button>
              )
            }

            const { api } = row
            const { Icon, hue } = metaFor(api.category)
            return (
              <button key={row.id} data-active={on} className={cls}
                onMouseEnter={() => setActive(i)} onClick={() => { row.run(); onClose() }}>
                <span
                  className="grid size-8 shrink-0 place-items-center rounded-lg"
                  style={{ background: `hsl(${hue} 70% 55% / .14)`, color: `hsl(${hue} 70% 55%)` }}
                >
                  <Icon size={15} strokeWidth={1.9} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-[var(--text)]">
                    <Highlight text={api.name} query={q} />
                  </span>
                  <span className="block truncate text-xs text-[var(--muted)]">{api.desc || api.domain}</span>
                </span>
                <span className="hidden shrink-0 rounded-md bg-[var(--panel-2)] px-2 py-0.5 text-[10px] font-medium text-[var(--muted)] sm:block">
                  {AUTH_LABELS[api.auth].short}
                </span>
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-4 border-t border-[var(--line)] bg-[var(--panel-2)] px-4 py-2 text-[11px] text-[var(--muted)]">
          <span className="flex items-center gap-1"><ArrowUp size={11} /><ArrowDown size={11} /> navigate</span>
          <span className="flex items-center gap-1"><CornerDownLeft size={11} /> select</span>
          <span className="ml-auto font-mono">{rows.length} results</span>
        </div>
      </div>
    </div>
  )
}
