'use client'

import Link from 'next/link'
import { COLLECTIONS, TRADITIONS, collectionHref, type Collection } from '@/lib/library'

// The library as books on shelves: one shelf per tradition, one spine per text.
// Colors and heights are fixed per text, so a reader's shelves always look the same.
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

function Spine({ col }: { col: Collection }) {
  const s = SPINE[col.id] ?? FALLBACK
  const books = col.single ? '' : `${col.books.length} books`
  return (
    <Link
      href={collectionHref(col.id)}
      aria-label={`${col.name}${books ? `, ${books}` : ''}`}
      title={col.description}
      className="group relative flex shrink-0 flex-col items-center justify-between rounded-t-[4px] rounded-b-[2px] py-3 shadow-[inset_-6px_0_8px_rgba(0,0,0,0.25),inset_4px_0_6px_rgba(255,255,255,0.08)] transition-transform duration-150 hover:-translate-y-2 focus-visible:-translate-y-2"
      style={{ background: s.bg, height: `min(${s.h}px, ${Math.round(s.h * 0.8)}px + 4vw)`, width: s.w, color: s.band }}
    >
      <span className="h-1 w-3/4 rounded-full opacity-90" style={{ background: s.band }} />
      <span
        className="font-serif text-[15px] font-semibold leading-tight tracking-wide"
        style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
      >
        {col.name}
      </span>
      <span className="flex w-3/4 flex-col gap-1">
        <span className="h-0.5 w-full rounded-full opacity-80" style={{ background: s.band }} />
        <span className="h-0.5 w-full rounded-full opacity-80" style={{ background: s.band }} />
      </span>
    </Link>
  )
}

// One tradition's books standing together, with its own stretch of plank. Groups sit
// side by side and wrap, so the planks join into the shelves of one bookcase.
function Group({ name, cols }: { name: string; cols: Collection[] }) {
  return (
    <section aria-label={`${name} shelf`} className="flex grow flex-col">
      <div className="flex flex-1 items-end gap-1 px-3 pt-8 sm:px-4">
        {cols.map((c) => (
          <Spine key={c.id} col={c} />
        ))}
      </div>
      <div className="h-3.5 bg-gradient-to-b from-[#9a6b3f] to-[#6e4824] shadow-[0_6px_10px_-4px_rgba(0,0,0,0.45)]" />
      <h3 className="mt-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-[#d9c3a0] sm:px-4">{name}</h3>
    </section>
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

  return (
    <div className="rounded-2xl border-x-[10px] border-t-[10px] border-[#5a3a1c] bg-[#2a1d12] px-1 pb-4 shadow-inner">
      <div className="flex flex-wrap gap-y-2">
        {shelves.map((s) => (
          <Group key={s.id} name={s.name} cols={s.cols} />
        ))}
      </div>
    </div>
  )
}
