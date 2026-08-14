import { useState } from 'react'
import {
  PlugZap, ArrowLeft, Send, CircleCheck, CircleAlert, Loader2, Link2,
  KeyRound, ShieldCheck, Globe, Info, Plus, LogOut, UserRound,
} from 'lucide-react'
import { metaFor, AUTH_LABELS } from '../lib/categories'
import { submitApi, findByUrl } from '../lib/submissions'
import { isConfigured } from '../lib/firebase'
import { useAuth } from '../lib/useAuth'
import { track } from '../lib/analytics'
import { Footer } from '../components/Footer'

const EMPTY = {
  name: '', url: '', category: '', newCategory: '', sub: '', desc: '',
  auth: 'none', https: true, cors: 'unknown', docsNotes: '',
}

const NEW_CATEGORY = '__new__'

const GoogleMark = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-3.2-.4-4.7H24v8.9h11.8c-.5 2.7-2 5-4.4 6.6v5.5h7.1c4.1-3.8 6.6-9.4 6.6-16.3z" />
    <path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.2l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.5-3.8-12.2-9H4.5v5.7C8.1 41.2 15.5 46 24 46z" />
    <path fill="#FBBC05" d="M11.8 28.4c-.4-1.3-.7-2.7-.7-4.4s.3-3.1.7-4.4v-5.7H4.5C2.9 17.1 2 20.4 2 24s.9 6.9 2.5 10.1l7.3-5.7z" />
    <path fill="#EA4335" d="M24 10.8c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3C34.9 4.2 29.9 2 24 2 15.5 2 8.1 6.8 4.5 13.9l7.3 5.7c1.7-5.2 6.5-8.8 12.2-8.8z" />
  </svg>
)

function Field({ label, hint, required, error, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline gap-1.5 text-[13px] font-medium text-[var(--text)]">
        {label}
        {required && <span className="text-[var(--accent)]">*</span>}
        {hint && <span className="text-[11px] font-normal text-[var(--muted)]">{hint}</span>}
      </span>
      {children}
      {error && (
        <span className="mt-1 flex items-center gap-1 text-[11px] text-rose-500">
          <CircleAlert size={11} strokeWidth={2.2} /> {error}
        </span>
      )}
    </label>
  )
}

const inputCls =
  'w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-sm text-[var(--text)] outline-none transition ' +
  'placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_color-mix(in_oklab,var(--accent)_14%,transparent)]'

