import type { State } from './store'

// What an account keeps: the reader's saved verses, notes, bookmarks and plans. Settings
// (theme, font size) belong to each device.
export type Saved = Pick<State, 'highlights' | 'marks' | 'notes' | 'bookmarks' | 'plans'>

export function pickSaved(s: Saved): Saved {
  return { highlights: s.highlights ?? {}, marks: s.marks ?? {}, notes: s.notes ?? {}, bookmarks: s.bookmarks ?? {}, plans: s.plans ?? {} }
}

/**
 * Two copies of a reader's saved things, joined. Nothing either side saved is lost:
 * a note keeps its newer text, a plan keeps the days done on either device, and a
 * highlight or bookmark kept on one side stays. (A delete on one device can come back
 * from the other on this first join; after it, each device sends its whole copy.)
 */
export function mergeSaved(local: Saved, remote: Saved): Saved {
  const a = pickSaved(local)
  const b = pickSaved(remote)
  const notes = { ...b.notes }
  for (const [k, n] of Object.entries(a.notes)) if (!notes[k] || n.updatedAt >= notes[k].updatedAt) notes[k] = n
  const plans = { ...b.plans }
  for (const [k, p] of Object.entries(a.plans)) {
    const o = plans[k]
    plans[k] = o ? { startedAt: Math.min(o.startedAt, p.startedAt), done: Array.from(new Set([...o.done, ...p.done])).sort((x, y) => x - y) } : p
  }
  const marks = { ...b.marks }
  for (const [k, list] of Object.entries(a.marks)) {
    const seen = new Set((marks[k] ?? []).map((m) => `${m.t}:${m.s}:${m.e}`))
    marks[k] = [...(marks[k] ?? []), ...list.filter((m) => !seen.has(`${m.t}:${m.s}:${m.e}`))].sort((x, y) => x.s - y.s)
  }
  return {
    highlights: { ...b.highlights, ...a.highlights },
    bookmarks: { ...b.bookmarks, ...a.bookmarks },
    notes,
    plans,
    marks,
  }
}

/** Same saved things? (Key order aside.) */
export function sameSaved(x: Saved, y: Saved): boolean {
  const norm = (s: Saved) => JSON.stringify(pickSaved(s), (_k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([p], [q]) => p.localeCompare(q))) : v))
  return norm(x) === norm(y)
}
