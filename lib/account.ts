'use client'

import { useSyncExternalStore } from 'react'
import type { SupabaseClient, User } from '@supabase/supabase-js'
import { getState, onSavedChange, replaceSaved } from './store'
import { mergeSaved, pickSaved, sameSaved, type Saved } from './sync-merge'
import { ACCOUNTS_ON, API_BASE } from './membership'
import { setGateSignedIn } from './gate'
import { track } from './track'

// Accounts. Reading never needs one; studying and offline downloads do (lib/gate.ts). Signed in, the reader's saved verses,
// notes, bookmarks and plans live in one row of `reader_state` (Supabase, row security:
// each reader reads and writes only their own row) and follow them to every device.
// Supabase loads only when someone opens the account page or was signed in before.

type AccountState = { ready: boolean; user: User | null; member: boolean | null; plan: string | null; renews: number | null; cancelling: boolean; syncing: boolean; error: string }
let acct: AccountState = { ready: false, user: null, member: null, plan: null, renews: null, cancelling: false, syncing: false, error: '' }
const subs = new Set<() => void>()
const put = (p: Partial<AccountState>) => { acct = { ...acct, ...p }; subs.forEach((l) => l()) }

let client: Promise<SupabaseClient> | null = null
const SIGNED_IN_HINT = 'freely:v1:signedIn'

export function getClient(): Promise<SupabaseClient> {
  if (!client) {
    client = import('@supabase/supabase-js').then(({ createClient }) =>
      createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
        auth: { persistSession: true, detectSessionInUrl: true, flowType: 'implicit' },
      }),
    )
  }
  return client
}

let started = false
/** Starts accounts once per page load. Cheap when the reader has never signed in. */
export function startAccount(force = false) {
  if (started || typeof window === 'undefined') return
  if (!ACCOUNTS_ON) { put({ ready: true }); return }
  const hinted = localStorage.getItem(SIGNED_IN_HINT) === '1' || /access_token=|error_description=/.test(location.hash)
  if (!hinted && !force) { put({ ready: true }); return }
  started = true
  getClient().then(async (sb) => {
    const { data } = await sb.auth.getSession()
    await onUser(data.session?.user ?? null)
    sb.auth.onAuthStateChange((_e, session) => { void onUser(session?.user ?? null) })
  }).catch((e) => put({ ready: true, error: e instanceof Error ? e.message : 'Could not load accounts.' }))
}

async function onUser(user: User | null) {
  if (user?.id === acct.user?.id && acct.ready) return
  setGateSignedIn(Boolean(user))
  put({ user, ready: true, member: user ? acct.member : null })
  if (!user) { localStorage.removeItem(SIGNED_IN_HINT); stopSync(); return }
  localStorage.setItem(SIGNED_IN_HINT, '1')
  // A brand-new account: created in the last 15 minutes, recorded once per account.
  const seenKey = `freely:v1:signup:${user.id}`
  if (Date.now() - Date.parse(user.created_at) < 15 * 60_000 && !localStorage.getItem(seenKey)) {
    localStorage.setItem(seenKey, '1')
    track('signup_completed', { via: String(user.app_metadata?.provider ?? 'email') })
  }
  await Promise.all([syncNow(), refreshMembership()])
  startSync()
}

export function useAccount(): AccountState {
  return useSyncExternalStore((l) => { subs.add(l); return () => { subs.delete(l) } }, () => acct, () => acct)
}

export async function signInWithEmail(email: string) {
  const sb = await getClient()
  started = true
  const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: `${location.origin}/account/` } })
  if (error) throw error
}