export function Submit({ categories, dark, onToggleTheme, onHome, onBrowse, stats }) {
  const { user, loading: authLoading, error: authError, login, logout } = useAuth('submit')
  const [v, setV] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [dupe, setDupe] = useState(null)
  const [failure, setFailure] = useState('')

  const set = (k) => (e) => {
    const value = e?.target?.type === 'checkbox' ? e.target.checked : e?.target ? e.target.value : e
    setV((s) => ({ ...s, [k]: value }))
    setErrors((s) => ({ ...s, [k]: '' }))
  }

  const resolvedCategory = v.category === NEW_CATEGORY ? v.newCategory.trim() : v.category

  const validate = () => {
    const e = {}
    if (!v.name.trim()) e.name = 'Give the API a name.'
    if (!v.url.trim()) e.url = 'A documentation or endpoint URL is required.'
    else {
      try {
        const u = new URL(v.url.trim())
        if (!/^https?:$/.test(u.protocol)) e.url = 'URL must start with http:// or https://'
      } catch { e.url = 'That does not look like a valid URL.' }
    }
    if (!resolvedCategory) e.category = 'Pick a category, or add a new one.'
    if (!v.desc.trim()) e.desc = 'A one-line description helps people find it.'
    else if (v.desc.trim().length < 15) e.desc = 'Please write at least 15 characters.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const onSubmit = async (ev) => {
    ev.preventDefault()
    setFailure('')
    setDupe(null)
    if (!validate()) {
      track.submitBlocked('validation')
      return
    }

    track.submitStart()
    setBusy(true)
    try {
      const existing = await findByUrl(v.url)
      if (existing.length) {
        setDupe(existing[0])
        track.submitBlocked('duplicate_url')
        setBusy(false)
        return
      }
      await submitApi({ ...v, category: resolvedCategory }, user)
      track.submitSuccess(resolvedCategory, v.category === NEW_CATEGORY)
      setDone(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      track.submitBlocked('error')
      setFailure(err.message || 'Could not save your submission. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const previewMeta = metaFor(resolvedCategory)

  return (
    <div className="app-bg min-h-screen">
      <header className="glass sticky top-0 z-30 border-b border-[var(--line)]">
        <div className="mx-auto flex h-[60px] max-w-3xl items-center gap-3 px-5">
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
          <button
            onClick={onBrowse}
            className="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--panel)] px-3 py-2 text-[13px] font-medium text-[var(--muted)] transition hover:text-[var(--text)]"
          >
            <ArrowLeft size={14} strokeWidth={2} /> Directory
          </button>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-3xl px-5 pb-16 pt-8">
        {done ? (
          <div className="fade-up rounded-3xl border border-[var(--line)] bg-[var(--panel)] p-10 text-center shadow-[var(--shadow-md)]">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-emerald-500/12 text-emerald-500">
              <CircleCheck size={28} strokeWidth={1.8} />
            </span>
            <h1 className="mt-4 text-2xl font-bold tracking-[-0.02em]">Submission received</h1>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--muted)]">
              Thanks! <b className="text-[var(--text)]">{v.name}</b> is now in the review queue. An admin will
              check the documentation and category, and once approved it appears in the directory for everyone.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2.5">
              <button
                onClick={() => { setV(EMPTY); setDone(false) }}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-fg)] transition hover:opacity-90"
              >
                <Plus size={15} strokeWidth={2.2} /> Submit another
              </button>
              <button
                onClick={onBrowse}
                className="rounded-xl border border-[var(--line)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                Back to directory
              </button>
            </div>
          </div>
        ) : authLoading ? (
          <div className="flex items-center justify-center gap-2 py-24 text-sm text-[var(--muted)]">
            <Loader2 size={16} className="animate-spin" /> Checking your session…
          </div>
        ) : !user ? (
          <div className="mx-auto max-w-sm rounded-3xl border border-[var(--line)] bg-[var(--panel)] p-8 text-center shadow-[var(--shadow-md)]">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-[color-mix(in_oklab,var(--accent)_13%,transparent)] text-[var(--accent)]">
              <UserRound size={22} strokeWidth={1.9} />
            </span>
            <h1 className="mt-4 text-xl font-bold tracking-[-0.02em]">Sign in to submit</h1>
            <p className="mt-2 text-[13px] leading-6 text-[var(--muted)]">
              We ask for a Google account so the reviewer can follow up on your submission,
              and to keep spam out of the queue.
            </p>
            <button
              onClick={login}
              disabled={!isConfigured}
              className="mt-5 flex w-full items-center justify-center gap-2.5 rounded-xl border border-[var(--line)] bg-[var(--panel-2)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <GoogleMark /> Continue with Google
            </button>
            {authError && <p className="mt-3 text-[12px] text-rose-500">{authError}</p>}
            {!isConfigured && (
              <p className="mt-3 text-[12px] text-amber-600 dark:text-amber-400">
                Firebase is not configured — add your keys to .env and restart the dev server.
              </p>
            )}
            <button onClick={onBrowse} className="mt-4 text-[13px] font-medium text-[var(--muted)] transition hover:text-[var(--accent)]">
              Back to the directory
            </button>
          </div>
        ) : (
          <>
            <div className="mb-7">
              <h1 className="text-[28px] font-bold tracking-[-0.03em]">Submit an API</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--muted)]">
                Know a free or public API that is missing? Add it here. An admin reviews the documentation
                and the category before it goes live in the directory.
              </p>
            </div>

            {!isConfigured && (
              <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-[13px] text-amber-700 dark:text-amber-300">
                <CircleAlert size={16} strokeWidth={2} className="mt-0.5 shrink-0" />
                <p>Firebase is not configured — copy <code className="font-mono">.env.example</code> to <code className="font-mono">.env</code>, fill in the keys and restart the dev server.</p>
              </div>
            )}

            {failure && (
              <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-[13px] text-rose-600 dark:text-rose-300">
                <CircleAlert size={16} strokeWidth={2} className="mt-0.5 shrink-0" />
                <p>{failure}</p>
              </div>
            )}

            {dupe && (
              <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-[13px] text-amber-700 dark:text-amber-300">
                <Info size={16} strokeWidth={2} className="mt-0.5 shrink-0" />
                <p>
                  <b>{dupe.name}</b> was already submitted with this URL (status: {dupe.status}).
                  Change the URL if this is a different API.
                </p>
              </div>
            )}

            <form onSubmit={onSubmit} className="space-y-5">
              <section className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5 shadow-[var(--shadow-sm)]">
                <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">The API</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Name" required error={errors.name}>
                    <input className={inputCls} value={v.name} onChange={set('name')} placeholder="OpenWeatherMap" />
                  </Field>

                  <Field label="Documentation URL" required error={errors.url}>
                    <input className={inputCls} value={v.url} onChange={set('url')} placeholder="https://openweathermap.org/api" />
                  </Field>

                  <Field label="Category" required error={errors.category}>
                    <select className={inputCls} value={v.category} onChange={set('category')}>
                      <option value="">Choose a category…</option>
                      {categories.map(([name, count]) => (
                        <option key={name} value={name}>{name} ({count})</option>
                      ))}
                      <option value={NEW_CATEGORY}>+ Suggest a new category</option>
                    </select>
                  </Field>

                  <Field label="Subcategory" hint="optional">
                    <input className={inputCls} value={v.sub} onChange={set('sub')} placeholder="Weather" />
                  </Field>

                  {v.category === NEW_CATEGORY && (
                    <div className="sm:col-span-2">
                      <Field label="New category name" required hint="the admin can rename it during review" error={errors.category}>
                        <input className={inputCls} value={v.newCategory} onChange={set('newCategory')} placeholder="Robotics & Drones" />
                      </Field>
                    </div>
                  )}

                  <div className="sm:col-span-2">
                    <Field label="Description" required hint="one line, what it does" error={errors.desc}>
                      <textarea
                        rows={2}
                        className={`${inputCls} resize-y`}
                        value={v.desc}
                        onChange={set('desc')}
                        placeholder="Current weather, forecasts and historical data for any location"
                      />
                    </Field>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5 shadow-[var(--shadow-sm)]">
                <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">Technical details</h2>
                <div className="grid gap-4 sm:grid-cols-3">
                  <Field label="Authentication">
                    <select className={inputCls} value={v.auth} onChange={set('auth')}>
                      {Object.entries(AUTH_LABELS).map(([k, a]) => (
                        <option key={k} value={k}>{a.label}</option>
                      ))}
                    </select>
                  </Field>

                  <Field label="CORS support">
                    <select className={inputCls} value={v.cors} onChange={set('cors')}>
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                      <option value="unknown">Unknown</option>
                    </select>
                  </Field>

                  <Field label="HTTPS">
                    <button
                      type="button"
                      onClick={() => setV((s) => ({ ...s, https: !s.https }))}
                      className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition
                        ${v.https
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300'
                          : 'border-[var(--line)] bg-[var(--bg)] text-[var(--muted)]'}`}
                    >
                      <ShieldCheck size={15} strokeWidth={2} />
                      {v.https ? 'Serves over HTTPS' : 'HTTP only'}
                    </button>
                  </Field>

                  <div className="sm:col-span-3">
                    <Field label="Notes for the reviewer" hint="optional — rate limits, signup steps, anything useful">
                      <textarea
                        rows={2}
                        className={`${inputCls} resize-y`}
                        value={v.docsNotes}
                        onChange={set('docsNotes')}
                        placeholder="Free tier allows 60 calls/minute. Key arrives instantly after signup."
                      />
                    </Field>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5 shadow-[var(--shadow-sm)]">
                <h2 className="mb-1 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">Submitting as</h2>
                <p className="mb-4 text-[12px] text-[var(--muted)]">
                  Attached to your submission so the admin can reach you if something needs clarifying.
                </p>
                <div className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--panel-2)] p-3">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="" className="size-10 shrink-0 rounded-full" referrerPolicy="no-referrer" />
                  ) : (
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[color-mix(in_oklab,var(--accent)_13%,transparent)] text-[var(--accent)]">
                      <UserRound size={19} strokeWidth={1.9} />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-medium text-[var(--text)]">{user.displayName || 'Signed in'}</p>
                    <p className="truncate text-[12px] text-[var(--muted)]">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={logout}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[var(--line)] px-2.5 py-1.5 text-xs font-medium text-[var(--muted)] transition hover:text-rose-500"
                  >
                    <LogOut size={13} strokeWidth={2} /> Sign out
                  </button>
                </div>
              </section>

              {/* Live preview of the card the reviewer will see */}
              {(v.name || resolvedCategory) && (
                <section className="rounded-2xl border border-dashed border-[var(--line)] p-5">
                  <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">Preview</h2>
                  <div className="flex items-start gap-3 rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-4">
                    <span
                      className="grid size-10 shrink-0 place-items-center rounded-xl"
                      style={{
                        background: `hsl(${previewMeta.hue} 70% 55% / .13)`,
                        color: `hsl(${previewMeta.hue} 70% 55%)`,
                      }}
                    >
                      <previewMeta.Icon size={18} strokeWidth={1.8} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-semibold">{v.name || 'Your API name'}</p>
                      <p className="mt-0.5 line-clamp-2 text-[13px] text-[var(--muted)]">
                        {v.desc || 'Your description will appear here.'}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
                        <span className="rounded-md bg-[var(--panel-2)] px-1.5 py-0.5 text-[var(--muted)]">
                          {resolvedCategory || 'Category'}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-md bg-[var(--panel-2)] px-1.5 py-0.5 text-[var(--muted)]">
                          <KeyRound size={10} strokeWidth={2.2} /> {AUTH_LABELS[v.auth].short}
                        </span>
                        {v.https && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-emerald-600 dark:text-emerald-300">
                            <ShieldCheck size={10} strokeWidth={2.2} /> HTTPS
                          </span>
                        )}
                        {v.cors === 'yes' && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-sky-500/10 px-1.5 py-0.5 text-sky-600 dark:text-sky-300">
                            <Globe size={10} strokeWidth={2.2} /> CORS
                          </span>
                        )}
                      </div>
                      {v.url && (
                        <p className="mt-2 flex items-center gap-1 truncate font-mono text-[11px] text-[var(--muted)]">
                          <Link2 size={11} strokeWidth={2} /> {v.url}
                        </p>
                      )}
                    </div>
                  </div>
                </section>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={busy || !isConfigured}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-fg)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {busy ? <Loader2 size={15} strokeWidth={2.2} className="animate-spin" /> : <Send size={15} strokeWidth={2.2} />}
                  {busy ? 'Submitting…' : 'Submit for review'}
                </button>
                <button
                  type="button"
                  onClick={() => { setV(EMPTY); setErrors({}); setDupe(null) }}
                  className="text-sm font-medium text-[var(--muted)] transition hover:text-[var(--text)]"
                >
                  Clear form
                </button>
              </div>
            </form>
          </>
        )}
      </main>

      <Footer stats={stats} compact />
    </div>
  )
}
