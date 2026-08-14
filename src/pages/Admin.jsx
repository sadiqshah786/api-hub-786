import { useEffect, useMemo, useState } from 'react'
import {
  PlugZap, ArrowLeft, ShieldCheck, LogOut, Loader2, CircleCheck, CircleX,
  Clock, ExternalLink, RotateCcw, Trash2, CircleAlert, Lock, Pencil, Inbox,
} from 'lucide-react'
import { AUTH_LABELS, metaFor } from '../lib/categories'
import {
  watchSubmissions, approveSubmission, rejectSubmission,
  reopenSubmission, deleteSubmission, STATUS,
} from '../lib/submissions'
import { isConfigured, ADMIN_EMAILS } from '../lib/firebase'
import { useAuth } from '../lib/useAuth'
import { track } from '../lib/analytics'
import { Footer } from '../components/Footer'

const TABS = [
  { key: STATUS.PENDING, label: 'Pending', Icon: Clock },
  { key: STATUS.APPROVED, label: 'Approved', Icon: CircleCheck },
  { key: STATUS.REJECTED, label: 'Rejected', Icon: CircleX },
]

const GoogleMark = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-3.2-.4-4.7H24v8.9h11.8c-.5 2.7-2 5-4.4 6.6v5.5h7.1c4.1-3.8 6.6-9.4 6.6-16.3z" />
    <path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.2l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.5-3.8-12.2-9H4.5v5.7C8.1 41.2 15.5 46 24 46z" />
    <path fill="#FBBC05" d="M11.8 28.4c-.4-1.3-.7-2.7-.7-4.4s.3-3.1.7-4.4v-5.7H4.5C2.9 17.1 2 20.4 2 24s.9 6.9 2.5 10.1l7.3-5.7z" />
    <path fill="#EA4335" d="M24 10.8c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3C34.9 4.2 29.9 2 24 2 15.5 2 8.1 6.8 4.5 13.9l7.3 5.7c1.7-5.2 6.5-8.8 12.2-8.8z" />
  </svg>
)

const inputCls =
  'w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-2.5 py-2 text-[13px] text-[var(--text)] outline-none transition ' +
  'focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_color-mix(in_oklab,var(--accent)_14%,transparent)]'

const fmt = (ts) => {
  const d = ts?.toDate?.()
  return d ? d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '—'
}

