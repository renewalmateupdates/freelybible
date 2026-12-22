import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { POSTS, postBySlug } from '@/lib/blog'
import { SITE_URL, APP_NAME } from '@/lib/site'

export const dynamicParams = false
export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const p = postBySlug(slug)
  if (!p) return {}
  return {
    title: p.title,
    description: p.description,
    alternates: { canonical: `/blog/${p.slug}/` },
    openGraph: { type: 'article', title: p.title, description: p.description, publishedTime: p.date, url: `/blog/${p.slug}/`, siteName: APP_NAME, images: [{ url: '/og.png', width: 1200, height: 630, alt: 'The Sacred Shelves: every holy book, free' }] },
  }
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const p = postBySlug(slug)
  if (!p) notFound()
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: p.title,
    description: p.description,
    datePublished: p.date,
    author: { '@type': 'Person', name: 'Joshua Bostic' },
    publisher: { '@type': 'Organization', name: APP_NAME, url: SITE_URL },
    mainEntityOfPage: `${SITE_URL}/blog/${p.slug}/`,
  }
  return (
    <article className="mx-auto max-w-2xl px-5 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <p className="text-xs font-semibold uppercase tracking-wider text-accent">
        <Link href="/blog/">Blog</Link>
      </p>
      <h1 className="mt-2 font-serif text-3xl font-semibold leading-tight">{p.title}</h1>
      <p className="mt-2 text-sm text-ink-3">
        {new Date(`${p.date}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
      </p>
      <div className="mt-6 space-y-4 text-[17px] leading-relaxed">
        {p.body.map((b, i) =>
          b.startsWith('## ') ? (
            <h2 key={i} className="pt-2 font-serif text-xl font-semibold">{b.slice(3)}</h2>
          ) : (
            <p key={i} className="text-ink-2">{b}</p>
          ),
        )}
      </div>
      <div className="mt-8 flex flex-wrap gap-2">
        {p.links.map((l) => (
          <Link key={l.href} href={l.href} className="inline-flex h-10 items-center rounded-full bg-accent px-4 text-sm font-semibold text-accent-ink">
            {l.label}
          </Link>
        ))}
      </div>
    </article>
  )
}
