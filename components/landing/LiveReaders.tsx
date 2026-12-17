'use client'

import { useReadingNow } from '@/lib/presence'

/** "3 people reading now", live. Hidden until the count is known (and with accounts off). */
export default function LiveReaders({ className = '' }: { className?: string }) {
  const n = useReadingNow()
  if (n < 1) return <span className={`inline-flex h-8 ${className}`} aria-hidden />
  return (
    <span className={`inline-flex h-8 items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 text-sm text-on-night ${className}`} aria-live="polite">
      <span className="relative flex h-2.5 w-2.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
      </span>
      <span>
        <strong className="font-semibold text-gold">{n.toLocaleString('en-US')}</strong> {n === 1 ? 'person' : 'people'} studying right now
      </span>
    </span>
  )
}
