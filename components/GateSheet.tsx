'use client'

import { useEffect, useState } from 'react'
import { Bookmark, CalendarCheck, Download, Highlighter, Sparkles } from 'lucide-react'
import { Sheet } from '@/components/ui'
import GoogleButton from '@/components/GoogleButton'
import { signInWithEmail, startAccount, useAccount } from '@/lib/account'
import { GATE_COPY, onGate, type GateReason } from '@/lib/gate'

const PERKS = [
  { icon: Highlighter, text: 'Highlights and notes on every verse' },
  { icon: Bookmark, text: 'Save verses and come back to them' },
  { icon: CalendarCheck, text: 'Reading plans that remember your place' },
  { icon: Download, text: 'Download books to read offline' },
  { icon: Sparkles, text: 'Ask Shelby, your study companion' },
]

/** Opens when a signed-out reader tries to study (lib/gate.ts). Free account, Google or email link. */
export default function GateSheet() {
  const [reason, setReason] = useState<GateReason | null>(null)
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const a = useAccount()

  useEffect(() => onGate((r) => { setReason(r); setSent(false); setError(''); startAccount(true) }), [])
  useEffect(() => { if (a.user) setReason(null) }, [a.user])

  async function emailLink() {
    setBusy(true)
    setError('')
    try { await signInWithEmail(email.trim()); setSent(true) } catch (e) { setError(e instanceof Error ? e.message : 'Could not send the link.') } finally { setBusy(false) }
  }

  return (
    <Sheet open={reason !== null} onClose={() => setReason(null)} title="Free account">
      <div className="px-1 pb-2">
        <p className="font-serif text-2xl font-semibold leading-tight">{reason ? GATE_COPY[reason] : ''}</p>
        <p className="mt-2 text-sm text-ink-2">Reading stays open to everyone. A free account is for studying.</p>
        <ul className="mt-4 grid gap-2">
          {PERKS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-sm text-ink-2">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent-soft text-accent"><Icon className="h-4 w-4" /></span>
              {text}
            </li>
          ))}
        </ul>
        <div className="mt-5">
          {sent ? (
            <p className="rounded-xl bg-surface-2 p-4 text-sm text-ink-2">Check your email for a sign-in link. Open it and you&apos;re in.</p>
          ) : (
            <>
              <GoogleButton onError={setError} />
              <div className="my-3 text-center text-xs text-ink-3">or</div>
              <label htmlFor="gate-email" className="sr-only">Email</label>
              <input
                id="gate-email"
                type="email"
                autoCapitalize="none"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-11 w-full rounded-lg border border-line bg-bg px-3 text-base"
              />
              <button
                onClick={emailLink}
                disabled={busy || !/^\S+@\S+\.\S+$/.test(email.trim())}
                className="mt-2 h-11 w-full rounded-full bg-accent font-semibold text-accent-ink disabled:opacity-50"
              >
                {busy ? 'Sending…' : 'Email me a sign-in link'}
              </button>
            </>
          )}
          {error && <p className="mt-3 text-sm text-ink-2">{error}</p>}
          <p className="mt-4 text-center text-xs text-ink-3">Free forever. No ads. We never sell your data.</p>
        </div>
      </div>
    </Sheet>
  )
}
