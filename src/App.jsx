import { useCallback, useEffect, useMemo, useState } from 'react'
import RAW from './data/apis.json'
import { buildIndex } from './lib/search'
import { Landing } from './pages/Landing'
import { Browse } from './pages/Browse'
import { CommandPalette } from './components/CommandPalette'
import { DetailDrawer } from './components/DetailDrawer'

const FAV_KEY = 'apihub.favs'
const THEME_KEY = 'apihub.theme'

/** Reads `#/browse?q=…&cat=…&saved=1` into a state object. */
function parseHash() {
  const raw = window.location.hash.replace(/^#/, '')
  const [path, qs] = raw.split('?')
  const params = new URLSearchParams(qs || '')
  return {
    route: path.replace(/^\/+|\/+$/g, '') === 'browse' ? 'browse' : 'home',
    query: params.get('q') || '',
    category: params.get('cat') || null,
    showFavs: params.get('saved') === '1',
  }
}

function toHash({ route, query, category, showFavs }) {
  if (route !== 'browse') return '#/'
  const params = new URLSearchParams()
  if (query) params.set('q', query)
  if (category) params.set('cat', category)
  if (showFavs) params.set('saved', '1')
  const qs = params.toString()
  return `#/browse${qs ? `?${qs}` : ''}`
}

export default function App() {
  const [state, setState] = useState(parseHash)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [selected, setSelected] = useState(null)

  const { route, query, category, showFavs } = state

  // ---- URL <-> state sync (keeps browser back/forward working) ----
  useEffect(() => {
    const onPop = () => setState(parseHash())
    window.addEventListener('hashchange', onPop)
    return () => window.removeEventListener('hashchange', onPop)
  }, [])

  const navigate = useCallback((next, { replace = false } = {}) => {
    setState((prev) => {
      const merged = { ...prev, ...next }
      const hash = toHash(merged)
      if (window.location.hash !== hash) {
        if (replace) window.history.replaceState(null, '', hash)
        else window.history.pushState(null, '', hash)
      }
      return merged
    })
  }, [])

  useEffect(() => {
    if (!window.location.hash) window.history.replaceState(null, '', '#/')
  }, [])

  useEffect(() => { window.scrollTo({ top: 0 }) }, [route])

  // ---- Theme ----
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved) return saved === 'dark'
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
  })
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light')
  }, [dark])

  // ---- Saved APIs ----
  const [favs, setFavs] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem(FAV_KEY) || '[]')) } catch { return new Set() }
  })
  const toggleFav = useCallback((id) => {
    setFavs((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      localStorage.setItem(FAV_KEY, JSON.stringify([...next]))
      return next
    })
  }, [])

  // ---- Derived data ----
  const index = useMemo(() => buildIndex(RAW), [])

  const categories = useMemo(() => {
    const counts = new Map()
    for (const a of RAW) counts.set(a.category, (counts.get(a.category) || 0) + 1)
    return [...counts.entries()].sort((a, b) => b[1] - a[1])
  }, [])

  const stats = useMemo(() => ({
    total: RAW.length,
    categories: categories.length,
    noKey: RAW.filter((a) => a.auth === 'none').length,
    https: RAW.filter((a) => a.https).length,
    cors: RAW.filter((a) => a.cors === 'yes').length,
  }), [categories.length])

  // ---- Navigation intents ----
  const goHome = useCallback(() => navigate({ route: 'home', query: '', category: null, showFavs: false }), [navigate])
  const goBrowse = useCallback(() => navigate({ route: 'browse' }), [navigate])
  const goSearch = useCallback((term) => navigate({ route: 'browse', query: term, showFavs: false }), [navigate])
  const goCategory = useCallback((cat) => navigate({ route: 'browse', category: cat, query: '', showFavs: false }), [navigate])
  const goSaved = useCallback(() => navigate({ route: 'browse', showFavs: true, query: '', category: null }), [navigate])

  const openApi = useCallback((api) => {
    setSelected(api)
    if (parseHash().route !== 'browse') navigate({ route: 'browse' })
  }, [navigate])

  // ---- Global shortcut (browse view; the landing page owns its own input) ----
  useEffect(() => {
    if (route !== 'browse') return
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA)$/.test(e.target.tagName)
      if (((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        e.preventDefault()
        setPaletteOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [route])

  return (
    <>
      {route === 'home' ? (
        <Landing
          stats={stats}
          categories={categories}
          index={index}
          dark={dark}
          onToggleTheme={() => setDark((d) => !d)}
          onSearch={goSearch}
          onPickCategory={goCategory}
          onPickApi={openApi}
          onBrowse={goBrowse}
          onShowSaved={goSaved}
        />
      ) : (
        <Browse
          query={query}
          onQueryChange={(q) => navigate({ query: q }, { replace: true })}
          category={category}
          onCategoryChange={(c) => navigate({ category: c }, { replace: true })}
          showFavs={showFavs}
          onShowFavsChange={(v) => navigate({ showFavs: v }, { replace: true })}
          categories={categories}
          stats={stats}
          index={index}
          favs={favs}
          onToggleFav={toggleFav}
          onOpenApi={setSelected}
          onOpenPalette={() => setPaletteOpen(true)}
          dark={dark}
          onToggleTheme={() => setDark((d) => !d)}
          onHome={goHome}
        />
      )}

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        index={index}
        categories={categories}
        onSubmitQuery={goSearch}
        onPickCategory={goCategory}
        onPickApi={openApi}
        onShowSaved={goSaved}
      />

      {selected && (
        <DetailDrawer
          api={selected}
          fav={favs.has(selected.id)}
          onToggleFav={toggleFav}
          onClose={() => setSelected(null)}
          onPickCategory={goCategory}
        />
      )}
    </>
  )
}
