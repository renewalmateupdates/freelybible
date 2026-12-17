'use client'

import { track } from '@/lib/track'
import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { MERCH_URL } from '@/lib/merch'

const KEY = 'ss-merch-banner-closed'

/** A thin, dismissible strip under the header. Hidden in the feed and once closed. */
export default function MerchBanner() {
  const [show, setShow] = useState(false)
  useEffect(() => { try { setShow(localStorage.getItem(KEY) !== '1') } catch { setShow(true) } }, [])
  if (!show) return null
  return (
    <div className="border-b border-line bg-accent-soft">
      <div className="mx-auto flex max-w-3xl items-center gap-2 px-4 py-2 text-sm">
        <a href={MERCH_URL} target="_blank" rel="noopener" onClick={() => track('merch_clicked', { from: 'banner' })} className="min-w-0 flex-1 text-ink-2 hover:text-ink">
          <span className="font-semibold text-accent">New:</span> Sacred Shelves tees, hoodies, mugs and stickers.{' '}
          <span className="font-semibold underline">Shop the merch</span>
        </a>
        <button
          onClick={() => { setShow(false); try { localStorage.setItem(KEY, '1') } catch {} }}
          aria-label="Hide the merch banner"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-3 hover:bg-surface-2"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
