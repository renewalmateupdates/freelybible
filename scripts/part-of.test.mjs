import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { partOf } from '../cloudflare/part-of.mjs'

const film = new Uint8Array(1000).map((_, i) => i % 251)
const files = { fetch: async (r) => new URL(r.url).pathname === '/demo/film.mp4' ? new Response(film, { headers: { 'content-type': 'video/mp4', 'content-length': '1000' } }) : new Response('no', { status: 404 }) }
const ask = (range, path = '/demo/film.mp4') => partOf(new Request('https://x.test' + path, range ? { headers: { range } } : {}), files)
const bytes = async (r) => Array.from(new Uint8Array(await r.arrayBuffer()))

test('an iPhone first asks for two bytes, then for the rest', async () => {
  const first = await ask('bytes=0-1')
  assert.equal(first.status, 206)
  assert.equal(first.headers.get('content-range'), 'bytes 0-1/1000')
  assert.deepEqual(await bytes(first), [0, 1])
  const rest = await ask('bytes=2-')
  assert.equal(rest.headers.get('content-range'), 'bytes 2-999/1000')
  assert.deepEqual(await bytes(rest), Array.from(film.slice(2)))
})

test('the last part, a part past the end, and no part at all', async () => {
  assert.deepEqual(await bytes(await ask('bytes=-3')), Array.from(film.slice(-3)))
  assert.equal((await ask('bytes=990-5000')).headers.get('content-range'), 'bytes 990-999/1000')
  assert.equal((await ask('bytes=1000-1001')).status, 416)
  const whole = await ask()
  assert.equal(whole.status, 200)
  assert.equal(whole.headers.get('accept-ranges'), 'bytes')
  assert.equal((await bytes(whole)).length, 1000)
  assert.equal((await ask('bytes=0-1', '/demo/none.mp4')).status, 404)
})

test('every folder with a video in it goes through this, and nothing else does', () => {
  const config = readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8')
  assert.match(config, /"run_worker_first": \["\/api\/\*", "\/demo\/\*"\]/)
  assert.match(readFileSync(new URL('../cloudflare/worker.mjs', import.meta.url), 'utf8'), /startsWith\('\/demo\/'\)\) return partOf\(request, env\.ASSETS\)/)
})
