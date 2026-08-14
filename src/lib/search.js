// Lightweight scoring search over the API dataset.
// Every term must match somewhere (AND); the score rewards prefix / name hits.

const norm = (s) => (s || '').toLowerCase()

export function buildIndex(apis) {
  return apis.map((a) => ({
    api: a,
    name: norm(a.name),
    cat: norm(a.category),
    sub: norm(a.sub),
    desc: norm(a.desc),
    domain: norm(a.domain),
  }))
}

function scoreOne(row, term) {
  if (row.name.startsWith(term)) return 120
  const wordHit = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(row.name)
  if (wordHit) return 90
  if (row.name.includes(term)) return 60
  if (row.cat.includes(term)) return 34
  if (row.sub.includes(term)) return 30
  if (row.domain.includes(term)) return 24
  if (row.desc.includes(term)) return 16
  return 0
}

export function search(index, query) {
  const terms = norm(query).split(/\s+/).filter(Boolean)
  if (!terms.length) return null

  const out = []
  for (const row of index) {
    let total = 0
    let ok = true
    for (const t of terms) {
      const s = scoreOne(row, t)
      if (!s) { ok = false; break }
      total += s
    }
    if (ok) out.push({ api: row.api, score: total - Math.min(row.name.length, 40) * 0.15 })
  }
  out.sort((a, b) => b.score - a.score || a.api.name.localeCompare(b.api.name))
  return out.map((r) => r.api)
}

// Splits text into [{ text, hit }] chunks for <mark> rendering.
export function highlight(text, query) {
  const terms = norm(query).split(/\s+/).filter(Boolean)
  if (!terms.length || !text) return [{ text, hit: false }]

  const lower = norm(text)
  const flags = new Uint8Array(text.length)
  for (const t of terms) {
    let from = 0
    for (;;) {
      const i = lower.indexOf(t, from)
      if (i === -1) break
      flags.fill(1, i, i + t.length)
      from = i + t.length
    }
  }

  const parts = []
  let start = 0
  for (let i = 1; i <= text.length; i++) {
    if (i === text.length || flags[i] !== flags[start]) {
      parts.push({ text: text.slice(start, i), hit: flags[start] === 1 })
      start = i
    }
  }
  return parts
}
