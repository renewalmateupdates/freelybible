'use client'

import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import { PageTitle } from '@/components/ui'
import { deleteCloudCopy, openBillingPortal, openCheckout, refreshMembership, signInWithEmail, signInWithGoogle, signOut, startAccount, syncNow, useAccount } from '@/lib/account'
import { ACCOUNTS_ON, API_BASE, PLUS, PLUS_FEATURES } from '@/lib/membership'
import { isNativeApp } from '@/lib/install'

export default function AccountView() {
  const a = useAccount()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [joined, setJoined] = useState(false)

  useEffect(() => {
    startAccount(true)
    if (new URLSearchParams(location.search).get('joined') === '1') setJoined(true)
  }, [])

  // Stripe's search can take a minute to see a new subscription.
  useEffect(() => {
    if (!joined || !a.user || a.member) return
    const t = setInterval(() => void refreshMembership(), 5_000)
    return () => clearInterval(t)
  }, [joined, a.user, a.member])

  async function run(label: string, fn: () => Promise<unknown>) {
    setBusy(label)
    setError('')
    try { await fn() } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong.') } finally { setBusy('') }
  }

  if (!ACCOUNTS_ON) {
    return (
      <div className="mx-auto max-w-xl px-5 py-8">
        <PageTitle title="Account" />
        <p className="text-ink-2">Accounts are coming soon. Everything you save already stays on this device, and Settings can back it up to a file.</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-xl px-5 py-8">
      <PageTitle eyebrow="Optional" title="Your account">
        Reading is free and never needs an account. Sign in to keep your highlights, notes and plans on every device.
      </PageTitle>

      {!a.ready && <p role="status" className="text-sm text-ink-3">Loading…</p>}

      {a.ready && !a.user && (
        <div className="rounded-2xl border border-line bg-surface p-5">
          {sent ? (
            <p className="text-ink-2">Check your email for a sign-in link. Open it on this device.</p>
          ) : (
            <>
              <button onClick={() => run('google', signInWithGoogle)} disabled={!!busy} className="h-11 w-full rounded-full border border-line font-semibold hover:bg-surface-2 disabled:opacity-50">
                Continue with Google
              </button>
              <div className="my-4 text-center text-xs text-ink-3">or</div>
              <label htmlFor="acct-email" className="text-sm font-semibold">Email</label>
              <input id="acct-email" type="email" autoCapitalize="none" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="mt-1 h-11 w-full rounded-lg border border-line bg-bg px-3 text-base" />
              <button
                onClick={() => run('email', async () => { await signInWithEmail(email.trim()); setSent(true) })}
                disabled={!!busy || !/^\S+@\S+\.\S+$/.test(email.trim())}
                className="mt-3 h-11 w-full rounded-full bg-accent font-semibold text-accent-ink disabled:opacity-50"
              >
                {busy === 'email' ? 'Sending…' : 'Email me a sign-in link'}
              </button>
            </>
          )}
        </div>
      )}

      {a.user && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-surface p-5">
            <p className="text-sm text-ink-3">Signed in as</p>
            <p className="font-semibold">{a.user.email}</p>
            <p className="mt-2 text-sm text-ink-2">{a.syncing ? 'Syncing your notes…' : 'Your highlights, notes, bookmarks and plans are saved to your account.'}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button onClick={() => run('sync', syncNow)} className="h-9 rounded-full border border-line px-3 text-sm font-semibold hover:bg-surface-2">Sync now</button>
              <button onClick={() => run('out', signOut)} className="h-9 rounded-full border border-line px-3 text-sm font-semibold hover:bg-surface-2">Sign out</button>
              <button
                onClick={() => { if (confirm('Delete the copy of your notes kept in your account? This device keeps its own copy.')) void run('del', deleteCloudCopy) }}
                className="h-9 rounded-full px-3 text-sm font-semibold text-ink-3 hover:bg-surface-2"
              >
                Delete account copy
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mt-6 rounded-2xl border-2 border-accent bg-surface p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">{PLUS.name}</p>
        {a.member ? (
          <>
            <p className="mt-1 text-lg font-semibold">You&apos;re a member. Thank you.</p>
            <p className="mt-1 text-sm text-ink-2">
              {a.plan === 'year' ? PLUS.year.label : PLUS.month.label}
              {a.renews ? `, ${a.cancelling ? 'ends' : 'renews'} ${new Date(a.renews * 1000).toLocaleDateString()}` : ''}
            </p>
            <button onClick={() => run('portal', openBillingPortal)} disabled={!!busy} className="mt-3 h-10 rounded-full border border-line px-4 text-sm font-semibold hover:bg-surface-2">
              Manage or cancel
            </button>
          </>
        ) : (
          <>
            <p className="mt-1 text-lg font-semibold">Study deeper with Shelby</p>
            <ul className="mt-3 space-y-2">
              {PLUS_FEATURES.map((f) => (
                <li key={f} className="flex gap-2 text-sm text-ink-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />{f}</li>
              ))}
            </ul>
            {joined && a.user && <p className="mt-3 text-sm text-ink-2">Payment received. Your membership shows here within a minute.</p>}
            {!API_BASE ? (
              <p className="mt-3 text-sm text-ink-3">Coming soon.</p>
            ) : isNativeApp() ? (
              // App Store and Play rules: subscriptions sold inside the app go through their
              // own purchase system. Until that exists, the app sells nothing; a member who
              // joined on the web gets Plus here by signing in.
              <p className="mt-3 text-sm text-ink-2">Already a member? Sign in above and Plus works here too.</p>
            ) : !a.user ? (
              <p className="mt-3 text-sm text-ink-2">Sign in above to join.</p>
            ) : (
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <button onClick={() => run('month', () => openCheckout('month'))} disabled={!!busy} className="h-11 rounded-full border border-line font-semibold hover:bg-surface-2 disabled:opacity-50">{PLUS.month.label}</button>
                <button onClick={() => run('year', () => openCheckout('year'))} disabled={!!busy} className="h-11 rounded-full bg-accent font-semibold text-accent-ink disabled:opacity-50">{PLUS.year.label}</button>
              </div>
            )}
            <p className="mt-3 text-xs text-ink-3">Cancel anytime. Every book stays free, offline and without ads for everyone.</p>
          </>
        )}
      </div>

      {(error || a.error) && <p className="mt-4 text-sm text-ink-2">{error || a.error}</p>}
    </div>
  )
}
