'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { signInWithEmail, signInWithGoogle, startAccount, useAccount } from '@/lib/account'
import { ACCOUNTS_ON, PLUS } from '@/lib/membership'

// The landing page's sign-in: the same email link and Google sign-in as /account/.
// An account is optional; it only carries saved verses and notes between devices.
export default function SignInCard() {
  const acct = useAccount()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  useEffect(() => startAccount(), [])
  if (!ACCOUNTS_ON) return null

  if (acct.user) {
    return (
      <div id="sign-in" className="rounded-3xl border border-line bg-surface p-6 sm:p-8">
        <h2 className="font-serif text-2xl font-semibold">Welcome back</h2>
        <p className="mt-2 text-ink-2">Signed in as {acct.user.email}. Your saved verses and notes sync to every device.</p>
        <Link href="/account/" className="mt-5 inline-flex h-11 items-center rounded-full border border-line px-5 font-semibold hover:bg-surface-2">
          Your account
        </Link>
      </div>
    )
  }

  const run = async (what: string, fn: () => Promise<void>) => {
    setBusy(what); setErr('')
    try { await fn() } catch (e) { setErr(e instanceof Error ? e.message : 'Something went wrong. Try again.') }
    setBusy('')
  }

  return (
    <div id="sign-in" className="rounded-3xl border border-line bg-surface p-6 sm:p-8">
      <h2 className="font-serif text-2xl font-semibold">Sign in or create an account</h2>
      <p className="mt-2 text-ink-2">
        Optional and free. It keeps your highlights, notes and plans on every device. {PLUS.name} ({PLUS.month.label}) adds more
        questions for Shelby each day.
      </p>
      {sent ? (
        <p className="mt-5 rounded-2xl bg-accent-soft p-4 text-ink">Check {email} for a sign-in link. Open it on any device.</p>
      ) : (
        <div className="mt-5 grid min-w-0 gap-3 sm:max-w-md">
          <button
            onClick={() => run('google', signInWithGoogle)}
            disabled={!!busy}
            className="h-11 w-full rounded-full border border-line font-semibold hover:bg-surface-2 disabled:opacity-50"
          >
            Continue with Google
          </button>
          <form
            className="flex flex-col gap-2 sm:flex-row"
            onSubmit={(e) => { e.preventDefault(); if (email.includes('@')) void run('email', async () => { await signInWithEmail(email.trim()); setSent(true) }) }}
          >
            <label htmlFor="landing-email" className="sr-only">Email</label>
            <input
              id="landing-email"
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 w-full min-w-0 flex-1 rounded-full border border-line bg-bg px-4"
            />
            <button type="submit" disabled={!!busy} className="h-11 shrink-0 rounded-full bg-accent px-5 font-semibold text-accent-ink disabled:opacity-50">
              {busy === 'email' ? 'Sending…' : 'Email me a link'}
            </button>
          </form>
        </div>
      )}
      {err && <p className="mt-3 text-sm text-red-600">{err}</p>}
    </div>
  )
}
