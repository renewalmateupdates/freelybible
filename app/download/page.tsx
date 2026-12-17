import type { Metadata } from 'next'
import DownloadView from '@/components/DownloadView'

export const metadata: Metadata = {
  title: 'Download the Bible, Quran, Gita and more as text',
  description: 'Download any public-domain holy book on The Sacred Shelves as a plain text file: the Bible, the Quran, the Tanakh, the Bhagavad Gita, the Tao Te Ching and more. Free.',
  alternates: { canonical: '/download/' },
}

export default function DownloadPage() {
  return <DownloadView />
}
