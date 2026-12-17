'use client'

import { useEffect, useState } from 'react'
import { getClient } from './account'
import { ACCOUNTS_ON } from './membership'

// "N reading now": Supabase Realtime presence on one shared channel. Each open, visible
// tab joins with a random key that is made fresh on every page load, so nothing about
// the reader (no account, no book, no device id) is sent. Hidden tabs leave, which keeps
// us inside the free tier's concurrent-connection limit.
let count = 0
const subs = new Set<(n: number) => void>()
let started = false

function start() {
  if (started || !ACCOUNTS_ON || typeof window === 'undefined') return
  started = true
  const key = Math.random().toString(36).slice(2)
  void getClient().then((sb) => {
    const ch = sb.channel('reading-now', { config: { presence: { key } } })
    const publish = () => {
      count = Object.keys(ch.presenceState()).length
      subs.forEach((l) => l(count))
    }
    ch.on('presence', { event: 'sync' }, publish)
    const join = () => void ch.track({ at: Date.now() })
    ch.subscribe((status) => { if (status === 'SUBSCRIBED' && !document.hidden) join() })
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) void ch.untrack()
      else join()
    })
  }).catch(() => {})
}

/** How many people have The Sacred Shelves open right now, this tab included. 0 until known. */
export function useReadingNow(): number {
  const [n, setN] = useState(count)
  useEffect(() => {
    start()
    subs.add(setN)
    setN(count)
    return () => { subs.delete(setN) }
  }, [])
  return n
}

/** Counts this tab as reading without drawing anything (mounted once in the app shell). */
export function JoinReadingNow() {
  useReadingNow()
  return null
}
