import { PlugZap, Heart, ShieldCheck } from 'lucide-react'

// lucide dropped brand marks, so the GitHub logo is inlined here.
const GithubMark = ({ size = 13 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
    <path d="M12 .5a12 12 0 0 0-3.79 23.4c.6.11.82-.26.82-.58v-2.2c-3.34.72-4.04-1.42-4.04-1.42-.55-1.4-1.34-1.77-1.34-1.77-1.09-.75.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.34-5.47-5.96 0-1.32.47-2.39 1.24-3.23-.12-.3-.54-1.53.12-3.18 0 0 1.01-.32 3.3 1.23a11.4 11.4 0 0 1 6.01 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.23 0 4.63-2.81 5.65-5.49 5.95.43.37.82 1.1.82 2.22v3.29c0 .32.21.7.83.58A12 12 0 0 0 12 .5Z" />
  </svg>
)

export const GITHUB_USER = 'sadiqshah786'
export const GITHUB_URL = `https://github.com/${GITHUB_USER}`

export function Footer({ stats, compact = false }) {
  return (
    <footer className="relative z-10 border-t border-[var(--line)]">
      <div className={`mx-auto flex max-w-6xl flex-col items-center gap-4 px-5 text-xs text-[var(--muted)] sm:flex-row ${compact ? 'py-5' : 'py-7'}`}>
        <span className="flex items-center gap-2">
          <PlugZap size={14} strokeWidth={2} className="text-[var(--accent)]" />
          <b className="font-semibold text-[var(--text)]">APIHub</b>
          {stats && (
            <>
              — {stats.total.toLocaleString()} free &amp; public APIs
              {stats.community > 0 && <> · {stats.community} community-added</>}
            </>
          )}
        </span>

        <span className="flex flex-wrap items-center justify-center gap-1.5 sm:ml-auto">
          Designed &amp; developed by
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer noopener"
            className="font-semibold text-[var(--text)] transition hover:text-[var(--accent)]"
          >
            Sadiq Shah
          </a>
          <Heart size={11} strokeWidth={2.2} fill="currentColor" className="text-[var(--accent)]" />
        </span>

        <span className="flex items-center gap-2">
          <a
            href="#/admin"
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 font-medium transition hover:text-[var(--accent)]"
            title="Admin review queue"
          >
            <ShieldCheck size={13} strokeWidth={1.9} /> Admin
          </a>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--panel)] px-2.5 py-1.5 font-medium transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <GithubMark size={13} />
            @{GITHUB_USER}
          </a>
        </span>
      </div>
    </footer>
  )
}
