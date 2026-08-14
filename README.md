# API Hub 🔌

A searchable directory of **2,752 free & public APIs** across **31 categories** — built with React 19, Vite 7 and Tailwind v4.

Designed & developed by [Sadiq Shah](https://github.com/sadiqshah786).

## Run

```bash
npm install
npm run dev      # http://localhost:5180
npm run build    # production build → dist/
npm run preview  # preview the build
```

## Pages

**Landing (`#/`)** — full-width hero with a live search box: typing shows the top matching APIs inline, and Enter (or a suggestion, category card or popular chip) takes you straight into the directory with that filter already applied.

**Directory (`#/browse`)** — the working view: category sidebar with live counts, filters, sorting, grid/list toggle and infinite scroll. State lives in the URL hash (`#/browse?q=weather&cat=AI+%26+Machine+Learning&saved=1`) so the browser back button and shared links both work.

## Features

- **Scoring search** over name / category / subcategory / description / host, with match highlighting
- **Command palette** — `Ctrl/⌘ K` or `/` anywhere; jump to an API, a category, or run a full search
- **Filters** — auth type (no key / API key / OAuth / unknown), HTTPS only, CORS enabled, plus subcategory chips
- **Sorting** — best match, A→Z, by category, no-key-first
- **Detail drawer** — description, endpoint, copy-ready `curl` / `fetch` / `axios` snippets, full metadata
- **Saved list** — star any API, persisted in localStorage
- Light + dark theme (persisted), fully responsive, `prefers-reduced-motion` aware

## Structure

```
src/
  data/apis.json         # 2752 normalised records
  lib/search.js          # scoring search + highlighter
  lib/categories.js      # per-category lucide icon + hue, auth labels
  components/            # ApiCard, DetailDrawer, Sidebar, CommandPalette, Footer, Bits
  pages/Landing.jsx      # marketing / entry page
  pages/Browse.jsx       # directory with sidebar
  App.jsx                # hash routing + shared state (theme, saved, drawer)
```

## Updating the data

Export a CSV with the columns `id,name,category,subcategory,description,url,auth,https,cors,source`
and regenerate `src/data/apis.json` — each record becomes
`{ id, name, category, sub, desc, url, domain, auth, authRaw, https, cors, source }`
where `auth` is normalised to `none | apiKey | oauth | unknown`.

## Credits

API data compiled from the public-apis, marcelscruz/public-apis, n0shake/Public-APIs and TonnyL/Awesome_APIs directories.
