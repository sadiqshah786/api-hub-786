import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Search, X, Sun, Moon, SlidersHorizontal, Menu, LayoutGrid, List,
  PlugZap, Shuffle, ChevronRight, Star, SearchX, ArrowUp, Check, Home, Plus,
} from 'lucide-react'
import { search } from '../lib/search'
import { AUTH_LABELS, metaFor } from '../lib/categories'
import { ApiCard } from '../components/ApiCard'
import { Sidebar } from '../components/Sidebar'
import { Footer } from '../components/Footer'
import { UserMenu } from '../components/UserMenu'

const PAGE = 42

const SORTS = [
  { key: 'relevance', label: 'Best match' },
  { key: 'name', label: 'A → Z' },
  { key: 'category', label: 'Category' },
  { key: 'open', label: 'No-key first' },
]

export function Browse({
  apis, query, onQueryChange, category, onCategoryChange, showFavs, onShowFavsChange,
  categories, stats, index, favs, onToggleFav, onOpenApi, onOpenPalette,
  dark, onToggleTheme, onHome, onSubmit, onAdmin,
}) {
  const [sub, setSub] = useState(null)
  const [authFilter, setAuthFilter] = useState([])
  const [httpsOnly, setHttpsOnly] = useState(false)
  const [corsOnly, setCorsOnly] = useState(false)
  const [sort, setSort] = useState('relevance')
  const [view, setView] = useState('grid')
  const [showFilters, setShowFilters] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [limit, setLimit] = useState(PAGE)
  const [atTop, setAtTop] = useState(true)

  const subcategories = useMemo(() => {
    if (!category) return []
    const counts = new Map()
    for (const a of apis) if (a.category === category && a.sub) counts.set(a.sub, (counts.get(a.sub) || 0) + 1)
    return [...counts.entries()].sort((a, b) => b[1] - a[1])
  }, [category, apis])

  const results = useMemo(() => {
    const term = query.trim()
    let list = term ? search(index, term) : apis

    if (showFavs) list = list.filter((a) => favs.has(a.id))
    if (category) list = list.filter((a) => a.category === category)
    if (sub) list = list.filter((a) => a.sub === sub)
    if (authFilter.length) list = list.filter((a) => authFilter.includes(a.auth))
    if (httpsOnly) list = list.filter((a) => a.https)
    if (corsOnly) list = list.filter((a) => a.cors === 'yes')

    if (sort === 'name' || (sort === 'relevance' && !term)) {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name))
    } else if (sort === 'category') {
      list = [...list].sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name))
    } else if (sort === 'open') {
      const rank = { none: 0, apiKey: 1, oauth: 2, unknown: 3 }
      list = [...list].sort((a, b) => rank[a.auth] - rank[b.auth] || a.name.localeCompare(b.name))
    }
    return list
  }, [apis, query, index, category, sub, authFilter, httpsOnly, corsOnly, sort, showFavs, favs])

  useEffect(() => { setLimit(PAGE) }, [query, category, sub, authFilter, httpsOnly, corsOnly, sort, showFavs])
  useEffect(() => { setSub(null) }, [category])

  const sentinel = useRef(null)
  useEffect(() => {
    const el = sentinel.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => e.isIntersecting && setLimit((l) => (l < results.length ? l + PAGE : l)),
      { rootMargin: '700px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [results.length])

  useEffect(() => {
    const onScroll = () => setAtTop(window.scrollY < 400)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const activeFilterCount = authFilter.length + (httpsOnly ? 1 : 0) + (corsOnly ? 1 : 0) + (sub ? 1 : 0)

  const clearAll = () => {
    onQueryChange(''); onCategoryChange(null); onShowFavsChange(false)
    setSub(null); setAuthFilter([]); setHttpsOnly(false); setCorsOnly(false); setSort('relevance')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const surprise = () => {
    const pool = results.length ? results : apis
    onOpenApi(pool[Math.floor(Math.random() * pool.length)])
  }

  const visible = results.slice(0, limit)
  const term = query.trim()
  const heading = showFavs ? 'Saved APIs' : category || (term ? `Results for “${term}”` : 'All APIs')
  const meta = category ? metaFor(category) : null
  const isFiltered = Boolean(term || category || showFavs || activeFilterCount)

  return (
    <div className="app-bg min-h-screen">
      {/* ---------- Header ---------- */}
      <header className="glass sticky top-0 z-30 border-b border-[var(--line)]">
        <div className="flex h-[60px] items-center gap-2 px-3 sm:gap-3 sm:px-5">
          <button
            onClick={() => setMenuOpen(true)}
            className="rounded-xl p-2 text-[var(--muted)] transition hover:bg-[var(--panel-2)] lg:hidden"
            aria-label="Open categories"
          >
            <Menu size={19} strokeWidth={1.9} />
          </button>

          <button onClick={onHome} className="group flex shrink-0 items-center gap-2.5" title="Back to home">
            <span
              className="grid size-9 place-items-center rounded-xl text-[var(--accent-fg)] shadow-[var(--shadow-sm)] transition group-hover:scale-105"
              style={{ background: 'linear-gradient(140deg, var(--accent), var(--accent-2))' }}
            >
              <PlugZap size={18} strokeWidth={2.1} />
            </span>
            <span className="hidden text-[15px] font-bold tracking-[-0.02em] sm:block">
              API<span className="text-[var(--accent)]">Hub</span>
            </span>
          </button>

          <button
            onClick={onOpenPalette}
            className="group ml-1 flex min-w-0 flex-1 max-w-md items-center gap-2.5 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-left transition
              hover:border-[var(--accent)] hover:shadow-[0_0_0_3px_color-mix(in_oklab,var(--accent)_12%,transparent)]"
          >
            <Search size={16} strokeWidth={1.9} className="shrink-0 text-[var(--muted)] transition group-hover:text-[var(--accent)]" />
            <span className={`min-w-0 flex-1 truncate text-[13px] ${term ? 'text-[var(--text)]' : 'text-[var(--muted)]'}`}>
              {term || 'Search APIs…'}
            </span>
            {term ? (
              <span
                role="button"
                tabIndex={0}
                onClick={(e) => { e.stopPropagation(); onQueryChange('') }}
                className="shrink-0 rounded-md p-0.5 text-[var(--muted)] hover:bg-[var(--panel-2)]"
              >
                <X size={14} strokeWidth={2} />
              </span>
            ) : (
              <kbd className="hidden shrink-0 rounded-md border border-[var(--line)] bg-[var(--panel)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--muted)] sm:block">
                Ctrl K
              </kbd>
            )}
          </button>

          <div className="ml-auto flex items-center gap-1">
            <button
              onClick={onSubmit}
              className="mr-1 hidden items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--panel)] px-3 py-2 text-[13px] font-medium text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] md:inline-flex"
            >
              <Plus size={14} strokeWidth={2.2} /> Submit API
            </button>
            <button
              onClick={onHome}
              title="Home"
              className="hidden rounded-xl p-2 text-[var(--muted)] transition hover:bg-[var(--panel-2)] hover:text-[var(--accent)] sm:block"
            >
              <Home size={18} strokeWidth={1.9} />
            </button>
            <button
              onClick={surprise}
              title="Surprise me"
              className="hidden rounded-xl p-2 text-[var(--muted)] transition hover:bg-[var(--panel-2)] hover:text-[var(--accent)] sm:block"
            >
              <Shuffle size={18} strokeWidth={1.9} />
            </button>
            <button
              onClick={() => onShowFavsChange(!showFavs)}
              title="Saved APIs"
              className={`relative rounded-xl p-2 transition hover:bg-[var(--panel-2)] ${showFavs ? 'text-amber-400' : 'text-[var(--muted)]'}`}
            >
              <Star size={18} strokeWidth={1.9} fill={showFavs ? 'currentColor' : 'none'} />
              {favs.size > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid min-w-4 place-items-center rounded-full bg-[var(--accent)] px-1 font-mono text-[9px] font-bold text-[var(--accent-fg)]">
                  {favs.size}
                </span>
              )}
            </button>
            <button
              onClick={onToggleTheme}
              title="Toggle theme"
              className="rounded-xl p-2 text-[var(--muted)] transition hover:bg-[var(--panel-2)]"
            >
              {dark ? <Sun size={18} strokeWidth={1.9} /> : <Moon size={18} strokeWidth={1.9} />}
            </button>
            <span className="mx-1 hidden h-6 w-px bg-[var(--line)] sm:block" />
            <UserMenu
              context="browse"
              onSubmit={onSubmit}
              onShowSaved={() => onShowFavsChange(true)}
              onAdmin={onAdmin}
            />
          </div>
        </div>
      </header>

      <div className="relative z-10 flex">
        <Sidebar
          categories={categories}
          active={category}
          onPick={onCategoryChange}
          total={apis.length}
          favCount={favs.size}
          showFavs={showFavs}
          onToggleFavs={onShowFavsChange}
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
        />

        <main className="min-w-0 flex-1 px-3 pb-16 pt-5 sm:px-6">
          {/* ---------- Toolbar ---------- */}
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <nav className="mb-1.5 flex items-center gap-1 text-[11px] text-[var(--muted)]">
                <button onClick={onHome} className="transition hover:text-[var(--accent)]">Home</button>
                <ChevronRight size={11} strokeWidth={2.2} />
                <span className="text-[var(--text-2)]">Directory</span>
                {category && (
                  <>
                    <ChevronRight size={11} strokeWidth={2.2} />
                    <span className="truncate text-[var(--text-2)]">{category}</span>
                  </>
                )}
              </nav>

              <h1 className="flex items-center gap-2 text-[19px] font-bold tracking-[-0.02em] sm:text-[22px]">
                {meta && (
                  <span
                    className="grid size-8 place-items-center rounded-xl"
                    style={{ background: `hsl(${meta.hue} 70% 55% / .14)`, color: `hsl(${meta.hue} 70% 55%)` }}
                  >
                    <meta.Icon size={17} strokeWidth={1.9} />
                  </span>
                )}
                {showFavs && <Star size={19} strokeWidth={2} fill="currentColor" className="text-amber-400" />}
                <span className="truncate">{heading}</span>
              </h1>

              <p className="mt-1 text-[13px] text-[var(--muted)]">
                <b className="font-mono font-semibold text-[var(--text)]">{results.length.toLocaleString()}</b> APIs
                {sub && <> · {sub}</>}
                {isFiltered && (
                  <>
                    {' · '}
                    <button onClick={clearAll} className="font-medium text-[var(--accent)] hover:underline">clear</button>
                  </>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setShowFilters((s) => !s)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition
                  ${activeFilterCount || showFilters
                    ? 'border-[color-mix(in_oklab,var(--accent)_50%,transparent)] bg-[color-mix(in_oklab,var(--accent)_11%,transparent)] text-[var(--accent)]'
                    : 'border-[var(--line)] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--text)]'}`}
              >
                <SlidersHorizontal size={14} strokeWidth={2} />
                Filters
                {activeFilterCount > 0 && (
                  <span className="rounded-full bg-[var(--accent)] px-1.5 font-mono text-[10px] font-bold text-[var(--accent-fg)]">
                    {activeFilterCount}
                  </span>
                )}
                <ChevronRight size={13} strokeWidth={2.2} className={`transition-transform ${showFilters ? 'rotate-90' : ''}`} />
              </button>

              <div className="hidden items-center rounded-xl border border-[var(--line)] bg-[var(--panel)] p-0.5 md:flex">
                {SORTS.map((s) => (
                  <button
                    key={s.key}
                    onClick={() => setSort(s.key)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition
                      ${sort === s.key
                        ? 'bg-[var(--panel-2)] text-[var(--text)] shadow-[var(--shadow-sm)]'
                        : 'text-[var(--muted)] hover:text-[var(--text)]'}`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="rounded-xl border border-[var(--line)] bg-[var(--panel)] px-2.5 py-2 text-xs text-[var(--muted)] outline-none md:hidden"
              >
                {SORTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
              </select>

              <div className="hidden rounded-xl border border-[var(--line)] bg-[var(--panel)] p-0.5 sm:flex">
                {[['grid', LayoutGrid], ['list', List]].map(([k, Ico]) => (
                  <button
                    key={k}
                    onClick={() => setView(k)}
                    className={`rounded-lg p-1.5 transition ${
                      view === k ? 'bg-[var(--panel-2)] text-[var(--accent)] shadow-[var(--shadow-sm)]' : 'text-[var(--muted)]'
                    }`}
                    aria-label={`${k} view`}
                  >
                    <Ico size={15} strokeWidth={1.9} />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ---------- Filters ---------- */}
          {showFilters && (
            <div className="fade-up mt-3 rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-4 shadow-[var(--shadow-sm)]">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">Auth</span>
                  {Object.entries(AUTH_LABELS).map(([key, v]) => {
                    const on = authFilter.includes(key)
                    return (
                      <button
                        key={key}
                        onClick={() => setAuthFilter((f) => (on ? f.filter((x) => x !== key) : [...f, key]))}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition
                          ${on
                            ? 'border-[color-mix(in_oklab,var(--accent)_50%,transparent)] bg-[color-mix(in_oklab,var(--accent)_11%,transparent)] text-[var(--accent)]'
                            : 'border-[var(--line)] text-[var(--muted)] hover:text-[var(--text)]'}`}
                      >
                        {on && <Check size={12} strokeWidth={2.6} />}
                        {v.label}
                      </button>
                    )
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">Requires</span>
                  {[
                    ['HTTPS', httpsOnly, setHttpsOnly],
                    ['CORS', corsOnly, setCorsOnly],
                  ].map(([label, val, set]) => (
                    <button
                      key={label}
                      onClick={() => set(!val)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition
                        ${val
                          ? 'border-[color-mix(in_oklab,var(--accent)_50%,transparent)] bg-[color-mix(in_oklab,var(--accent)_11%,transparent)] text-[var(--accent)]'
                          : 'border-[var(--line)] text-[var(--muted)] hover:text-[var(--text)]'}`}
                    >
                      {val && <Check size={12} strokeWidth={2.6} />}
                      {label}
                    </button>
                  ))}
                </div>

                {isFiltered && (
                  <button onClick={clearAll} className="ml-auto text-xs font-medium text-[var(--accent)] hover:underline">
                    Reset all
                  </button>
                )}
              </div>

              {subcategories.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[var(--line-soft)] pt-3">
                  {subcategories.map(([name, n]) => (
                    <button
                      key={name}
                      onClick={() => setSub(sub === name ? null : name)}
                      className={`rounded-lg border px-2.5 py-1 text-xs transition
                        ${sub === name
                          ? 'border-[color-mix(in_oklab,var(--accent)_50%,transparent)] bg-[color-mix(in_oklab,var(--accent)_11%,transparent)] text-[var(--accent)]'
                          : 'border-[var(--line)] text-[var(--muted)] hover:text-[var(--text)]'}`}
                    >
                      {name} <span className="font-mono opacity-55">{n}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ---------- Results ---------- */}
          {visible.length === 0 ? (
            <div className="mt-20 flex flex-col items-center text-center">
              <div className="grid size-16 place-items-center rounded-2xl border border-[var(--line)] bg-[var(--panel)] text-[var(--muted)] shadow-[var(--shadow-sm)]">
                {showFavs ? <Star size={26} strokeWidth={1.6} /> : <SearchX size={26} strokeWidth={1.6} />}
              </div>
              <h3 className="mt-4 text-base font-semibold">No APIs found</h3>
              <p className="mt-1 max-w-sm text-sm text-[var(--muted)]">
                {showFavs
                  ? 'Nothing saved yet — tap the star on any card to keep it here.'
                  : 'Try a broader keyword, or clear a filter or two.'}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <button
                  onClick={clearAll}
                  className="rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-fg)] transition hover:opacity-90"
                >
                  Reset everything
                </button>
                <button
                  onClick={onSubmit}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] px-4 py-2 text-sm font-medium text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <Plus size={14} strokeWidth={2.2} /> Submit a missing API
                </button>
              </div>
            </div>
          ) : (
            <>
              <div
                className={`mt-4 ${
                  view === 'grid'
                    ? 'grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4'
                    : 'flex flex-col gap-2'
                }`}
              >
                {visible.map((api) => (
                  <ApiCard
                    key={api.id}
                    api={api}
                    query={query}
                    view={view}
                    fav={favs.has(api.id)}
                    onToggleFav={onToggleFav}
                    onOpen={onOpenApi}
                  />
                ))}
              </div>

              <div ref={sentinel} className="h-10" />
              <p className="pb-4 text-center font-mono text-[11px] text-[var(--muted)]">
                {limit < results.length
                  ? `${visible.length} / ${results.length.toLocaleString()} — keep scrolling`
                  : `end of ${results.length.toLocaleString()} results`}
              </p>
            </>
          )}
        </main>
      </div>

      <Footer stats={stats} compact />

      {!atTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fade-up fixed bottom-6 right-6 z-30 grid size-11 place-items-center rounded-full border border-[var(--line)] bg-[var(--panel)] text-[var(--muted)] shadow-[var(--shadow-md)] transition hover:text-[var(--accent)]"
          aria-label="Back to top"
        >
          <ArrowUp size={18} strokeWidth={2} />
        </button>
      )}
    </div>
  )
}
