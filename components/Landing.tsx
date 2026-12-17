'use client'

import { track } from '@/lib/track'
import Link from 'next/link'
import { ArrowRight, BookOpen, Download, EyeOff, HeartHandshake, WifiOff } from 'lucide-react'
import Bookshelf from '@/components/library/Bookshelf'
import LiveReaders from '@/components/landing/LiveReaders'
import SignInCard from '@/components/landing/SignInCard'
import { GIVE_LINE, GIVE_URL, MERCH_URL } from '@/lib/merch'

// What a first-time visitor (and a search engine) sees at "/". The head script in
// app/layout.tsx adds `visited` to <html> for anyone who has been here before, and
// globals.css hides this for them, so returning readers go straight to their shelves.
export const VISITED_KEY = 'shelves:visited'

export function enterShelves() {
  try {
    localStorage.setItem(VISITED_KEY, '1')
  } catch {}
  document.documentElement.classList.add('visited')
  window.dispatchEvent(new Event('shelves:entered'))
  window.scrollTo({ top: 0 })
}

const PROMISES = [
  { icon: HeartHandshake, title: 'Free, for good', text: 'No paywall and no premium tier for the books. They belong to everyone.' },
  { icon: EyeOff, title: 'No ads, no tracking', text: 'What you read stays on your device. Nothing is sold, ever.' },
  { icon: WifiOff, title: 'Works offline', text: 'With a free account, download your books and read anywhere, with or without a connection.' },
  { icon: BookOpen, title: 'Every tradition', text: 'Bible, Tanakh, Quran, Gita, Dhammapada, Tao Te Ching, Analects and more.' },
]

export default function Landing() {
  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-10 sm:pt-16">
      <section className="night-panel grid items-center gap-10 rounded-[2rem] px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-[1fr_auto]">
        <div className="text-center lg:text-left">
          <LiveReaders />
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.25em] text-gold">The Sacred Shelves</p>
          <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">
            Every holy book, free.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-on-night/80 lg:mx-0">
            The world&apos;s sacred texts on one set of shelves, free to read with no ads. Make a free account to highlight, take
            notes, read offline and ask Shelby, the owl librarian, what a verse means.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
            <button
              onClick={enterShelves}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-gold px-6 text-base font-semibold text-night hover:brightness-105"
            >
              Open the shelves <ArrowRight className="h-4 w-4" />
            </button>
            <a
              href="#sign-in"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-white/25 px-6 text-base font-semibold text-on-night hover:bg-white/10"
            >
              Create free account
            </a>
            <Link href="/about/" className="inline-flex h-12 items-center px-2 text-base font-semibold text-on-night/80 underline-offset-4 hover:underline">
              Why it&apos;s free
            </Link>
          </div>
        </div>
        <figure className="mx-auto w-full max-w-[300px]">
          <div className="overflow-hidden rounded-[2rem] border-[6px] border-gold/40 bg-surface shadow-2xl">
            <video
              src="/demo/sacred-shelves-demo.mp4"
              poster="/demo/sacred-shelves-demo.jpg"
              className="block aspect-[1/2] w-full object-cover"
              controls
              muted
              playsInline
              preload="none"
              aria-label="A one-minute tour: the shelves, highlighting Psalm 23, Shelby explaining a verse, the Quran and the feed"
            />
          </div>
          <figcaption className="mt-3 text-center text-sm text-on-night/60">A one-minute tour, on a phone</figcaption>
        </figure>
      </section>

      <section aria-label="The shelves" className="mt-14 card p-5 sm:p-8">
        <Bookshelf />
        <p className="mt-6 text-center text-sm text-ink-3">Pick any book to start reading.</p>
      </section>

      <section className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PROMISES.map(({ icon: Icon, title, text }) => (
          <div key={title} className="card p-5">
            <Icon className="h-5 w-5 text-accent" />
            <h2 className="mt-3 font-semibold">{title}</h2>
            <p className="mt-1 text-sm text-ink-2">{text}</p>
          </div>
        ))}
      </section>

      <section className="mt-14 card p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-accent">Merch that gives back</p>
        <h2 className="mt-2 font-serif text-2xl font-semibold">Wear the shelves</h2>
        <p className="mt-2 max-w-xl text-ink-2">
          Tees, hoodies, mugs and stickers that keep the app free for everyone. {GIVE_LINE}{' '}
          <a href={GIVE_URL} target="_blank" rel="noopener" onClick={() => track('give_clicked', { from: 'landing' })} className="text-accent underline">About SM-Give</a>
        </p>
        <a href={MERCH_URL} target="_blank" rel="noopener" onClick={() => track('merch_clicked', { from: 'landing' })} className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 font-semibold text-accent-ink">
          Shop the merch <ArrowRight className="h-4 w-4" />
        </a>
      </section>

      <section className="mt-14">
        <SignInCard />
      </section>

      <section className="mt-14 rounded-3xl bg-accent-soft p-8 text-center">
        <Download className="mx-auto h-6 w-6 text-accent" />
        <h2 className="mt-3 font-serif text-2xl font-semibold">Keep it on your phone</h2>
        <p className="mx-auto mt-2 max-w-md text-ink-2">
          Add The Sacred Shelves to your home screen and it works like an app. Sign in free and it reads offline too.
        </p>
        <button
          onClick={enterShelves}
          className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 font-semibold text-accent-ink"
        >
          Start reading <ArrowRight className="h-4 w-4" />
        </button>
      </section>
    </div>
  )
}
