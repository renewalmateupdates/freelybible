'use client'

import { track } from '@/lib/track'
import { useState } from 'react'
import { Download } from 'lucide-react'
import { PageTitle } from '@/components/ui'
import { COLLECTIONS, translationById, type Collection } from '@/lib/library'
import { getBook } from '@/lib/data'
import { bookToText, fileHeader, fileName } from '@/lib/download-text'
import { requireAccount } from '@/lib/gate'

function save(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

export default function DownloadView() {
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')

  async function whole(col: Collection, tid: string) {
    if (!requireAccount('offline')) return
    const t = translationById(tid)
    setBusy(tid)
    setError('')
    try {
      let text = fileHeader(col, t, location.origin)
      for (let i = 0; i < col.books.length; i++) text += bookToText(col, col.books[i], await getBook(tid, i)) + '\n'
      save(fileName(col.name, t.short), text)
      track('offline_downloaded', { what: col.id })
    } catch {
      setError('Could not load every book. Check your connection and try again.')
    } finally {
      setBusy('')
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-8">
      <PageTitle eyebrow="Free" title="Download the texts">
        Every book on The Sacred Shelves is in the public domain. With a free account, download any translation as a plain text file, yours to keep.
      </PageTitle>
      <div className="space-y-4">
        {COLLECTIONS.map((col) => (
          <div key={col.id} className="rounded-2xl border border-line bg-surface p-4">
            <p className="font-serif text-lg font-semibold">{col.name}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {col.translations.map((tid) => {
                const t = translationById(tid)
                return (
                  <button
                    key={tid}
                    onClick={() => whole(col, tid)}
                    disabled={!!busy}
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-line px-3 text-sm font-semibold hover:bg-surface-2 disabled:opacity-50"
                  >
                    <Download className="h-4 w-4" />
                    {busy === tid ? 'Preparing…' : `${t.name} (${t.short})`}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
      {error && <p className="mt-4 text-sm text-ink-2">{error}</p>}
    </div>
  )
}
