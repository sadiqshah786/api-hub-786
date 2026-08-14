import { useEffect, useRef, useState } from 'react'
import { UserRound, LogOut, Plus, Star, ShieldCheck, Loader2, ChevronDown } from 'lucide-react'
import { useAuth } from '../lib/useAuth'
import { isConfigured } from '../lib/firebase'

const GoogleMark = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-3.2-.4-4.7H24v8.9h11.8c-.5 2.7-2 5-4.4 6.6v5.5h7.1c4.1-3.8 6.6-9.4 6.6-16.3z" />
    <path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.2l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.5-3.8-12.2-9H4.5v5.7C8.1 41.2 15.5 46 24 46z" />
    <path fill="#FBBC05" d="M11.8 28.4c-.4-1.3-.7-2.7-.7-4.4s.3-3.1.7-4.4v-5.7H4.5C2.9 17.1 2 20.4 2 24s.9 6.9 2.5 10.1l7.3-5.7z" />
    <path fill="#EA4335" d="M24 10.8c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3C34.9 4.2 29.9 2 24 2 15.5 2 8.1 6.8 4.5 13.9l7.3 5.7c1.7-5.2 6.5-8.8 12.2-8.8z" />
  </svg>
)

function Avatar({ user, size = 32 }) {
  const [broken, setBroken] = useState(false)
  const initial = (user.displayName || user.email || '?').trim().charAt(0).toUpperCase()

  if (user.photoURL && !broken) {
    return (
      <img
        src={user.photoURL}
        alt=""
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
        className="shrink-0 rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    )
  }
  return (
    <span
      className="grid shrink-0 place-items-center rounded-full text-[var(--accent-fg)]"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.42,
        fontWeight: 600,
        background: 'linear-gradient(140deg, var(--accent), var(--accent-2))',
      }}
    >
      {initial}
    </span>
  )
}

export function UserMenu({ onSubmit, onShowSaved, onAdmin, context = 'header' }) {
  const { user, loading, login, logout, admin } = useAuth(context)
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const onDoc = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  if (!isConfigured) return null

  if (loading) {
    return (
      <span className="grid size-9 place-items-center text-[var(--muted)]">
        <Loader2 size={16} className="animate-spin" />
      </span>
    )
  }

  if (!user) {
    return (
      <button
        onClick={login}
        className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--panel)] px-3 py-2 text-[13px] font-medium text-[var(--text)] transition hover:border-[var(--accent)]"
      >
        <GoogleMark />
        <span className="hidden sm:inline">Sign in</span>
      </button>
    )
  }

  const item =
    'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] text-[var(--muted)] transition hover:bg-[var(--panel-2)] hover:text-[var(--text)]'

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((s) => !s)}
        className={`flex items-center gap-1.5 rounded-xl p-1 pr-1.5 transition hover:bg-[var(--panel-2)] ${open ? 'bg-[var(--panel-2)]' : ''}`}
        title={user.email}
      >
        <Avatar user={user} />
        <ChevronDown size={14} strokeWidth={2.2} className={`text-[var(--muted)] transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          className="scale-in absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-1.5"
          style={{ boxShadow: 'var(--shadow-lg)' }}
        >
          <div className="flex items-center gap-2.5 rounded-xl bg-[var(--panel-2)] p-2.5">
            <Avatar user={user} size={38} />
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-[var(--text)]">
                {user.displayName || 'Signed in'}
              </p>
              <p className="truncate text-[11px] text-[var(--muted)]">{user.email}</p>
              {admin && (
                <span className="mt-1 inline-flex items-center gap-1 rounded-md bg-[color-mix(in_oklab,var(--accent)_14%,transparent)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
                  <ShieldCheck size={10} strokeWidth={2.4} /> ADMIN
                </span>
              )}
            </div>
          </div>

          <div className="mt-1.5 space-y-0.5">
            {onSubmit && (
              <button className={item} onClick={() => { setOpen(false); onSubmit() }}>
                <Plus size={15} strokeWidth={2} /> Submit an API
              </button>
            )}
            {onShowSaved && (
              <button className={item} onClick={() => { setOpen(false); onShowSaved() }}>
                <Star size={15} strokeWidth={2} /> Saved APIs
              </button>
            )}
            {admin && onAdmin && (
              <button className={item} onClick={() => { setOpen(false); onAdmin() }}>
                <ShieldCheck size={15} strokeWidth={2} /> Review queue
              </button>
            )}
          </div>

          <div className="mt-1.5 border-t border-[var(--line-soft)] pt-1.5">
            <button
              className={`${item} hover:text-rose-500`}
              onClick={() => { setOpen(false); logout() }}
            >
              <LogOut size={15} strokeWidth={2} /> Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export { UserRound }
