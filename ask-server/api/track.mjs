// POST /api/track: one funnel step from the app (ask-server/funnel.mjs). Sent as
// text/plain with keepalive, so it is a simple request and survives leaving the page.
import { cors, jsonBody, caller } from '../http.mjs'
import { cleanEvent, insertEvent } from '../funnel.mjs'

export default async function handler(req, res) {
  if (!cors(req, res)) return
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only.' })
  const checked = cleanEvent(jsonBody(req))
  if (!checked.ok) return res.status(400).json({ error: checked.error })
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!service) return res.status(503).json({ error: 'Tracking is not configured.' })
  const user = req.headers.authorization ? await caller(req).catch(() => null) : null
  try {
    await insertEvent(process.env.SUPABASE_URL, service, { ...checked.value, user_id: user?.id ?? null })
  } catch (e) {
    console.warn('[track]', e.message)
    return res.status(500).json({ error: 'Not recorded.' })
  }
  return res.status(204).end()
}

export const config = { maxDuration: 10 }
