// POST /api/ask: the study buddy. Deployed as its own small Vercel project with Root
// Directory "ask-server" and GEMINI_API_KEY set. See ask-server/README.md.

import { originAllowed, readBody, buildPrompt, askGemini, makeLimiter, DAILY_PER_ADDRESS } from '../lib.mjs'
import { FREE_DAILY, MEMBER_DAILY, findMembership, makeMemberCache } from '../membership.mjs'
import { caller } from '../http.mjs'

const take = makeLimiter()
const members = makeMemberCache()

/** Members get MEMBER_DAILY answers a day per account; everyone else FREE_DAILY per device. */
async function isMember(user) {
  const key = process.env.STRIPE_SECRET_KEY
  if (!user || !key) return false
  const known = members.get(user.id)
  if (known !== undefined) return known
  try {
    const m = Boolean(await findMembership(user.id, key))
    members.set(user.id, m)
    return m
  } catch (e) {
    console.warn('[ask] membership check failed:', e?.message)
    return false
  }
}

export default async function handler(req, res) {
  const origin = req.headers.origin
  if (originAllowed(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Vary', 'Origin')
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'content-type, authorization')
  }
  if (req.method === 'OPTIONS') return res.status(204).end()
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only.' })
  if (!originAllowed(origin)) return res.status(403).json({ error: 'Not allowed.' })

  const key = process.env.GEMINI_API_KEY
  if (!key) return res.status(503).json({ error: 'The study buddy is not set up yet.' })

  const body = readBody(typeof req.body === 'string' ? safeJson(req.body) : req.body)
  if (!body.ok) return res.status(400).json({ error: body.error })

  const address = String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim() || 'unknown'
  const user = await caller(req).catch(() => null)
  const member = await isMember(user)
  if (member) {
    if (!take(`u:${user.id}`, MEMBER_DAILY)) {
      return res.status(429).json({ error: `That's today's ${MEMBER_DAILY} answers. It resets tomorrow.`, member: true })
    }
  } else if (!take(`d:${body.value.device}`, FREE_DAILY) || !take(`a:${address}`, DAILY_PER_ADDRESS)) {
    return res.status(429).json({ error: `That's today's ${FREE_DAILY} free answers. Sacred Shelves Plus gives you ${MEMBER_DAILY} a day.`, member: false, upgrade: true })
  }

  try {
    const { text } = await askGemini(buildPrompt(body.value), key)
    return res.status(200).json({ answer: text, member })
  } catch (e) {
    console.warn('[ask] no model answered:', e?.message)
    return res.status(502).json({ error: 'The AI did not answer. Try again in a minute.' })
  }
}

function safeJson(s) {
  try { return JSON.parse(s) } catch { return null }
}

export const config = { maxDuration: 40 }
