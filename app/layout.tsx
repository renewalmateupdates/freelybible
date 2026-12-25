import type { Metadata, Viewport } from 'next'
import '@fontsource-variable/inter'
import '@fontsource-variable/literata'
import '@fontsource/amiri/arabic-400.css'
import './globals.css'
import AppShell from '@/components/AppShell'
import ThemeSync from '@/components/ThemeSync'
import ServiceWorker from '@/components/ServiceWorker'
import { SITE_URL } from '@/lib/site'
import { Analytics } from '@vercel/analytics/next'

export const metadata: Metadata = {
  metadataBase: SITE_URL ? new URL(SITE_URL) : undefined,
  title: { default: 'The Sacred Shelves: every holy book, free for everyone', template: '%s · The Sacred Shelves' },
  description:
    'Read the Bible, Quran, Tanakh, Bhagavad Gita, Dhammapada, Tao Te Ching and more, free: no ads, no paywall. A free account adds offline reading, highlights, notes and reading plans.',
  applicationName: 'The Sacred Shelves',
  manifest: '/manifest.webmanifest',
  // './' resolves to each page's own address, so every page names itself.
  alternates: { canonical: './' },
  icons: { icon: '/icon.svg', apple: '/icon-192.png' },
  appleWebApp: { capable: true, title: 'Sacred Shelves', statusBarStyle: 'default' },
  // What a shared link shows. The picture is app/og.png/route.tsx. A page that sets
  // its own openGraph must name the image again (Next replaces the object).
  openGraph: {
    type: 'website',
    siteName: 'The Sacred Shelves',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'The Sacred Shelves: every holy book, free' }],
    // No title or description here: set in a layout, they would speak for
    // every chapter page. Without them a link preview reads the page's own.
  },
  twitter: { card: 'summary_large_image', images: ['/og.png'] },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f2ea' },
    { media: '(prefers-color-scheme: dark)', color: '#0e0d14' },
  ],
}

// Applies the saved theme and text size before first paint, so there is no flash.
const themeScript = `try{var s=(JSON.parse(localStorage.getItem('freely:v1')||'{}').settings)||{};var t=s.theme||'system';if(t==='system'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=t;if(localStorage.getItem('shelves:visited')||localStorage.getItem('freely:v1')){document.documentElement.classList.add('visited')}if(s.fontSize){document.documentElement.style.setProperty('--reader-size',s.fontSize+'px')}}catch(e){document.documentElement.dataset.theme='light'}`

// What search and AI engines read about the site as a whole.
const siteSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', name: 'The Sacred Shelves', url: SITE_URL || undefined, description: 'A free library of sacred texts: the Bible, Catholic Bible, Tanakh, Quran, Bhagavad Gita, Dhammapada, Tao Te Ching, Analects and Book of Mormon. Free to read with no ads; a free account adds study tools and offline reading.', inLanguage: 'en', isAccessibleForFree: true },
    { '@type': 'Organization', name: 'The Sacred Shelves', url: SITE_URL || undefined, logo: SITE_URL ? `${SITE_URL}/icon-512.png` : undefined, parentOrganization: { '@type': 'Organization', name: 'Gilgamesh Enterprise LLC', url: 'https://www.gilgameshenterprise.com' } },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteSchema) }} />
      </head>
      <body className="min-h-dvh">
        <ThemeSync />
        <ServiceWorker />
        <AppShell>{children}</AppShell>
        {/* Vercel's visit counter only exists on Vercel. Cloudflare sets WORKERS_CI while it builds. */}
        {process.env.WORKERS_CI !== '1' && <Analytics />}
      </body>
    </html>
  )
}
