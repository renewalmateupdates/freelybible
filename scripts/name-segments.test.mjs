import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { nameSegments } from './name-segments.mjs'

const put = (root, path, text) => { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text) }
const all = (dir, at = '') => readdirSync(join(dir, at), { withFileTypes: true }).flatMap((e) => e.isDirectory() ? all(dir, `${at}${e.name}/`) : [`${at}${e.name}`]).sort()

test('preload files get the names the site asks for, and nothing else moves', () => {
  const out = mkdtempSync(join(tmpdir(), 'segments-'))
  try {
    put(out, 'read/index.html', 'page')
    put(out, 'read/__next._tree.txt', 'tree')
    put(out, 'read/__next.read/__PAGE__.txt', 'read')
    put(out, 'read/bible/genesis/1/__next.read/$d$c/$d$book/$d$chapter/__PAGE__.txt', 'genesis 1')
    put(out, 'data/bible/1.json', '{}')
    assert.equal(nameSegments(out), 2)
    assert.deepEqual(all(out), [
      'data/bible/1.json',
      'read/__next._tree.txt',
      'read/__next.read.__PAGE__.txt',
      'read/bible/genesis/1/__next.read.$d$c.$d$book.$d$chapter.__PAGE__.txt',
      'read/index.html',
    ])
    assert.equal(readFileSync(join(out, 'read/bible/genesis/1/__next.read.$d$c.$d$book.$d$chapter.__PAGE__.txt'), 'utf8'), 'genesis 1')
    assert.equal(nameSegments(out), 0, 'a second run, or a build on Linux, finds nothing to do')
  } finally {
    rmSync(out, { recursive: true, force: true })
  }
})

test('the build runs it, so no copy goes up without it', () => {
  const { scripts } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  assert.equal(scripts.build, 'next build && node scripts/name-segments.mjs')
})

test('every page with a changing part in its address answers in one trip at Cloudflare', () => {
  const app = new URL('../app/', import.meta.url)
  const pages = readdirSync(app, { recursive: true }).map(String).map((p) => p.replaceAll('\\', '/')).filter((p) => p.endsWith('/page.tsx') && p.includes('['))
  const rules = readFileSync(new URL('../public/_redirects', import.meta.url), 'utf8').split(/\r?\n/).filter((l) => l && !l.startsWith('#'))
  const wanted = pages.map((page) => {
    const parts = page.split('/').slice(0, -1)
    let n = 0
    const at = '/' + parts.map((s) => s.startsWith('[') ? `:p${n++}` : s).join('/')
    const file = `__next.${parts.map((s) => s.replace(/^\[(.+)\]$/, (_, n) => '$d$' + n)).join('.')}.__PAGE__.txt`
    return `${at}/${file} ${at}/${file.replaceAll('$', '%24')} 200`
  })
  assert.ok(pages.length >= 4)
  assert.deepEqual(rules.sort(), wanted.sort())
})
