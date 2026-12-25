import test from 'node:test'
import assert from 'node:assert/strict'
import { readBody, originAllowed, makeLimiter, askGemini, buildPrompt, forgetFailures, MODELS, ALONE_MS, ANSWER_BY_MS } from '../ask-server/lib.mjs'
import { config } from '../ask-server/api/ask.mjs'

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
  forgetFailures()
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

// Each model says something after `ms[model]` milliseconds, or never; the ones stopped first are kept.
function models(ms) {
  forgetFailures()
  const asked = [], stopped = []
  const fetchImpl = (url, { signal }) => new Promise((resolve, reject) => {
    const model = url.match(/models\/([^:]+)/)[1]
    asked.push(model)
    const says = () => resolve({ ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: `From ${model}.` }] } }] }) })
    const clock = ms[model] === undefined ? undefined : setTimeout(says, ms[model])
    signal.addEventListener('abort', () => { clearTimeout(clock); stopped.push(model); reject(new Error('aborted')) })
  })
  return { asked, stopped, fetchImpl }
}

test('two silent models cost seconds, not their whole time, and the next question skips them', async () => {
  const m = models({ [MODELS[2]]: 1 })
  const started = Date.now()
  assert.equal((await askGemini(buildPrompt(good), 'k', m.fetchImpl, { alone: 100, by: 20_000 })).text, `From ${MODELS[2]}.`)
  assert.ok(Date.now() - started < 5_000)
  assert.deepEqual(m.asked, MODELS)
  assert.deepEqual(m.stopped.slice(0, 2), MODELS.slice(0, 2))
  m.asked.length = 0
  await askGemini(buildPrompt(good), 'k', m.fetchImpl, { alone: 5_000, by: 20_000 })
  assert.deepEqual(m.asked, [MODELS[2]])
})

test('a slow model keeps its chance after the next has joined', async () => {
  const m = models({ [MODELS[0]]: 500 })
  assert.equal((await askGemini(buildPrompt(good), 'k', m.fetchImpl, { alone: 300, by: 20_000 })).model, MODELS[0])
  assert.equal(m.asked[1], MODELS[1])
})

test('when all of them are silent the reader hears so before the server is stopped', async () => {
  const m = models({})
  await assert.rejects(askGemini(buildPrompt(good), 'k', m.fetchImpl, { alone: 50, by: 400 }), /no answer in time/)
  assert.deepEqual(m.stopped.sort(), [...MODELS].sort())
  assert.ok(ANSWER_BY_MS + 5_000 < config.maxDuration * 1000 && ALONE_MS * (MODELS.length - 1) < ANSWER_BY_MS / 2)
})

test('the prompt carries the passage and stays neutral between traditions', () => {
  const { system, user } = buildPrompt(good)
  assert.match(user, /Genesis 1/)
  assert.match(user, /In the beginning/)
  assert.match(system, /do not declare one faith or denomination correct/)
})
