import { memo } from 'react'
import { Star, ArrowUpRight, ShieldCheck, Globe, KeyRound, Users } from 'lucide-react'
import { metaFor, AUTH_LABELS } from '../lib/categories'
import { Highlight, Badge } from './Bits'
import { track } from '../lib/analytics'

function ApiCardBase({ api, query, fav, onToggleFav, onOpen, view }) {
  const { Icon, hue } = metaFor(api.category)
  const auth = AUTH_LABELS[api.auth]
  const tint = `hsl(${hue} 70% 55%)`
  const row = view === 'list'

  return (
    <article
      onClick={() => onOpen(api)}
      style={{ '--tint': tint }}
      className={`group edge-glow relative cursor-pointer rounded-2xl border border-[var(--line)] bg-[var(--panel)]
        shadow-[var(--shadow-sm)] transition-all duration-300
        hover:-translate-y-1 hover:shadow-[var(--shadow-md)]
        ${row ? 'flex items-center gap-4 p-3.5' : 'flex flex-col p-4'}`}
    >
      <div
        className={`grid shrink-0 place-items-center rounded-xl transition-transform duration-300 group-hover:scale-105
          ${row ? 'size-11' : 'size-10'}`}
        style={{
          background: `color-mix(in oklab, ${tint} 13%, transparent)`,
          boxShadow: `inset 0 0 0 1px color-mix(in oklab, ${tint} 26%, transparent)`,
          color: tint,
        }}
      >
        <Icon size={row ? 20 : 18} strokeWidth={1.8} />
      </div>

      <div className={`min-w-0 flex-1 ${row ? '' : 'mt-3.5'}`}>
        <div className="flex items-start gap-2">
          <h3 className="min-w-0 flex-1 truncate text-[15px] font-semibold leading-6 tracking-[-0.01em] text-[var(--text)]">
            <Highlight text={api.name} query={query} />
          </h3>
          <button
            type="button"
            title={fav ? 'Remove from saved' : 'Save'}
            onClick={(e) => { e.stopPropagation(); onToggleFav(api) }}
            className={`-mr-1 -mt-0.5 shrink-0 rounded-lg p-1.5 transition hover:bg-[var(--panel-2)]
              ${fav ? 'text-amber-400' : 'text-[var(--muted)] opacity-0 group-hover:opacity-100 focus-visible:opacity-100'}`}
          >
            <Star size={16} strokeWidth={1.8} fill={fav ? 'currentColor' : 'none'} />
          </button>
        </div>

        <p className={`mt-1 text-[13px] leading-5 text-[var(--muted)] ${row ? 'line-clamp-1' : 'line-clamp-2 min-h-10'}`}>
          <Highlight text={api.desc || 'No description available.'} query={query} />
        </p>

        <div className={`flex flex-wrap items-center gap-1.5 ${row ? 'mt-2' : 'mt-3'}`}>
          <Badge tone="tint" style={{ '--tint': tint }}>
            <Icon size={11} strokeWidth={2.1} />
            {api.sub || api.category}
          </Badge>
          <Badge tone={auth.tone}>
            <KeyRound size={11} strokeWidth={2.1} />
            {auth.short}
          </Badge>
          {api.https && <Badge tone="green"><ShieldCheck size={11} strokeWidth={2.1} />HTTPS</Badge>}
          {api.cors === 'yes' && <Badge tone="blue"><Globe size={11} strokeWidth={2.1} />CORS</Badge>}
          {api.community && <Badge tone="violet"><Users size={11} strokeWidth={2.1} />Community</Badge>}
        </div>
      </div>

      <div className={`flex items-center gap-2 ${row ? '' : 'mt-3.5 border-t border-[var(--line-soft)] pt-3'}`}>
        {!row && (
          <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-[var(--muted)]">{api.domain}</span>
        )}
        <a
          href={api.url}
          target="_blank"
          rel="noreferrer noopener"
          onClick={(e) => { e.stopPropagation(); track.openDocs(api) }}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--muted)]
            transition group-hover:text-[var(--accent)] hover:bg-[color-mix(in_oklab,var(--accent)_12%,transparent)]"
        >
          Open
          <ArrowUpRight size={14} strokeWidth={2.2} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
      </div>
    </article>
  )
}

export const ApiCard = memo(ApiCardBase)
