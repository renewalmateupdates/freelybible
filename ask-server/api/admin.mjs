// GET /api/admin: the owner's numbers (ask-server/admin.mjs). Signed-in admins only.
import { cors, caller } from '../http.mjs'
import { fetchEvents, summarizeFunnel } from '../funnel.mjs'
import { isAdmin, summarizeUsers, summarizeSubs, listAllUsers, countSynced, listPlusSubs } from '../admin.mjs'

export default async function handler(req, res) {
  if (!cors(req, res, 'GET, OPTIONS')) return
  if (req.method !== 'GET') return res.status(405).json({ error: 'GET only.' })
  const user = await caller(req)
  if (!user) return res.status(401).json({ error: 'Sign in first.' })
  if (!isAdmin(user)) return res.status(403).json({ error: 'This page is for the owner.' })
  const url = process.env.SUPABASE_URL
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY
  const stripeKey = process.env.STRIPE_SECRET_KEY
  res.setHeader('Cache-Control', 'no-store')
  const out = { generatedAt: new Date().toISOString(), accounts: null, synced: null, funnel: null, plus: null, missing: [] }
  if (!service) out.missing.push('SUPABASE_SERVICE_ROLE_KEY')
  if (!stripeKey) out.missing.push('STRIPE_SECRET_KEY')
  const jobs = []
  if (service) {
    jobs.push(listAllUsers(url, service).then((u) => { out.accounts = summarizeUsers(u) }).catch((e) => console.warn('[admin] users', e.message)))
    const since = new Date(Date.now() - 30 * 86_400_000).toISOString()
    jobs.push(fetchEvents(url, service, since).then((rows) => { out.funnel = summarizeFunnel(rows) }).catch((e) => console.warn('[admin] funnel', e.message)))
    jobs.push(countSynced(url, service).then((n) => { out.synced = n }).catch((e) => console.warn('[admin] synced', e.message)))
  }
  if (stripeKey) jobs.push(listPlusSubs(stripeKey).then((s) => { out.plus = summarizeSubs(s) }).catch((e) => console.warn('[admin] stripe', e.message)))
  await Promise.all(jobs)
  return res.status(200).json(out)
}

export const config = { maxDuration: 20 }
