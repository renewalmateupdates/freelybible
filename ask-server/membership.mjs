// Sacred Shelves Plus: the one paid tier. Stripe is the record of who has paid: a
// subscription carries metadata sacred_user = the reader's account id, and the server
// finds it with Stripe's search, so there is no payments table and no webhook to keep.
// lib/membership.ts in the app holds the same prices; scripts/membership.test.mjs keeps
// the two equal.

export const PLANS = {
  month: { cents: 499, interval: 'month', label: '$4.99 a month' },
  year: { cents: 3999, interval: 'year', label: '$39.99 a year' },
}
export const PRODUCT_NAME = 'Sacred Shelves Plus'

// AI answers a day. Members get far more; the free count lets anyone try it.
export const FREE_DAILY = 5
export const MEMBER_DAILY = 60

const STRIPE = 'https://api.stripe.com/v1'

/** Turns { a: { b: 1 } } into Stripe's form encoding: a[b]=1. */
export function formEncode(obj, prefix = '', out = new URLSearchParams()) {
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue
    const key = prefix ? `${prefix}[${k}]` : k
    if (Array.isArray(v)) v.forEach((item, i) => (typeof item === 'object' ? formEncode(item, `${key}[${i}]`, out) : out.append(`${key}[${i}]`, String(item))))
    else if (typeof v === 'object') formEncode(v, key, out)
    else out.append(key, String(v))
  }
  return out
}

async function stripe(path, key, { method = 'GET', body, query } = {}, fetchImpl = fetch) {
  const url = `${STRIPE}${path}${query ? `?${new URLSearchParams(query)}` : ''}`
  const res = await fetchImpl(url, {
    method,
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/x-www-form-urlencoded' },
    body: body ? formEncode(body).toString() : undefined,
    signal: AbortSignal.timeout(10_000),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data?.error?.message || `Stripe answered ${res.status}`)
  return data
}

/** Who is signed in: asks Supabase about the access token. Returns { id, email } or null. */
export async function verifyUser(token, supabaseUrl, anonKey, fetchImpl = fetch) {
  if (!token || !supabaseUrl || !anonKey) return null
  const res = await fetchImpl(`${supabaseUrl}/auth/v1/user`, {
    headers: { authorization: `Bearer ${token}`, apikey: anonKey },
    signal: AbortSignal.timeout(8_000),
  })
  if (!res.ok) return null
  const user = await res.json().catch(() => null)
  return user?.id ? { id: String(user.id), email: user.email ?? null } : null
}

export function userIdOk(id) {
  return typeof id === 'string' && /^[0-9a-f-]{36}$/i.test(id)
}

/** The reader's live subscription, or null. Active and trialing count; past_due keeps access while Stripe retries. */
export async function findMembership(userId, key, fetchImpl = fetch) {
  if (!userIdOk(userId)) return null
  const data = await stripe('/subscriptions/search', key, {
    query: { query: `metadata['sacred_user']:'${userId}'`, limit: '10' },
  }, fetchImpl)
  const live = (data.data ?? []).filter((s) => ['active', 'trialing', 'past_due'].includes(s.status))
  if (!live.length) return null
  const s = live.sort((a, b) => (b.created ?? 0) - (a.created ?? 0))[0]
  const item = s.items?.data?.[0]
  return {
    id: s.id,
    customer: s.customer,
    plan: item?.price?.recurring?.interval === 'year' ? 'year' : 'month',
    renews: s.current_period_end ?? item?.current_period_end ?? null,
    cancelling: Boolean(s.cancel_at_period_end),
  }
}

/** A Stripe Checkout page for the plan. Prices are built here (price_data), so Stripe needs no setup. */
export async function createCheckout({ user, plan, returnUrl }, key, fetchImpl = fetch) {
  const p = PLANS[plan]
  if (!p) throw new Error('Pick monthly or yearly.')
  return stripe('/checkout/sessions', key, {
    method: 'POST',
    body: {
      mode: 'subscription',
      customer_email: user.email ?? undefined,
      client_reference_id: user.id,
      line_items: [{
        quantity: 1,
        price_data: { currency: 'usd', unit_amount: p.cents, recurring: { interval: p.interval }, product_data: { name: PRODUCT_NAME } },
      }],
      subscription_data: { metadata: { sacred_user: user.id } },
      metadata: { sacred_user: user.id, type: 'sacred_plus' },
      allow_promotion_codes: 'true',
      success_url: `${returnUrl}?joined=1`,
      cancel_url: returnUrl,
    },
  }, fetchImpl)
}

/** Stripe's own page to change card, switch plan or cancel. */
export async function createPortal({ customer, returnUrl }, key, fetchImpl = fetch) {
  return stripe('/billing_portal/sessions', key, { method: 'POST', body: { customer, return_url: returnUrl } }, fetchImpl)
}

/** A few minutes' memory of who is a member, per server instance, so each AI answer doesn't ask Stripe. */
export function makeMemberCache(ttlMs = 5 * 60_000, now = () => Date.now()) {
  const m = new Map()
  return {
    get(id) { const e = m.get(id); return e && now() - e.at < ttlMs ? e.value : undefined },
    set(id, value) { m.set(id, { value, at: now() }) },
    clear(id) { m.delete(id) },
  }
}

/** Where Stripe sends people back: only the app's own pages. */
export function safeReturn(url, originAllowed) {
  try {
    const u = new URL(url)
    if (!originAllowed(u.origin)) return null
    return `${u.origin}${u.pathname}`
  } catch {
    return null
  }
}
