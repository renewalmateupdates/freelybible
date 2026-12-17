import type { Metadata } from 'next'
import Link from 'next/link'
import { POSTS } from '@/lib/blog'
import { PageTitle } from '@/components/ui'

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Notes on the holy books on The Sacred Shelves: which translations are here, where to start, and why reading is free.',
  alternates: { canonical: '/blog/' },
}

export default function BlogPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <PageTitle eyebrow="Blog" title="Notes from the shelves">
        Which translations are here, where to start, and why reading is free.
      </PageTitle>
      <ul className="space-y-3">
        {POSTS.map((p) => (
          <li key={p.slug}>
            <Link href={`/blog/${p.slug}/`} className="card block rounded-2xl p-5 hover:border-accent/40">
              <h2 className="font-serif text-xl font-semibold">{p.title}</h2>
              <p className="mt-1 text-sm text-ink-2">{p.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
