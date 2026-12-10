// Builds public/data/audio-kjv.json: for every Bible chapter, the LibriVox recording of the King
// James Version that contains it. LibriVox recordings are in the public domain and are
// streamed from archive.org, so the audio Bible costs nothing to host (see COSTS.md).
//
// Run: node scripts/build-audio.mjs   (needs the network; the JSON is committed)
//
// Each chapter gets the smallest recording that covers it: a one-chapter file where a
// volunteer read the book chapter by chapter, otherwise a file of a few chapters. The
// complete 2001 reading (LibriVox 10501) covers every book, so nothing is left out.

import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { parseSection } from './audio-parse.mjs'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'lib/catalog.json'), 'utf8'))
const bible = catalog.collections.find((c) => c.id === 'bible')
const books = bible.books.map((b) => ({ slug: b.slug, name: b.name, chapters: b.lengths.length }))

// Readings that are not a plain reading of the chapters they name.
const SKIP = new Set([
  315, // Psalm 133, eight versions
  408, // Sermon on the Mount excerpt
  1631, 2280, // introduction, translators' preface
  4701, 9457, 9579, // dramatic readings with cast credits
  11536, // Job in "parts" with no chapter numbers
])

const api = 'https://librivox.org/api/feed/audiobooks/'
const list = await (await fetch(`${api}?title=%5EBible%20(KJV)&format=json&limit=300&fields={id,title}`)).json()

const options = books.map(() => [])
for (const { id } of list.books) {
  if (SKIP.has(Number(id))) continue
  const r = await (await fetch(`${api}?id=${id}&format=json&extended=1`)).json()
  const rec = r.books[0]
  const parsed = rec.sections.map((s) => ({ s, p: parseSection(s.title, rec.title, rec.sections.length, books) }))
  if (parsed.some((x) => !x.p)) continue // a section we cannot place: skip the whole recording
  // A recording counts for a book only if its sections cover every chapter of it in order.
  const byBook = new Map()
  for (const { s, p } of parsed) {
    if (p.to > books[p.book].chapters || p.from < 1 || p.from > p.to) { byBook.set(p.book, null); continue }
    if (!byBook.has(p.book)) byBook.set(p.book, [])
    byBook.get(p.book)?.push({ from: p.from, to: p.to, url: s.listen_url.replace(/^https?:\/\/(www\.)?archive\.org/, 'https://archive.org'), secs: Number(s.playtime) || 0, reader: (s.readers || []).map((x) => x.display_name).join(', '), rec: Number(id) })
  }
  for (const [book, secs] of byBook) {
    if (!secs) continue
    secs.sort((a, b) => a.from - b.from)
    let next = 1
    let ok = true
    for (const x of secs) { if (x.from !== next) { ok = false; break } next = x.to + 1 }
    if (ok && next === books[book].chapters + 1) options[book].push(...secs)
  }
}

const out = {}
let missing = 0
books.forEach((b, i) => {
  const per = []
  for (let ch = 1; ch <= b.chapters; ch++) {
    const fits = options[i].filter((x) => x.from <= ch && ch <= x.to)
    fits.sort((a, b2) => (a.to - a.from) - (b2.to - b2.from) || a.rec - b2.rec)
    if (!fits.length) { missing++; console.warn('no audio for', b.name, ch); per.push(null); continue }
    const f = fits[0]
    per.push([f.url, f.from, f.to, f.secs, f.reader, f.rec])
  }
  out[b.slug] = per
})
if (missing) { console.error(`${missing} chapters have no recording`); process.exit(1) }
fs.writeFileSync(path.join(root, 'public/data/audio-kjv.json'), JSON.stringify(out))
const single = Object.values(out).flat().filter((x) => x[1] === x[2]).length
console.log(`wrote public/data/audio-kjv.json: ${Object.values(out).flat().length} chapters, ${single} with a recording of that chapter alone`)
