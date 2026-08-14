import { useCallback, useEffect, useMemo, useState } from 'react'
import RAW from './data/apis.json'
import { buildIndex } from './lib/search'
import { watchApproved } from './lib/submissions'
import { track } from './lib/analytics'
import { Landing } from './pages/Landing'
import { Browse } from './pages/Browse'
import { Submit } from './pages/Submit'
import { Admin } from './pages/Admin'
import { CommandPalette } from './components/CommandPalette'
import { DetailDrawer } from './components/DetailDrawer'

const FAV_KEY = 'apihub.favs'
const THEME_KEY = 'apihub.theme'
const ROUTES = ['home', 'browse', 'submit', 'admin']

/** Reads `#/browse?q=…&cat=…&saved=1` into a state object. */
function parseHash() {
  const raw = window.location.hash.replace(/^#/, '')
  const [path, qs] = raw.split('?')
  const clean = path.replace(/^\/+|\/+$/g, '')
  const params = new URLSearchParams(qs || '')
  return {
    route: ROUTES.includes(clean) ? clean : 'home',
    query: params.get('q') || '',
    category: params.get('cat') || null,
    showFavs: params.get('saved') === '1',
  }
}

function toHash({ route, query, category, showFavs }) {
  if (route === 'home') return '#/'
  if (route !== 'browse') return `#/${route}`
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
  const [community, setCommunity] = useState([])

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

  useEffect(() => {
    window.scrollTo({ top: 0 })
    track.pageView(route)
  }, [route])

  // ---- Community submissions that admins have approved ----
  useEffect(() => watchApproved(setCommunity), [])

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
  const toggleFav = useCallback((api) => {
    const id = typeof api === 'object' ? api.id : api
    setFavs((prev) => {
      const next = new Set(prev)
      const saved = !next.has(id)
      saved ? next.add(id) : next.delete(id)
      localStorage.setItem(FAV_KEY, JSON.stringify([...next]))
      if (typeof api === 'object') track.saveApi(api, saved)
      return next
    })
  }, [])

  // ---- Derived data (static dataset + approved community entries) ----
  const apis = useMemo(() => [...community, ...RAW], [community])
  const index = useMemo(() => buildIndex(apis), [apis])

  const categories = useMemo(() => {
    const counts = new Map()
    for (const a of apis) counts.set(a.category, (counts.get(a.category) || 0) + 1)
    return [...counts.entries()].sort((a, b) => b[1] - a[1])
  }, [apis])

  const stats = useMemo(() => ({
    total: apis.length,
    categories: categories.length,
    noKey: apis.filter((a) => a.auth === 'none').length,
    https: apis.filter((a) => a.https).length,
    cors: apis.filter((a) => a.cors === 'yes').length,
    community: community.length,
  }), [apis, categories.length, community.length])

  // ---- Navigation intents ----
  const goHome = useCallback(() => navigate({ route: 'home', query: '', category: null, showFavs: false }), [navigate])
  const goBrowse = useCallback(() => navigate({ route: 'browse' }), [navigate])
  const goSubmit = useCallback(() => navigate({ route: 'submit' }), [navigate])
  const goAdmin = useCallback(() => navigate({ route: 'admin' }), [navigate])
  const goSearch = useCallback((term) => {
    track.search(term)
    navigate({ route: 'browse', query: term, showFavs: false })
  }, [navigate])
  const goCategory = useCallback((cat) => {
    if (cat) track.selectCategory(cat)
    navigate({ route: 'browse', category: cat, query: '', showFavs: false })
  }, [navigate])
  const goSaved = useCallback(() => navigate({ route: 'browse', showFavs: true, query: '', category: null }), [navigate])

  const openApi = useCallback((api) => {
    track.viewApi(api)
    setSelected(api)
    if (parseHash().route === 'home') navigate({ route: 'browse' })
  }, [navigate])

  // ---- Global shortcut (browse view; other pages own their inputs) ----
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

  const themeProps = { dark, onToggleTheme: () => setDark((d) => !d) }

  return (
    <>
      {route === 'home' && (
        <Landing
          stats={stats}
          categories={categories}
          index={index}
          {...themeProps}
          onSearch={goSearch}
          onPickCategory={goCategory}
          onPickApi={openApi}
          onBrowse={goBrowse}
          onShowSaved={goSaved}
          onSubmit={goSubmit}
          onAdmin={goAdmin}
        />
      )}

      {route === 'browse' && (
        <Browse
          apis={apis}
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
          onOpenApi={openApi}
          onOpenPalette={() => setPaletteOpen(true)}
          {...themeProps}
          onHome={goHome}
          onSubmit={goSubmit}
          onAdmin={goAdmin}
        />
      )}

      {route === 'submit' && (
        <Submit
          categories={categories}
          stats={stats}
          {...themeProps}
          onHome={goHome}
          onBrowse={goBrowse}
        />
      )}

      {route === 'admin' && (
        <Admin
          categories={categories}
          stats={stats}
          onHome={goHome}
          onBrowse={goBrowse}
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