function ReviewCard({ item, categories, reviewer, onBusy }) {
  const [edit, setEdit] = useState(false)
  const [draft, setDraft] = useState({
    name: item.name, category: item.category, sub: item.sub || '',
    desc: item.desc || '', url: item.url, auth: item.auth || 'unknown',
    cors: item.cors || 'unknown', https: item.https !== false,
  })
  const [reason, setReason] = useState(item.rejectionReason || '')
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const meta = metaFor(draft.category)
  const isNewCategory = !categories.some(([c]) => c === draft.category)

  const run = async (fn) => {
    setBusy(true); setErr(''); onBusy?.(true)
    try { await fn() } catch (e) { setErr(e.message || 'Action failed.') }
    finally { setBusy(false); onBusy?.(false) }
  }

  const approve = () =>
    run(() => approveSubmission(item.docId, {
      name: draft.name.trim(),
      category: draft.category.trim(),
      sub: draft.sub.trim(),
      desc: draft.desc.trim(),
      url: draft.url.trim(),
      auth: draft.auth,
      authRaw: { none: 'None', apiKey: 'apiKey', oauth: 'OAuth', unknown: 'Unknown' }[draft.auth],
      cors: draft.cors,
      https: draft.https,
    }, reviewer).then(() => track.review('approved', draft.category)))

  return (
    <article className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-4 shadow-[var(--shadow-sm)]">
      <div className="flex items-start gap-3">
        <span
          className="grid size-11 shrink-0 place-items-center rounded-xl"
          style={{ background: `hsl(${meta.hue} 70% 55% / .13)`, color: `hsl(${meta.hue} 70% 55%)` }}
        >
          <meta.Icon size={19} strokeWidth={1.8} />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[15px] font-semibold tracking-[-0.01em]">{item.name}</h3>
            {isNewCategory && (
              <span className="rounded-md bg-violet-500/12 px-1.5 py-0.5 text-[10px] font-semibold text-violet-600 ring-1 ring-inset ring-violet-500/25 dark:text-violet-300">
                NEW CATEGORY
              </span>
            )}
          </div>
          <p className="mt-1 text-[13px] leading-5 text-[var(--muted)]">{item.desc}</p>

          <a
            href={item.url}
            target="_blank"
            rel="noreferrer noopener"
            className="mt-2 inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--accent)] hover:underline"
          >
            {item.url} <ExternalLink size={11} strokeWidth={2.2} />
          </a>

          <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] text-[var(--muted)]">
            <span className="rounded-md bg-[var(--panel-2)] px-1.5 py-0.5">{item.category}{item.sub ? ` · ${item.sub}` : ''}</span>
            <span className="rounded-md bg-[var(--panel-2)] px-1.5 py-0.5">{AUTH_LABELS[item.auth]?.label || item.auth}</span>
            <span className="rounded-md bg-[var(--panel-2)] px-1.5 py-0.5">{item.https !== false ? 'HTTPS' : 'HTTP only'}</span>
            <span className="rounded-md bg-[var(--panel-2)] px-1.5 py-0.5">CORS: {item.cors || 'unknown'}</span>
          </div>

          {item.docsNotes && (
            <p className="mt-2.5 rounded-lg border-l-2 border-[var(--accent)] bg-[var(--panel-2)] px-3 py-2 text-[12px] leading-5 text-[var(--muted)]">
              <b className="text-[var(--text-2)]">Note:</b> {item.docsNotes}
            </p>
          )}

          <p className="mt-2.5 text-[11px] text-[var(--muted)]">
            Submitted {fmt(item.createdAt)}
            {item.submittedBy?.name && <> by <b className="text-[var(--text-2)]">{item.submittedBy.name}</b></>}
            {item.submittedBy?.email && <> · {item.submittedBy.email}</>}
          </p>

          {item.status === STATUS.REJECTED && item.rejectionReason && (
            <p className="mt-2 rounded-lg bg-rose-500/10 px-3 py-2 text-[12px] text-rose-600 dark:text-rose-300">
              Rejected: {item.rejectionReason}
            </p>
          )}
          {item.status === STATUS.APPROVED && (
            <p className="mt-2 text-[11px] text-emerald-600 dark:text-emerald-400">
              Approved {fmt(item.reviewedAt)}{item.reviewedBy ? ` by ${item.reviewedBy}` : ''} — live in the directory.
            </p>
          )}
        </div>
      </div>

      {edit && (
        <div className="mt-4 grid gap-3 rounded-xl border border-[var(--line)] bg-[var(--panel-2)] p-3.5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-[11px] font-medium text-[var(--muted)]">Name</span>
            <input className={inputCls} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-medium text-[var(--muted)]">Category</span>
            <input
              list="admin-categories"
              className={inputCls}
              value={draft.category}
              onChange={(e) => setDraft({ ...draft, category: e.target.value })}
            />
            <datalist id="admin-categories">
              {categories.map(([c]) => <option key={c} value={c} />)}
            </datalist>
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-medium text-[var(--muted)]">Subcategory</span>
            <input className={inputCls} value={draft.sub} onChange={(e) => setDraft({ ...draft, sub: e.target.value })} />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-medium text-[var(--muted)]">URL</span>
            <input className={inputCls} value={draft.url} onChange={(e) => setDraft({ ...draft, url: e.target.value })} />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-[11px] font-medium text-[var(--muted)]">Description</span>
            <textarea rows={2} className={`${inputCls} resize-y`} value={draft.desc} onChange={(e) => setDraft({ ...draft, desc: e.target.value })} />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-medium text-[var(--muted)]">Auth</span>
            <select className={inputCls} value={draft.auth} onChange={(e) => setDraft({ ...draft, auth: e.target.value })}>
              {Object.entries(AUTH_LABELS).map(([k, a]) => <option key={k} value={k}>{a.label}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-medium text-[var(--muted)]">CORS</span>
            <select className={inputCls} value={draft.cors} onChange={(e) => setDraft({ ...draft, cors: e.target.value })}>
              <option value="yes">Yes</option>
              <option value="no">No</option>
              <option value="unknown">Unknown</option>
            </select>
          </label>
          <label className="flex items-center gap-2 text-[13px] text-[var(--muted)] sm:col-span-2">
            <input type="checkbox" className="size-4 accent-[var(--accent)]" checked={draft.https} onChange={(e) => setDraft({ ...draft, https: e.target.checked })} />
            Serves over HTTPS
          </label>
        </div>
      )}

      {asking && (
        <div className="mt-3 rounded-xl border border-rose-500/25 bg-rose-500/8 p-3">
          <label className="block">
            <span className="mb-1 block text-[11px] font-medium text-rose-600 dark:text-rose-300">Reason for rejection</span>
            <input
              className={inputCls}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Docs are behind a paywall / duplicate of an existing entry…"
              autoFocus
            />
          </label>
          <div className="mt-2.5 flex gap-2">
            <button
              onClick={() => run(async () => {
                await rejectSubmission(item.docId, reason, reviewer)
                track.review('rejected', item.category)
                setAsking(false)
              })}
              disabled={busy}
              className="rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
            >
              Confirm rejection
            </button>
            <button onClick={() => setAsking(false)} className="text-xs font-medium text-[var(--muted)] hover:text-[var(--text)]">
              Cancel
            </button>
          </div>
        </div>
      )}

      {err && (
        <p className="mt-3 flex items-center gap-1.5 text-[12px] text-rose-500">
          <CircleAlert size={12} strokeWidth={2.2} /> {err}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--line-soft)] pt-3">
        {item.status === STATUS.PENDING && (
          <>
            <button
              onClick={approve}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
            >
              {busy ? <Loader2 size={13} className="animate-spin" /> : <CircleCheck size={13} strokeWidth={2.2} />}
              Approve {edit && '(with edits)'}
            </button>
            <button
              onClick={() => setAsking(true)}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] px-3 py-1.5 text-xs font-medium text-[var(--muted)] transition hover:border-rose-500/50 hover:text-rose-500 disabled:opacity-50"
            >
              <CircleX size={13} strokeWidth={2.2} /> Reject
            </button>
            <button
              onClick={() => setEdit((s) => !s)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition
                ${edit ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-[var(--line)] text-[var(--muted)] hover:text-[var(--text)]'}`}
            >
              <Pencil size={13} strokeWidth={2.2} /> {edit ? 'Editing' : 'Edit before approving'}
            </button>
          </>
        )}

        {item.status !== STATUS.PENDING && (
          <button
            onClick={() => run(() => reopenSubmission(item.docId))}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] px-3 py-1.5 text-xs font-medium text-[var(--muted)] transition hover:text-[var(--text)] disabled:opacity-50"
          >
            <RotateCcw size={13} strokeWidth={2.2} /> Move back to pending
          </button>
        )}

        <button
          onClick={() => { if (confirm(`Delete “${item.name}” permanently?`)) run(() => deleteSubmission(item.docId)) }}
          disabled={busy}
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--muted)] transition hover:text-rose-500 disabled:opacity-50"
        >
          <Trash2 size={13} strokeWidth={2.2} /> Delete
        </button>
      </div>
    </article>
  )
}

