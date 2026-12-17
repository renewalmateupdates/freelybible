// The funnel: what visitors do, from first visit to Plus. The app sends steps to
// POST /api/track; /api/admin reads them back as counts of distinct visitors.

/** Steps in funnel order. A step not listed here is refused. */
export const FUNNEL_STEPS = [
  'visit', // first page of a session (landing, referrer, utm)
  'read_opened', // opened a chapter
  'gate_shown', // tried to study while signed out (props.reason)
  'signup_completed', // first sign-in of a new account
  'study_action', // first highlight, note, bookmark or plan of a session
  'offline_downloaded', // saved a book or the library for offline
  'ask_used', // Shelby answered
  'plus_checkout', // opened Plus checkout
]
export const SIDE_EVENTS = ['merch_clicked', 'give_clicked', 'app_installed', 'share_made']
const ALL = new Set([...FUNNEL_STEPS, ...SIDE_EVENTS])

const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : undefined)

/** Checks a track body; returns { ok, value } or { ok: false, error }. */
export function cleanEvent(body) {
  if (!body || typeof body !== 'object') return { ok: false, error: 'Send a JSON body.' }
  const event = str(body.event, 40)
  if (!event || !ALL.has(event)) return { ok: false, error: 'Unknown event.' }
  const visitor = str(body.visitor, 64)
  if (!visitor || !/^[a-z0-9-]{8,64}$/i.test(visitor)) return { ok: false, error: 'Bad visitor.' }
  const props = {}
  const raw = body.props && typeof body.props === 'object' ? body.props : {}
  for (const k of Object.keys(raw).slice(0, 8)) {
    if (!/^[a-z_]{1,24}$/.test(k)) continue
    const v = raw[k]
    if (typeof v === 'string') props[k] = v.slice(0, 200)
    else if (typeof v === 'number' && Number.isFinite(v)) props[k] = v
  }
  return { ok: true, value: { event, visitor, props } }
}

/** Distinct visitors per step, where sessions start, and why the gate showed. */
export function summarizeFunnel(rows) {
  const by = {}
  for (const e of [...FUNNEL_STEPS, ...SIDE_EVENTS]) by[e] = new Set()
  const sources = {}
  const landings = {}
  const reasons = {}
  for (const r of rows) {
    if (!by[r.event]) continue
    by[r.event].add(r.visitor)
    if (r.event === 'visit') {
      const src = r.props?.utm_source || r.props?.referrer || 'direct'
      sources[src] = (sources[src] ?? 0) + 1
      const land = r.props?.landing || '/'
      landings[land] = (landings[land] ?? 0) + 1
    }
    if (r.event === 'gate_shown') {
      const why = r.props?.reason || 'other'
      reasons[why] = (reasons[why] ?? 0) + 1
    }
  }
  const top = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 10)
  return {
    steps: FUNNEL_STEPS.map((e) => ({ event: e, visitors: by[e].size })),
    side: SIDE_EVENTS.map((e) => ({ event: e, visitors: by[e].size })),
    sources: top(sources),
    landings: top(landings),
    reasons: top(reasons),
    events: rows.length,
  }
}

/** Every event since `sinceIso`, paged (PostgREST stops at 1,000 rows). */
export async function fetchEvents(url, service, sinceIso, cap = 20000) {
  const out = []
  for (let from = 0; from < cap; from += 1000) {
    const res = await fetch(`${url}/rest/v1/funnel_events?select=visitor,event,props&at=gte.${encodeURIComponent(sinceIso)}&order=at.desc`, {
      headers: { apikey: service, authorization: `Bearer ${service}`, range: `${from}-${from + 999}` },
    })
    if (!res.ok) throw new Error(`funnel_events ${res.status}: ${(await res.text()).slice(0, 200)}`)
    const page = await res.json()
    out.push(...page)
    if (page.length < 1000) break
  }
  return out
}

export async function insertEvent(url, service, row) {
  const res = await fetch(`${url}/rest/v1/funnel_events`, {
    method: 'POST',
    headers: { apikey: service, authorization: `Bearer ${service}`, 'content-type': 'application/json', prefer: 'return=minimal' },
    body: JSON.stringify(row),
  })
  if (!res.ok) throw new Error(`insert ${res.status}: ${(await res.text()).slice(0, 200)}`)
}
