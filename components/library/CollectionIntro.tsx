import Link from 'next/link'
import { chapterHref, collectionById, translationsOf } from '@/lib/library'
import { INTROS } from '@/lib/intros'

// Server-rendered text under a collection's chapter list, so a reader (and a
// search engine) landing on /read/[c]/ learns what the text is and where to start.
export function introCounts(c: string) {
  const col = collectionById(c)
  const chapters = col.books.reduce((n, b) => n + b.lengths.length, 0)
  const verses = col.books.reduce((n, b) => n + b.lengths.reduce((a, x) => a + x, 0), 0)
  return { books: col.books.length, chapters, verses }
}

export function introFaqSchema(c: string) {
  const intro = INTROS[c]
  if (!intro) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: intro.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  }
}

export default function CollectionIntro({ c }: { c: string }) {
  const intro = INTROS[c]
  if (!intro) return null
  const col = collectionById(c)
  const { books, chapters, verses } = introCounts(c)
  const label = col.chapterLabel.toLowerCase()
  const fmt = (n: number) => n.toLocaleString('en-US')
  const size = col.single
    ? `${fmt(chapters)} ${label}s and ${fmt(verses)} ${col.verseLabel}s`
    : `${fmt(books)} books, ${fmt(chapters)} ${label}s and ${fmt(verses)} ${col.verseLabel}s`
  return (
    <section className="mx-auto max-w-3xl px-4 pb-12 text-ink-2">
      <h2 className="font-serif text-2xl font-semibold text-ink">{intro.title}</h2>
      {intro.what.map((p, i) => (
        <p key={i} className="mt-3 leading-relaxed">{p}</p>
      ))}
      <p className="mt-3 leading-relaxed">
        This edition has {size}. Translations here: {translationsOf(c).map((t) => `${t.name} (${t.year})`).join(', ')}. Free, with no ads and no account.
      </p>
      <h3 className="mt-8 text-lg font-semibold text-ink">Where to start</h3>
      <ul className="mt-3 grid gap-2">
        {intro.start.map((s) => {
          const bi = col.books.findIndex((b) => b.name === s.book)
          if (bi < 0) return null
          const name = col.single ? `${col.chapterLabel} ${s.chapter}` : `${s.book} ${s.chapter}`
          return (
            <li key={`${s.book}-${s.chapter}`}>
              <Link href={chapterHref(c, bi, s.chapter)} className="block rounded-xl border border-line bg-surface p-3 hover:bg-surface-2">
                <span className="font-medium text-accent">{name}</span>
                <span className="block text-sm text-ink-3">{s.why}</span>
              </Link>
            </li>
          )
        })}
      </ul>
      <h3 className="mt-8 text-lg font-semibold text-ink">Questions</h3>
      <dl className="mt-3 space-y-4">
        {intro.faq.map((f) => (
          <div key={f.q}>
            <dt className="font-medium text-ink">{f.q}</dt>
            <dd className="mt-1 leading-relaxed">{f.a}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