export function Admin({ categories, stats, onHome, onBrowse }) {
  const { user, loading, error, login, logout, admin } = useAuth('admin')
  const [items, setItems] = useState([])
  const [tab, setTab] = useState(STATUS.PENDING)
  const [feedErr, setFeedErr] = useState('')

  useEffect(() => {
    if (!admin) return
    return watchSubmissions(setItems, (e) => setFeedErr(e.message))
  }, [admin])

  const counts = useMemo(() => ({
    [STATUS.PENDING]: items.filter((i) => i.status === STATUS.PENDING).length,
    [STATUS.APPROVED]: items.filter((i) => i.status === STATUS.APPROVED).length,
    [STATUS.REJECTED]: items.filter((i) => i.status === STATUS.REJECTED).length,
  }), [items])

  const shown = items.filter((i) => i.status === tab)

  const shell = (children) => (
    <div className="app-bg min-h-screen">
      <header className="glass sticky top-0 z-30 border-b border-[var(--line)]">
        <div className="mx-auto flex h-[60px] max-w-4xl items-center gap-3 px-5">
          <button onClick={onHome} className="flex shrink-0 items-center gap-2.5">
            <span
              className="grid size-9 place-items-center rounded-xl text-[var(--accent-fg)] shadow-[var(--shadow-sm)]"
              style={{ background: 'linear-gradient(140deg, var(--accent), var(--accent-2))' }}
            >
              <PlugZap size={18} strokeWidth={2.1} />
            </span>
            <span className="text-[15px] font-bold tracking-[-0.02em]">
              API<span className="text-[var(--accent)]">Hub</span>
            </span>
          </button>
          <span className="hidden items-center gap-1.5 rounded-lg bg-[var(--panel-2)] px-2 py-1 text-[11px] font-semibold text-[var(--muted)] sm:flex">
            <ShieldCheck size={12} strokeWidth={2.2} /> ADMIN
          </span>

          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={onBrowse}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--panel)] px-3 py-2 text-[13px] font-medium text-[var(--muted)] transition hover:text-[var(--text)]"
            >
              <ArrowLeft size={14} strokeWidth={2} /> Directory
            </button>
            {user && (
              <button
                onClick={logout}
                title="Sign out"
                className="rounded-xl p-2 text-[var(--muted)] transition hover:bg-[var(--panel-2)] hover:text-rose-500"
              >
                <LogOut size={17} strokeWidth={1.9} />
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-4xl px-5 pb-16 pt-8">{children}</main>
      <Footer stats={stats} compact />
    </div>
  )

  if (!isConfigured) {
    return shell(
      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6 text-sm text-amber-700 dark:text-amber-300">
        Firebase is not configured. Add your keys to <code className="font-mono">.env</code> and restart the dev server.
      </div>
    )
  }

  if (loading) {
    return shell(
      <div className="flex items-center justify-center gap-2 py-24 text-sm text-[var(--muted)]">
        <Loader2 size={16} className="animate-spin" /> Checking your session…
      </div>
    )
  }

  if (!user) {
    return shell(
      <div className="mx-auto max-w-sm rounded-3xl border border-[var(--line)] bg-[var(--panel)] p-8 text-center shadow-[var(--shadow-md)]">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-[color-mix(in_oklab,var(--accent)_13%,transparent)] text-[var(--accent)]">
          <Lock size={22} strokeWidth={1.9} />
        </span>
        <h1 className="mt-4 text-xl font-bold tracking-[-0.02em]">Admin sign-in</h1>
        <p className="mt-2 text-[13px] leading-6 text-[var(--muted)]">
          Sign in with an approved Google account to review submitted APIs.
        </p>
        <button
          onClick={login}
          className="mt-5 flex w-full items-center justify-center gap-2.5 rounded-xl border border-[var(--line)] bg-[var(--panel-2)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)]"
        >
          <GoogleMark /> Continue with Google
        </button>
        {error && <p className="mt-3 text-[12px] text-rose-500">{error}</p>}
      </div>
    )
  }

  if (!admin) {
    return shell(
      <div className="mx-auto max-w-md rounded-3xl border border-[var(--line)] bg-[var(--panel)] p-8 text-center shadow-[var(--shadow-md)]">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-rose-500/12 text-rose-500">
          <CircleX size={22} strokeWidth={1.9} />
        </span>
        <h1 className="mt-4 text-xl font-bold tracking-[-0.02em]">Not an admin</h1>
        <p className="mt-2 text-[13px] leading-6 text-[var(--muted)]">
          <b className="text-[var(--text)]">{user.email}</b> is not on the admin list.
          {ADMIN_EMAILS.length === 0
            ? ' No admin emails are configured — set VITE_ADMIN_EMAILS in .env.'
            : ' Add it to VITE_ADMIN_EMAILS in .env, then restart the dev server.'}
        </p>
        <button onClick={logout} className="mt-5 rounded-xl border border-[var(--line)] px-4 py-2 text-sm font-medium text-[var(--muted)] transition hover:text-[var(--text)]">
          Sign out
        </button>
      </div>
    )
  }

  return shell(
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-bold tracking-[-0.03em]">Review queue</h1>
          <p className="mt-1 text-[13px] text-[var(--muted)]">
            Signed in as <b className="text-[var(--text)]">{user.email}</b> · approved entries appear in the directory instantly.
          </p>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap gap-1.5">
        {TABS.map(({ key, label, Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-[13px] font-medium transition
              ${tab === key
                ? 'border-[color-mix(in_oklab,var(--accent)_50%,transparent)] bg-[color-mix(in_oklab,var(--accent)_11%,transparent)] text-[var(--accent)]'
                : 'border-[var(--line)] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--text)]'}`}
          >
            <Icon size={14} strokeWidth={2} />
            {label}
            <span className="rounded-full bg-[var(--panel-2)] px-1.5 font-mono text-[10px] font-bold">{counts[key]}</span>
          </button>
        ))}
      </div>

      {feedErr && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-[12px] text-amber-700 dark:text-amber-300">
          <CircleAlert size={14} strokeWidth={2} className="mt-0.5 shrink-0" />
          <p>Could not read the queue: {feedErr}. Check your Firestore security rules.</p>
        </div>
      )}

      {shown.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-[var(--line)] py-16 text-center">
          <Inbox size={28} strokeWidth={1.6} className="text-[var(--muted)]" />
          <p className="mt-3 text-sm font-medium">Nothing here</p>
          <p className="mt-1 text-[13px] text-[var(--muted)]">
            {tab === STATUS.PENDING ? 'No submissions waiting for review.' : `No ${tab} submissions yet.`}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {shown.map((item) => (
            <ReviewCard key={item.docId} item={item} categories={categories} reviewer={user.email} />
          ))}
        </div>
      )}
    </>
  )
}
