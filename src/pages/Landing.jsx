import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Search, PlugZap, Sun, Moon, ArrowRight, Zap, ShieldCheck, Layers, Globe,
  CornerDownLeft, Star, Sparkles, KeyRound, Code2, Plus,
} from 'lucide-react'
import { search as scoreSearch } from '../lib/search'
import { metaFor, AUTH_LABELS } from '../lib/categories'
import { Highlight } from '../components/Bits'
import { Footer } from '../components/Footer'
import { UserMenu } from '../components/UserMenu'

const SUGGESTIONS = ['weather', 'crypto', 'movies', 'translation', 'maps', 'currency', 'football', 'quotes']

const STEPS = [
  { Icon: Search, title: 'Search or browse', body: 'Type what you need, or pick from 31 curated categories in the sidebar.' },
  { Icon: KeyRound, title: 'Check the details', body: 'Auth type, HTTPS and CORS support are labelled on every single card.' },
  { Icon: Code2, title: 'Copy and ship', body: 'Grab a ready-made curl, fetch or axios snippet and paste it into your project.' },
]

export function Landing({ stats, categories, index, dark, onToggleTheme, onSearch, onPickCategory, onPickApi, onBrowse, onShowSaved, onSubmit, onAdmin }) {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const boxRef = useRef(null)
  const inputRef = useRef(null)

  const hits = useMemo(() => {
    const term = q.trim()
    if (term.length < 2) return []
    return (scoreSearch(index, term) || []).slice(0, 6)
  }, [q, index])

  useEffect(() => { setActive(0) }, [q])

  useEffect(() => {
    const onDoc = (e) => { if (!boxRef.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault(); inputRef.current?.focus(); setOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const submit = (term) => {
    const value = (term ?? q).trim()
    if (value) onSearch(value)
    else onBrowse()
  }

  const onInputKey = (e) => {
    if (!open || !hits.length) {
      if (e.key === 'Enter') submit()
      return
    }
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => Math.min(i + 1, hits.length)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)) }
    else if (e.key === 'Enter') {
      e.preventDefault()
      if (active === 0) submit()
      else onPickApi(hits[active - 1])
    } else if (e.key === 'Escape') setOpen(false)
  }

  return (
    <div className="app-bg relative min-h-screen">
      {/* ---------- Nav ---------- */}
      <header className="relative z-20">
        <div className="mx-auto flex h-[68px] max-w-6xl items-center gap-3 px-5">
          <div className="flex items-center gap-2.5">
            <span
              className="grid size-9 place-items-center rounded-xl text-[var(--accent-fg)] shadow-[var(--shadow-sm)]"
              style={{ background: 'linear-gradient(140deg, var(--accent), var(--accent-2))' }}
            >
              <PlugZap size={18} strokeWidth={2.1} />
            </span>
            <span className="text-[16px] font-bold tracking-[-0.02em]">
              API<span className="text-[var(--accent)]">Hub</span>
            </span>
          </div>

          <nav className="ml-8 hidden items-center gap-1 md:flex">
            {categories.slice(0, 4).map(([name]) => (
              <button
                key={name}
                onClick={() => onPickCategory(name)}
                className="rounded-lg px-3 py-1.5 text-[13px] font-medium text-[var(--muted)] transition hover:bg-[var(--panel-2)] hover:text-[var(--text)]"
              >
                {name.split(' &')[0]}
              </button>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={onToggleTheme}
              className="rounded-xl p-2 text-[var(--muted)] transition hover:bg-[var(--panel-2)]"
              title="Toggle theme"
            >
              {dark ? <Sun size={18} strokeWidth={1.9} /> : <Moon size={18} strokeWidth={1.9} />}
            </button>
            <button
              onClick={onSubmit}
              className="hidden items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--panel)] px-3.5 py-2 text-[13px] font-medium text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] sm:inline-flex"
            >
              <Plus size={14} strokeWidth={2.2} /> Submit API
            </button>
            <button
              onClick={onBrowse}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-[13px] font-semibold text-[var(--accent-fg)] transition hover:opacity-90"
            >
              Browse all <ArrowRight size={14} strokeWidth={2.2} />
            </button>
            <UserMenu
              context="landing"
              onSubmit={onSubmit}
              onShowSaved={onShowSaved}
              onAdmin={onAdmin}
            />
          </div>
        </div>
      </header>

      {/* ---------- Hero ---------- */}
      <section className="relative z-30 mx-auto max-w-6xl px-5 pb-8 pt-10 text-center sm:pt-16">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[520px] opacity-70"
          style={{
            backgroundImage:
              'linear-gradient(to right, color-mix(in oklab, var(--line) 65%, transparent) 1px, transparent 1px),' +
              'linear-gradient(to bottom, color-mix(in oklab, var(--line) 65%, transparent) 1px, transparent 1px)',
            backgroundSize: '52px 52px',
            maskImage: 'radial-gradient(58% 62% at 50% 22%, #000, transparent 78%)',
            WebkitMaskImage: 'radial-gradient(58% 62% at 50% 22%, #000, transparent 78%)',
          }}
        />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--panel)] px-3 py-1.5 text-[11px] font-medium text-[var(--muted)] shadow-[var(--shadow-sm)]">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[var(--accent)] opacity-60" />
              <span className="relative inline-flex size-1.5 rounded-full bg-[var(--accent)]" />
            </span>
            <b className="font-mono font-semibold text-[var(--text)]">{stats.total.toLocaleString()}</b>
            free APIs indexed across {stats.categories} categories
          </span>

          <h1 className="mx-auto mt-6 max-w-4xl text-[clamp(2.25rem,6.5vw,4.25rem)] font-bold leading-[1.02] tracking-[-0.035em]">
            <span className="text-gradient">Every free API,</span>
            <br />
            <span className="text-[var(--text)]">one search away.</span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-[15px] leading-7 text-[var(--muted)] sm:text-base">
            A searchable directory of public APIs — weather, crypto, maps, AI, sports and more.
            Auth type, HTTPS and CORS on every card, plus copy-ready code snippets.
          </p>

          {/* ---------- Search ---------- */}
          <div ref={boxRef} className="relative mx-auto mt-9 max-w-xl">
            <div
              className={`flex items-center gap-3 rounded-2xl border bg-[var(--panel)] px-4 py-4 shadow-[var(--shadow-md)] transition
                ${open && hits.length ? 'rounded-b-none border-[var(--accent)]' : 'border-[var(--line)]'}
                focus-within:border-[var(--accent)] focus-within:shadow-[0_0_0_4px_color-mix(in_oklab,var(--accent)_14%,transparent)]`}
            >
              <Search size={19} strokeWidth={1.9} className="shrink-0 text-[var(--muted)]" />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => { setQ(e.target.value); setOpen(true) }}
                onFocus={() => setOpen(true)}
                onKeyDown={onInputKey}
                placeholder="Search 2,700+ APIs — try “weather”…"
                className="min-w-0 flex-1 bg-transparent text-[15px] text-[var(--text)] outline-none placeholder:text-[var(--muted)]"
              />
              <button
                onClick={() => submit()}
                className="hidden shrink-0 items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-[13px] font-semibold text-[var(--accent-fg)] transition hover:opacity-90 sm:flex"
              >
                Search <CornerDownLeft size={13} strokeWidth={2.4} />
              </button>
            </div>

            {open && hits.length > 0 && (
              <div className="absolute inset-x-0 top-full z-30 overflow-hidden rounded-b-2xl border border-t-0 border-[var(--accent)] bg-[var(--panel)] text-left shadow-[var(--shadow-lg)]">
                <button
                  onMouseEnter={() => setActive(0)}
                  onClick={() => submit()}
                  className={`flex w-full items-center gap-3 border-b border-[var(--line-soft)] px-4 py-3 text-left transition ${
                    active === 0 ? 'bg-[color-mix(in_oklab,var(--accent)_11%,transparent)]' : 'hover:bg-[var(--panel-2)]'
                  }`}
                >
                  <Search size={15} strokeWidth={2} className="shrink-0 text-[var(--accent)]" />
                  <span className="min-w-0 flex-1 truncate text-[13px] text-[var(--text)]">
                    See all results for <b className="font-semibold">“{q.trim()}”</b>
                  </span>
                  <CornerDownLeft size={13} className="shrink-0 text-[var(--muted)]" />
                </button>

                {hits.map((api, i) => {
                  const { Icon, hue } = metaFor(api.category)
                  return (
                    <button
                      key={api.id}
                      onMouseEnter={() => setActive(i + 1)}
                      onClick={() => onPickApi(api)}
                      className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition ${
                        active === i + 1 ? 'bg-[color-mix(in_oklab,var(--accent)_11%,transparent)]' : 'hover:bg-[var(--panel-2)]'
                      }`}
                    >
                      <span
                        className="grid size-8 shrink-0 place-items-center rounded-lg"
                        style={{ background: `hsl(${hue} 70% 55% / .13)`, color: `hsl(${hue} 70% 55%)` }}
                      >
                        <Icon size={15} strokeWidth={1.9} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium text-[var(--text)]">
                          <Highlight text={api.name} query={q} />
                        </span>
                        <span className="block truncate text-[11px] text-[var(--muted)]">{api.desc || api.domain}</span>
                      </span>
                      <span className="hidden shrink-0 rounded-md bg-[var(--panel-2)] px-2 py-0.5 text-[10px] font-medium text-[var(--muted)] sm:block">
                        {AUTH_LABELS[api.auth].short}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5">
            <span className="text-xs text-[var(--muted)]">Popular:</span>
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => onSearch(s)}
                className="rounded-full border border-[var(--line)] bg-[var(--panel)] px-3 py-1 text-xs text-[var(--muted)] transition
                  hover:-translate-y-0.5 hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Stats ---------- */}
      <section className="relative z-10 mx-auto max-w-5xl px-5 py-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { Icon: Layers, value: stats.total, label: 'APIs indexed' },
            { Icon: Zap, value: stats.noKey, label: 'Need no API key' },
            { Icon: ShieldCheck, value: stats.https, label: 'HTTPS ready' },
            { Icon: Globe, value: stats.cors, label: 'CORS enabled' },
          ].map(({ Icon, value, label }) => (
            <div key={label} className="flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-4 shadow-[var(--shadow-sm)]">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[color-mix(in_oklab,var(--accent)_12%,transparent)] text-[var(--accent)]">
                <Icon size={18} strokeWidth={1.9} />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-xl font-semibold leading-none tracking-tight text-[var(--text)]">
                  {value.toLocaleString()}
                </p>
                <p className="mt-1.5 truncate text-[12px] text-[var(--muted)]">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Categories ---------- */}
      <section className="relative z-10 mx-auto max-w-6xl px-5 py-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-[22px] font-bold tracking-[-0.02em]">Browse by category</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Pick a category to open the full directory with filters and search.
            </p>
          </div>
          <button
            onClick={onBrowse}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--panel)] px-3.5 py-2 text-[13px] font-medium text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            View all {stats.categories} <ArrowRight size={14} strokeWidth={2.2} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {categories.slice(0, 12).map(([name, count]) => {
            const { Icon, hue } = metaFor(name)
            const tint = `hsl(${hue} 70% 55%)`
            return (
              <button
                key={name}
                onClick={() => onPickCategory(name)}
                style={{ '--tint': tint }}
                className="group edge-glow relative flex flex-col items-start gap-3 rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-4 text-left shadow-[var(--shadow-sm)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-md)]"
              >
                <span
                  className="grid size-11 place-items-center rounded-xl transition-transform duration-300 group-hover:scale-110"
                  style={{ background: `color-mix(in oklab, ${tint} 13%, transparent)`, color: tint }}
                >
                  <Icon size={20} strokeWidth={1.8} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[14px] font-semibold tracking-[-0.01em] text-[var(--text)]">{name}</span>
                  <span className="mt-0.5 flex items-center gap-1 font-mono text-[11px] text-[var(--muted)]">
                    {count} APIs
                    <ArrowRight size={11} strokeWidth={2.4} className="opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="relative z-10 mx-auto max-w-6xl px-5 pb-16">
        <div className="grid gap-3 md:grid-cols-3">
          {STEPS.map(({ Icon, title, body }, i) => (
            <div key={title} className="relative overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5 shadow-[var(--shadow-sm)]">
              <span className="absolute right-4 top-3 font-mono text-4xl font-bold text-[var(--line)]">0{i + 1}</span>
              <span className="grid size-10 place-items-center rounded-xl bg-[color-mix(in_oklab,var(--accent)_12%,transparent)] text-[var(--accent)]">
                <Icon size={18} strokeWidth={1.9} />
              </span>
              <h3 className="mt-3.5 text-[15px] font-semibold tracking-[-0.01em]">{title}</h3>
              <p className="mt-1.5 text-[13px] leading-6 text-[var(--muted)]">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="relative z-10 mx-auto max-w-6xl px-5 pb-16">
        <div
          className="relative overflow-hidden rounded-3xl border border-[var(--line)] px-6 py-12 text-center"
          style={{
            background:
              'radial-gradient(40rem 20rem at 50% 120%, color-mix(in oklab, var(--accent) 24%, transparent), transparent 70%), var(--panel)',
          }}
        >
          <Sparkles size={22} strokeWidth={1.9} className="mx-auto text-[var(--accent)]" />
          <h2 className="mt-3 text-[26px] font-bold tracking-[-0.025em]">Ready to build something?</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--muted)]">
            Open the full directory — or add an API that is missing. Every submission is reviewed by an admin before it goes live.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <button
              onClick={onBrowse}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-fg)] transition hover:opacity-90"
            >
              Explore the directory <ArrowRight size={15} strokeWidth={2.2} />
            </button>
            <button
              onClick={onSubmit}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--panel)] px-5 py-2.5 text-sm font-medium text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <Plus size={15} strokeWidth={2.2} /> Submit your API
            </button>
            <button
              onClick={onShowSaved}
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-[var(--muted)] transition hover:text-[var(--accent)]"
            >
              <Star size={15} strokeWidth={1.9} /> Saved APIs
            </button>
          </div>
        </div>
      </section>

      <Footer stats={stats} />
    </div>
  )
}
