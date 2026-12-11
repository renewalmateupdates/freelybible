import { ImageResponse } from 'next/og'

// The picture a shared link shows (Facebook, LinkedIn, Discord, iMessage, X),
// served as /og.png. Built once at export time, so it costs nothing to serve.
// Not app/opengraph-image.tsx: that exports a file with no extension, and
// trailingSlash sends /opengraph-image to /opengraph-image/, a 404.
export const dynamic = 'force-static'
const size = { width: 1200, height: 630 }

const BOOKS = ['Bible', 'Quran', 'Tanakh', 'Bhagavad Gita', 'Dhammapada', 'Tao Te Ching', 'Analects', 'Book of Mormon']

export function GET() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '72px 88px', background: '#fbf8f3', color: '#1d1b18' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ width: 96, height: 96, borderRadius: 22, background: '#85532a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="64" height="64" viewBox="0 0 32 32" fill="none" stroke="#fbf8f3" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
              <path d="M16 11.5c-2.6-2-6.3-2.8-10.5-2.5v15c4.2-.3 7.9.5 10.5 2.5 2.6-2 6.3-2.8 10.5-2.5V9c-4.2-.3-7.9.5-10.5 2.5Z" />
              <path d="M16 11.5v15" />
            </svg>
          </div>
          <div style={{ fontSize: 44, fontWeight: 700, color: '#85532a' }}>The Sacred Shelves</div>
        </div>
        <div style={{ fontSize: 84, fontWeight: 800, marginTop: 40, lineHeight: 1.05 }}>Every holy book, free.</div>
        <div style={{ fontSize: 32, color: '#4a453e', marginTop: 24 }}>No ads, no account, no paywall. Reads offline.</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 40 }}>
          {BOOKS.map((b) => (
            <div key={b} style={{ fontSize: 24, padding: '8px 18px', borderRadius: 999, background: '#f2e6d8', color: '#85532a' }}>{b}</div>
          ))}
        </div>
      </div>
    ),
    size,
  )
}
