import test from 'node:test'
import assert from 'node:assert/strict'
import { readBody, originAllowed, makeLimiter, askGemini, buildPrompt, MODELS } from '../ask-server/lib.mjs'

const good = { question: 'Who is speaking?', passage: '1 In the beginning', reference: 'Genesis 1', book: 'Bible', device: 'abcdef12-3456' }

test('a request needs a question, a chapter and a device id', () => {
  assert.equal(readBody(good).ok, true)
  assert.equal(readBody({ ...good, question: '  ' }).ok, false)
  assert.equal(readBody({ ...good, question: 'x'.repeat(501) }).ok, false)
  assert.equal(readBody({ ...good, passage: '' }).ok, false)
  assert.equal(readBody({ ...good, device: 'bad id!' }).ok, false)
  assert.equal(readBody(null).ok, false)
  assert.equal(readBody({ ...good, passage: 'y'.repeat(20000) }).value.passage.length, 8000)
})

test('only the app and its previews may call it', () => {
  assert.ok(originAllowed('https://freelybible.vercel.app'))
  assert.ok(originAllowed('capacitor://localhost'))
  assert.ok(originAllowed('http://localhost:3000'))
  assert.ok(originAllowed('https://freelybible-git-x-renewalmateupdates.vercel.app'))
  assert.ok(!originAllowed('https://evil.example'))
  assert.ok(!originAllowed('https://freelybible.vercel.app.evil.example'))
  assert.ok(!originAllowed(undefined))
})

test('the daily limit counts per key and resets the next day', () => {
  let t = Date.parse('2026-12-09T10:00:00Z')
  const take = makeLimiter(() => t)
  assert.ok(take('a', 2))
  assert.ok(take('a', 2))
  assert.ok(!take('a', 2))
  assert.ok(take('b', 2))
  t = Date.parse('2026-12-10T00:00:01Z')
  assert.ok(take('a', 2))
})

test('a failing model hands the question to the next one', async () => {
  const asked = []
  const fake = async (url) => {
    asked.push(url.match(/models\/([^:]+)/)[1])
    if (asked.length === 1) return { ok: false, status: 503 }
    return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: 'An answer.' }] } }] }) }
  }
  const r = await askGemini(buildPrompt(good), 'k', fake)
  assert.equal(r.text, 'An answer.')
  assert.deepEqual(asked, MODELS.slice(0, 2))
})

test('when no model answers, it throws instead of returning nothing', async () => {
  const fake = async () => ({ ok: true, json: async () => ({ candidates: [] }) })
  await assert.rejects(askGemini(buildPrompt(good), 'k', fake))
})

test('the prompt carries the passage and stays neutral between traditions', () => {
  const { system, user } = buildPrompt(good)
  assert.match(user, /Genesis 1/)
  assert.match(user, /In the beginning/)
  assert.match(system, /do not declare one faith or denomination correct/)
})
