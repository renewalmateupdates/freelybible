import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cleanEvent, summarizeFunnel, FUNNEL_STEPS } from '../ask-server/funnel.mjs'

const V = 'abcdef12-3456'
test('refuses unknown events and bad visitors', () => {
  assert.equal(cleanEvent({ event: 'hack', visitor: V }).ok, false)
  assert.equal(cleanEvent({ event: 'visit', visitor: 'x' }).ok, false)
  assert.equal(cleanEvent({ event: 'visit', visitor: '<script>aaaaaa' }).ok, false)
})
test('keeps only short simple props', () => {
  const r = cleanEvent({ event: 'visit', visitor: V, props: { landing: '/', 'Bad-Key': 1, obj: { a: 1 }, n: 3 } })
  assert.deepEqual(r.value.props, { landing: '/', n: 3 })
})
test('counts distinct visitors per step, sources and gate reasons', () => {
  const rows = [
    { visitor: 'a', event: 'visit', props: { referrer: 'google.com', landing: '/' } },
    { visitor: 'a', event: 'visit', props: { landing: '/read/' } },
    { visitor: 'b', event: 'visit', props: { utm_source: 'tiktok' } },
    { visitor: 'a', event: 'gate_shown', props: { reason: 'note' } },
    { visitor: 'a', event: 'gate_shown', props: { reason: 'note' } },
  ]
  const f = summarizeFunnel(rows)
  assert.equal(f.steps.length, FUNNEL_STEPS.length)
  assert.equal(f.steps[0].visitors, 2)
  assert.equal(f.steps.find((s) => s.event === 'gate_shown').visitors, 1)
  assert.deepEqual(f.reasons, [['note', 2]])
  assert.ok(f.sources.some(([k]) => k === 'tiktok'))
})
