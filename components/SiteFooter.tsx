import Link from 'next/link'
import { GIVE_URL, MERCH_URL } from '@/lib/merch'

// Every page but the verse feed. Links out to SM-Give and the other Gilgamesh Enterprise work.
export default function SiteFooter() {
  const col = 'space-y-2 text-sm'
  const a = 'text-ink-2 hover:text-ink'
  return (
    <footer className="border-t border-line/70 bg-surface/60 pb-24 pt-10 md:pb-10">
      <div className="mx-auto grid max-w-4xl grid-cols-2 gap-8 px-5 sm:grid-cols-4">
        <div className="col-span-2 sm:col-span-1">
          <p className="font-serif text-lg font-semibold">The Sacred Shelves</p>
          <p className="mt-2 text-sm text-ink-2">Every holy book, free to read. No ads, no paywall.</p>
        </div>
        <div className={col}>
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-3">Read</p>
          <p><Link className={a} href="/read/">Library</Link></p>
          <p><Link className={a} href="/plans/">Reading plans</Link></p>
          <p><Link className={a} href="/blog/">Blog</Link></p>
          <p><Link className={a} href="/download/">Download the texts</Link></p>
        </div>
        <div className={col}>
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-3">About</p>
          <p><Link className={a} href="/about/">Why it&apos;s free</Link></p>
          <p><Link className={a} href="/privacy/">Privacy</Link></p>
          <p><a className={a} href={MERCH_URL} target="_blank" rel="noopener">Merch</a></p>
          <p><a className={a} href={GIVE_URL} target="_blank" rel="noopener">SM-Give</a></p>
        </div>
        <div className={col}>
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-3">Made by</p>
          <p><a className={a} href="https://www.gilgameshenterprise.com" target="_blank" rel="noopener">Gilgamesh Enterprise</a></p>
          <p><a className={a} href="https://socialmate.studio" target="_blank" rel="noopener">SocialMate</a></p>
        </div>
      </div>
      <p className="mx-auto mt-8 max-w-4xl px-5 text-xs text-ink-3">
        25% of merch profit goes to SM-Give, which helps people facing homelessness, struggling parents and underfunded schools. © {new Date().getFullYear()} Gilgamesh Enterprise LLC.
      </p>
    </footer>
  )
}
