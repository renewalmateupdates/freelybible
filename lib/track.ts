'use client'

import { API_BASE } from './membership'

// Funnel steps sent to the ask server (ask-server/funnel.mjs). A random visitor id in
// localStorage, nothing personal. Steps marked `once` are sent once per browser session.
type Step =
  | 'visit' | 'read_opened' | 'gate_shown' | 'signup_completed' | 'study_action'
  | 'offline_downloaded' | 'ask_used' | 'plus_checkout'
  | 'merch_clicked' | 'give_clicked' | 'app_installed' | 'share_made'

const VISITOR = 'freely:v1:visitor'

function visitorId(): string {
  try {
    let v = localStorage.getItem(VISITOR)
    if (!v) { v = crypto.randomUUID(); localStorage.setItem(VISITOR, v) }
    return v
  } catch {
    return 'anonymous-visitor'
  }
}

export function track(event: Step, props: Record<string, string | number> = {}, opts: { once?: boolean } = {}) {
  if (typeof window === 'undefined' || !API_BASE) return
  try {
    if (opts.once) {
      const k = `freely:s:${event}`
      if (sessionStorage.getItem(k)) return
      sessionStorage.setItem(k, '1')
    }
    // text/plain keeps this a simple request (no preflight); keepalive lets it outlive the page.
    void fetch(`${API_BASE}/api/track`, {
      method: 'POST',
      keepalive: true,
      headers: { 'content-type': 'text/plain' },
      body: JSON.stringify({ event, visitor: visitorId(), props }),
    }).catch(() => {})
  } catch {
    /* tracking never breaks the app */
  }
}

/** The first page of a session: where it landed and where the visitor came from. */
export function trackVisit() {
  if (typeof window === 'undefined') return
  const q = new URLSearchParams(location.search)
  let referrer = ''
  try { referrer = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : '' } catch { /* bad referrer */ }
  if (referrer === location.hostname) referrer = ''
  const props: Record<string, string> = { landing: location.pathname }
  if (referrer) props.referrer = referrer
  for (const k of ['utm_source', 'utm_medium', 'utm_campaign']) { const v = q.get(k); if (v) props[k] = v }
  track('visit', props, { once: true })
}
