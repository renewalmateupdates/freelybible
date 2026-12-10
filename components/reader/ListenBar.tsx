'use client'

import { useEffect, useState } from 'react'
import { Headphones } from 'lucide-react'

// The audio Bible: public domain King James readings by LibriVox volunteers, streamed
// from archive.org, so it costs nothing to host. The map of chapter to recording is
// built by scripts/build-audio.mjs. Some recordings hold a few chapters; the bar says
// which, so nobody wonders why chapter 5 starts at chapter 4.

type Entry = [url: string, from: number, to: number, secs: number, reader: string, rec: number]

let audioMap: Promise<Record<string, (Entry | null)[]>> | null = null
function loadMap() {
  audioMap ??= fetch('/data/audio-kjv.json').then((r) => {
    if (!r.ok) throw new Error(String(r.status))
    return r.json()
  })
  audioMap.catch(() => (audioMap = null))
  return audioMap
}

function minutes(secs: number) {
  const m = Math.max(1, Math.round(secs / 60))
  return `${m} min`
}

export default function ListenBar({ bookSlug, bookName, chapter }: { bookSlug: string; bookName: string; chapter: number }) {
  const [open, setOpen] = useState(false)
  const [entry, setEntry] = useState<Entry | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    setOpen(false)
    setEntry(null)
    setError(false)
  }, [bookSlug, chapter])

  async function start() {
    setOpen(true)
    setError(false)
    try {
      const map = await loadMap()
      const e = map[bookSlug]?.[chapter - 1] ?? null
      if (!e) setError(true)
      setEntry(e)
    } catch {
      setError(true)
    }
  }

  if (!open) {
    return (
      <div className="mb-6 flex justify-center">
        <button
          onClick={start}
          className="flex h-10 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold text-ink-2 hover:bg-surface-2"
        >
          <Headphones className="h-4 w-4" />
          Listen (King James)
        </button>
      </div>
    )
  }

  const [url, from, to, secs, reader, rec] = entry ?? ['', 0, 0, 0, '', 0]
  const span = from === to ? `${bookName} ${from}` : `${bookName} ${from} to ${to}`

  return (
    <div className="mb-6 rounded-xl border border-line bg-surface p-3">
      {error && <p className="text-sm text-ink-2">Could not load the audio. It streams from archive.org, so it needs a connection.</p>}
      {!error && !entry && <p className="text-sm text-ink-3">Loading…</p>}
      {entry && (
        <>
          <audio controls autoPlay preload="none" src={url} className="w-full" onError={() => setError(true)}>
            Your browser cannot play this audio.
          </audio>
          <p className="mt-2 text-xs text-ink-3">
            {from !== to && <>This recording covers {span} ({minutes(secs)}), so it starts at chapter {from}. </>}
            King James Version, read by {reader || 'a LibriVox volunteer'} for{' '}
            <a href={`https://librivox.org/search?q=${rec}`} target="_blank" rel="noopener noreferrer" className="underline">
              LibriVox
            </a>
            . Public domain.
          </p>
        </>
      )}
    </div>
  )
}
