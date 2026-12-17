import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const ts = require('typescript')
const src = readFileSync(new URL('../lib/sync-merge.ts', import.meta.url), 'utf8')
const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
const { mergeSaved, sameSaved } = await import(`data:text/javascript,${encodeURIComponent(js)}`)

const empty = { highlights: {}, marks: {}, notes: {}, bookmarks: {}, plans: {} }

test('nothing either device saved is lost', () => {
  const a = { ...empty, highlights: { x: 'yellow' }, notes: { n: { text: 'new', updatedAt: 5 } }, plans: { p: { startedAt: 3, done: [1, 2] } } }
  const b = { ...empty, highlights: { y: 'blue' }, notes: { n: { text: 'old', updatedAt: 1 }, m: { text: 'b', updatedAt: 2 } }, plans: { p: { startedAt: 1, done: [2, 3] } }, bookmarks: { k: 9 } }
  const m = mergeSaved(a, b)
  assert.deepEqual(Object.keys(m.highlights).sort(), ['x', 'y'])
  assert.equal(m.notes.n.text, 'new')
  assert.equal(m.notes.m.text, 'b')
  assert.deepEqual(m.plans.p, { startedAt: 1, done: [1, 2, 3] })
  assert.equal(m.bookmarks.k, 9)
})

test('word highlights join without doubling', () => {
  const mark = { t: 'kjv', s: 0, e: 4, color: 'pink' }
  const m = mergeSaved({ ...empty, marks: { v: [mark] } }, { ...empty, marks: { v: [mark, { ...mark, s: 5, e: 9 }] } })
  assert.equal(m.marks.v.length, 2)
})

test('the same saved things compare equal whatever the key order', () => {
  assert.ok(sameSaved({ ...empty, highlights: { a: 'yellow', b: 'blue' } }, { ...empty, highlights: { b: 'blue', a: 'yellow' } }))
  assert.ok(!sameSaved({ ...empty, highlights: { a: 'yellow' } }, empty))
})
