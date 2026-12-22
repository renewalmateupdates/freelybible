import type { Metadata } from 'next'
import Feed from '@/components/Feed'

export const metadata: Metadata = {
  title: 'Verse feed',
  description: 'Scroll through verses from the Bible, Quran, Tanakh, Bhagavad Gita and more, free. Tap any verse to read the whole chapter.',
}

export default function FeedPage() {
  return (
    <>
      <h1 className="sr-only">Verse feed</h1>
      <Feed />
    </>
  )
}
