import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PLANS, FREE_DAILY, MEMBER_DAILY, formEncode, findMembership, createCheckout, safeReturn, makeMemberCache, verifyUser } from '../ask-server/membership.mjs'
import { originAllowed, readBody, buildPrompt } from '../ask-server/lib.mjs'

const uid = '0f8fad5b-d9cb-469f-a165-70867728950e'

test('the app shows the prices and limits the server charges', () => {
  const app = readFileSync(new URL('../lib/membership.ts', import.meta.url), 'utf8')
  assert.match(app, new RegExp(`month: \\{ cents: ${PLANS.month.cents}, label: '${PLANS.month.label.replace('$', '\\$')}'`))
  assert.match(app, new RegExp(`year: \\{ cents: ${PLANS.year.cents}, label: '${PLANS.year.label.replace('$', '\\$')}'`))
  assert.match(app, new RegExp(`freeDaily: ${FREE_DAILY},`))
  assert.match(app, new RegExp(`memberDaily: ${MEMBER_DAILY},`))
})

test('Stripe form encoding nests objects and arrays', () => {
  const s = formEncode({ a: 1, line_items: [{ price_data: { unit_amount: 499 } }], skip: undefined }).toString()
  assert.equal(decodeURIComponent(s), 'a=1&line_items[0][price_data][unit_amount]=499')
})

test('a member is found by subscription metadata, and only live statuses count', async () => {
  let url = ''
  const fake = async (u) => {
    url = String(u)
    return new Response(JSON.stringify({ data: [
      { id: 'sub_old', status: 'canceled', created: 2, customer: 'cus_1', items: { data: [] } },
      { id: 'sub_1', status: 'active', created: 1, customer: 'cus_1', current_period_end: 99, items: { data: [{ price: { recurring: { interval: 'year' } } }] } },
    ] }))
  }
  const m = await findMembership(uid, 'sk', fake)
  assert.equal(m.id, 'sub_1')
  assert.equal(m.plan, 'year')
  assert.match(decodeURIComponent(url), new RegExp(`metadata\\['sacred_user'\\]:'${uid}'`))
  assert.equal(await findMembership("x' OR 'a", 'sk', fake), null, 'a bad id never reaches the search')
  const none = await findMembership(uid, 'sk', async () => new Response(JSON.stringify({ data: [{ status: 'canceled' }] })))
  assert.equal(none, null)
})

test('checkout tags the subscription with the account and builds its own price', async () => {
  let body = ''
  await createCheckout({ user: { id: uid, email: 'a@b.co' }, plan: 'month', returnUrl: 'https://freelybible.vercel.app/account/' }, 'sk', async (_u, init) => { body = decodeURIComponent(init.body); return new Response(JSON.stringify({ url: 'https://checkout' })) })
  assert.match(body, /mode=subscription/)
  assert.match(body, new RegExp(`subscription_data\\[metadata\\]\\[sacred_user\\]=${uid}`))
  assert.match(body, /line_items\[0\]\[price_data\]\[unit_amount\]=499/)
  assert.match(body, /\[recurring\]\[interval\]=month/)
  await assert.rejects(createCheckout({ user: { id: uid }, plan: 'week', returnUrl: 'x' }, 'sk', async () => new Response('{}')))
})

test('Stripe only sends people back to the app', () => {
  assert.equal(safeReturn('https://freelybible.vercel.app/account/?x=1', originAllowed), 'https://freelybible.vercel.app/account/')
  assert.equal(safeReturn('https://evil.example/account/', originAllowed), null)
  assert.equal(safeReturn('not a url', originAllowed), null)
})

test('the member cache forgets after its time', () => {
  let t = 0
  const c = makeMemberCache(1000, () => t)
  c.set('u', true)
  assert.equal(c.get('u'), true)
  t = 1001
  assert.equal(c.get('u'), undefined)
})

test('a caller with no token or no Supabase settings is nobody', async () => {
  assert.equal(await verifyUser('', 'https://x.supabase.co', 'anon'), null)
  assert.equal(await verifyUser('t', '', ''), null)
  const ok = await verifyUser('t', 'https://x.supabase.co', 'anon', async () => new Response(JSON.stringify({ id: uid, email: 'a@b.co' })))
  assert.deepEqual(ok, { id: uid, email: 'a@b.co' })
  assert.equal(await verifyUser('t', 'https://x.supabase.co', 'anon', async () => new Response('{}', { status: 401 })), null)
})

test('Explain sends the tapped verse with its chapter', () => {
  const b = readBody({ mode: 'explain', verse: 'In the beginning', passage: '1 In the beginning', reference: 'Genesis 1', book: 'Bible', device: 'abcdef12-3456' })
  assert.equal(b.ok, true)
  const p = buildPrompt(b.value)
  assert.match(p.system, /Explain the one verse/)
  assert.match(p.user, /The verse to explain:\nIn the beginning/)
  assert.equal(readBody({ mode: 'explain', passage: 'x', reference: 'y', device: 'abcdef12-3456' }).ok, false)
})
