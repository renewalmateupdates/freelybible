'use client'

import Link from 'next/link'
import { ArrowRight, BookOpen, Download, EyeOff, HeartHandshake, WifiOff } from 'lucide-react'
import Bookshelf from '@/components/library/Bookshelf'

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
  { icon: WifiOff, title: 'Works offline', text: 'Install it once and read anywhere, with or without a connection.' },
  { icon: BookOpen, title: 'Every tradition', text: 'Bible, Tanakh, Quran, Gita, Dhammapada, Tao Te Ching, Analects and more.' },
]

export default function Landing() {
  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-10 sm:pt-16">
      <section className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">The Sacred Shelves</p>
        <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          Every holy book, free.
        </h1>
        <p className="mt-4 text-lg text-ink-2">
          The world&apos;s sacred texts on one set of shelves. Read, highlight and take notes, offline, with no ads and no
          account.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            onClick={enterShelves}
            className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 text-base font-semibold text-accent-ink"
          >
            Open the shelves <ArrowRight className="h-4 w-4" />
          </button>
          <Link
            href="/about/"
            className="inline-flex h-12 items-center gap-2 rounded-full border border-line px-6 text-base font-semibold text-ink-2 hover:bg-surface-2"
          >
            Why it&apos;s free
          </Link>
        </div>
      </section>

      <section aria-label="The shelves" className="mt-14 rounded-3xl border border-line bg-surface p-5 sm:p-8">
        <Bookshelf />
        <p className="mt-6 text-center text-sm text-ink-3">Pick any book to start reading.</p>
      </section>

      <section className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PROMISES.map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-2xl border border-line bg-surface p-5">
            <Icon className="h-5 w-5 text-accent" />
            <h2 className="mt-3 font-semibold">{title}</h2>
            <p className="mt-1 text-sm text-ink-2">{text}</p>
          </div>
        ))}
      </section>

      <section className="mt-14 rounded-3xl bg-accent-soft p-8 text-center">
        <Download className="mx-auto h-6 w-6 text-accent" />
        <h2 className="mt-3 font-serif text-2xl font-semibold">Keep it on your phone</h2>
        <p className="mx-auto mt-2 max-w-md text-ink-2">
          Add The Sacred Shelves to your home screen and it works like an app, offline, with your notes kept on your device.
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
