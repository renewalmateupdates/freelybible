import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { COLLECTIONS, collectionById, hasCollection } from '@/lib/library'
import { INTROS } from '@/lib/intros'
import CollectionView from '@/components/library/CollectionView'
import CollectionIntro, { introFaqSchema } from '@/components/library/CollectionIntro'

export const dynamicParams = false

export function generateStaticParams() {
  return COLLECTIONS.map((c) => ({ c: c.id }))
}

type Params = { params: Promise<{ c: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { c } = await params
  if (!hasCollection(c)) return {}
  const col = collectionById(c)
  const intro = INTROS[c]
  const title = intro?.title ?? `${col.name}: read free`
  const description = intro ? intro.description : `${col.description} Free to read, with no ads or account.`
  return { title, description, alternates: { canonical: `/read/${c}/` } }
}

export default async function CollectionPage({ params }: Params) {
  const { c } = await params
  if (!hasCollection(c)) notFound()
  const faq = introFaqSchema(c)
  return (
    <>
      <CollectionView c={c} />
      <CollectionIntro c={c} />
      {faq && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }} />}
    </>
  )
}
