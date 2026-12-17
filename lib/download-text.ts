import type { BookMeta, Collection, Translation } from './library'

// Plain-text files of the public-domain texts, built in the reader's browser from the
// same files the app reads. Nothing is uploaded or counted.

const PARAGRAPH = '¶'

/** One book as text: the book's name, then each chapter with its verses numbered. */
export function bookToText(col: Pick<Collection, 'chapterLabel' | 'single'>, meta: Pick<BookMeta, 'name' | 'title' | 'chapterNames' | 'verseStart'>, chapters: string[][]): string {
  const out: string[] = [meta.title || meta.name, '']
  chapters.forEach((verses, i) => {
    if (!col.single || chapters.length > 1) out.push(meta.chapterNames?.[i] ? `${col.chapterLabel} ${i + 1}: ${meta.chapterNames[i]}` : `${col.chapterLabel} ${i + 1}`, '')
    const start = meta.verseStart?.[i] ?? 1
    verses.forEach((v, j) => {
      const text = v.replace(PARAGRAPH, '').trim()
      if (text) out.push(`${j + start} ${text}`)
    })
    out.push('')
  })
  return out.join('\n')
}

export function fileHeader(col: Pick<Collection, 'name'>, t: Pick<Translation, 'name' | 'year' | 'license'>, site: string): string {
  return [`${col.name}, ${t.name} (${t.year})`, `License: ${t.license}`, `Downloaded from The Sacred Shelves, ${site}`, '', ''].join('\n')
}

export function fileName(...parts: string[]): string {
  return `${parts.join('-').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.txt`
}
