'use client'

import Link from 'next/link'
import { ArrowRight, Settings2 } from 'lucide-react'
import { COLLECTIONS, chapterHref, refLabel, visibleCollections } from '@/lib/library'
import { useHydrated, useStore } from '@/lib/store'
import { PageTitle } from '@/components/ui'
import Bookshelf from '@/components/library/Bookshelf'

export default function LibraryView() {
  const hydrated = useHydrated()
  const library = useStore((s) => s.settings.library)
  const lastRead = useStore((s) => s.lastRead)
  const mine = hydrated ? visibleCollections(library) : COLLECTIONS

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <PageTitle eyebrow="Library" title="Holy books, free for everyone">
        Free to read, no ads. Make a free account to highlight, take notes and read offline.
      </PageTitle>

      {hydrated && lastRead && (
        <Link
          href={chapterHref(lastRead.c, lastRead.book, lastRead.chapter)}
          className="mb-8 flex items-center justify-between rounded-2xl bg-accent p-4 text-accent-ink"
        >
          <span>
            <span className="block text-xs opacity-80">Continue reading</span>
            <span className="font-serif text-lg font-semibold">{refLabel(lastRead)}</span>
          </span>
          <ArrowRight className="h-5 w-5" />
        </Link>
      )}

      <Bookshelf first={hydrated ? mine.map((c) => c.id) : []} />

      <div className="mt-8 flex justify-end">
        <Link href="/settings/#library" className="inline-flex items-center gap-1 text-sm font-medium text-accent">
          <Settings2 className="h-4 w-4" /> Change my library
        </Link>
      </div>
    </div>
  )
}
