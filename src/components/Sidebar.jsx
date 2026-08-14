import { LayoutGrid, Star, X } from 'lucide-react'
import { metaFor } from '../lib/categories'

function Row({ active, children, label, count, onClick, hue }) {
  const tint = hue != null ? `hsl(${hue} 70% 55%)` : 'var(--accent)'
  return (
    <button
      onClick={onClick}
      className={`group relative flex w-full items-center gap-2.5 rounded-xl py-2 pl-3 pr-2.5 text-left text-[13px] transition
        ${active
          ? 'bg-[color-mix(in_oklab,var(--accent)_11%,transparent)] font-semibold text-[var(--text)]'
          : 'text-[var(--muted)] hover:bg-[var(--panel-2)] hover:text-[var(--text)]'}`}
    >
      <span
        className={`absolute left-0 top-1/2 w-[3px] -translate-y-1/2 rounded-r-full bg-[var(--accent)] transition-all duration-300
          ${active ? 'h-5 opacity-100' : 'h-0 opacity-0'}`}
      />
      <span
        className="grid size-7 shrink-0 place-items-center rounded-lg transition-transform duration-200 group-hover:scale-105"
        style={{ background: `color-mix(in oklab, ${tint} 12%, transparent)`, color: tint }}
      >
        {children}
      </span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <span className={`shrink-0 font-mono text-[11px] tabular-nums ${active ? 'text-[var(--accent)]' : 'opacity-55'}`}>
        {count}
      </span>
    </button>
  )
}

export function Sidebar({ categories, active, onPick, total, favCount, showFavs, onToggleFavs, open, onClose }) {
  const body = (
    <nav className="flex h-full flex-col gap-0.5 overflow-y-auto px-2.5 py-3">
      <p className="px-3 pb-1.5 pt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
        Browse
      </p>

      <Row
        active={!active && !showFavs}
        label="All APIs"
        count={total.toLocaleString()}
        onClick={() => { onPick(null); onToggleFavs(false); onClose?.() }}
      >
        <LayoutGrid size={15} strokeWidth={1.85} />
      </Row>
      <Row
        active={showFavs}
        label="Saved"
        count={favCount}
        onClick={() => { onToggleFavs(!showFavs); onClose?.() }}
      >
        <Star size={15} strokeWidth={1.85} fill={showFavs ? 'currentColor' : 'none'} />
      </Row>

      <p className="px-3 pb-1.5 pt-5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
        Categories
      </p>
      {categories.map(([name, count]) => {
        const { Icon, hue } = metaFor(name)
        return (
          <Row
            key={name}
            active={active === name && !showFavs}
            hue={hue}
            label={name}
            count={count}
            onClick={() => { onPick(active === name ? null : name); onToggleFavs(false); onClose?.() }}
          >
            <Icon size={15} strokeWidth={1.85} />
          </Row>
        )
      })}

      <div className="mt-4 rounded-xl border border-[var(--line)] bg-[var(--panel-2)] p-3 text-[11px] leading-5 text-[var(--muted)]">
        Press{' '}
        <kbd className="rounded border border-[var(--line)] bg-[var(--panel)] px-1 py-0.5 font-mono text-[10px]">Ctrl K</kbd>{' '}
        anywhere to jump to an API.
      </div>
    </nav>
  )

  return (
    <>
      {/* Desktop rail */}
      <aside className="sticky top-[61px] hidden h-[calc(100vh-61px)] w-[264px] shrink-0 border-r border-[var(--line)] lg:block">
        {body}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/45 backdrop-blur-sm" onClick={onClose} />
          <div className="slide-in relative h-full w-72 border-r border-[var(--line)] bg-[var(--panel)]" style={{ animationName: 'fadeUp' }}>
            <button
              onClick={onClose}
              className="absolute right-3 top-3 z-10 rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--panel-2)]"
              aria-label="Close menu"
            >
              <X size={18} strokeWidth={1.9} />
            </button>
            {body}
          </div>
        </div>
      )}
    </>
  )
}
