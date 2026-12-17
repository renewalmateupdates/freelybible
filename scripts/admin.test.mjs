import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isAdmin, adminEmails, summarizeUsers, summarizeSubs } from '../ask-server/admin.mjs'

test('only listed, confirmed emails are admins', () => {
  assert.ok(isAdmin({ email: 'SocialMateHQ@gmail.com', email_confirmed_at: '2026-12-01' }, {}))
  assert.ok(!isAdmin({ email: 'someone@x.com', email_confirmed_at: '2026-12-01' }, {}))
  assert.ok(!isAdmin({ email: 'a@b.co', email_confirmed_at: null }, { ADMIN_EMAILS: 'a@b.co' }))
  assert.ok(isAdmin({ email: 'a@b.co', email_confirmed_at: 'x' }, { ADMIN_EMAILS: ' A@b.co , c@d.e' }))
  assert.ok(!isAdmin(null, {}))
  assert.deepEqual(adminEmails({ ADMIN_EMAILS: '' }), ['socialmatehq@gmail.com'])
})

test('users summary counts windows and providers', () => {
  const now = Date.parse('2026-12-17T12:00:00Z')
  const u = [
    { email: 'a', created_at: '2026-12-16T00:00:00Z', last_sign_in_at: '2026-12-16T00:00:00Z', email_confirmed_at: 'x', app_metadata: { provider: 'google' } },
    { email: 'b', created_at: '2026-11-25T00:00:00Z', last_sign_in_at: null, email_confirmed_at: null, app_metadata: { provider: 'email' } },
    { email: 'c', created_at: '2026-09-01T00:00:00Z', last_sign_in_at: '2026-12-15T00:00:00Z', email_confirmed_at: 'x' },
  ]
  const s = summarizeUsers(u, now)
  assert.equal(s.total, 3); assert.equal(s.confirmed, 2); assert.equal(s.new7, 1); assert.equal(s.new30, 2); assert.equal(s.active7, 2)
  assert.deepEqual(s.provider, { google: 1, email: 2 })
  assert.equal(s.recent[0].email, 'a')
})

test('subs summary: MRR counts a year as a twelfth and skips ended ones', () => {
  const sub = (status, cents, interval, extra = {}) => ({ status, items: { data: [{ quantity: 1, price: { unit_amount: cents, recurring: { interval } } }] }, ...extra })
  const s = summarizeSubs([sub('active', 499, 'month'), sub('active', 3999, 'year', { cancel_at_period_end: true }), sub('past_due', 499, 'month'), sub('canceled', 499, 'month')])
  assert.equal(s.active, 3); assert.equal(s.monthly, 2); assert.equal(s.yearly, 1); assert.equal(s.cancelling, 1); assert.equal(s.pastDue, 1)
  assert.equal(s.mrrCents, 499 + 333 + 499)
})
