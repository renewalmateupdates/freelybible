import type { Metadata } from 'next'
import { Suspense } from 'react'
import SearchView from '@/components/SearchView'

export const metadata: Metadata = {
  title: 'Search the scriptures',
  description: 'Search every verse of the Bible, Quran, Tanakh, Bhagavad Gita and more, free, or jump straight to a reference like John 3:16 or Quran 2:255.',
}

export default function SearchPage() {
  return (
    <>
      {/* Outside Suspense, so the page a crawler or screen reader gets first has its heading. */}
      <h1 className="sr-only">Search the scriptures</h1>
      <Suspense>
        <SearchView />
      </Suspense>
    </>
  )
}
