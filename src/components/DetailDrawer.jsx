import { useEffect, useState } from 'react'
import {
  X, ExternalLink, Star, ShieldCheck, ShieldOff, Globe, KeyRound, Code2, Link2, Users,
} from 'lucide-react'
import { metaFor, AUTH_LABELS } from '../lib/categories'
import { Badge, CopyButton } from './Bits'
import { track } from '../lib/analytics'

const SNIPPETS = (api) => ({
  curl: `curl -X GET "${api.url}"${api.auth === 'apiKey' ? ` \\\n  -H "Authorization: Bearer $API_KEY"` : ''}`,
  fetch: `const res = await fetch("${api.url}"${
    api.auth === 'apiKey'
      ? `, {\n  headers: { Authorization: \`Bearer \${process.env.API_KEY}\` },\n}`
      : ''
  });\nconst data = await res.json();\nconsole.log(data);`,
  axios: `import axios from "axios";\n\nconst { data } = await axios.get("${api.url}"${
    api.auth === 'apiKey'
      ? `, {\n  headers: { Authorization: \`Bearer \${process.env.API_KEY}\` },\n}`
      : ''
  });`,
})

export function DetailDrawer({ api, fav, onToggleFav, onClose, onPickCategory }) {
  const [tab, setTab] = useState('curl')

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  if (!api) return null
  const { Icon, hue } = metaFor(api.category)
  const auth = AUTH_LABELS[api.auth]
  const tint = `hsl(${hue} 70% 55%)`
  const snippets = SNIPPETS(api)

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/45 backdrop-blur-sm" onClick={onClose} />

      <aside
        className="slide-in relative flex h-full w-full max-w-lg flex-col border-l border-[var(--line)] bg-[var(--panel)]"
        style={{ boxShadow: 'var(--shadow-lg)' }}
        role="dialog"
        aria-modal="true"
        aria-label={api.name}
      >
        <div
          className="relative shrink-0 border-b border-[var(--line)] p-5"
          style={{ background: `linear-gradient(180deg, color-mix(in oklab, ${tint} 12%, transparent), transparent)` }}
        >
          <button
            onClick={onClose}
            className="absolute right-4 top-4 rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--line)]"
            aria-label="Close"
          >
            <X size={18} strokeWidth={1.9} />
          </button>

          <div className="flex items-start gap-3 pr-10">
            <div
              className="grid size-12 shrink-0 place-items-center rounded-xl"
              style={{
                background: `color-mix(in oklab, ${tint} 16%, transparent)`,
                boxShadow: `inset 0 0 0 1px color-mix(in oklab, ${tint} 32%, transparent)`,
                color: tint,
              }}
            >
              <Icon size={22} strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-semibold leading-tight text-[var(--text)]">{api.name}</h2>
              <button
                onClick={() => { onPickCategory(api.category); onClose() }}
                className="mt-1 text-xs font-medium text-[var(--accent)] hover:underline"
              >
                {api.category} {api.sub ? `· ${api.sub}` : ''}
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            <Badge tone={auth.tone}><KeyRound size={11} strokeWidth={2} />{auth.label}</Badge>
            <Badge tone={api.https ? 'green' : 'slate'}>
              {api.https ? <ShieldCheck size={11} strokeWidth={2} /> : <ShieldOff size={11} strokeWidth={2} />}
              {api.https ? 'HTTPS' : 'HTTP only'}
            </Badge>
            {api.community && <Badge tone="violet"><Users size={11} strokeWidth={2} />Community-added</Badge>}
            <Badge tone={api.cors === 'yes' ? 'blue' : 'slate'}>
              <Globe size={11} strokeWidth={2} />
              CORS: {api.cors === 'yes' ? 'yes' : api.cors === 'no' ? 'no' : 'unknown'}
            </Badge>
          </div>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">Description</h3>
            <p className="text-sm leading-6 text-[var(--text-2)]">
              {api.desc || 'No description was provided for this API in the directory.'}
            </p>
          </section>

          <section>
            <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
              <Link2 size={13} strokeWidth={2} /> Endpoint / Docs
            </h3>
            <div className="flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--panel-2)] p-2 pl-3">
              <code className="min-w-0 flex-1 truncate font-mono text-xs text-[var(--text-2)]">{api.url}</code>
              <CopyButton value={api.url} label="" />
            </div>
          </section>

          <section>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                <Code2 size={13} strokeWidth={2} /> Quick start
              </h3>
              <div className="flex gap-1 rounded-lg border border-[var(--line)] bg-[var(--panel-2)] p-0.5">
                {Object.keys(snippets).map((k) => (
                  <button
                    key={k}
                    onClick={() => setTab(k)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium capitalize transition
                      ${tab === k ? 'bg-[var(--panel)] text-[var(--text)] shadow-[var(--shadow-sm)]' : 'text-[var(--muted)] hover:text-[var(--text)]'}`}
                  >
                    {k}
                  </button>
                ))}
              </div>
            </div>
            <div className="relative rounded-xl border border-[var(--line)] bg-[var(--panel-2)]">
              <pre className="overflow-x-auto p-3.5 pr-12 font-mono text-[12px] leading-[1.6] text-[var(--text-2)]">
                <code>{snippets[tab]}</code>
              </pre>
              <div className="absolute right-1.5 top-1.5">
                <CopyButton value={snippets[tab]} label="" onCopy={() => track.copySnippet(api, tab)} />
              </div>
            </div>
          </section>

          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">Details</h3>
            <dl className="divide-y divide-[var(--line)] rounded-xl border border-[var(--line)] text-sm">
              {[
                ['Category', api.category],
                ['Subcategory', api.sub || '—'],
                ['Auth', api.authRaw],
                ['Host', api.domain],
                ['Listed in', api.community ? 'Community submission (admin approved)' : api.source],
                ...(api.submittedBy?.name || api.submittedBy?.email
                  ? [['Submitted by', [api.submittedBy.name, api.submittedBy.email].filter(Boolean).join(' · ')]]
                  : []),
              ].map(([k, v]) => (
                <div key={k} className="flex gap-4 px-3 py-2.5">
                  <dt className="w-28 shrink-0 text-[var(--muted)]">{k}</dt>
                  <dd className="min-w-0 flex-1 break-words text-[var(--text-2)]">{v}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <div className="flex shrink-0 gap-2 border-t border-[var(--line)] p-4">
          <button
            onClick={() => onToggleFav(api)}
            className={`inline-flex items-center gap-2 rounded-xl border border-[var(--line)] px-3.5 py-2.5 text-sm font-medium transition
              hover:bg-[var(--panel-2)] ${fav ? 'text-amber-400' : 'text-[var(--muted)]'}`}
          >
            <Star size={16} strokeWidth={1.9} fill={fav ? 'currentColor' : 'none'} />
            {fav ? 'Saved' : 'Save'}
          </button>
          <a
            href={api.url}
            target="_blank"
            rel="noreferrer noopener"
            onClick={() => track.openDocs(api)}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-fg)]
              transition hover:opacity-90 active:scale-[.99]"
          >
            Visit documentation <ExternalLink size={15} strokeWidth={2} />
          </a>
        </div>
      </aside>
    </div>
  )
}
