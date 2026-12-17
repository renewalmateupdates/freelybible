'use client'

import { track } from './track'

import { ACCOUNTS_ON } from './membership'

// Reading is open to everyone. Studying (highlights, notes, bookmarks, plans, Ask Shelby)
// and saving books for offline need a free account. Store actions ask here first; when
// the reader is signed out they open the sign-in sheet (components/GateSheet.tsx) instead.
// No imports from account.ts or store.ts, so both can use it without a cycle.

export type GateReason = 'highlight' | 'note' | 'bookmark' | 'plan' | 'ask' | 'offline'

const SIGNED_IN_HINT = 'freely:v1:signedIn'
let signedIn = false
const listeners = new Set<(reason: GateReason) => void>()

/** Called by account.ts whenever the signed-in user changes. */
export function setGateSignedIn(value: boolean) {
  signedIn = value
}

/** True when study features may run: signed in, or signed in before and the session is still loading. */
export function canStudy(): boolean {
  if (!ACCOUNTS_ON) return true
  if (signedIn) return true
  try {
    return typeof window !== 'undefined' && localStorage.getItem(SIGNED_IN_HINT) === '1'
  } catch {
    return false
  }
}

/** True when allowed; otherwise asks the reader to sign in and returns false. */
export function requireAccount(reason: GateReason): boolean {
  if (canStudy()) {
    if (reason !== 'offline' && reason !== 'ask') track('study_action', { reason }, { once: true })
    return true
  }
  track('gate_shown', { reason })
  listeners.forEach((l) => l(reason))
  return false
}

export function onGate(listener: (reason: GateReason) => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const GATE_COPY: Record<GateReason, string> = {
  highlight: 'Make a free account to highlight verses.',
  note: 'Make a free account to write notes.',
  bookmark: 'Make a free account to save verses.',
  plan: 'Make a free account to follow a reading plan.',
  ask: 'Make a free account to ask Shelby.',
  offline: 'Make a free account to download books for offline reading.',
}
