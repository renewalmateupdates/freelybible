'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Sheet } from '@/components/ui'
import { AskLimit, askShelby } from '@/lib/ask'
import { PLUS } from '@/lib/membership'

/** Tap a verse, press Explain: Shelby explains it in its chapter. */
export default function ExplainSheet({
  label,
  verse,
  passage,
  reference,
  book,
  onClose,
}: {
  label: string
  verse: string
  passage: string
  reference: string
  book: string
  onClose: () => void
}) {
  const [answer, setAnswer] = useState('')
  const [error, setError] = useState('')
  const [upgrade, setUpgrade] = useState(false)

  useEffect(() => {
    let live = true
    askShelby({ mode: 'explain', verse, passage, reference, book })
      .then((a) => live && setAnswer(a))
      .catch((e) => {
        if (!live) return
        setError(e instanceof Error ? e.message : 'Something went wrong.')
        setUpgrade(e instanceof AskLimit && e.upgrade)
      })
    return () => { live = false }
  }, [verse, passage, reference, book])

  return (
    <Sheet open onClose={onClose} title={`Shelby explains ${label}`}>
      <blockquote className="mb-4 border-l-4 border-accent pl-3 font-serif text-[17px] leading-relaxed">{verse}</blockquote>
      {!answer && !error && (
        <p role="status" className="animate-pulse text-sm text-ink-3">Shelby is reading the chapter…</p>
      )}
      {answer && <div className="whitespace-pre-wrap text-[15px] leading-relaxed">{answer}</div>}
      {error && (
        <div className="rounded-lg bg-surface-2 p-3 text-sm text-ink-2">
          <p>{error}</p>
          {upgrade && (
            <Link href="/account/" className="mt-2 inline-block font-semibold text-accent">
              Get {PLUS.name}: {PLUS.memberDaily} answers a day →
            </Link>
          )}
        </div>
      )}
      <p className="mt-4 text-xs text-ink-3">
        AI can be wrong, and Shelby is not a pastor, rabbi, imam or teacher. The verse and its chapter go to Google&apos;s Gemini to write this.
      </p>
    </Sheet>
  )
}
