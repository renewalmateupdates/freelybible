// The owner's numbers for /admin: accounts (Supabase Auth admin API), synced libraries
// (reader_state) and Plus (Stripe subscriptions carrying metadata sacred_user). Needs
// SUPABASE_SERVICE_ROLE_KEY on this server; only emails in ADMIN_EMAILS may read it.

export const DEFAULT_ADMINS = ['socialmatehq@gmail.com']

export function adminEmails(env = process.env) {
  const list = String(env.ADMIN_EMAILS ?? '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean)
  return list.length ? list : DEFAULT_ADMINS
}

export function isAdmin(user, env = process.env) {
  const email = String(user?.email ?? '').toLowerCase()
  return Boolean(email) && user?.email_confirmed_at !== null && adminEmails(env).includes(email)
}

const DAY = 86_400_000

/** Accounts summary from the auth users list. */
export function summarizeUsers(users, now = Date.now()) {
  const t = (s) => (s ? Date.parse(s) : 0)
  const count = (field, days) => users.filter((u) => now - t(u[field]) <= days * DAY).length
  const provider = {}
  for (const u of users) {
    const p = u.app_metadata?.provider ?? 'email'
    provider[p] = (provider[p] ?? 0) + 1
  }
  const recent = [...users]
    .sort((a, b) => t(b.created_at) - t(a.created_at))
    .slice(0, 25)
    .map((u) => ({ email: u.email ?? '', created: u.created_at, lastSignIn: u.last_sign_in_at ?? null, provider: u.app_metadata?.provider ?? 'email', confirmed: Boolean(u.email_confirmed_at) }))
  return {
    total: users.length,
    confirmed: users.filter((u) => u.email_confirmed_at).length,
    new7: count('created_at', 7),
    new30: count('created_at', 30),
    active7: count('last_sign_in_at', 7),
    provider,
    recent,
  }
}

/** Plus summary from Stripe subscriptions; MRR counts a yearly plan as a twelfth. */
export function summarizeSubs(subs) {
  const live = subs.filter((s) => ['active', 'trialing', 'past_due'].includes(s.status))
  let mrrCents = 0
  let monthly = 0
  let yearly = 0
  for (const s of live) {
    const price = s.items?.data?.[0]?.price
    const cents = (price?.unit_amount ?? 0) * (s.items?.data?.[0]?.quantity ?? 1)
    if (price?.recurring?.interval === 'year') { yearly++; mrrCents += Math.round(cents / 12) } else { monthly++; mrrCents += cents }
  }
  return {
    active: live.length,
    monthly,
    yearly,
    cancelling: live.filter((s) => s.cancel_at_period_end).length,
    pastDue: live.filter((s) => s.status === 'past_due').length,
    mrrCents,
  }
}

export async function listAllUsers(url, serviceKey, fetchImpl = fetch) {
  const out = []
  for (let page = 1; page <= 50; page++) {
    const r = await fetchImpl(`${url}/auth/v1/admin/users?page=${page}&per_page=1000`, {
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
    })
    if (!r.ok) throw new Error(`auth users ${r.status}`)
    const j = await r.json()
    const users = j.users ?? []
    out.push(...users)
    if (users.length < 1000) break
  }
  return out
}

export async function countSynced(url, serviceKey, fetchImpl = fetch) {
  const r = await fetchImpl(`${url}/rest/v1/reader_state?select=user_id`, {
    headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, Prefer: 'count=exact', Range: '0-0' },
  })
  if (!r.ok) throw new Error(`reader_state ${r.status}`)
  const range = r.headers.get('content-range') ?? ''
  return Number(range.split('/')[1] ?? 0) || 0
}

export async function listPlusSubs(stripeKey, fetchImpl = fetch) {
  const out = []
  let page = ''
  for (let i = 0; i < 20; i++) {
    // Stripe's search can't ask "has this metadata key", so it lists live subscriptions and
    // keeps those carrying sacred_user (the same Stripe account also bills other products).
    const q = new URLSearchParams({ query: "status:'active' OR status:'trialing' OR status:'past_due'", limit: '100' })
    if (page) q.set('page', page)
    const r = await fetchImpl(`https://api.stripe.com/v1/subscriptions/search?${q}`, { headers: { Authorization: `Bearer ${stripeKey}` } })
    if (!r.ok) throw new Error(`stripe ${r.status}`)
    const j = await r.json()
    out.push(...(j.data ?? []).filter((s) => s.metadata?.sacred_user))
    if (!j.has_more || !j.next_page) break
    page = j.next_page
  }
  return out
}
