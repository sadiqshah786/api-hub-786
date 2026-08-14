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

**Submit (`#/submit`)** — Google sign-in gated form to contribute an API, with live card preview and duplicate-URL detection.

**Admin (`#/admin`)** — Google sign-in gated review queue: approve (with edits), reject with a reason, or delete.

**Directory (`#/browse`)** — the working view: category sidebar with live counts, filters, sorting, grid/list toggle and infinite scroll. State lives in the URL hash (`#/browse?q=weather&cat=AI+%26+Machine+Learning&saved=1`) so the browser back button and shared links both work.

## Features

- **Scoring search** over name / category / subcategory / description / host, with match highlighting
- **Command palette** — `Ctrl/⌘ K` or `/` anywhere; jump to an API, a category, or run a full search
- **Filters** — auth type (no key / API key / OAuth / unknown), HTTPS only, CORS enabled, plus subcategory chips
- **Sorting** — best match, A→Z, by category, no-key-first
- **Detail drawer** — description, endpoint, copy-ready `curl` / `fetch` / `axios` snippets, full metadata
- **Saved list** — star any API, persisted in localStorage
- **Account menu** in the header — sign in with Google, avatar dropdown with submit / saved / review-queue shortcuts
- Light + dark theme (persisted), fully responsive, `prefers-reduced-motion` aware

## Community submissions (Firebase)

Signed-in users can submit an API at `#/submit` (Google sign-in required, which keeps the
queue spam-free and gives the reviewer a way to follow up); it lands in a **pending** queue and
only appears in the directory after an admin approves it at `#/admin`. Approved entries stream in live via Firestore
`onSnapshot` and are merged into the same search, filters and category counts as the static
dataset, marked with a **Community** badge.

### Setup

1. Copy `.env.example` to `.env` and fill in the Firebase web config, plus
   `VITE_ADMIN_EMAILS` (comma-separated) for whoever may review submissions.
2. Firebase console → **Firestore Database** → create database (production mode).
3. Firebase console → **Authentication** → Sign-in method → enable **Google**.
4. Firestore → **Rules** → paste `firestore.rules` and publish. Keep the admin list inside
   that file in sync with `VITE_ADMIN_EMAILS` — the rules are what actually enforce access,
   the env var only controls what the UI shows.
5. Restart the dev server (Vite reads `.env` at startup).

### Data model — `submissions/{id}`

| field | notes |
|---|---|
| `name`, `url`, `domain`, `category`, `sub`, `desc` | the entry itself |
| `auth` | `none` \| `apiKey` \| `oauth` \| `unknown` |
| `https` (bool), `cors` | `yes` \| `no` \| `unknown` |
| `docsNotes` | free-text note for the reviewer |
| `submittedBy` | `{ uid, name, email, photoURL }` from the signed-in Google account |
| `status` | `pending` \| `approved` \| `rejected` |
| `createdAt`, `reviewedAt`, `reviewedBy`, `rejectionReason` | review trail |

Admins can edit any field (including moving it to a different or brand-new category) before
approving, reject with a reason, move an item back to pending, or delete it.

## Analytics

Firebase Analytics (GA4) is wired up through `src/lib/analytics.js`. Initialisation is lazy and
guarded by `isSupported()`, and every call is fire-and-forget — a blocked or unsupported
analytics context can never break a user action. Set `VITE_ENABLE_ANALYTICS=false` in `.env`
to turn it off entirely.

Events sent: `page_view`, `search`, `select_content` (API opened), `select_item` (category),
`outbound_click` (docs visited), `add_to_wishlist` / `remove_from_wishlist` (saved APIs),
`copy_snippet`, `login`, plus the submission funnel — `submission_started`,
`submission_created`, `submission_blocked` (validation / duplicate / error) and
`submission_reviewed` (approved / rejected). The signed-in user's uid is attached via
`setUserId` so funnels can be followed across sessions.

## Structure

```
src/
  data/apis.json         # 2752 normalised records
  lib/search.js          # scoring search + highlighter
  lib/categories.js      # per-category lucide icon + hue, auth labels
  components/            # ApiCard, DetailDrawer, Sidebar, CommandPalette, Footer, Bits
  pages/Landing.jsx      # marketing / entry page
  pages/Browse.jsx       # directory with sidebar
  pages/Submit.jsx       # public submission form
  pages/Admin.jsx        # review queue (Google sign-in + email allowlist)
  lib/firebase.js        # SDK init from .env + admin allowlist
  lib/submissions.js     # Firestore reads/writes for submissions
  lib/useAuth.js         # Google auth hook
  lib/analytics.js       # GA4 event wrappers (safe no-ops when unsupported)
  components/UserMenu.jsx # header account chip: sign in / avatar dropdown
  App.jsx                # hash routing + shared state (theme, saved, drawer)
```

## Updating the data

Export a CSV with the columns `id,name,category,subcategory,description,url,auth,https,cors,source`
and regenerate `src/data/apis.json` — each record becomes
`{ id, name, category, sub, desc, url, domain, auth, authRaw, https, cors, source }`
where `auth` is normalised to `none | apiKey | oauth | unknown`.

## Credits

API data compiled from the public-apis, marcelscruz/public-apis, n0shake/Public-APIs and TonnyL/Awesome_APIs directories.