export async function signInWithGoogle() {
  const sb = await getClient()
  started = true
  const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${location.origin}/account/` } })
  if (error) throw error
}

/** Signs in with the ID token from Google's own button (components/GoogleButton.tsx). */
export async function signInWithGoogleIdToken(token: string, nonce: string) {
  const sb = await getClient()
  started = true
  const { error } = await sb.auth.signInWithIdToken({ provider: 'google', token, nonce })
  if (error) throw error
  if (!acct.user) {
    const { data } = await sb.auth.getSession()
    await onUser(data.session?.user ?? null)
    sb.auth.onAuthStateChange((_e, session) => { void onUser(session?.user ?? null) })
  }
}

export async function signOut() {
  const sb = await getClient()
  await sb.auth.signOut()
}

/** The access token, for the server's membership and Ask calls. Null when signed out. */
export async function accessToken(): Promise<string | null> {
  if (!acct.user) return null
  const sb = await getClient()
  const { data } = await sb.auth.getSession()
  return data.session?.access_token ?? null
}

// ---- membership (Stripe, through our server)

async function api(path: string, init: RequestInit = {}) {
  const token = await accessToken()
  if (!token) throw new Error('Sign in first.')
  const res = await fetch(`${API_BASE}${path}`, { ...init, headers: { 'content-type': 'application/json', authorization: `Bearer ${token}`, ...(init.headers ?? {}) } })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data?.error || 'Something went wrong. Try again.')
  return data
}

/** The owner's numbers for /admin (ask-server/admin.mjs). Anyone else gets "This page is for the owner." */
export async function loadAdminStats() {
  return api('/api/admin')
}

export async function refreshMembership() {
  if (!API_BASE || !acct.user) return
  try {
    const d = await api('/api/membership')
    put({ member: Boolean(d.member), plan: d.plan, renews: d.renews, cancelling: Boolean(d.cancelling) })
  } catch (e) {
    console.warn('[account] membership check failed:', e)
  }
}

export async function openCheckout(plan: 'month' | 'year') {
  track('plus_checkout', { plan })
  const d = await api('/api/membership', { method: 'POST', body: JSON.stringify({ action: 'checkout', plan, returnUrl: `${location.origin}/account/` }) })
  location.href = d.url
}

export async function openBillingPortal() {
  const d = await api('/api/membership', { method: 'POST', body: JSON.stringify({ action: 'portal', returnUrl: `${location.origin}/account/` }) })
  location.href = d.url
}

// ---- sync

let unsub: (() => void) | null = null
let timer: ReturnType<typeof setTimeout> | null = null

function startSync() {
  if (unsub) return
  unsub = onSavedChange(() => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => { void pushNow() }, 2_000)
  })
}
function stopSync() { unsub?.(); unsub = null; if (timer) clearTimeout(timer) }

/** Joins this device's saved things with the account's copy, then saves the result to both. */
export async function syncNow() {
  if (!acct.user) return
  put({ syncing: true, error: '' })
  try {
    const sb = await getClient()
    const { data, error } = await sb.from('reader_state').select('saved').eq('user_id', acct.user.id).maybeSingle()
    if (error) throw error
    const local = pickSaved(getState())
    const remote = (data?.saved ?? null) as Saved | null
    const merged = remote ? mergeSaved(local, remote) : local
    if (!sameSaved(merged, local)) replaceSaved(merged)
    if (!remote || !sameSaved(merged, remote)) await save(merged)
  } catch (e) {
    console.warn('[account] sync failed:', e)
    put({ error: 'Could not sync just now. Your notes are safe on this device.' })
  } finally {
    put({ syncing: false })
  }
}

async function pushNow() {
  if (!acct.user) return
  try { await save(pickSaved(getState())) } catch (e) { console.warn('[account] save failed:', e) }
}

async function save(saved: Saved) {
  const sb = await getClient()
  const { error } = await sb.from('reader_state').upsert({ user_id: acct.user!.id, saved, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })
  if (error) throw error
}

/** Deletes the account's copy of the reader's saved things (this device keeps its own). */
export async function deleteCloudCopy() {
  if (!acct.user) return
  const sb = await getClient()
  const { error } = await sb.from('reader_state').delete().eq('user_id', acct.user.id)
  if (error) throw error
}
