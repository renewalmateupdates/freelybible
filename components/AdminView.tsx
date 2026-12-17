'use client'

import { useEffect, useState } from 'react'
import { PageTitle } from '@/components/ui'
import { loadAdminStats, startAccount, useAccount } from '@/lib/account'
import { useReadingNow } from '@/lib/presence'

type Recent = { email: string; created: string; lastSignIn: string | null; provider: string; confirmed: boolean }
type Stats = {
  generatedAt: string
  missing: string[]
  synced: number | null
  accounts: { total: number; confirmed: number; new7: number; new30: number; active7: number; provider: Record<string, number>; recent: Recent[] } | null
  funnel: { steps: { event: string; visitors: number }[]; side: { event: string; visitors: number }[]; sources: [string, number][]; landings: [string, number][]; reasons: [string, number][]; events: number } | null
  plus: { active: number; monthly: number; yearly: number; cancelling: number; pastDue: number; mrrCents: number } | null
}

const day = (s: string | null) => (s ? new Date(s).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'never')

const STEP_LABEL: Record<string, string> = {
  visit: 'Visited', read_opened: 'Opened a chapter', gate_shown: 'Hit the account prompt', signup_completed: 'Created an account',
  study_action: 'Highlighted, noted or saved', offline_downloaded: 'Downloaded for offline', ask_used: 'Asked Shelby', plus_checkout: 'Opened Plus checkout',
  merch_clicked: 'Clicked merch', give_clicked: 'Clicked SM-Give', app_installed: 'Installed the app', share_made: 'Shared a verse',
}

function Funnel({ f }: { f: NonNullable<Stats['funnel']> | null | undefined }) {
  if (!f) return <p className="mt-2 text-sm text-ink-2">No funnel data yet. If this stays empty, run supabase/funnel_events.sql in Supabase.</p>
  const top = f.steps[0]?.visitors || 1
  const list = (rows: [string, number][]) => (rows.length ? rows.map(([k, n]) => `${k} ${n}`).join(' · ') : 'none yet')
  return (
    <div className="mt-2 space-y-2">
      {f.steps.map((s) => (
        <div key={s.event} className="flex items-center gap-3 text-sm">
          <span className="w-52 shrink-0 text-ink-2">{STEP_LABEL[s.event] ?? s.event}</span>
          <span className="h-2 rounded-full bg-accent" style={{ width: `${Math.max(2, (s.visitors / top) * 100) * 0.5}%` }} />
          <span className="tabular-nums">{s.visitors}</span>
        </div>
      ))}
      <p className="pt-2 text-sm text-ink-2">Also: {f.side.map((s) => `${STEP_LABEL[s.event] ?? s.event} ${s.visitors}`).join(' · ')}</p>
      <p className="text-sm text-ink-2">Came from: {list(f.sources)}</p>
      <p className="text-sm text-ink-2">Landed on: {list(f.landings)}</p>
      <p className="text-sm text-ink-2">Account prompt shown for: {list(f.reasons)}</p>
    </div>
  )
}

function Tile({ label, value, note }: { label: string; value: string | number; note?: string }) {
  return (
    <div className="rounded-xl border border-[var(--line)] p-4">
      <div className="text-xs uppercase tracking-wide opacity-70">{label}</div>
      <div className="mt-1 text-2xl font-semibold tabular-nums">{value}</div>
      {note && <div className="mt-1 text-xs opacity-70">{note}</div>}
    </div>
  )
}

export default function AdminView() {
  const a = useAccount()
  const readingNow = useReadingNow()
  const [stats, setStats] = useState<Stats | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => { startAccount(true) }, [])

  async function load() {
    setLoading(true)
    setError('')
    try { setStats(await loadAdminStats()) } catch (e) { setError(e instanceof Error ? e.message : 'Could not load.') } finally { setLoading(false) }
  }

  useEffect(() => { if (a.user) void load() }, [a.user])

  if (!a.user) {
    return (
      <div className="mx-auto max-w-xl px-5 py-8">
        <PageTitle title="Admin" />
        <p className="mt-4">Sign in on the <a className="underline" href="/account/">Account page</a> with the owner&apos;s account, then come back.</p>
      </div>
    )
  }

  const acc = stats?.accounts
  const plus = stats?.plus
  return (
    <div className="mx-auto max-w-3xl px-5 py-8">
      <div className="flex items-center justify-between gap-3">
        <PageTitle title="Admin" />
        <button onClick={() => void load()} disabled={loading} className="min-h-[44px] rounded-lg border border-[var(--line)] px-3 py-2 text-sm">
          {loading ? 'Loading…' : 'Refresh'}
        </button>
      </div>
      {error && <p className="mt-4 text-red-600">{error}</p>}
      {stats?.missing?.length ? (
        <p className="mt-4 rounded-lg border border-amber-500 p-3 text-sm">Not set on the ask server: {stats.missing.join(', ')}. Those numbers stay blank until it is.</p>
      ) : null}

      <h2 className="mt-6 font-semibold">Right now</h2>
      <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Tile label="Reading now" value={readingNow} note="live, any page" />
        <Tile label="Synced libraries" value={stats?.synced ?? '–'} note="accounts with cloud sync" />
      </div>

      <h2 className="mt-6 font-semibold">Accounts</h2>
      <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Tile label="Total" value={acc?.total ?? '–'} note={acc ? `${acc.confirmed} confirmed` : undefined} />
        <Tile label="New, 7 days" value={acc?.new7 ?? '–'} />
        <Tile label="New, 30 days" value={acc?.new30 ?? '–'} />
        <Tile label="Signed in, 7 days" value={acc?.active7 ?? '–'} />
      </div>
      {acc && <p className="mt-2 text-sm opacity-80">By sign-in: {Object.entries(acc.provider).map(([k, v]) => `${k} ${v}`).join(', ') || 'none'}</p>}

      <h2 className="mt-6 font-semibold">Funnel, last 30 days</h2>
      <p className="text-xs text-ink-2">Distinct visitors per step, counted in this browser's visitor id, not accounts.</p>
      <Funnel f={stats?.funnel} />

      <h2 className="mt-6 font-semibold">Sacred Shelves Plus</h2>
      <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Tile label="Members" value={plus?.active ?? '–'} note={plus ? `${plus.monthly} monthly, ${plus.yearly} yearly` : undefined} />
        <Tile label="MRR" value={plus ? `$${(plus.mrrCents / 100).toFixed(2)}` : '–'} note="yearly counted as 1/12" />
        <Tile label="Cancelling" value={plus?.cancelling ?? '–'} />
        <Tile label="Past due" value={plus?.pastDue ?? '–'} />
      </div>

      <h2 className="mt-6 font-semibold">Newest accounts</h2>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-left opacity-70"><th className="py-1 pr-3">Email</th><th className="pr-3">Joined</th><th className="pr-3">Last sign-in</th><th>Via</th></tr></thead>
          <tbody>
            {(acc?.recent ?? []).map((u) => (
              <tr key={u.email + u.created} className="border-t border-[var(--line)]">
                <td className="break-all py-1 pr-3">{u.email}{u.confirmed ? '' : ' (unconfirmed)'}</td>
                <td className="whitespace-nowrap pr-3">{day(u.created)}</td>
                <td className="whitespace-nowrap pr-3">{day(u.lastSignIn)}</td>
                <td>{u.provider}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {stats && <p className="mt-6 text-xs opacity-60">As of {new Date(stats.generatedAt).toLocaleString()}</p>}
    </div>
  )
}
