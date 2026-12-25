import type { Metadata } from 'next'
import Link from 'next/link'
import { PageTitle } from '@/components/ui'

export const metadata: Metadata = {
  title: 'Privacy',
  description: 'What The Sacred Shelves keeps, where it goes and how to delete it. Reading needs no account and is never tracked; study tools use a free account.',
  alternates: { canonical: '/privacy/' },
}

const CONTACT = 'socialmatehq@gmail.com'
const UPDATED = 'December 25, 2026'

const SECTIONS: { title: string; body: React.ReactNode }[] = [
  {
    title: 'Reading needs nothing from you',
    body: (
      <>
        You can read every book without an account. Highlights, notes, saved verses, plans and offline downloads need a free
        account: they are stored on your device and in your account so they follow you, and you can delete that copy anytime. There are no ads and no advertising trackers, and nothing
        is ever sold.
      </>
    ),
  },
  {
    title: 'Page counts',
    body: (
      <>
        We count anonymous page visits with Cloudflare Web Analytics, which uses no cookies and collects no personal data, so we know
        which pages people use.
      </>
    ),
  },
  {
    title: '“Studying right now”',
    body: (
      <>
        While the site is open and on screen, your browser joins a live count through Supabase. It sends a random code made fresh
        on every visit and nothing else: no account, no book, no location. The count forgets you when you close or hide the tab.
      </>
    ),
  },
  {
    title: 'If you make an account',
    body: (
      <>
        An account is optional. It keeps your highlights, notes, bookmarks and plans in sync between devices. We store your email
        address (and your name and picture if you sign in with Google) and one copy of your saved things, with Supabase. Only your
        own account can read that copy. You can delete it from <Link className="text-accent underline" href="/account/">your account page</Link> at any time.
      </>
    ),
  },
  {
    title: 'Asking Shelby',
    body: (
      <>
        When you press Explain or ask Shelby a question, the passage and your question are sent to Google&apos;s Gemini to write the
        answer. We don&apos;t store your questions. To keep it free for everyone, the server counts how many questions each device and
        account asks per day, using a random device code.
      </>
    ),
  },
  {
    title: 'Sacred Shelves Plus',
    body: (
      <>
        Payments are handled by Stripe. We never see or store your card. Stripe keeps the subscription, linked to your account
        id, and you can cancel or change it from your account page.
      </>
    ),
  },
  {
    title: 'Deleting everything',
    body: (
      <>
        To delete your account itself, email <a className="text-accent underline" href={`mailto:${CONTACT}`}>{CONTACT}</a> from the
        address you signed in with, and we delete it within 30 days. The same address takes any privacy question.
      </>
    ),
  },
]

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <PageTitle eyebrow="Privacy" title="What we keep, and what we don't">
        Last updated {UPDATED}.
      </PageTitle>
      {SECTIONS.map((s) => (
        <section key={s.title} className="mt-10">
          <h2 className="font-serif text-xl font-semibold">{s.title}</h2>
          <p className="mt-2 text-ink-2">{s.body}</p>
        </section>
      ))}
    </div>
  )
}
