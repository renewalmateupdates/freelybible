'use client'

import Link from 'next/link'
import { COLLECTIONS, TRADITIONS, collectionHref, type Collection } from '@/lib/library'

// The library as book covers, face out. Colors are fixed per text, so a reader's
// shelves always look the same.
const SPINE: Record<string, { bg: string; band: string; h: number; w: number }> = {
  bible: { bg: '#5b2a1f', band: '#d8b26e', h: 212, w: 64 },
  catholic: { bg: '#2f3d5c', band: '#d8b26e', h: 222, w: 70 },
  tanakh: { bg: '#1f4a5a', band: '#e2c98f', h: 204, w: 60 },
  quran: { bg: '#1e4d3a', band: '#e0c27a', h: 216, w: 62 },
  gita: { bg: '#8a3b1c', band: '#f0cf86', h: 190, w: 50 },
  dhammapada: { bg: '#a86a1f', band: '#f5dca0', h: 176, w: 44 },
  'tao-te-ching': { bg: '#2c2c2c', band: '#c9b48a', h: 170, w: 42 },
  analects: { bg: '#6b1e24', band: '#e6c88e', h: 196, w: 52 },
  'book-of-mormon': { bg: '#3a2a4f', band: '#d9c08a', h: 208, w: 58 },
}
const FALLBACK = { bg: '#4a3b2a', band: '#d8b26e', h: 196, w: 54 }

// A book shown face out: the title is printed flat on the cover, so nobody has to tilt
// their head to read it. Each text keeps its own cover color.
function Cover({ col, tradition }: { col: Collection; tradition: string }) {
  const s = SPINE[col.id] ?? FALLBACK
  const books = col.single ? '' : `${col.books.length} books`
  return (
    <Link
      href={collectionHref(col.id)}
      aria-label={`${col.name}, ${tradition}${books ? `, ${books}` : ''}`}
      title={col.description}
      className="group relative flex aspect-[3/4] flex-col overflow-hidden rounded-r-lg rounded-l-sm p-3 shadow-[0_10px_20px_-8px_rgba(0,0,0,0.6)] transition-transform duration-150 hover:-translate-y-1.5 focus-visible:-translate-y-1.5 sm:p-4"
      style={{ background: `linear-gradient(135deg, ${s.bg}, color-mix(in srgb, ${s.bg} 70%, black))`, color: s.band }}
    >
      {/* the spine edge */}
      <span aria-hidden className="absolute inset-y-0 left-0 w-2 bg-black/30 shadow-[inset_-1px_0_0_rgba(255,255,255,0.12)]" />
      <span aria-hidden className="pointer-events-none absolute inset-2 left-4 rounded-sm border opacity-40" style={{ borderColor: s.band }} />
      <span className="relative pl-2 text-[10px] font-semibold uppercase tracking-[0.16em] opacity-80 sm:text-[11px]">{tradition}</span>
      <span className={`relative mt-auto pl-2 font-serif font-semibold leading-tight [overflow-wrap:anywhere] ${col.name.length > 9 && !col.name.includes(' ') ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'}`}>{col.name}</span>
      <span className="relative mt-2 flex items-center gap-2 pl-2 text-[11px] opacity-80 sm:text-xs">
        <span className="h-px w-5" style={{ background: s.band }} />
        {books || 'Read'}
      </span>
    </Link>
  )
}

/** Shelves for every tradition. `first` lists collection ids to put first (the reader's own picks). */
export default function Bookshelf({ first = [] }: { first?: string[] }) {
  const byId = new Map(COLLECTIONS.map((c) => [c.id, c]))
  const shelves = TRADITIONS.map((t) => ({
    id: t.id,
    name: t.name,
    cols: t.collections.map((id) => byId.get(id)).filter((c): c is Collection => Boolean(c)),
    mine: t.collections.some((id) => first.includes(id)),
  })).filter((s) => s.cols.length > 0)
  shelves.sort((a, b) => Number(b.mine) - Number(a.mine))

  const covers = shelves.flatMap((sh) => sh.cols.map((c) => ({ c, tradition: sh.name })))
  // A text listed under two traditions (the Bible) is shown once.
  const seen = new Set<string>()
  const unique = covers.filter(({ c }) => (seen.has(c.id) ? false : (seen.add(c.id), true)))

  return (
    <div className="rounded-2xl bg-[#2a1d12] p-3 shadow-inner sm:p-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
        {unique.map(({ c, tradition }) => (
          <Cover key={c.id} col={c} tradition={tradition} />
        ))}
      </div>
    </div>
  )
}
