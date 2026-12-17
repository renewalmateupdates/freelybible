// GET /api/membership: is the signed-in reader a member? POST { action: 'checkout', plan, returnUrl }
// opens Stripe Checkout; POST { action: 'portal', returnUrl } opens Stripe's billing page.
import { cors, jsonBody, caller } from '../http.mjs'
import { originAllowed } from '../lib.mjs'
import { findMembership, createCheckout, createPortal, safeReturn } from '../membership.mjs'

export default async function handler(req, res) {
  if (!cors(req, res, 'GET, POST, OPTIONS')) return
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) return res.status(503).json({ error: 'Membership is not set up yet.' })
  const user = await caller(req)
  if (!user) return res.status(401).json({ error: 'Sign in first.' })

  try {
    if (req.method === 'GET') {
      const m = await findMembership(user.id, key)
      return res.status(200).json({ member: Boolean(m), plan: m?.plan ?? null, renews: m?.renews ?? null, cancelling: m?.cancelling ?? false })
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'GET or POST.' })
    const body = jsonBody(req)
    const returnUrl = safeReturn(String(body.returnUrl ?? ''), originAllowed)
    if (!returnUrl) return res.status(400).json({ error: 'Bad return address.' })
    if (body.action === 'checkout') {
      if (await findMembership(user.id, key)) return res.status(409).json({ error: 'You are already a member.' })
      const s = await createCheckout({ user, plan: body.plan, returnUrl }, key)
      return res.status(200).json({ url: s.url })
    }
    if (body.action === 'portal') {
      const m = await findMembership(user.id, key)
      if (!m) return res.status(404).json({ error: 'No membership found.' })
      const s = await createPortal({ customer: m.customer, returnUrl }, key)
      return res.status(200).json({ url: s.url })
    }
    return res.status(400).json({ error: 'Unknown action.' })
  } catch (e) {
    console.warn('[membership]', e?.message)
    return res.status(502).json({ error: 'Stripe did not answer. Try again in a minute.' })
  }
}

export const config = { maxDuration: 20 }
